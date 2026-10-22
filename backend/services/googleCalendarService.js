const { google } = require("googleapis");
const { CalendarEvent, UserGoogleCalendar, User } = require("../models");

/**
 * Creates an authorized OAuth2 client using server environment variables.
 */
function createOAuth2Client() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri =
    process.env.GOOGLE_REDIRECT_URI ||
    "http://localhost:5000/api/admin/calendar/google/callback";

  if (!clientId || !clientSecret) {
    const error = new Error(
      "Google Calendar API is not configured. Please define GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in backend/.env"
    );
    error.statusCode = 503;
    throw error;
  }

  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

/**
 * Configures OAuth2 client with saved user tokens, refreshing if necessary.
 */
async function getAuthorizedClientForUser(userId) {
  const integration = await UserGoogleCalendar.findOne({
    where: { userId, syncEnabled: true },
  });

  if (!integration) {
    return null;
  }

  const oauth2Client = createOAuth2Client();
  oauth2Client.setCredentials({
    access_token: integration.accessToken,
    refresh_token: integration.refreshToken,
    expiry_date: integration.tokenExpiry ? Number(integration.tokenExpiry) : null,
  });

  // Listen to token refresh events and persist updated tokens
  oauth2Client.on("tokens", async (tokens) => {
    const updatePayload = {
      accessToken: tokens.access_token,
      tokenExpiry: tokens.expiry_date,
    };
    if (tokens.refresh_token) {
      updatePayload.refreshToken = tokens.refresh_token;
    }
    await integration.update(updatePayload);
  });

  return { oauth2Client, integration };
}

const googleCalendarService = {
  /**
   * Generates Google OAuth 2.0 authorization URL for calendar scopes.
   */
  "get-AuthUrl": async (userId) => {
    const oauth2Client = createOAuth2Client();

    const scopes = [
      "https://www.googleapis.com/auth/calendar",
      "https://www.googleapis.com/auth/calendar.events",
      "https://www.googleapis.com/auth/userinfo.email",
      "https://www.googleapis.com/auth/userinfo.profile",
    ];

    const state = JSON.stringify({ userId, timestamp: Date.now() });

    const authUrl = oauth2Client.generateAuthUrl({
      access_type: "offline",
      scope: scopes,
      include_granted_scopes: true,
      prompt: "consent",
      state,
    });

    return { authUrl };
  },

  /**
   * Handles Google OAuth redirect callback, stores tokens, and triggers initial sync.
   */
  "handle-OAuthCallback": async ({ code, state }) => {
    if (!code) {
      const error = new Error("Missing authorization code from Google redirect");
      error.statusCode = 400;
      throw error;
    }

    let parsedState = {};
    try {
      parsedState = JSON.parse(state || "{}");
    } catch (_) {
      parsedState = {};
    }

    const userId = parsedState.userId;
    if (!userId) {
      const error = new Error("Invalid or expired OAuth state parameter");
      error.statusCode = 400;
      throw error;
    }

    const oauth2Client = createOAuth2Client();
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // Fetch user profile email
    const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
    const { data: profile } = await oauth2.userinfo.get();
    const googleEmail = profile.email || "user@gmail.com";

    // Upsert UserGoogleCalendar
    let integration = await UserGoogleCalendar.findOne({ where: { userId } });
    if (integration) {
      await integration.update({
        googleEmail,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token || integration.refreshToken,
        tokenExpiry: tokens.expiry_date,
        syncEnabled: true,
        lastSyncedAt: new Date(),
      });
    } else {
      integration = await UserGoogleCalendar.create({
        userId,
        googleEmail,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        tokenExpiry: tokens.expiry_date,
        calendarId: "primary",
        syncEnabled: true,
        lastSyncedAt: new Date(),
      });
    }

    // Trigger initial background sync
    googleCalendarService["sync-CalendarEvents"](userId).catch((err) => {
      console.error("[GoogleSync] Initial sync error:", err.message);
    });

    return {
      success: true,
      googleEmail,
      message: "Google Calendar connected successfully",
    };
  },

  /**
   * Returns current Google Calendar integration status for a user.
   */
  "get-IntegrationStatus": async (userId) => {
    const integration = await UserGoogleCalendar.findOne({
      where: { userId },
      attributes: ["id", "googleEmail", "calendarId", "lastSyncedAt", "syncEnabled"],
    });

    if (!integration || !integration.syncEnabled) {
      return {
        connected: false,
        googleEmail: null,
        lastSyncedAt: null,
        syncEnabled: false,
      };
    }

    return {
      connected: true,
      googleEmail: integration.googleEmail,
      calendarId: integration.calendarId,
      lastSyncedAt: integration.lastSyncedAt,
      syncEnabled: integration.syncEnabled,
    };
  },

  /**
   * Disconnects Google Calendar integration for a user.
   */
  "disconnect-GoogleCalendar": async (userId) => {
    const integration = await UserGoogleCalendar.findOne({ where: { userId } });
    if (!integration) {
      return { success: true, message: "No active Google Calendar integration found" };
    }

    await integration.destroy();
    return { success: true, message: "Google Calendar disconnected successfully" };
  },

  /**
   * Executes two-way synchronization between Grove Calendar and Google Calendar.
   */
  "sync-CalendarEvents": async (userId) => {
    const authData = await getAuthorizedClientForUser(userId);
    if (!authData) {
      const error = new Error("Google Calendar integration is not active for this user");
      error.statusCode = 400;
      throw error;
    }

    const { oauth2Client, integration } = authData;
    const calendar = google.calendar({ version: "v3", auth: oauth2Client });
    const calendarId = integration.calendarId || "primary";

    let pulledCount = 0;
    let pushedCount = 0;

    // 1. Pull events from Google Calendar (Last 60 days to next 180 days)
    const timeMin = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString();
    const timeMax = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString();

    let googleEventsList;
    try {
      const res = await calendar.events.list({
        calendarId,
        timeMin,
        timeMax,
        singleEvents: true,
        orderBy: "startTime",
        maxResults: 250,
      });
      googleEventsList = res.data;
    } catch (apiErr) {
      if (apiErr.message?.includes("insufficient") || apiErr.code === 403) {
        const error = new Error(
          "Calendar permission was not granted by Google. Please disconnect and reconnect Google Calendar, and make sure to check the checkbox allowing calendar access on Google's consent screen."
        );
        error.statusCode = 403;
        throw error;
      }
      throw apiErr;
    }

    const googleItems = googleEventsList.items || [];

    for (const gEvent of googleItems) {
      if (gEvent.status === "cancelled") {
        // Remove cancelled event from Grove if present
        await CalendarEvent.destroy({
          where: { googleEventId: gEvent.id },
        });
        continue;
      }

      // Extract date and time
      const startDateTime = gEvent.start?.dateTime || gEvent.start?.date;
      const endDateTime = gEvent.end?.dateTime || gEvent.end?.date;
      if (!startDateTime) continue;

      const dateStr = startDateTime.slice(0, 10);
      let timeStr = "09:00 AM";
      let endTimeStr = "10:00 AM";

      if (gEvent.start?.dateTime) {
        const d = new Date(gEvent.start.dateTime);
        timeStr = d.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        });
      }
      if (gEvent.end?.dateTime) {
        const d = new Date(gEvent.end.dateTime);
        endTimeStr = d.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        });
      }

      const existingGroveEvent = await CalendarEvent.findOne({
        where: { googleEventId: gEvent.id },
      });

      if (existingGroveEvent) {
        await existingGroveEvent.update({
          title: gEvent.summary || existingGroveEvent.title,
          date: dateStr,
          time: timeStr,
          endTime: endTimeStr,
          description: gEvent.description || existingGroveEvent.description,
          syncedAt: new Date(),
        });
        pulledCount++;
      } else {
        await CalendarEvent.create({
          title: gEvent.summary || "Google Calendar Event",
          date: dateStr,
          time: timeStr,
          endTime: endTimeStr,
          category: "Engineering",
          description: gEvent.description || null,
          createdById: userId,
          googleEventId: gEvent.id,
          googleCalendarId: calendarId,
          syncedAt: new Date(),
        });
        pulledCount++;
      }
    }

    // 2. Push unsynced Grove events to Google Calendar
    const unsyncedGroveEvents = await CalendarEvent.findAll({
      where: {
        createdById: userId,
        googleEventId: null,
      },
      limit: 100,
    });

    for (const groveEvent of unsyncedGroveEvents) {
      try {
        const startIso = `${groveEvent.date}T09:00:00`;
        const endIso = `${groveEvent.date}T10:00:00`;

        const res = await calendar.events.insert({
          calendarId,
          requestBody: {
            summary: groveEvent.title,
            description: groveEvent.description || `Grove Studio scheduled event (${groveEvent.category})`,
            start: { dateTime: new Date(startIso).toISOString() },
            end: { dateTime: new Date(endIso).toISOString() },
          },
        });

        await groveEvent.update({
          googleEventId: res.data.id,
          googleCalendarId: calendarId,
          syncedAt: new Date(),
        });
        pushedCount++;
      } catch (pushErr) {
        console.error(`[GoogleSync] Failed to push event ${groveEvent.id}:`, pushErr.message);
      }
    }

    await integration.update({ lastSyncedAt: new Date() });

    return {
      success: true,
      pulledCount,
      pushedCount,
      lastSyncedAt: new Date(),
    };
  },

  /**
   * Pushes a single newly created Grove event to Google Calendar.
   */
  "push-EventToGoogle": async (event, userId) => {
    if (!userId || event.googleEventId) return;

    const authData = await getAuthorizedClientForUser(userId);
    if (!authData) return;

    const { oauth2Client, integration } = authData;
    const calendar = google.calendar({ version: "v3", auth: oauth2Client });
    const calendarId = integration.calendarId || "primary";

    const startIso = `${event.date}T09:00:00`;
    const endIso = `${event.date}T10:00:00`;

    const res = await calendar.events.insert({
      calendarId,
      requestBody: {
        summary: event.title,
        description: event.description || `Grove Studio scheduled event (${event.category})`,
        start: { dateTime: new Date(startIso).toISOString() },
        end: { dateTime: new Date(endIso).toISOString() },
      },
    });

    await event.update({
      googleEventId: res.data.id,
      googleCalendarId: calendarId,
      syncedAt: new Date(),
    });
  },

  /**
   * Updates an existing event in Google Calendar.
   */
  "update-EventInGoogle": async (event, userId) => {
    if (!userId || !event.googleEventId) return;

    const authData = await getAuthorizedClientForUser(userId);
    if (!authData) return;

    const { oauth2Client, integration } = authData;
    const calendar = google.calendar({ version: "v3", auth: oauth2Client });
    const calendarId = integration.calendarId || "primary";

    const startIso = `${event.date}T09:00:00`;
    const endIso = `${event.date}T10:00:00`;

    await calendar.events.patch({
      calendarId,
      eventId: event.googleEventId,
      requestBody: {
        summary: event.title,
        description: event.description || "",
        start: { dateTime: new Date(startIso).toISOString() },
        end: { dateTime: new Date(endIso).toISOString() },
      },
    });
  },

  /**
   * Deletes an event in Google Calendar when deleted in Grove.
   */
  "delete-EventFromGoogle": async (googleEventId, userId) => {
    if (!userId || !googleEventId) return;

    const authData = await getAuthorizedClientForUser(userId);
    if (!authData) return;

    const { oauth2Client, integration } = authData;
    const calendar = google.calendar({ version: "v3", auth: oauth2Client });
    const calendarId = integration.calendarId || "primary";

    try {
      await calendar.events.delete({
        calendarId,
        eventId: googleEventId,
      });
    } catch (err) {
      console.error("[GoogleSync] Delete event error:", err.message);
    }
  },
};

// CamelCase references for direct dot-notation access
googleCalendarService.getAuthUrl = googleCalendarService["get-AuthUrl"];
googleCalendarService.handleOAuthCallback = googleCalendarService["handle-OAuthCallback"];
googleCalendarService.getIntegrationStatus = googleCalendarService["get-IntegrationStatus"];
googleCalendarService.disconnectGoogleCalendar = googleCalendarService["disconnect-GoogleCalendar"];
googleCalendarService.syncCalendarEvents = googleCalendarService["sync-CalendarEvents"];
googleCalendarService.pushEventToGoogle = googleCalendarService["push-EventToGoogle"];
googleCalendarService.updateEventInGoogle = googleCalendarService["update-EventInGoogle"];
googleCalendarService.deleteEventFromGoogle = googleCalendarService["delete-EventFromGoogle"];

module.exports = googleCalendarService;
