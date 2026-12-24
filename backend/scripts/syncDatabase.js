const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const db = require("../config/db");
require("../models");
const { ensureAiAgentTablesAndDefaults } = require("../services/ai/defaultAiAgents");
const { ensureContentTable } = require("../services/ai/contentPipelineService");
const { ensureBlogTranslationsColumn } = require("../services/ai/blogTranslationService");

async function syncDatabase() {
  await db.authenticate();
  console.log("[DB Sync] Connected to MySQL database.");

  // 1. Sync all Sequelize models (creates any missing tables without dropping data)
  await db.sync();
  console.log("[DB Sync] All Sequelize tables synced.");

  // 2. Run incremental schema upgrades (content_items columns, blogs.translations, ai_agents defaults & migrations)
  await ensureContentTable();
  await ensureBlogTranslationsColumn();
  const agents = await ensureAiAgentTablesAndDefaults();

  // 3. Migrate any legacy flat /uploads/ai-media/<file> URLs to categorized subfolders
  const migrations = [
    [
      "content_items (canva)",
      "UPDATE content_items SET media_url = REPLACE(media_url, '/uploads/ai-media/canva-', '/uploads/ai-media/canva/canva-') WHERE media_url LIKE '/uploads/ai-media/canva-%'",
    ],
    [
      "content_items (unsplash)",
      "UPDATE content_items SET media_url = REPLACE(media_url, '/uploads/ai-media/unsplash-', '/uploads/ai-media/unsplash/unsplash-') WHERE media_url LIKE '/uploads/ai-media/unsplash-%'",
    ],
    [
      "content_items (videos)",
      "UPDATE content_items SET media_url = REPLACE(media_url, '/uploads/ai-media/video-', '/uploads/ai-media/videos/video-') WHERE media_url LIKE '/uploads/ai-media/video-%'",
    ],
    [
      "blogs (canva)",
      "UPDATE blogs SET cover_image = REPLACE(cover_image, '/uploads/ai-media/canva-', '/uploads/ai-media/canva/canva-') WHERE cover_image LIKE '/uploads/ai-media/canva-%'",
    ],
    [
      "blogs (unsplash)",
      "UPDATE blogs SET cover_image = REPLACE(cover_image, '/uploads/ai-media/unsplash-', '/uploads/ai-media/unsplash/unsplash-') WHERE cover_image LIKE '/uploads/ai-media/unsplash-%'",
    ],
    [
      "blogs author rename (Raka -> Balmond)",
      "UPDATE blogs SET author_name = REPLACE(author_name, 'Raka', 'Balmond') WHERE author_name LIKE '%Raka%'",
    ],
  ];

  for (const [label, sql] of migrations) {
    try {
      const [res] = await db.query(sql);
      const affected = res?.affectedRows ?? 0;
      if (affected > 0) {
        console.log(`[DB Sync] Migrated ${affected} row(s) in ${label}.`);
      }
    } catch (err) {
      console.warn(`[DB Sync] Skipped ${label}:`, err.message);
    }
  }

  const [tables] = await db.query("SHOW TABLES");
  console.log(`[DB Sync] Total tables in database: ${tables.length}`);
  console.log(
    "[DB Sync] Active AI Agents:",
    agents.map((a) => ({
      id: a.id,
      name: a.name,
      username: a.username,
      desk: a.homeDeskId,
      skills: Array.isArray(a.installedSkills) ? a.installedSkills.length : 0,
    }))
  );

  await db.close();
}

syncDatabase()
  .then(() => {
    console.log("[DB Sync] Completed successfully.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("[DB Sync] Failed:", err);
    process.exit(1);
  });
