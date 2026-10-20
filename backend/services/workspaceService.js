const { Op } = require("sequelize");
const { db, Workspace, WorkspaceMember, User, Task, Invoice, InvoiceItem } = require("../models");
const { queryHelper, invoiceHelper } = require("../helpers");

const workspaceService = {
  "create-Workspace": async ({
    name,
    description = null,
    category = "General",
    categoryColor = null,
    iconColor = null,
    ownerId = null,
    plan = "Pro",
    billingAmount = 52000000,
    members = [],
  }) => {
    if (!name || !name.trim()) {
      const error = new Error("Workspace name is required");
      error.statusCode = 400;
      throw error;
    }

    const t = await db.transaction();
    try {
      if (ownerId) {
        const ownerExists = await User.findByPk(ownerId, { transaction: t });
        if (!ownerExists) {
          const error = new Error(`Owner with ID '${ownerId}' does not exist`);
          error.statusCode = 404;
          throw error;
        }
      }

      const workspace = await Workspace.create(
        {
          name: name.trim(),
          description,
          category,
          categoryColor,
          iconColor,
          ownerId,
          plan,
          billingAmount,
        },
        { transaction: t }
      );

      // Register owner as workspace member with role 'owner'
      if (ownerId) {
        await WorkspaceMember.create(
          {
            workspaceId: workspace.id,
            userId: ownerId,
            role: "owner",
          },
          { transaction: t }
        );
      }

      // Add additional members avoiding duplicates
      for (const m of members) {
        if (m.userId && m.userId !== ownerId) {
          const memberUser = await User.findByPk(m.userId, { transaction: t });
          if (memberUser) {
            await WorkspaceMember.create(
              {
                workspaceId: workspace.id,
                userId: m.userId,
                role: m.role || "member",
              },
              { transaction: t }
            );
          }
        }
      }

      await t.commit();

      // Retrieve full workspace with generated invoice and members
      return await workspaceService["read-WorkspaceDetail"](workspace.id);
    } catch (err) {
      await t.rollback();
      throw err;
    }
  },

  "read-WorkspaceList": async ({ page = 1, limit = 10, search = "", category = null }) => {
    const pagination = queryHelper["extract-PaginationParams"]({ page, limit });
    const where = {};

    if (category) {
      where.category = category;
    }

    if (search && search.trim()) {
      const searchFilter = queryHelper["build-SearchFilter"](search, ["name", "description", "category"]);
      Object.assign(where, searchFilter);
    }

    const { count, rows: workspaces } = await Workspace.findAndCountAll({
      where,
      limit: pagination.limit,
      offset: pagination.offset,
      order: [["created_at", "DESC"]],
      include: [
        {
          model: User,
          as: "owner",
          attributes: ["id", "username", "name", "email", "avatar", "role"],
        },
        {
          model: WorkspaceMember,
          as: "memberships",
          include: [
            {
              model: User,
              as: "user",
              attributes: ["id", "username", "name", "email", "avatar", "department"],
            },
          ],
        },
      ],
    });

    // Populate task status metrics per workspace in a single round
    const workspaceIds = workspaces.map((w) => w.id);
    let taskMetricsMap = {};

    if (workspaceIds.length > 0) {
      const tasks = await Task.findAll({
        where: { workspaceId: { [Op.in]: workspaceIds } },
        attributes: ["id", "workspaceId", "status"],
      });

      tasks.forEach((task) => {
        if (!taskMetricsMap[task.workspaceId]) {
          taskMetricsMap[task.workspaceId] = {
            tasksCount: 0,
            inProgressCount: 0,
            completedCount: 0,
          };
        }
        taskMetricsMap[task.workspaceId].tasksCount += 1;
        if (task.status === "in_progress") {
          taskMetricsMap[task.workspaceId].inProgressCount += 1;
        } else if (task.status === "completed") {
          taskMetricsMap[task.workspaceId].completedCount += 1;
        }
      });
    }

    const data = workspaces.map((ws) => {
      const metrics = taskMetricsMap[ws.id] || {
        tasksCount: 0,
        inProgressCount: 0,
        completedCount: 0,
      };

      const membersList = (ws.memberships || []).map((m) => ({
        id: m.user ? m.user.id : m.userId,
        name: m.user ? m.user.name : "Unknown",
        email: m.user ? m.user.email : "",
        avatar: m.user ? m.user.avatar : null,
        role: m.role,
      }));

      return {
        id: ws.id,
        name: ws.name,
        description: ws.description,
        category: ws.category,
        categoryColor: ws.categoryColor,
        iconColor: ws.iconColor,
        plan: ws.plan,
        billingAmount: ws.billingAmount,
        owner: ws.owner,
        tasksCount: metrics.tasksCount,
        inProgressCount: metrics.inProgressCount,
        completedCount: metrics.completedCount,
        members: membersList,
        createdAt: ws.createdAt,
        updatedAt: ws.updatedAt,
      };
    });

    return {
      data,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        totalItems: count,
        totalPages: Math.ceil(count / pagination.limit),
      },
    };
  },

  "read-WorkspaceDetail": async (workspaceId) => {
    const workspace = await Workspace.findByPk(workspaceId, {
      include: [
        {
          model: User,
          as: "owner",
          attributes: ["id", "username", "name", "email", "avatar", "role"],
        },
        {
          model: WorkspaceMember,
          as: "memberships",
          include: [
            {
              model: User,
              as: "user",
              attributes: ["id", "username", "name", "email", "avatar", "department"],
            },
          ],
        },
        {
          model: Invoice,
          as: "invoices",
          include: [{ model: InvoiceItem, as: "items" }],
          order: [["created_at", "DESC"]],
        },
      ],
    });

    if (!workspace) {
      const error = new Error(`Workspace with ID '${workspaceId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const tasks = await Task.findAll({
      where: { workspaceId },
      attributes: ["id", "title", "status", "priority", "due_date", "assignee_id"],
      limit: 50,
      order: [["created_at", "DESC"]],
    });

    let inProgressCount = 0;
    let completedCount = 0;
    tasks.forEach((t) => {
      if (t.status === "in_progress") inProgressCount++;
      if (t.status === "completed") completedCount++;
    });

    const membersList = (workspace.memberships || []).map((m) => ({
      membershipId: m.id,
      id: m.user ? m.user.id : m.userId,
      name: m.user ? m.user.name : "Unknown",
      email: m.user ? m.user.email : "",
      avatar: m.user ? m.user.avatar : null,
      role: m.role,
    }));

    return {
      id: workspace.id,
      name: workspace.name,
      description: workspace.description,
      category: workspace.category,
      categoryColor: workspace.categoryColor,
      iconColor: workspace.iconColor,
      plan: workspace.plan,
      billingAmount: workspace.billingAmount,
      owner: workspace.owner,
      tasksCount: tasks.length,
      inProgressCount,
      completedCount,
      members: membersList,
      invoices: workspace.invoices || [],
      recentTasks: tasks,
      createdAt: workspace.createdAt,
      updatedAt: workspace.updatedAt,
    };
  },

  "update-Workspace": async (workspaceId, updateData) => {
    const workspace = await Workspace.findByPk(workspaceId);
    if (!workspace) {
      const error = new Error(`Workspace with ID '${workspaceId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const allowedFields = [
      "name",
      "description",
      "category",
      "categoryColor",
      "iconColor",
      "plan",
      "billingAmount",
      "ownerId",
    ];

    const fieldsToUpdate = {};
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        fieldsToUpdate[field] = updateData[field];
      }
    }

    if (fieldsToUpdate.ownerId) {
      const ownerExists = await User.findByPk(fieldsToUpdate.ownerId);
      if (!ownerExists) {
        const error = new Error(`Owner user with ID '${fieldsToUpdate.ownerId}' not found`);
        error.statusCode = 404;
        throw error;
      }
    }

    await workspace.update(fieldsToUpdate);
    return await workspaceService["read-WorkspaceDetail"](workspaceId);
  },

  "delete-Workspace": async (workspaceId) => {
    const workspace = await Workspace.findByPk(workspaceId);
    if (!workspace) {
      const error = new Error(`Workspace with ID '${workspaceId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    // Soft delete to maintain audit log and historical invoices
    await workspace.destroy();
    return { success: true, message: `Workspace '${workspace.name}' deleted successfully` };
  },

  "create-WorkspaceMember": async ({ workspaceId, userId, role = "member" }) => {
    if (!workspaceId || !userId) {
      const error = new Error("workspaceId and userId are required");
      error.statusCode = 400;
      throw error;
    }

    const workspace = await Workspace.findByPk(workspaceId);
    if (!workspace) {
      const error = new Error(`Workspace with ID '${workspaceId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const user = await User.findByPk(userId);
    if (!user) {
      const error = new Error(`User with ID '${userId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const [member, created] = await WorkspaceMember.findOrCreate({
      where: { workspaceId, userId },
      defaults: { role },
    });

    if (!created && member.role !== role) {
      await member.update({ role });
    }

    return {
      success: true,
      membership: member,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: member.role,
      },
    };
  },

  "delete-WorkspaceMember": async ({ workspaceId, userId }) => {
    const member = await WorkspaceMember.findOne({
      where: { workspaceId, userId },
    });

    if (!member) {
      const error = new Error("Workspace membership not found");
      error.statusCode = 404;
      throw error;
    }

    await member.destroy();
    return { success: true, message: "Member removed from workspace" };
  },
};

module.exports = workspaceService;
