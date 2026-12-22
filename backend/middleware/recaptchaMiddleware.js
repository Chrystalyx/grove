const { responseHelper } = require("../helpers");

let warnedMissingKey = false;

const recaptchaMiddleware = {
  /**
   * Verifies a Google reCAPTCHA v3 token against Google's siteverify API.
   * When RECAPTCHA_SECRET_KEY is not configured, logs a one-time notice and
   * allows requests through so local development and automated tests remain green.
   */
  "verify-RecaptchaToken": (expectedAction = "") => {
    return async (req, res, next) => {
      const secretKey = String(process.env.RECAPTCHA_SECRET_KEY || "").trim();
      if (!secretKey) {
        if (!warnedMissingKey) {
          warnedMissingKey = true;
          console.warn(
            "[reCAPTCHA] RECAPTCHA_SECRET_KEY is not set; skipping token verification."
          );
        }
        return next();
      }

      const token = String(
        req.body?.recaptchaToken || req.headers["x-recaptcha-token"] || ""
      ).trim();

      if (!token) {
        return res
          .status(403)
          .json(
            responseHelper["format-ErrorResponse"](
              "Security verification token is required. Please refresh and try again.",
              403
            )
          );
      }

      const minScoreRaw = Number(process.env.RECAPTCHA_MIN_SCORE);
      const minScore = Number.isFinite(minScoreRaw) ? minScoreRaw : 0.5;

      try {
        const params = new URLSearchParams({
          secret: secretKey,
          response: token,
        });
        if (req.ip) {
          params.append("remoteip", req.ip);
        }

        const verifyRes = await fetch(
          "https://www.google.com/recaptcha/api/siteverify",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
            },
            body: params.toString(),
          }
        );

        if (!verifyRes.ok) {
          return res
            .status(503)
            .json(
              responseHelper["format-ErrorResponse"](
                "Unable to verify security token right now. Please try again shortly.",
                503
              )
            );
        }

        const data = await verifyRes.json();

        if (!data.success) {
          return res
            .status(403)
            .json(
              responseHelper["format-ErrorResponse"](
                "Security verification failed. Please refresh and try again.",
                403
              )
            );
        }

        if (expectedAction && data.action && data.action !== expectedAction) {
          return res
            .status(403)
            .json(
              responseHelper["format-ErrorResponse"](
                "Security verification action mismatch.",
                403
              )
            );
        }

        const score = Number(data.score);
        if (Number.isFinite(score) && score < minScore) {
          return res
            .status(403)
            .json(
              responseHelper["format-ErrorResponse"](
                "Request blocked by automated abuse protection.",
                403
              )
            );
        }

        req.recaptcha = {
          score: Number.isFinite(score) ? score : null,
          action: data.action || null,
          hostname: data.hostname || null,
        };

        return next();
      } catch (err) {
        console.error("[reCAPTCHA] Verification request error:", err.message);
        return res
          .status(503)
          .json(
            responseHelper["format-ErrorResponse"](
              "Security verification service is temporarily unavailable.",
              503
            )
          );
      }
    };
  },
};

recaptchaMiddleware.verifyRecaptchaToken =
  recaptchaMiddleware["verify-RecaptchaToken"];

module.exports = recaptchaMiddleware;
