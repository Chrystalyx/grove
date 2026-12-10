const assert = require("node:assert");
const http = require("node:http");
const path = require("node:path");
const { io: ioClient } = require("socket.io-client");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const app = require("../server");
const { db } = require("../models");

function waitForEvent(socket, eventName, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Timed out waiting for event '${eventName}'`));
    }, timeoutMs);

    socket.once(eventName, (data) => {
      clearTimeout(timer);
      resolve(data);
    });
  });
}

async function runVirtualOfficeSocketTests() {
  await db.authenticate();

  const server = http.createServer(app);
  const { io, getOnlineCount } = app.initSocketServer(server);
  await new Promise((resolve) => server.listen(0, resolve));

  const port = server.address().port;
  const httpBase = `http://127.0.0.1:${port}/api`;
  const wsUrl = `http://127.0.0.1:${port}/virtual-office`;

  const login = async (username, password) => {
    const res = await fetch(`${httpBase}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const body = await res.json();
    assert.strictEqual(res.status, 200, `Login for ${username} must succeed`);
    return body.data.token;
  };

  let clientA;
  let clientB;
  let badClient;

  try {
    const tokenA = await login(
      "dappkon",
      process.env.SUPERADMIN_PASSWORD_DAPPKON || "bismillah1mpertama"
    );
    const tokenB = await login(
      "chrystalyx",
      process.env.SUPERADMIN_PASSWORD_CHRYSTALYX || "jijayahh999"
    );

    // 1. Reject unauthenticated / invalid token
    badClient = ioClient(wsUrl, {
      auth: { token: "invalid.jwt.token" },
      transports: ["websocket"],
      reconnection: false,
    });
    const authErr = await waitForEvent(badClient, "connect_error");
    assert.match(authErr.message, /Authentication error/i);
    badClient.close();

    // 2. Connect User A (dappkon)
    clientA = ioClient(wsUrl, {
      auth: { token: tokenA },
      transports: ["websocket"],
      reconnection: false,
    });
    const stateA = await waitForEvent(clientA, "office:state");
    assert.strictEqual(stateA.selfId, "usr-dappkon");
    const humanUsersA = stateA.users.filter((u) => u.actorType !== "ai");
    const aiUsersA = stateA.users.filter((u) => u.actorType === "ai");
    assert.strictEqual(humanUsersA.length, 1);
    assert.ok(aiUsersA.length >= 4, "Expected default AI employees to auto-spawn");
    const smm = aiUsersA.find((u) => u.aiAgentId === "ai-social-media-manager");
    assert.ok(smm, "Expected Social Media Manager (Nadia) to spawn");
    assert.strictEqual(smm.platforms.length, 3);
    assert.strictEqual(getOnlineCount(), 1 + aiUsersA.length);

    // 3. Connect User B (chrystalyx) and verify A receives user_joined
    const joinedPromise = waitForEvent(clientA, "office:user_joined");
    clientB = ioClient(wsUrl, {
      auth: { token: tokenB },
      transports: ["websocket"],
      reconnection: false,
    });
    const [stateB, joinedUser] = await Promise.all([
      waitForEvent(clientB, "office:state"),
      joinedPromise,
    ]);
    assert.strictEqual(stateB.selfId, "usr-chrystalyx");
    const humanUsersB = stateB.users.filter((u) => u.actorType !== "ai");
    assert.strictEqual(humanUsersB.length, 2);
    assert.strictEqual(joinedUser.id, "usr-chrystalyx");

    // 4. Movement broadcast & coordinate clamping
    const movePromise = waitForEvent(clientB, "office:user_moved");
    clientA.emit("office:move", {
      x: 9999, // Should clamp to 2016
      y: 420,
      direction: "right",
      isMoving: true,
      zone: "Engineering Bay",
    });
    const moved = await movePromise;
    assert.strictEqual(moved.id, "usr-dappkon");
    assert.strictEqual(moved.x, 2016);
    assert.strictEqual(moved.y, 420);
    assert.strictEqual(moved.direction, "right");
    assert.strictEqual(moved.zone, "Engineering Bay");

    // 5. Status update broadcast
    const statusPromise = waitForEvent(clientB, "office:user_status");
    clientA.emit("office:status", {
      status: "focus",
      statusNote: "Deploying Socket.io",
    });
    const statusUpdate = await statusPromise;
    assert.strictEqual(statusUpdate.id, "usr-dappkon");
    assert.strictEqual(statusUpdate.status, "focus");
    assert.strictEqual(statusUpdate.statusNote, "Deploying Socket.io");

    // 6. Global chat broadcast
    const chatPromise = waitForEvent(clientB, "office:chat_message");
    clientA.emit("office:chat", {
      scope: "global",
      content: "Hello virtual office!",
    });
    const chatMsg = await chatPromise;
    assert.strictEqual(chatMsg.content, "Hello virtual office!");
    assert.strictEqual(chatMsg.scope, "global");
    assert.strictEqual(chatMsg.sender.username, "dappkon");

    // 7. Zone-scoped chat isolation (A is in Engineering Bay, B is in Lobby)
    let bReceivedZoneMsg = false;
    clientB.once("office:chat_message", () => {
      bReceivedZoneMsg = true;
    });
    const aZoneChatPromise = waitForEvent(clientA, "office:chat_message");
    clientA.emit("office:chat", {
      scope: "zone",
      content: "Secret Engineering Bay chat",
    });
    const zoneMsg = await aZoneChatPromise;
    assert.strictEqual(zoneMsg.scope, "zone");
    assert.strictEqual(zoneMsg.zone, "Engineering Bay");
    await new Promise((r) => setTimeout(r, 150));
    assert.strictEqual(
      bReceivedZoneMsg,
      false,
      "User in Lobby must not receive Engineering Bay zone chat"
    );

    // 8. Ping / Wave targeting
    const pingPromise = waitForEvent(clientB, "office:ping_received");
    clientA.emit("office:ping", {
      targetUserId: "usr-chrystalyx",
      message: "Quick sync in Meeting Room?",
    });
    const ping = await pingPromise;
    assert.strictEqual(ping.from.id, "usr-dappkon");
    assert.strictEqual(ping.message, "Quick sync in Meeting Room?");

    // 9. Avatar customization broadcast
    const customPromise = waitForEvent(clientB, "office:user_customized");
    clientA.emit("office:customize", {
      skinHex: 0xfcd5b5,
      hairHex: 0x27272a,
      shirtHex: 0x10b981,
      accessory: "glasses",
    });
    const customUpdate = await customPromise;
    assert.strictEqual(customUpdate.id, "usr-dappkon");
    assert.strictEqual(customUpdate.appearance.accessory, "glasses");

    // 10. Desk claiming & decoration broadcast (owner-only)
    const deskPromise = waitForEvent(clientB, "office:desks_updated");
    clientA.emit("office:claim_desk", { deskId: "desk-a1" });
    const desks = await deskPromise;
    assert.strictEqual(desks["desk-a1"].userId, "usr-dappkon");

    const decorPromise = waitForEvent(clientB, "office:desks_updated");
    clientA.emit("office:decorate_desk", {
      deskId: "desk-a1",
      decor: { deskItem: "cactus", monitor: "dual" },
    });
    const decoratedDesks = await decorPromise;
    assert.strictEqual(decoratedDesks["desk-a1"].decor.deskItem, "cactus");
    assert.strictEqual(decoratedDesks["desk-a1"].decor.monitor, "dual");

    // Non-owner cannot decorate another user's desk
    let unauthorizedDecorBroadcast = false;
    clientA.once("office:desks_updated", () => {
      unauthorizedDecorBroadcast = true;
    });
    clientB.emit("office:decorate_desk", {
      deskId: "desk-a1",
      decor: { deskItem: "mug", monitor: "emerald" },
    });
    await new Promise((r) => setTimeout(r, 120));
    assert.strictEqual(unauthorizedDecorBroadcast, false);

    // 11. Shared whiteboard stroke & clear broadcast
    const strokePromise = waitForEvent(clientB, "office:whiteboard_stroke");
    clientA.emit("office:whiteboard_stroke", {
      color: "#10b981",
      width: 4,
      points: [
        [10, 20],
        [45, 80],
      ],
    });
    const stroke = await strokePromise;
    assert.strictEqual(stroke.color, "#10b981");
    assert.strictEqual(stroke.points.length, 2);

    const clearPromise = waitForEvent(clientB, "office:whiteboard_cleared");
    clientA.emit("office:whiteboard_clear");
    await clearPromise;

    // 12. AI Workforce REST API check (agents, tools, router-status)
    const agentsRes = await fetch(`${httpBase}/admin/virtual-office/agents`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.strictEqual(agentsRes.status, 200);
    const agentsJson = await agentsRes.json();
    assert.ok(Array.isArray(agentsJson.data) && agentsJson.data.length >= 4);

    const toolsRes = await fetch(`${httpBase}/admin/virtual-office/tools`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.strictEqual(toolsRes.status, 200);
    const toolsJson = await toolsRes.json();
    assert.ok(Array.isArray(toolsJson.data.tools) && toolsJson.data.tools.length >= 9);

    const routerRes = await fetch(`${httpBase}/admin/virtual-office/router-status`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.strictEqual(routerRes.status, 200);
    const routerJson = await routerRes.json();
    assert.strictEqual(typeof routerJson.data.online, "boolean");

    // 13. Disconnect cleanup
    const leftPromise = waitForEvent(clientA, "office:user_left");
    clientB.disconnect();
    const leftData = await leftPromise;
    assert.strictEqual(leftData.id, "usr-chrystalyx");
    assert.strictEqual(getOnlineCount(), 1 + aiUsersA.length);

    console.log("ALL VIRTUAL OFFICE SOCKET TESTS PASSED!");
  } finally {
    if (badClient) badClient.close();
    if (clientA) clientA.close();
    if (clientB) clientB.close();
    io.close();
    await new Promise((resolve) => server.close(resolve));
    await db.close();
  }
}

runVirtualOfficeSocketTests().catch((err) => {
  console.error("Virtual Office Socket Tests failed:", err);
  process.exit(1);
});

