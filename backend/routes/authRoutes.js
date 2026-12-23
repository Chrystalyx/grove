const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const recaptchaMiddleware = require("../middleware/recaptchaMiddleware");
const canvaService = require("../services/ai/canvaService");
const canvaMcpService = require("../services/ai/canvaMcpService");
const unsplashService = require("../services/ai/unsplashService");

// Public route: Login (protected by reCAPTCHA v3 when RECAPTCHA_SECRET_KEY is configured)
router.post(
  "/login",
  recaptchaMiddleware["verify-RecaptchaToken"]("admin_login"),
  authController["process-LoginUser"]
);

// Protected routes: Require valid JWT token
router.get(
  "/me",
  authMiddleware["authenticate-JwtToken"],
  authController["read-CurrentUser"]
);

router.post(
  "/logout",
  authMiddleware["authenticate-JwtToken"],
  authController["process-LogoutUser"]
);

router.put(
  "/password",
  authMiddleware["authenticate-JwtToken"],
  authController["update-UserPassword"]
);

// Canva Connect API OAuth 2.0 + PKCE test routes
router.get("/canva/connect", (req, res, next) => {
  try {
    const overrideScopes = req.query.scopes
      ? String(req.query.scopes)
          .split(/[\s,]+/)
          .filter(Boolean)
      : null;
    const { url } = canvaService.generateAuthUrl(overrideScopes);
    return res.redirect(url);
  } catch (err) {
    return next(err);
  }
});

router.get("/canva/callback", async (req, res) => {
  const { code, state, error, error_description } = req.query;
  if (error) {
    return res.status(400).json({
      success: false,
      error,
      message: error_description || "Otorisasi Canva dibatalkan atau gagal.",
    });
  }
  if (!code || !state) {
    return res.status(400).json({
      success: false,
      message: "Parameter code dan state wajib ada dari Canva OAuth callback.",
    });
  }

  try {
    const tokenRecord = await canvaService.exchangeCodeForToken(code, state);
    let user = null;
    try {
      user = await canvaService.getCurrentUser();
    } catch (userErr) {
      user = { warning: userErr.message };
    }

    return res.status(200).json({
      success: true,
      message: "Canva berhasil terhubung ke Grove Backend!",
      grantedScope: tokenRecord.scope,
      expiresAt: new Date(tokenRecord.expiresAt).toISOString(),
      canvaUser: user,
      nextTestUrl: "/api/auth/canva/status?include=designs",
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message,
    });
  }
});

router.get("/canva/status", async (req, res) => {
  const status = canvaService.getStatus();
  if (!status.connected) {
    return res.status(200).json({
      success: true,
      status,
      connectUrl: "/api/auth/canva/connect",
    });
  }

  try {
    const user = await canvaService.getCurrentUser();
    const extra = {};
    const include = String(req.query.include || "").toLowerCase();
    if (include.includes("designs")) {
      extra.designs = await canvaService.listDesigns({ limit: 5 });
    }
    if (include.includes("templates")) {
      try {
        extra.brandTemplates = await canvaService.listBrandTemplates({ limit: 5 });
      } catch (tplErr) {
        extra.brandTemplatesError = tplErr.message;
      }
    }

    return res.status(200).json({
      success: true,
      status: canvaService.getStatus(),
      canvaUser: user,
      ...extra,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      status,
      message: err.message,
    });
  }
});

router.post("/canva/disconnect", (req, res) => {
  canvaService.clearStoredTokens();
  return res.status(200).json({
    success: true,
    message: "Token Canva berhasil dihapus.",
  });
});

router.get("/canva/mcp/status", async (req, res) => {
  const mcpConfig = canvaMcpService.getMcpConfig();
  const unsplashConfig = unsplashService.getUnsplashConfig();
  let mcpTools = null;
  let mcpError = null;

  if (mcpConfig.configured && String(req.query.probe || "") === "1") {
    try {
      mcpTools = await canvaMcpService.listMcpTools();
    } catch (err) {
      mcpError = err.message;
    }
  }

  return res.status(200).json({
    success: true,
    unsplash: { configured: unsplashConfig.configured },
    canvaMcp: mcpConfig,
    mcpTools,
    mcpError,
    probeHint: "Tambahkan ?probe=1 untuk menguji koneksi live ke Canva MCP server.",
  });
});

module.exports = router;
