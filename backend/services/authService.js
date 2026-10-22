const { Op } = require("sequelize");
const { User } = require("../models");
const { passwordHelper, tokenHelper } = require("../helpers");

const authService = {
  "process-LoginUser": async ({ identifier, password }) => {
    if (!identifier || !password) {
      const error = new Error("Username or email and password are required");
      error.statusCode = 400;
      throw error;
    }

    const cleanIdentifier = identifier.trim();

    const user = await User.findOne({
      where: {
        [Op.or]: [
          { username: cleanIdentifier },
          { email: cleanIdentifier },
        ],
      },
    });

    // Uniform authentication failure response to prevent account enumeration
    if (!user) {
      const error = new Error("Invalid username or password");
      error.statusCode = 401;
      throw error;
    }

    if (user.status !== "active") {
      const error = new Error(`Account is currently ${user.status}. Contact administrator.`);
      error.statusCode = 403;
      throw error;
    }

    const isPasswordValid = await passwordHelper["compare-UserPassword"](
      password,
      user.password
    );

    if (!isPasswordValid) {
      const error = new Error("Invalid username or password");
      error.statusCode = 401;
      throw error;
    }

    await user.update({ lastActiveAt: new Date() });

    const tokenPayload = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };
    const accessToken = tokenHelper["generate-AccessToken"](tokenPayload);

    const userProfile = {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      role: user.role,
      department: user.department,
      status: user.status,
      joinedDate: user.joinedDate,
      lastActiveAt: user.lastActiveAt,
    };

    return {
      token: accessToken,
      tokenType: "Bearer",
      user: userProfile,
    };
  },

  "read-UserProfile": async (userId) => {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ["password"] },
    });

    if (!user) {
      const error = new Error("User profile not found");
      error.statusCode = 404;
      throw error;
    }

    return user;
  },

  "update-UserPassword": async ({ userId, currentPassword, newPassword }) => {
    if (!currentPassword || !newPassword) {
      const error = new Error("Current password and new password are required");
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
      const error = new Error("User not found");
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

module.exports = authService;
