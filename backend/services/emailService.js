const nodemailer = require("nodemailer");

let cachedTransporter = null;
let cachedConfigKey = null;

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const STATUS_LABELS = {
  todo: "Open",
  "in-progress": "In Progress",
  "on-hold": "On Hold",
  completed: "Resolved",
};

const PRIORITY_LABELS = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

const TYPE_LABELS = {
  incident: "Incident",
  "service-request": "Service Request",
  change: "Change",
  task: "Task",
};

function getSmtpConfig() {
  const host = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
  const port = Number(process.env.SMTP_PORT) || 465;
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? String(process.env.SMTP_SECURE).toLowerCase() === "true"
      : port === 465;
  const user = (process.env.SMTP_USER || "").trim();
  const pass = (process.env.SMTP_PASS || "").trim();
  const from = (process.env.SMTP_FROM || (user ? `Grove Service Desk <${user}>` : "")).trim();

  return { host, port, secure, user, pass, from };
}

function getTransporter() {
  const cfg = getSmtpConfig();
  const key = `${cfg.host}:${cfg.port}:${cfg.secure}:${cfg.user}:${cfg.pass ? "set" : "empty"}`;
  if (cachedTransporter && cachedConfigKey === key) {
    return cachedTransporter;
  }

  cachedTransporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
  });
  cachedConfigKey = key;
  return cachedTransporter;
}

const emailService = {
  "is-SmtpConfigured": () => {
    const cfg = getSmtpConfig();
    return Boolean(cfg.host && cfg.user && cfg.pass);
  },

  "set-CustomTransporter": (customTransporter) => {
    cachedTransporter = customTransporter;
    cachedConfigKey = "__custom__";
  },

  "reset-Transporter": () => {
    cachedTransporter = null;
    cachedConfigKey = null;
  },

  "build-TicketAssignedTemplate": ({
    ticket = {},
    assignee = {},
    assignedBy = null,
    appUrl = process.env.FRONTEND_URL || "http://localhost:5173",
  }) => {
    const ticketNumber = ticket.ticketNumber || `REQ-${String(ticket.id || "").slice(0, 6).toUpperCase()}`;
    const title = ticket.title || "Untitled Ticket";
    const statusLabel = STATUS_LABELS[ticket.status] || ticket.status || "Open";
    const priorityLabel = PRIORITY_LABELS[ticket.priority] || ticket.priority || "Medium";
    const typeLabel = TYPE_LABELS[ticket.ticketType] || ticket.ticketType || "Task";
    const category = ticket.category || "General";
    const workspaceName = ticket.workspace?.name || "Grove Workspace";
    const requester = ticket.requesterName
      ? `${ticket.requesterName}${ticket.requesterEmail ? ` (${ticket.requesterEmail})` : ""}`
      : "-";
    const slaText = ticket.slaDueAt
      ? new Date(ticket.slaDueAt).toLocaleString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : ticket.dueDateLabel || ticket.dueDate || "-";
    const assignedByName = assignedBy?.name || assignedBy?.username || "Grove Admin";
    const descriptionRaw = String(ticket.description || "").trim();
    const descriptionExcerpt = descriptionRaw
      ? descriptionRaw.length > 400
        ? `${descriptionRaw.slice(0, 400)}...`
        : descriptionRaw
      : "No additional description provided.";
    const cleanBaseUrl = String(appUrl).replace(/\/+$/, "");
    const ticketUrl = `${cleanBaseUrl}/admin/workspace?workspaceId=${encodeURIComponent(ticket.workspaceId || "")}&ticketId=${encodeURIComponent(ticket.id || "")}`;

    const subject = `[#${ticketNumber}] Assigned to you: ${title}`;

    const text = [
      `Hello ${assignee.name || assignee.username || "Team Member"},`,
      "",
      `A ticket has been assigned to you by ${assignedByName}.`,
      "",
      `Ticket ID: #${ticketNumber}`,
      `Subject: ${title}`,
      `Type: ${typeLabel}`,
      `Status: ${statusLabel}`,
      `Priority: ${priorityLabel}`,
      `Category: ${category}`,
      `Workspace: ${workspaceName}`,
      `Requester: ${requester}`,
      `SLA Due: ${slaText}`,
      "",
      `Description:`,
      descriptionExcerpt,
      "",
      `Open Service Desk: ${ticketUrl}`,
    ].join("\n");

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:24px;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#18181b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e4e4e7;border-radius:16px;overflow:hidden;">
    <tr>
      <td style="padding:24px 28px;background-color:#0f2f24;color:#ffffff;">
        <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#a3e635;font-weight:700;">Grove Service Desk</div>
        <h1 style="margin:8px 0 0;font-size:20px;line-height:1.3;font-weight:700;color:#ffffff;">Ticket Assigned to You</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 28px;">
        <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#3f3f46;">
          Hello <strong>${escapeHtml(assignee.name || assignee.username || "Team Member")}</strong>,
          a ticket has been assigned to you by <strong>${escapeHtml(assignedByName)}</strong>.
        </p>

        <div style="margin:0 0 20px;padding:16px;border:1px solid #e4e4e7;border-left:4px solid #10b981;border-radius:10px;background-color:#fafafa;">
          <div style="font-family:monospace;font-size:12px;font-weight:700;color:#52525b;">#${escapeHtml(ticketNumber)} &bull; ${escapeHtml(typeLabel)}</div>
          <div style="margin-top:6px;font-size:16px;font-weight:700;color:#09090b;">${escapeHtml(title)}</div>
        </div>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:13px;margin-bottom:20px;">
          <tr>
            <td style="padding:8px 0;border-bottom:1px solid #f4f4f5;color:#71717a;width:130px;">Status</td>
            <td style="padding:8px 0;border-bottom:1px solid #f4f4f5;font-weight:600;color:#18181b;">${escapeHtml(statusLabel)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;border-bottom:1px solid #f4f4f5;color:#71717a;">Priority</td>
            <td style="padding:8px 0;border-bottom:1px solid #f4f4f5;font-weight:600;color:#18181b;">${escapeHtml(priorityLabel)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;border-bottom:1px solid #f4f4f5;color:#71717a;">Category</td>
            <td style="padding:8px 0;border-bottom:1px solid #f4f4f5;color:#18181b;">${escapeHtml(category)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;border-bottom:1px solid #f4f4f5;color:#71717a;">Workspace</td>
            <td style="padding:8px 0;border-bottom:1px solid #f4f4f5;color:#18181b;">${escapeHtml(workspaceName)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;border-bottom:1px solid #f4f4f5;color:#71717a;">Requester</td>
            <td style="padding:8px 0;border-bottom:1px solid #f4f4f5;color:#18181b;">${escapeHtml(requester)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;border-bottom:1px solid #f4f4f5;color:#71717a;">SLA Due</td>
            <td style="padding:8px 0;border-bottom:1px solid #f4f4f5;color:#18181b;">${escapeHtml(slaText)}</td>
          </tr>
        </table>

        <div style="margin-bottom:24px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#71717a;margin-bottom:6px;">Description</div>
          <p style="margin:0;font-size:13px;line-height:1.6;color:#3f3f46;white-space:pre-line;">${escapeHtml(descriptionExcerpt)}</p>
        </div>

        <a href="${escapeHtml(ticketUrl)}" style="display:inline-block;padding:12px 22px;background-color:#0f2f24;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;border-radius:999px;">
          Open Ticket Board
        </a>
      </td>
    </tr>
    <tr>
      <td style="padding:16px 28px;background-color:#fafafa;border-top:1px solid #e4e4e7;font-size:11px;color:#71717a;">
        Automated notification from Grove Service Desk. Please do not reply directly to this message.
      </td>
    </tr>
  </table>
</body>
</html>`;

    return { subject, text, html };
  },

  "send-Mail": async ({ to, subject, text, html }) => {
    if (!to || !String(to).includes("@")) {
      return { sent: false, reason: "invalid_recipient" };
    }

    const usingCustom = cachedConfigKey === "__custom__" && cachedTransporter;
    if (!usingCustom && !emailService["is-SmtpConfigured"]()) {
      console.warn(
        `[EmailService] Skipped email to '${to}' (${subject}): SMTP_HOST/SMTP_USER/SMTP_PASS not configured.`
      );
      return { sent: false, reason: "smtp_not_configured" };
    }

    try {
      const cfg = getSmtpConfig();
      const transporter = usingCustom ? cachedTransporter : getTransporter();
      const info = await transporter.sendMail({
        from: cfg.from || "Grove Service Desk <no-reply@localhost>",
        to: String(to).trim(),
        subject,
        text,
        html,
      });
      return { sent: true, messageId: info?.messageId || null };
    } catch (err) {
      console.error(`[EmailService] Failed sending email to '${to}':`, err.message);
      return { sent: false, reason: "send_failed", error: err.message };
    }
  },

  "send-TicketAssignedEmail": async ({ ticket, assignee, assignedBy = null }) => {
    if (!assignee || !assignee.email) {
      return { sent: false, reason: "missing_assignee_email" };
    }
    const { subject, text, html } = emailService["build-TicketAssignedTemplate"]({
      ticket,
      assignee,
      assignedBy,
    });
    return await emailService["send-Mail"]({
      to: assignee.email,
      subject,
      text,
      html,
    });
  },
};

module.exports = emailService;
