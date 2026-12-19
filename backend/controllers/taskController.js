const taskService = require("../services/taskService");
const { responseHelper } = require("../helpers");

const taskController = {
  "read-TaskList": async (req, res, next) => {
    try {
      const {
        workspaceId,
        status,
        priority,
        ticketType,
        category,
        assigneeId,
        search,
        groupByStatus,
        archived,
      } = req.query;

      const result = await taskService["read-TaskList"]({
        workspaceId,
        status,
        priority,
        ticketType,
        category,
        assigneeId,
        search,
        groupByStatus: groupByStatus === "true",
        archived,
      });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Tasks retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "create-Task": async (req, res, next) => {
    try {
      const {
        workspaceId,
        title,
        description,
        coverImage,
        status,
        priority,
        ticketType,
        category,
        requesterName,
        requesterEmail,
        slaDueAt,
        dueDate,
        dueDateLabel,
        assigneeId,
        completed,
        onHoldReason,
        onHoldUntil,
        onHoldNextStatus,
      } = req.body;

      const newTask = await taskService["create-Task"]({
        workspaceId,
        title,
        description,
        coverImage,
        status,
        priority,
        ticketType,
        category,
        requesterName,
        requesterEmail,
        slaDueAt,
        dueDate,
        dueDateLabel,
        assigneeId,
        completed,
        onHoldReason,
        onHoldUntil,
        onHoldNextStatus,
        assignedBy: req.user || null,
      });

      res
        .status(201)
        .json(
          responseHelper["format-SuccessResponse"](
            newTask,
            "Task created successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-TaskDetail": async (req, res, next) => {
    try {
      const { id } = req.params;
      const task = await taskService["read-TaskDetail"](id);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            task,
            "Task details retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "update-Task": async (req, res, next) => {
    try {
      const { id } = req.params;
      const updatedTask = await taskService["update-Task"](id, {
        ...req.body,
        assignedBy: req.user || null,
      });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            updatedTask,
            "Task updated successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "update-TaskReorder": async (req, res, next) => {
    try {
      const { id } = req.params;
      const {
        targetStatus,
        targetIndex,
        onHoldReason,
        onHoldUntil,
        onHoldNextStatus,
      } = req.body;

      const reorderedTask = await taskService["update-TaskReorder"]({
        taskId: id,
        targetStatus,
        targetIndex,
        onHoldReason,
        onHoldUntil,
        onHoldNextStatus,
      });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            reorderedTask,
            "Task reordered successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "delete-Task": async (req, res, next) => {
    try {
      const { id } = req.params;
      const result = await taskService["delete-Task"](id);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Task deleted successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "create-TaskComment": async (req, res, next) => {
    try {
      const { id: taskId } = req.params;
      const { content } = req.body;
      const userId = req.user.id;

      const comment = await taskService["create-TaskComment"]({
        taskId,
        userId,
        content,
      });

      res
        .status(201)
        .json(
          responseHelper["format-SuccessResponse"](
            comment,
            "Comment added successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "delete-TaskComment": async (req, res, next) => {
    try {
      const { commentId } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      const result = await taskService["delete-TaskComment"]({
        commentId,
        userId,
        userRole,
      });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Comment deleted successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "create-TaskAttachment": async (req, res, next) => {
    try {
      const { id: taskId } = req.params;
      const { fileName, fileUrl, fileSize, fileType } = req.body;

      const attachment = await taskService["create-TaskAttachment"]({
        taskId,
        fileName,
        fileUrl,
        fileSize,
        fileType,
      });

      res
        .status(201)
        .json(
          responseHelper["format-SuccessResponse"](
            attachment,
            "Attachment added successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "delete-TaskAttachment": async (req, res, next) => {
    try {
      const { attachmentId } = req.params;
      const result = await taskService["delete-TaskAttachment"](attachmentId);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Attachment deleted successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },
};

module.exports = taskController;
