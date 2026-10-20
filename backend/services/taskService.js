const { Op } = require("sequelize");
const { db, Task, TaskComment, TaskAttachment, Workspace, User } = require("../models");
const { queryHelper } = require("../helpers");

const taskService = {
  "read-TaskList": async ({
    workspaceId = null,
    status = null,
    priority = null,
    assigneeId = null,
    search = "",
    groupByStatus = false,
  }) => {
    const where = {};

    if (workspaceId) {
      where.workspaceId = workspaceId;
    }

    if (status && status !== "all") {
      where.status = status;
    }

    if (priority && priority !== "all") {
      where.priority = priority;
    }

    if (assigneeId) {
      where.assigneeId = assigneeId;
    }

    if (search && search.trim()) {
      const searchFilter = queryHelper["build-SearchFilter"](search, ["title", "description"]);
      Object.assign(where, searchFilter);
    }

    // Leveraging composite index (workspace_id, status, order_index)
    const tasks = await Task.findAll({
      where,
      order: [
        ["status", "ASC"],
        ["order_index", "ASC"],
        ["created_at", "DESC"],
      ],
      include: [
        {
          model: User,
          as: "assignee",
          attributes: ["id", "username", "name", "email", "avatar", "department"],
        },
        {
          model: TaskComment,
          as: "comments",
          attributes: ["id"],
        },
        {
          model: TaskAttachment,
          as: "attachments",
          attributes: ["id"],
        },
      ],
    });

    const formatTask = (t) => ({
      id: t.id,
      workspaceId: t.workspaceId,
      title: t.title,
      description: t.description,
      coverImage: t.coverImage,
      status: t.status,
      priority: t.priority,
      dueDate: t.dueDate,
      dueDateLabel: t.dueDateLabel,
      completed: t.completed,
      orderIndex: t.orderIndex,
      assignee: t.assignee
        ? {
            id: t.assignee.id,
            name: t.assignee.name,
            email: t.assignee.email,
            avatar: t.assignee.avatar,
            department: t.assignee.department,
          }
        : null,
      commentsCount: (t.comments || []).length,
      attachmentsCount: (t.attachments || []).length,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
    });

    if (groupByStatus) {
      const kanbanBoard = {
        todo: [],
        "in-progress": [],
        completed: [],
      };

      tasks.forEach((t) => {
        const item = formatTask(t);
        if (kanbanBoard[t.status]) {
          kanbanBoard[t.status].push(item);
        } else {
          kanbanBoard[t.status] = [item];
        }
      });

      return {
        board: kanbanBoard,
        totalCount: tasks.length,
      };
    }

    return tasks.map(formatTask);
  },

  "create-Task": async ({
    workspaceId,
    title,
    description = null,
    coverImage = null,
    status = "todo",
    priority = "medium",
    dueDate = null,
    dueDateLabel = null,
    assigneeId = null,
    completed = false,
  }) => {
    if (!workspaceId || !title || !title.trim()) {
      const error = new Error("workspaceId and title are required");
      error.statusCode = 400;
      throw error;
    }

    const workspace = await Workspace.findByPk(workspaceId);
    if (!workspace) {
      const error = new Error(`Workspace with ID '${workspaceId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    if (assigneeId) {
      const user = await User.findByPk(assigneeId);
      if (!user) {
        const error = new Error(`Assignee user with ID '${assigneeId}' not found`);
        error.statusCode = 404;
        throw error;
      }
    }

    const validStatuses = ["todo", "in-progress", "completed"];
    const targetStatus = validStatuses.includes(status) ? status : "todo";

    // Derive next orderIndex within the column to maintain deterministic ordering
    const maxOrderTask = await Task.findOne({
      where: { workspaceId, status: targetStatus },
      order: [["order_index", "DESC"]],
      attributes: ["orderIndex"],
    });

    const nextOrderIndex = maxOrderTask ? maxOrderTask.orderIndex + 1 : 0;
    const isCompleted = targetStatus === "completed" ? true : Boolean(completed);

    const task = await Task.create({
      workspaceId,
      title: title.trim(),
      description,
      coverImage,
      status: targetStatus,
      priority: ["low", "medium", "high"].includes(priority) ? priority : "medium",
      dueDate,
      dueDateLabel,
      assigneeId,
      completed: isCompleted,
      orderIndex: nextOrderIndex,
    });

    return await taskService["read-TaskDetail"](task.id);
  },

  "read-TaskDetail": async (taskId) => {
    const task = await Task.findByPk(taskId, {
      include: [
        {
          model: Workspace,
          as: "workspace",
          attributes: ["id", "name", "category", "plan"],
        },
        {
          model: User,
          as: "assignee",
          attributes: ["id", "username", "name", "email", "avatar", "department"],
        },
        {
          model: TaskComment,
          as: "comments",
          include: [
            {
              model: User,
              as: "author",
              attributes: ["id", "username", "name", "email", "avatar"],
            },
          ],
        },
        {
          model: TaskAttachment,
          as: "attachments",
        },
      ],
      order: [
        [{ model: TaskComment, as: "comments" }, "created_at", "ASC"],
        [{ model: TaskAttachment, as: "attachments" }, "created_at", "DESC"],
      ],
    });

    if (!task) {
      const error = new Error(`Task with ID '${taskId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    return task;
  },

  "update-Task": async (taskId, updateData) => {
    const task = await Task.findByPk(taskId);
    if (!task) {
      const error = new Error(`Task with ID '${taskId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const allowedFields = [
      "title",
      "description",
      "coverImage",
      "status",
      "priority",
      "dueDate",
      "dueDateLabel",
      "assigneeId",
      "completed",
    ];

    const fieldsToUpdate = {};
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        fieldsToUpdate[field] = updateData[field];
      }
    }

    if (fieldsToUpdate.status) {
      const validStatuses = ["todo", "in-progress", "completed"];
      if (!validStatuses.includes(fieldsToUpdate.status)) {
        const error = new Error(`Invalid status '${fieldsToUpdate.status}'`);
        error.statusCode = 400;
        throw error;
      }

      if (fieldsToUpdate.status === "completed") {
        fieldsToUpdate.completed = true;
      } else if (fieldsToUpdate.completed === undefined && task.status === "completed") {
        fieldsToUpdate.completed = false;
      }
    }

    if (fieldsToUpdate.assigneeId) {
      const user = await User.findByPk(fieldsToUpdate.assigneeId);
      if (!user) {
        const error = new Error(`Assignee with ID '${fieldsToUpdate.assigneeId}' not found`);
        error.statusCode = 404;
        throw error;
      }
    }

    await task.update(fieldsToUpdate);
    return await taskService["read-TaskDetail"](taskId);
  },

  "update-TaskReorder": async ({ taskId, targetStatus, targetIndex = 0 }) => {
    const t = await db.transaction();
    try {
      const task = await Task.findByPk(taskId, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!task) {
        const error = new Error(`Task with ID '${taskId}' not found`);
        error.statusCode = 404;
        throw error;
      }

      const validStatuses = ["todo", "in-progress", "completed"];
      const newStatus = validStatuses.includes(targetStatus) ? targetStatus : task.status;
      const isStatusChanged = newStatus !== task.status;
      const oldStatus = task.status;
      const oldIndex = task.orderIndex;
      const newIndex = Math.max(0, parseInt(targetIndex, 10) || 0);

      if (isStatusChanged) {
        // Shift old column items down to close gap
        await Task.decrement("order_index", {
          by: 1,
          where: {
            workspaceId: task.workspaceId,
            status: oldStatus,
            orderIndex: { [Op.gt]: oldIndex },
          },
          transaction: t,
        });

        // Shift new column items up to make room
        await Task.increment("order_index", {
          by: 1,
          where: {
            workspaceId: task.workspaceId,
            status: newStatus,
            orderIndex: { [Op.gte]: newIndex },
          },
          transaction: t,
        });

        const isCompleted = newStatus === "completed";
        await task.update(
          {
            status: newStatus,
            orderIndex: newIndex,
            completed: isCompleted,
          },
          { transaction: t }
        );
      } else if (oldIndex !== newIndex) {
        if (newIndex > oldIndex) {
          // Moved down: decrement intermediate tasks
          await Task.decrement("order_index", {
            by: 1,
            where: {
              workspaceId: task.workspaceId,
              status: task.status,
              orderIndex: { [Op.gt]: oldIndex, [Op.lte]: newIndex },
            },
            transaction: t,
          });
        } else {
          // Moved up: increment intermediate tasks
          await Task.increment("order_index", {
            by: 1,
            where: {
              workspaceId: task.workspaceId,
              status: task.status,
              orderIndex: { [Op.gte]: newIndex, [Op.lt]: oldIndex },
            },
            transaction: t,
          });
        }

        await task.update({ orderIndex: newIndex }, { transaction: t });
      }

      await t.commit();
      return await taskService["read-TaskDetail"](taskId);
    } catch (err) {
      await t.rollback();
      throw err;
    }
  },

  "delete-Task": async (taskId) => {
    const task = await Task.findByPk(taskId);
    if (!task) {
      const error = new Error(`Task with ID '${taskId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    await task.destroy();
    return { success: true, message: `Task '${task.title}' deleted successfully` };
  },

  "create-TaskComment": async ({ taskId, userId, content }) => {
    if (!content || !content.trim()) {
      const error = new Error("Comment content is required");
      error.statusCode = 400;
      throw error;
    }

    const task = await Task.findByPk(taskId);
    if (!task) {
      const error = new Error(`Task with ID '${taskId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const comment = await TaskComment.create({
      taskId,
      userId,
      content: content.trim(),
    });

    return await TaskComment.findByPk(comment.id, {
      include: [
        {
          model: User,
          as: "author",
          attributes: ["id", "username", "name", "email", "avatar"],
        },
      ],
    });
  },

  "delete-TaskComment": async ({ commentId, userId, userRole }) => {
    const comment = await TaskComment.findByPk(commentId);
    if (!comment) {
      const error = new Error("Comment not found");
      error.statusCode = 404;
      throw error;
    }

    // Allow deletion if user is the comment author or super admin
    if (comment.userId !== userId && userRole !== "Super Admin") {
      const error = new Error("You are not authorized to delete this comment");
      error.statusCode = 403;
      throw error;
    }

    await comment.destroy();
    return { success: true, message: "Comment deleted successfully" };
  },

  "create-TaskAttachment": async ({ taskId, fileName, fileUrl, fileSize, fileType }) => {
    if (!fileName || !fileUrl) {
      const error = new Error("fileName and fileUrl are required");
      error.statusCode = 400;
      throw error;
    }

    const task = await Task.findByPk(taskId);
    if (!task) {
      const error = new Error(`Task with ID '${taskId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const attachment = await TaskAttachment.create({
      taskId,
      fileName,
      fileUrl,
      fileSize: fileSize || 0,
      fileType: fileType || "application/octet-stream",
    });

    return attachment;
  },

  "delete-TaskAttachment": async (attachmentId) => {
    const attachment = await TaskAttachment.findByPk(attachmentId);
    if (!attachment) {
      const error = new Error("Attachment not found");
      error.statusCode = 404;
      throw error;
    }

    await attachment.destroy();
    return { success: true, message: "Attachment deleted successfully" };
  },
};

module.exports = taskService;
