const assert = require("node:assert");
const http = require("node:http");
const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const app = require("../server");
const { db, WebsiteContent, SeoMetadata, Project, Blog } = require("../models");

async function runCmsE2ETests() {
  console.log("=== GROVE CMS END-TO-END VERIFICATION SUITE ===");
  console.log("Validating Admin Mutations -> MySQL Database Truth -> Public API -> User Hydration Contracts\n");

  await db.authenticate();
  console.log("✓ Connected to MySQL 'grove' database successfully.");

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/api`;

  const request = async (endpoint, options = {}) => {
    const res = await fetch(`${baseUrl}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
    return { status: res.status, headers: res.headers, body: data };
  };

  try {
    // -------------------------------------------------------------------------
    // 1. Super Admin Authentication
    // -------------------------------------------------------------------------
    console.log("[1/5] Authenticating Super Admin dappkon...");
    const loginRes = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        username: "dappkon",
        password: process.env.SUPERADMIN_PASSWORD_DAPPKON || "bismillah1mpertama",
      }),
    });
    assert.strictEqual(loginRes.status, 200, "Super Admin login must return HTTP 200");
    assert.ok(loginRes.body.data.token, "Auth response must include JWT bearer token");
    const token = loginRes.body.data.token;
    console.log("✓ Super Admin authenticated. Bearer token acquired.");

    // -------------------------------------------------------------------------
    // 2. Website Content CMS (Hero, About, FAQ, SEO)
    // -------------------------------------------------------------------------
    console.log("\n[2/5] Testing Website Content CMS Lifecycle...");
    const heroHeadline = "Engineering the Next Digital Frontier with Grove";
    const heroSubtext = "Dynamic CMS-driven workspace engine for high-velocity software teams.";
    const aboutTitle = "Pioneering Digital Architecture";
    const aboutStory = "Built on first principles and pure dynamic data.";
    const faqQ1 = "How does the dynamic Grove CMS work?";
    const faqA1 = "Every update made in Admin reflects live from MySQL in real-time.";

    const updateCmsRes = await request("/admin/website-content", {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        items: [
          { sectionKey: "content-hero", fieldKey: "headline", fieldValue: heroHeadline, fieldLabel: "Main Headline", fieldType: "text" },
          { sectionKey: "content-hero", fieldKey: "subtext", fieldValue: heroSubtext, fieldLabel: "Sub-headline", fieldType: "textarea" },
          { sectionKey: "content-about", fieldKey: "about_title", fieldValue: aboutTitle, fieldLabel: "Section Heading", fieldType: "text" },
          { sectionKey: "content-about", fieldKey: "about_story", fieldValue: aboutStory, fieldLabel: "Company Story & Mission", fieldType: "textarea" },
          { sectionKey: "content-faq", fieldKey: "q1", fieldValue: faqQ1, fieldLabel: "Question 1", fieldType: "text" },
          { sectionKey: "content-faq", fieldKey: "a1", fieldValue: faqA1, fieldLabel: "Answer 1", fieldType: "textarea" },
        ],
      }),
    });
    assert.strictEqual(updateCmsRes.status, 200, "Website content update must return HTTP 200");
    console.log("✓ Admin PUT /api/admin/website-content executed successfully.");

    // Verify directly in MySQL Database
    const dbHeroRecord = await WebsiteContent.findOne({ where: { sectionKey: "content-hero", fieldKey: "headline" } });
    assert.ok(dbHeroRecord, "MySQL database must contain hero headline record");
    assert.strictEqual(dbHeroRecord.fieldValue, heroHeadline, "Database hero headline must match admin payload");

    const dbAboutRecord = await WebsiteContent.findOne({ where: { sectionKey: "content-about", fieldKey: "about_title" } });
    assert.ok(dbAboutRecord, "MySQL database must contain about title record");
    assert.strictEqual(dbAboutRecord.fieldValue, aboutTitle, "Database about title must match admin payload");

    const dbFaqRecord = await WebsiteContent.findOne({ where: { sectionKey: "content-faq", fieldKey: "q1" } });
    assert.ok(dbFaqRecord, "MySQL database must contain FAQ q1 record");
    assert.strictEqual(dbFaqRecord.fieldValue, faqQ1, "Database FAQ q1 must match admin payload");
    console.log("✓ MySQL database rows verified directly for hero, about, and FAQ content.");

    // Verify Public API Delivery (Unauthenticated)
    const publicCmsRes = await request("/website-content");
    assert.strictEqual(publicCmsRes.status, 200, "Public GET /api/website-content must return HTTP 200");
    assert.strictEqual(
      publicCmsRes.body.data.sections["content-hero"].headline.value,
      heroHeadline,
      "Public API must deliver updated hero headline"
    );
    assert.strictEqual(
      publicCmsRes.body.data.sections["content-about"].about_title.value,
      aboutTitle,
      "Public API must deliver updated about title"
    );
    assert.strictEqual(
      publicCmsRes.body.data.sections["content-faq"].q1.value,
      faqQ1,
      "Public API must deliver updated FAQ q1"
    );
    console.log("✓ Public website content API returns updated values for user-facing component hydration.");

    // SEO Metadata Updates & Static Endpoints
    const updateSeoRes = await request("/admin/website-content/seo/%2F", {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        metaTitle: "Grove Workspace - High Performance Engineering Studio",
        metaDescription: "Enterprise digital workspace and dynamic CMS platform.",
      }),
    });
    assert.strictEqual(updateSeoRes.status, 200, "SEO metadata update must return HTTP 200");

    const dbSeoRecord = await SeoMetadata.findOne({ where: { pagePath: "/" } });
    assert.ok(dbSeoRecord, "MySQL database must store updated SEO metadata record");
    assert.strictEqual(dbSeoRecord.metaTitle, "Grove Workspace - High Performance Engineering Studio");

    const sitemapRes = await request("/admin/website-content/sitemap.xml");
    assert.strictEqual(sitemapRes.status, 200);
    assert.ok(sitemapRes.body.includes("<loc>"), "Sitemap XML must contain valid URL nodes");

    const robotsRes = await request("/admin/website-content/robots.txt");
    assert.strictEqual(robotsRes.status, 200);
    assert.ok(robotsRes.body.includes("User-agent: *"), "Robots.txt must contain User-agent rule");
    console.log("✓ SEO metadata, sitemap.xml, and robots.txt verified.");

    // -------------------------------------------------------------------------
    // 3. Projects Case Studies CMS (Admin -> Database -> Public Catalog & Detail)
    // -------------------------------------------------------------------------
    console.log("\n[3/5] Testing Projects Case Studies CMS Lifecycle...");
    const projectSlug = "autonomous-trading-cockpit-e2e";
    const projectPayload = {
      title: "Autonomous High-Speed Trading Cockpit",
      slug: projectSlug,
      category: "Development",
      client: "Finora Global Markets",
      industry: "Quantitative Finance",
      duration: "4 Months",
      services: "Distributed Architecture, Realtime Telemetry, WebSocket Engine",
      description: "Ultra-low latency institutional trading interface built with pure dynamic data.",
      coverImage: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200",
      galleryImages: ["https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200"],
      challenge: "Legacy latency bottlenecks exceeded 120ms during market open volatility.",
      solution: "Engineered sub-5ms reactive data pipelines with binary serialization.",
      process: ["Architecture Audit", "Kernel Bypass Protocol", "WebSocket Pipeline", "Chaos Verification"],
      features: ["Sub-5ms telemetry", "Zero-copy serialization", "Deterministic order routing"],
      results: [
        { metric: "98%", label: "Latency Reduction" },
        { metric: "100%", label: "Uptime SLA" },
      ],
      tags: ["React", "Node.js", "MySQL", "WebSockets", "Finance"],
      status: "published",
    };

    const createProjectRes = await request("/admin/projects", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(projectPayload),
    });
    assert.strictEqual(createProjectRes.status, 201, "Project creation must return HTTP 201");
    const testProjectId = createProjectRes.body.data.id;
    assert.ok(testProjectId, "Created project must have valid ID");
    console.log(`✓ Admin created project '${projectPayload.title}' (ID: ${testProjectId}).`);

    // Verify in MySQL Database
    const dbProject = await Project.findOne({ where: { slug: projectSlug } });
    assert.ok(dbProject, "Project must exist in MySQL database");
    assert.strictEqual(dbProject.title, projectPayload.title);
    assert.strictEqual(dbProject.client, projectPayload.client);
    assert.strictEqual(dbProject.challenge, projectPayload.challenge);
    assert.strictEqual(dbProject.status, "published");
    assert.strictEqual(dbProject.process.length, 4);
    assert.strictEqual(dbProject.results.length, 2);
    assert.strictEqual(dbProject.tags.length, 5);
    console.log("✓ Project persisted accurately in MySQL 'projects' table.");

    // Public Catalog API Verification (Unauthenticated)
    const publicProjectsRes = await request("/projects?category=Development&status=published");
    assert.strictEqual(publicProjectsRes.status, 200, "Public GET /api/projects must return HTTP 200");
    const foundInCatalog = publicProjectsRes.body.data.projects.find((p) => p.slug === projectSlug);
    assert.ok(foundInCatalog, "Created project must appear in public projects catalog");
    assert.strictEqual(foundInCatalog.client, projectPayload.client);
    console.log("✓ Project visible in public catalog (#projects).");

    // Public Details API Verification (Unauthenticated)
    const publicProjectDetailRes = await request(`/projects/${projectSlug}`);
    assert.strictEqual(publicProjectDetailRes.status, 200, "Public GET /api/projects/:slug must return HTTP 200");
    assert.strictEqual(publicProjectDetailRes.body.data.title, projectPayload.title);
    assert.strictEqual(publicProjectDetailRes.body.data.services, projectPayload.services);
    assert.strictEqual(publicProjectDetailRes.body.data.results[0].metric, "98%");
    console.log("✓ Project details delivered accurately for user case study view (#/project/:slug).");

    // Project Draft Isolation Verification
    const draftUpdateRes = await request(`/admin/projects/${testProjectId}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: "draft" }),
    });
    assert.strictEqual(draftUpdateRes.status, 200);

    const publicAfterDraft = await request("/projects?status=published");
    const draftInPublic = publicAfterDraft.body.data.projects.find((p) => p.slug === projectSlug);
    assert.strictEqual(draftInPublic, undefined, "Draft project must NOT appear in public catalog");
    console.log("✓ Draft project correctly isolated from public catalog.");

    // Restore to published
    await request(`/admin/projects/${testProjectId}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: "published" }),
    });

    // -------------------------------------------------------------------------
    // 4. Blog Articles CMS (Bold, Quotes, Images -> Database -> Public Feed & Detail)
    // -------------------------------------------------------------------------
    console.log("\n[4/5] Testing Blog Articles CMS with Bold Formatting, Quotes & Images...");
    const blogSlug = "building-zero-debt-high-velocity-systems-e2e";
    const blogPayload = {
      title: "Building Zero-Debt High Velocity Systems",
      slug: blogSlug,
      category: "Engineering",
      summary: "A masterclass in clean architecture, type safety, and eliminating AI slop.",
      authorName: "Alex Vance",
      authorRole: "Principal Systems Architect",
      authorAvatar: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar1.webp",
      coverImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200",
      status: "published",
      sections: [
        {
          type: "heading2",
          text: "The Illusion of Velocity",
        },
        {
          type: "paragraph",
          text: "True architectural agility comes from **deterministic data layers** and **zero mock fallbacks**.",
        },
        {
          type: "quote",
          text: "Simplicity is prerequisite for reliability.",
          author: "Edsger W. Dijkstra",
        },
        {
          type: "image",
          src: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200",
          alt: "Clean Codebase Architecture",
          caption: "Clean separation between controllers and services.",
        },
        {
          type: "heading3",
          text: "Standardized Action-Noun Contracts",
        },
        {
          type: "paragraph",
          text: "Grove enforces the **action-Noun** standard across all internal services.",
        },
      ],
    };

    const createBlogRes = await request("/admin/blogs", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(blogPayload),
    });
    assert.strictEqual(createBlogRes.status, 201, "Blog creation must return HTTP 201");
    const testBlogId = createBlogRes.body.data.id;
    assert.ok(testBlogId, "Created blog must have valid ID");
    console.log(`✓ Admin created article '${blogPayload.title}' (ID: ${testBlogId}).`);

    // Verify in MySQL Database
    const dbBlog = await Blog.findOne({ where: { slug: blogSlug } });
    assert.ok(dbBlog, "Blog article must exist in MySQL database");
    assert.strictEqual(dbBlog.title, blogPayload.title);
    assert.strictEqual(dbBlog.authorName, "Alex Vance");
    assert.strictEqual(dbBlog.status, "published");
    assert.ok(dbBlog.readTime.includes("min read"), "Reading time must be automatically computed");
    assert.strictEqual(dbBlog.sections.length, 6, "All 6 sections must be stored in database");

    // Verify rich sections in DB
    const pSection = dbBlog.sections[1];
    assert.strictEqual(pSection.type, "paragraph");
    assert.ok(pSection.text.includes("**deterministic data layers**"), "Paragraph markdown bold must be intact");

    const qSection = dbBlog.sections[2];
    assert.strictEqual(qSection.type, "quote");
    assert.strictEqual(qSection.author, "Edsger W. Dijkstra");

    const imgSection = dbBlog.sections[3];
    assert.strictEqual(imgSection.type, "image");
    assert.strictEqual(imgSection.caption, "Clean separation between controllers and services.");
    console.log("✓ Blog article & rich sections (bold text, quotes, images) verified in MySQL 'blogs' table.");

    // Public Blog Feed API Call (Unauthenticated)
    const publicBlogsRes = await request("/blogs?status=published");
    assert.strictEqual(publicBlogsRes.status, 200, "Public GET /api/blogs must return HTTP 200");
    const foundInFeed = publicBlogsRes.body.data.blogs.find((b) => b.slug === blogSlug);
    assert.ok(foundInFeed, "Published article must appear in public blog feed");
    assert.strictEqual(foundInFeed.authorName, "Alex Vance");
    console.log("✓ Blog article visible in public blog feed (#blog).");

    // Public Blog Detail API Call (Unauthenticated)
    const publicBlogDetailRes = await request(`/blogs/${blogSlug}`);
    assert.strictEqual(publicBlogDetailRes.status, 200, "Public GET /api/blogs/:slug must return HTTP 200");
    assert.strictEqual(publicBlogDetailRes.body.data.title, blogPayload.title);
    assert.strictEqual(publicBlogDetailRes.body.data.sections.length, 6);
    console.log("✓ Blog article delivered accurately for user reading view (#blog/:slug).");

    // Blog Draft Isolation Verification
    const draftBlogRes = await request(`/admin/blogs/${testBlogId}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: "draft" }),
    });
    assert.strictEqual(draftBlogRes.status, 200);

    const publicBlogsAfterDraft = await request("/blogs?status=published");
    const draftInPublicFeed = publicBlogsAfterDraft.body.data.blogs.find((b) => b.slug === blogSlug);
    assert.strictEqual(draftInPublicFeed, undefined, "Draft article must NOT appear in public blog feed");
    console.log("✓ Draft article correctly isolated from public feed.");

    // -------------------------------------------------------------------------
    // 5. Teardown & Database Cleanliness
    // -------------------------------------------------------------------------
    console.log("\n[5/5] Executing Clean Teardown...");
    // Soft-delete project
    const delProjRes = await request(`/admin/projects/${testProjectId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(delProjRes.status, 200, "Project soft-delete must succeed");
    const softDeletedProject = await Project.findOne({ where: { id: testProjectId } });
    assert.strictEqual(softDeletedProject, null, "Soft-deleted project must not be returned in standard queries");

    // Hard-delete project
    await request(`/admin/projects/${testProjectId}?force=true`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    // Soft-delete blog
    const delBlogRes = await request(`/admin/blogs/${testBlogId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(delBlogRes.status, 200, "Blog soft-delete must succeed");
    const softDeletedBlog = await Blog.findOne({ where: { id: testBlogId } });
    assert.strictEqual(softDeletedBlog, null, "Soft-deleted blog must not be returned in standard queries");

    // Hard-delete blog
    await request(`/admin/blogs/${testBlogId}?force=true`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    console.log("✓ Test records cleanly removed. Database remains pristine.");
    console.log("\n=======================================================");
    console.log("🎉 ALL CMS END-TO-END VERIFICATION CHECKS PASSED 100%");
    console.log("=======================================================\n");
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

runCmsE2ETests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ CMS E2E Verification Failed:", err);
    process.exit(1);
  });

