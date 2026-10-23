const path = require("path");
const fs = require("fs");
const { Op } = require("sequelize");
const { db, User, Task, WorkspaceMember, Workspace } = require("../models");
const { queryHelper, passwordHelper } = require("../helpers");

const userService = {
  "read-UserKpi": async () => {
    const users = await User.findAll({
      attributes: ["status"],
    });

    let totalUsersCount = users.length;
    let activeCount = 0;
    let inactiveCount = 0;
    let suspendedCount = 0;

    users.forEach((u) => {
      if (u.status === "active") activeCount++;
      else if (u.status === "inactive") inactiveCount++;
      else if (u.status === "suspended") suspendedCount++;
    });

    return {
      totalUsersCount,
      activeCount,
      inactiveCount,
      suspendedCount,
    };
  },

  "read-UserList": async ({
    page = 1,
    limit = 10,
    role = "all",
    status = "all",
    search = "",
  }) => {
    const pagination = queryHelper["extract-PaginationParams"]({ page, limit });
    const where = {};

    if (role && role !== "all") {
      where.role = role;
    }

    if (status && status !== "all") {
      where.status = status;
    }

    if (search && search.trim()) {
      const searchFilter = queryHelper["build-SearchFilter"](search, [
        "username",
        "name",
        "email",
      ]);
      Object.assign(where, searchFilter);
    }

    const { count, rows: users } = await User.findAndCountAll({
      where,
      limit: pagination.limit,
      offset: pagination.offset,
      order: [["created_at", "DESC"]],
      attributes: { exclude: ["password"] },
    });

    return {
      data: users,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        totalItems: count,
        totalPages: Math.ceil(count / pagination.limit),
      },
    };
  },

  "create-User": async ({
    username,
    name,
    email,
    password,
    role = "Frontend Developer",
    status = "active",
    avatar = null,
  }) => {
    if (!username || !name || !email || !password) {
      const error = new Error("Username, full name, email, and password are required");
      error.statusCode = 400;
      throw error;
    }

    const cleanUsername = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();

    // Check unique username and email
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [{ username: cleanUsername }, { email: cleanEmail }],
      },
    });

    if (existingUser) {
      const isEmail = existingUser.email === cleanEmail;
      const error = new Error(
        isEmail ? "Email is already registered" : "Username is already taken"
      );
      error.statusCode = 409;
      throw error;
    }

    if (password.length < 8) {
      const error = new Error("Password must be at least 8 characters long");
      error.statusCode = 400;
      throw error;
    }

    const hashedPassword = await passwordHelper["hash-UserPassword"](password);
    const joinedDate = new Date().toISOString().slice(0, 10);

    const newUser = await User.create({
      username: cleanUsername,
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      avatar,
      role,
      status,
      joinedDate,
    });

    return await userService["read-UserDetail"](newUser.id);
  },

  "read-UserDetail": async (userId) => {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ["password"] },
      include: [
        {
          model: Task,
          as: "assignedTasks",
          attributes: ["id", "title", "status", "priority", "dueDate", "workspaceId"],
          limit: 10,
          order: [["created_at", "DESC"]],
        },
        {
          model: WorkspaceMember,
          as: "workspaceMemberships",
          include: [
            {
              model: Workspace,
              as: "workspace",
              attributes: ["id", "name", "category", "plan"],
            },
          ],
        },
      ],
    });

    if (!user) {
      const error = new Error(`User with ID '${userId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    return user;
  },

  "update-User": async (userId, updateData) => {
    const user = await User.findByPk(userId);
    if (!user) {
      const error = new Error(`User with ID '${userId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const allowedFields = [
      "username",
      "name",
      "email",
      "password",
      "role",
      "status",
      "avatar",
    ];

    const fieldsToUpdate = {};
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        fieldsToUpdate[field] = updateData[field];
      }
    }

    // Check unique constraints if updating email or username
    if (fieldsToUpdate.email || fieldsToUpdate.username) {
      const conflictWhere = {
        id: { [Op.ne]: userId },
        [Op.or]: [],
      };

      if (fieldsToUpdate.email) {
        conflictWhere[Op.or].push({ email: fieldsToUpdate.email.trim().toLowerCase() });
      }
      if (fieldsToUpdate.username) {
        conflictWhere[Op.or].push({ username: fieldsToUpdate.username.trim().toLowerCase() });
      }

      const conflictUser = await User.findOne({ where: conflictWhere });
      if (conflictUser) {
        const isEmail = conflictUser.email === fieldsToUpdate.email?.trim().toLowerCase();
        const error = new Error(
          isEmail ? "Email is already in use by another user" : "Username is already in use"
        );
        error.statusCode = 409;
        throw error;
      }
    }

    if (fieldsToUpdate.password) {
      if (fieldsToUpdate.password.length < 8) {
        const error = new Error("New password must be at least 8 characters long");
        error.statusCode = 400;
        throw error;
      }
      fieldsToUpdate.password = await passwordHelper["hash-UserPassword"](
        fieldsToUpdate.password
      );
    }

    // Handle avatar base64 upload
    if (fieldsToUpdate.avatar) {
      if (fieldsToUpdate.avatar.startsWith("data:image/")) {
        const matches = fieldsToUpdate.avatar.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
        if (matches) {
          const rawExt = matches[1].toLowerCase();
          const ext = rawExt === "jpeg" ? "jpg" : rawExt;
          const buffer = Buffer.from(matches[2], "base64");
          const uploadsDir = path.join(__dirname, "../uploads/avatars");
          if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir, { recursive: true });
          }
          const fileName = `avatar-${userId}-${Date.now()}.${ext}`;
          const filePath = path.join(uploadsDir, fileName);
          fs.writeFileSync(filePath, buffer);
          const PORT = process.env.PORT || 5000;
          const SERVER_URL = process.env.SERVER_URL || `http://localhost:${PORT}`;
          fieldsToUpdate.avatar = `${SERVER_URL}/uploads/avatars/${fileName}`;
        }
      }
    } else if (fieldsToUpdate.avatar === "") {
      fieldsToUpdate.avatar = null;
    }

    await user.update(fieldsToUpdate);
    return await userService["read-UserDetail"](userId);
  },

  "delete-User": async ({ userId, requesterId }) => {
    // Prevent self-deletion of authenticated administrator
    if (userId === requesterId) {
      const error = new Error("You cannot delete your own administrative account");
      error.statusCode = 400;
      throw error;
    }

    const user = await User.findByPk(userId);
    if (!user) {
      const error = new Error(`User with ID '${userId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    await user.destroy();
    return { success: true, message: `User '${user.name}' deleted successfully` };
  },

  "update-UserPassword": async ({ userId, currentPassword, newPassword, confirmPassword }) => {
    if (!currentPassword || !newPassword) {
      const error = new Error("Current password and new password are required");
      error.statusCode = 400;
      throw error;
    }

    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      const error = new Error("New password and confirmation password do not match");
      error.statusCode = 400;
      throw error;
    }

    if (newPassword.length < 8) {
      const error = new Error("New password must be at least 8 characters long");
      error.statusCode = 400;
      throw error;
    }

    const user = await User.findByPk(userId);
    if (!user) {
      const error = new Error(`User with ID '${userId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const isMatch = await passwordHelper["compare-UserPassword"](
      currentPassword,
      user.password
    );
    if (!isMatch) {
      const error = new Error("Current password does not match");
      error.statusCode = 400;
      throw error;
    }

    const hashedPassword = await passwordHelper["hash-UserPassword"](newPassword);
    await user.update({ password: hashedPassword });

    return { success: true };
  },
};

module.exports = userService;
