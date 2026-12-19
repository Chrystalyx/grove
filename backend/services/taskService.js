const { Op } = require("sequelize");
const { db, Task, TaskComment, TaskAttachment, Workspace, User } = require("../models");
const { queryHelper } = require("../helpers");
const emailService = require("./emailService");

const VALID_STATUSES = ["todo", "in-progress", "on-hold", "completed"];
const VALID_RESUME_STATUSES = ["todo", "in-progress", "completed"];
const VALID_PRIORITIES = ["low", "medium", "high", "urgent"];
const VALID_TICKET_TYPES = ["incident", "service-request", "change", "task"];

function validateOnHoldFields({ onHoldReason, onHoldUntil, onHoldNextStatus }) {
  const cleanReason = String(onHoldReason || "").trim();
  if (!cleanReason) {
    const error = new Error("An on-hold reason is required when setting status to On Hold");
    error.statusCode = 400;
    throw error;
  }

  if (!onHoldUntil) {
    const error = new Error("An on-hold expiry date/time (onHoldUntil) is required");
    error.statusCode = 400;
    throw error;
  }

  const untilDate = new Date(onHoldUntil);
  if (Number.isNaN(untilDate.getTime())) {
    const error = new Error("Invalid onHoldUntil date/time value");
    error.statusCode = 400;
    throw error;
  }

  if (untilDate.getTime() <= Date.now()) {
    const error = new Error("onHoldUntil must be a future date and time");
    error.statusCode = 400;
    throw error;
  }

  if (!VALID_RESUME_STATUSES.includes(onHoldNextStatus)) {
    const error = new Error(
      "onHoldNextStatus is required and must be one of: todo, in-progress, completed"
    );
    error.statusCode = 400;
    throw error;
  }

  return {
    onHoldReason: cleanReason,
    onHoldUntil: untilDate,
    onHoldNextStatus,
  };
}

async function generateTicketNumber(workspaceId) {
  const count = await Task.count({
    where: { workspaceId },
    paranoid: false,
  });
  return `REQ-${String(count + 1).padStart(4, "0")}`;
}

function notifyAssigneeAsync(detail, assignedBy) {
  if (!detail?.assignee?.email) return;
  emailService["send-TicketAssignedEmail"]({
    ticket: detail,
    assignee: detail.assignee,
    assignedBy,
  }).catch((err) => {
    console.error("[TaskService] Async assignment email error:", err.message);
  });
}

const taskService = {
  "read-TaskList": async ({
    workspaceId = null,
    status = null,
    priority = null,
    ticketType = null,
    category = null,
    assigneeId = null,
    search = "",
    groupByStatus = false,
    archived = "all",
  }) => {
    const where = {};

    if (workspaceId) where.workspaceId = workspaceId;
    if (status && status !== "all") where.status = status;
    if (priority && priority !== "all") where.priority = priority;
    if (ticketType && ticketType !== "all") where.ticketType = ticketType;
    if (category && category !== "all") where.category = category;
    if (assigneeId) where.assigneeId = assigneeId;
    if (archived === "true" || archived === true) {
      where.archivedAt = { [Op.ne]: null };
    } else if (archived === "false" || archived === false) {
      where.archivedAt = null;
    }

    if (search && search.trim()) {
      const searchFilter = queryHelper["build-SearchFilter"](search, [
        "title",
        "description",
        "ticketNumber",
        "requesterName",
        "requesterEmail",
        "category",
      ]);
      Object.assign(where, searchFilter);
    }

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
          attributes: ["id", "username", "name", "email", "avatar"],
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
      ticketNumber: t.ticketNumber || `REQ-${String(t.id).slice(0, 4).toUpperCase()}`,
      ticketType: t.ticketType || "task",
      category: t.category || "General",
      requesterName: t.requesterName || null,
      requesterEmail: t.requesterEmail || null,
      slaDueAt: t.slaDueAt || null,
      title: t.title,
      description: t.description,
      coverImage: t.coverImage,
      status: t.status,
      onHoldReason: t.onHoldReason || null,
      onHoldUntil: t.onHoldUntil || null,
      onHoldNextStatus: t.onHoldNextStatus || null,
      priority: t.priority,
      dueDate: t.dueDate,
      dueDateLabel: t.dueDateLabel,
      completed: t.completed,
      archivedAt: t.archivedAt || null,
      orderIndex: t.orderIndex,
      assignee: t.assignee
        ? {
            id: t.assignee.id,
            name: t.assignee.name,
            email: t.assignee.email,
            avatar: t.assignee.avatar,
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
        "on-hold": [],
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
    ticketType = "task",
    category = "General",
    requesterName = null,
    requesterEmail = null,
    slaDueAt = null,
    dueDate = null,
    dueDateLabel = null,
    assigneeId = null,
    completed = false,
    onHoldReason = null,
    onHoldUntil = null,
    onHoldNextStatus = null,
    assignedBy = null,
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

    const targetStatus = VALID_STATUSES.includes(status) ? status : "todo";
    const targetPriority = VALID_PRIORITIES.includes(priority) ? priority : "medium";
    const targetType = VALID_TICKET_TYPES.includes(ticketType) ? ticketType : "task";

    let holdFields = {
      onHoldReason: null,
      onHoldUntil: null,
      onHoldNextStatus: null,
    };

    if (targetStatus === "on-hold") {
      holdFields = validateOnHoldFields({ onHoldReason, onHoldUntil, onHoldNextStatus });
    }

    const maxOrderTask = await Task.findOne({
      where: { workspaceId, status: targetStatus },
      order: [["order_index", "DESC"]],
      attributes: ["orderIndex"],
    });

    const nextOrderIndex = maxOrderTask ? maxOrderTask.orderIndex + 1 : 0;
    const isCompleted = targetStatus === "completed" ? true : Boolean(completed);
    const archivedAt = targetStatus === "completed" ? new Date() : null;
    const ticketNumber = await generateTicketNumber(workspaceId);

    const task = await Task.create({
      workspaceId,
      ticketNumber,
      ticketType: targetType,
      category: category ? String(category).trim() : "General",
      requesterName: requesterName ? String(requesterName).trim() : null,
      requesterEmail: requesterEmail ? String(requesterEmail).trim() : null,
      slaDueAt: slaDueAt || null,
      title: title.trim(),
      description,
      coverImage,
      status: targetStatus,
      ...holdFields,
      priority: targetPriority,
      dueDate,
      dueDateLabel,
      assigneeId,
      completed: isCompleted,
      archivedAt,
      orderIndex: nextOrderIndex,
    });

    const detail = await taskService["read-TaskDetail"](task.id);
    if (assigneeId && detail.assignee?.email) {
      notifyAssigneeAsync(detail, assignedBy);
    }

    return detail;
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
          attributes: ["id", "username", "name", "email", "avatar"],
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

    const previousAssigneeId = task.assigneeId;
    const assignedBy = updateData.assignedBy || null;

    const allowedFields = [
      "title",
      "description",
      "coverImage",
      "status",
      "priority",
      "ticketType",
      "category",
      "requesterName",
      "requesterEmail",
      "slaDueAt",
      "dueDate",
      "dueDateLabel",
      "assigneeId",
      "completed",
      "onHoldReason",
      "onHoldUntil",
      "onHoldNextStatus",
    ];

    const fieldsToUpdate = {};
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        fieldsToUpdate[field] = updateData[field];
      }
    }

    const effectiveStatus = fieldsToUpdate.status || task.status;

    if (fieldsToUpdate.status) {
      if (!VALID_STATUSES.includes(fieldsToUpdate.status)) {
        const error = new Error(`Invalid status '${fieldsToUpdate.status}'`);
        error.statusCode = 400;
        throw error;
      }

      if (fieldsToUpdate.status === "completed") {
        fieldsToUpdate.completed = true;
        fieldsToUpdate.archivedAt = task.archivedAt || new Date();
      } else if (fieldsToUpdate.completed === undefined && task.status === "completed") {
        fieldsToUpdate.completed = false;
        fieldsToUpdate.archivedAt = null;
      } else if (fieldsToUpdate.status !== "completed" && task.archivedAt) {
        fieldsToUpdate.archivedAt = null;
      }
    }

    if (effectiveStatus === "on-hold" && (fieldsToUpdate.status === "on-hold" || fieldsToUpdate.onHoldReason !== undefined || fieldsToUpdate.onHoldUntil !== undefined || fieldsToUpdate.onHoldNextStatus !== undefined)) {
      const validatedHold = validateOnHoldFields({
        onHoldReason: fieldsToUpdate.onHoldReason ?? task.onHoldReason,
        onHoldUntil: fieldsToUpdate.onHoldUntil ?? task.onHoldUntil,
        onHoldNextStatus: fieldsToUpdate.onHoldNextStatus ?? task.onHoldNextStatus,
      });
      fieldsToUpdate.onHoldReason = validatedHold.onHoldReason;
      fieldsToUpdate.onHoldUntil = validatedHold.onHoldUntil;
      fieldsToUpdate.onHoldNextStatus = validatedHold.onHoldNextStatus;
    } else if (fieldsToUpdate.status && fieldsToUpdate.status !== "on-hold" && task.status === "on-hold") {
      fieldsToUpdate.onHoldReason = null;
      fieldsToUpdate.onHoldUntil = null;
      fieldsToUpdate.onHoldNextStatus = null;
    }

    if (fieldsToUpdate.priority && !VALID_PRIORITIES.includes(fieldsToUpdate.priority)) {
      const error = new Error(`Invalid priority '${fieldsToUpdate.priority}'`);
      error.statusCode = 400;
      throw error;
    }

    if (fieldsToUpdate.ticketType && !VALID_TICKET_TYPES.includes(fieldsToUpdate.ticketType)) {
      const error = new Error(`Invalid ticketType '${fieldsToUpdate.ticketType}'`);
      error.statusCode = 400;
      throw error;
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
    const detail = await taskService["read-TaskDetail"](taskId);

    const assigneeChanged =
      fieldsToUpdate.assigneeId !== undefined &&
      fieldsToUpdate.assigneeId !== null &&
      fieldsToUpdate.assigneeId !== previousAssigneeId;

    if (assigneeChanged && detail.assignee?.email) {
      notifyAssigneeAsync(detail, assignedBy);
    }

    return detail;
  },

  "update-TaskReorder": async ({
    taskId,
    targetStatus,
    targetIndex = 0,
    onHoldReason = undefined,
    onHoldUntil = undefined,
    onHoldNextStatus = undefined,
  }) => {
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

      const newStatus = VALID_STATUSES.includes(targetStatus) ? targetStatus : task.status;
      const isStatusChanged = newStatus !== task.status;
      const oldStatus = task.status;
      const oldIndex = task.orderIndex;
      const newIndex = Math.max(0, parseInt(targetIndex, 10) || 0);

      let holdUpdates = {};
      if (newStatus === "on-hold" && (isStatusChanged || onHoldReason !== undefined || onHoldUntil !== undefined || onHoldNextStatus !== undefined)) {
        holdUpdates = validateOnHoldFields({
          onHoldReason: onHoldReason ?? task.onHoldReason,
          onHoldUntil: onHoldUntil ?? task.onHoldUntil,
          onHoldNextStatus: onHoldNextStatus ?? task.onHoldNextStatus,
        });
      } else if (isStatusChanged && oldStatus === "on-hold") {
        holdUpdates = {
          onHoldReason: null,
          onHoldUntil: null,
          onHoldNextStatus: null,
        };
      }

      if (isStatusChanged) {
        await Task.decrement("order_index", {
          by: 1,
          where: {
            workspaceId: task.workspaceId,
            status: oldStatus,
            orderIndex: { [Op.gt]: oldIndex },
          },
          transaction: t,
        });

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
            archivedAt: isCompleted ? task.archivedAt || new Date() : null,
            ...holdUpdates,
          },
          { transaction: t }
        );
      } else if (oldIndex !== newIndex || Object.keys(holdUpdates).length > 0) {
        if (oldIndex !== newIndex) {
          if (newIndex > oldIndex) {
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
        }

        await task.update({ orderIndex: newIndex, ...holdUpdates }, { transaction: t });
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

  "delete-TaskComment": async (arg) => {
    const commentId = typeof arg === "object" && arg !== null ? arg.commentId : arg;
    const userId = typeof arg === "object" && arg !== null ? arg.userId : null;
    const userRole = typeof arg === "object" && arg !== null ? arg.userRole : null;

    const comment = await TaskComment.findByPk(commentId);
    if (!comment) {
      const error = new Error(`Comment with ID '${commentId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    if (userId && comment.userId !== userId && userRole !== "Super Admin") {
      const error = new Error(
        "Forbidden: Only the comment author or Super Admin can delete this comment"
      );
      error.statusCode = 403;
      throw error;
    }

    await comment.destroy();
    return { success: true, message: "Comment deleted successfully" };
  },

  "create-TaskAttachment": async ({
    taskId,
    fileName,
    fileUrl,
    fileSize = null,
    fileType = null,
  }) => {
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

    return await TaskAttachment.create({
      taskId,
      fileName,
      fileUrl,
      fileSize,
      fileType,
    });
  },

  "delete-TaskAttachment": async (attachmentId) => {
    const attachment = await TaskAttachment.findByPk(attachmentId);
    if (!attachment) {
      const error = new Error(`Attachment with ID '${attachmentId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    await attachment.destroy();
    return { success: true, message: "Attachment deleted successfully" };
  },
};

module.exports = taskService;
