const { Op } = require("sequelize");
const { db, Task, TaskComment } = require("../models");

const DEFAULT_INTERVAL_MS = Math.max(5000, Number(process.env.HOLD_SCHEDULER_INTERVAL_MS) || 30000);

const STATUS_LABELS = {
  todo: "Open",
  "in-progress": "In Progress",
  completed: "Resolved",
};

let intervalHandle = null;
let isRunningCycle = false;

async function processExpiredOnHoldTasks(now = new Date()) {
  const expiredTasks = await Task.findAll({
    where: {
      status: "on-hold",
      onHoldUntil: { [Op.lte]: now },
      onHoldNextStatus: { [Op.ne]: null },
    },
  });

  if (expiredTasks.length === 0) {
    return { transitionedCount: 0, taskIds: [] };
  }

  const transitionedIds = [];

  for (const task of expiredTasks) {
    const t = await db.transaction();
    try {
      const fresh = await Task.findByPk(task.id, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (
        !fresh ||
        fresh.status !== "on-hold" ||
        !fresh.onHoldUntil ||
        !fresh.onHoldNextStatus ||
        new Date(fresh.onHoldUntil).getTime() > now.getTime()
      ) {
        await t.rollback();
        continue;
      }

      const nextStatus = fresh.onHoldNextStatus;
      const previousReason = fresh.onHoldReason || "";
      const isCompleted = nextStatus === "completed";

      const maxOrderTask = await Task.findOne({
        where: { workspaceId: fresh.workspaceId, status: nextStatus },
        order: [["order_index", "DESC"]],
        attributes: ["orderIndex"],
        transaction: t,
      });
      const nextOrderIndex = maxOrderTask ? maxOrderTask.orderIndex + 1 : 0;

      await fresh.update(
        {
          status: nextStatus,
          completed: isCompleted,
          archivedAt: isCompleted ? new Date() : null,
          orderIndex: nextOrderIndex,
          onHoldReason: null,
          onHoldUntil: null,
          onHoldNextStatus: null,
        },
        { transaction: t }
      );

      if (fresh.assigneeId) {
        const nextLabel = STATUS_LABELS[nextStatus] || nextStatus;
        await TaskComment.create(
          {
            taskId: fresh.id,
            userId: fresh.assigneeId,
            content: `[Auto-Transition] Hold period expired. Ticket moved automatically from On Hold to ${nextLabel}.${previousReason ? ` Previous reason: ${previousReason}` : ""}`,
          },
          { transaction: t }
        );
      }

      await t.commit();
      transitionedIds.push(fresh.id);
      console.log(
        `[TaskHoldScheduler] Auto-transitioned ticket '${fresh.ticketNumber || fresh.id}' from on-hold -> ${nextStatus}`
      );
    } catch (err) {
      await t.rollback();
      console.error(`[TaskHoldScheduler] Failed transitioning task '${task.id}':`, err.message);
    }
  }

  return { transitionedCount: transitionedIds.length, taskIds: transitionedIds };
}

function startTaskHoldScheduler() {
  if (intervalHandle) return;
  console.log(`[TaskHoldScheduler] Started (interval: ${DEFAULT_INTERVAL_MS}ms).`);

  const tick = async () => {
    if (isRunningCycle) return;
    isRunningCycle = true;
    try {
      await processExpiredOnHoldTasks(new Date());
    } catch (err) {
      console.error("[TaskHoldScheduler] Cycle error:", err.message);
    } finally {
      isRunningCycle = false;
    }
  };

  intervalHandle = setInterval(tick, DEFAULT_INTERVAL_MS);
  if (intervalHandle.unref) {
    intervalHandle.unref();
  }
}

function stopTaskHoldScheduler() {
  if (intervalHandle) {
    clearInterval(intervalHandle);
    intervalHandle = null;
    console.log("[TaskHoldScheduler] Stopped.");
  }
}

module.exports = {
  processExpiredOnHoldTasks,
  startTaskHoldScheduler,
  stopTaskHoldScheduler,
};
