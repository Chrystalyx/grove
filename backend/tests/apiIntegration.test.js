const assert = require("node:assert");
const http = require("node:http");
const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const app = require("../server");
const { db } = require("../models");

async function runE2ETests() {
  await db.authenticate();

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
    // 1. Authentication & JWT Issuance
    const loginDappkon = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        username: "dappkon",
        password: process.env.SUPERADMIN_PASSWORD_DAPPKON || "bismillah1mpertama",
      }),
    });
    assert.strictEqual(loginDappkon.status, 200, "Super Admin dappkon login must return 200");
    assert.ok(loginDappkon.body.data.token, "Auth response must include JWT token");
    const token = loginDappkon.body.data.token;

    const loginChrystalyx = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        username: "chrystalyx",
        password: process.env.SUPERADMIN_PASSWORD_CHRYSTALYX || "jijayahh999",
      }),
    });
    assert.strictEqual(loginChrystalyx.status, 200, "Super Admin chrystalyx login must return 200");
    assert.ok(loginChrystalyx.body.data.token);

    // 2. Profile Verification & Token Introspection
    const meRes = await request("/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(meRes.status, 200);
    assert.strictEqual(meRes.body.data.username, "dappkon");
    assert.strictEqual(meRes.body.data.role, "Super Admin");

    // 3. RBAC Guards
    const unauthorizedRes = await request("/admin/workspaces");
    assert.strictEqual(unauthorizedRes.status, 401, "Protected routes without token must return 401");

    const invalidTokenRes = await request("/admin/workspaces", {
      headers: { Authorization: "Bearer invalid.jwt.token" },
    });
    assert.strictEqual(invalidTokenRes.status, 401, "Invalid token must return 401");

    // 4. Workspace Creation & Automatic Invoice Generation
    const createWsRes = await request("/admin/workspaces", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        name: "E2E Test Workspace Studio",
        description: "Automated end-to-end integration test workspace",
        category: "Enterprise Infrastructure",
        color: "#10b981",
        tier: "enterprise",
        billingAmount: 50000000,
      }),
    });
    assert.strictEqual(createWsRes.status, 201, "Workspace creation must return 201");
    const workspaceId = createWsRes.body.data.id;
    assert.ok(workspaceId);

    const invoicesListRes = await request(`/admin/invoices?workspace_id=${workspaceId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(invoicesListRes.status, 200);
    assert.ok(invoicesListRes.body.data.length >= 1, "Automated invoice must be created for workspace");
    const generatedInvoice = invoicesListRes.body.data[0];
    assert.match(generatedInvoice.id, /^INV-/, "Invoice ID must start with INV-");

    // 5. Invoice Payment & Automated Cash Ledger Reconciliation
    const payInvoiceRes = await request(`/admin/invoices/${generatedInvoice.id}/status`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: "paid" }),
    });
    assert.strictEqual(payInvoiceRes.status, 200);
    assert.strictEqual(payInvoiceRes.body.data.status, "paid");

    const financeTransactionsRes = await request("/admin/finance/transactions?limit=10", {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(financeTransactionsRes.status, 200);
    const reconciledTx = financeTransactionsRes.body.data.find(
      (tx) => tx.invoiceId === generatedInvoice.id
    );
    assert.ok(reconciledTx, "Reconciled income transaction must exist for paid invoice");
    assert.strictEqual(reconciledTx.type, "income");

    // 6. High-Performance Tasks & Kanban Drag-and-Drop Reordering
    const createTaskRes = await request("/admin/tasks", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        workspaceId,
        title: "E2E Automated Task Item",
        description: "Verifying task reorder and status transition",
        status: "todo",
        priority: "urgent",
        dueDate: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
      }),
    });
    assert.strictEqual(createTaskRes.status, 201);
    const taskId = createTaskRes.body.data.id;

    const reorderTaskRes = await request(`/admin/tasks/${taskId}/reorder`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        targetStatus: "in-progress",
        targetIndex: 1,
      }),
    });
    assert.strictEqual(reorderTaskRes.status, 200);
    assert.strictEqual(reorderTaskRes.body.data.status, "in-progress");

    // 7. Task Comments Lifecycle
    const addCommentRes = await request(`/admin/tasks/${taskId}/comments`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        content: "Automated test comment on task verification.",
      }),
    });
    assert.strictEqual(addCommentRes.status, 201);
    const commentId = addCommentRes.body.data.id;

    const delCommentRes = await request(`/admin/tasks/comments/${commentId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(delCommentRes.status, 200);

    // 8. Finance Aggregates & Cash Flow
    const financeKpiRes = await request("/admin/finance/kpi", {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(financeKpiRes.status, 200);
    assert.ok("totalCashBalance" in financeKpiRes.body.data);

    const cashFlowRes = await request("/admin/finance/cashflow", {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(cashFlowRes.status, 200);
    assert.ok(Array.isArray(cashFlowRes.body.data));

    // 9. User Management & Soft Delete
    const createUserRes = await request("/admin/users", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        username: `e2e_user_${Date.now()}`,
        name: "E2E Test Engineer",
        email: `e2e_${Date.now()}@grove.dev`,
        password: "TemporaryPassword123!",
        role: "Frontend Developer",
      }),
    });
    assert.strictEqual(createUserRes.status, 201);
    const testUserId = createUserRes.body.data.id;

    // Test Change Password
    const changePassRes = await request(`/admin/users/${testUserId}/password`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        currentPassword: "TemporaryPassword123!",
        newPassword: "BrandNewSecurePassword456!",
        confirmPassword: "BrandNewSecurePassword456!",
      }),
    });
    assert.strictEqual(changePassRes.status, 200, "Password change must succeed");

    // Test Update Avatar
    const updateAvatarRes = await request(`/admin/users/${testUserId}/avatar`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
      }),
    });
    assert.strictEqual(updateAvatarRes.status, 200, "Avatar update must succeed");
    assert.strictEqual(
      updateAvatarRes.body.data.avatar,
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"
    );

    const deleteUserRes = await request(`/admin/users/${testUserId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(deleteUserRes.status, 200);

    const verifyDeletedUser = await request(`/admin/users/${testUserId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(verifyDeletedUser.status, 404, "Soft-deleted user must not be found");

    // 10. Calendar Events Scheduling
    const createEventRes = await request("/admin/calendar/events", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: "E2E Architecture Review Demo",
        description: "Validating automated scheduler",
        category: "client-demo",
        date: "2026-10-25",
        time: "10:00",
        endTime: "11:30",
        color: "emerald",
        dotColor: "#10b981",
      }),
    });
    assert.strictEqual(createEventRes.status, 201);
    const eventId = createEventRes.body.data.id;

    const deleteEventRes = await request(`/admin/calendar/events/${eventId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(deleteEventRes.status, 200);

    // 11. Analytics Overview & Inquiries Lifecycle
    const analyticsRes = await request("/admin/analytics/overview", {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(analyticsRes.status, 200);
    assert.ok(analyticsRes.body.data.kpis.totalVisitors >= 0);

    const createInquiryRes = await request("/admin/analytics/inquiries", {
      method: "POST",
      body: JSON.stringify({
        sender: "E2E Enterprise Partner",
        company: "Global Tech Venture",
        email: "partner@globaltech.com",
        category: "Cloud Migration",
        budget: "Rp 250.000.000+",
        source: "Direct",
        origin: "Singapore",
        message: "Requesting E2E validation quotation",
      }),
    });
    assert.strictEqual(createInquiryRes.status, 201);
    const inquiryId = createInquiryRes.body.data.id;

    const updateInquiryRes = await request(`/admin/analytics/inquiries/${inquiryId}/status`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: "In Review" }),
    });
    assert.strictEqual(updateInquiryRes.status, 200);

    const deleteInquiryRes = await request(`/admin/analytics/inquiries/${inquiryId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(deleteInquiryRes.status, 200);

    // 12. Dynamic CMS & SEO Endpoints
    const cmsContentRes = await request("/admin/website-content");
    assert.strictEqual(cmsContentRes.status, 200);
    assert.ok("sections" in cmsContentRes.body.data);

    const updateCmsRes = await request("/admin/website-content", {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        items: [
          {
            sectionKey: "hero",
            fieldKey: "headline",
            fieldValue: "Grove Studio | Enterprise Engineering Cockpit",
          },
        ],
      }),
    });
    assert.strictEqual(updateCmsRes.status, 200);

    const sitemapRes = await request("/admin/website-content/sitemap.xml");
    assert.strictEqual(sitemapRes.status, 200);
    assert.ok(sitemapRes.body.includes("<urlset"), "Sitemap must contain <urlset");

    const robotsRes = await request("/admin/website-content/robots.txt");
    assert.strictEqual(robotsRes.status, 200);
    assert.ok(robotsRes.body.includes("Sitemap:"), "Robots.txt must declare Sitemap directive");

    // 14. Projects Lifecycle & Catalog Endpoints
    const createProjectRes = await request("/admin/projects", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: "Finora Cloud Dashboard",
        category: "FinTech · Web App",
        description: "Enterprise high-throughput financial telemetry cockpit",
        industry: "FinTech / SaaS",
        duration: "6 Months",
        services: "UI/UX Design, Web App",
        client: "Finora Capital",
        coverImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1800",
        tags: ["Fintech", "SaaS", "Web", "AI"],
        results: ["Reduced manual workload by **65%**", "Increased data accuracy to **99%**"],
        status: "published",
      }),
    });
    assert.strictEqual(createProjectRes.status, 201, "Project creation must return 201");
    const testProjectId = createProjectRes.body.data.id;
    const testProjectSlug = createProjectRes.body.data.slug;
    assert.ok(testProjectId);
    assert.ok(testProjectSlug);

    const publicProjectsRes = await request("/projects");
    assert.strictEqual(publicProjectsRes.status, 200);
    assert.ok(Array.isArray(publicProjectsRes.body.data.projects));

    const projectDetailRes = await request(`/projects/${testProjectSlug}`);
    assert.strictEqual(projectDetailRes.status, 200);
    assert.strictEqual(projectDetailRes.body.data.title, "Finora Cloud Dashboard");

    const updateProjectRes = await request(`/admin/projects/${testProjectId}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        description: "Updated high-throughput financial cockpit",
      }),
    });
    assert.strictEqual(updateProjectRes.status, 200);

    const deleteProjectRes = await request(`/admin/projects/${testProjectId}?force=true`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(deleteProjectRes.status, 200);

    // 15. Blog Articles Lifecycle & Rich Sections Endpoints
    const createBlogRes = await request("/admin/blogs", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: "Crafting Resilient Enterprise Workspaces with Grove",
        category: "Technology",
        summary: "An in-depth retrospective on scalable micro-frontends, real-time sync, and code craft.",
        authorName: "Jack Walsh",
        authorRole: "Lead Architect",
        coverImage: "https://images.unsplash.com/photo-1555421689-d68471e189f2?w=1200",
        sections: [
          {
            type: "heading2",
            text: "Architecting for Zero Technical Debt",
          },
          {
            type: "paragraph",
            text: "When building enterprise platforms, **simplicity** and **clean boundaries** are essential.",
          },
          {
            type: "quote",
            text: "The best component library is the one you can inspect and modify without permission.",
            author: "Jack Walsh",
          },
          {
            type: "image",
            src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200",
            alt: "System Architecture Diagram",
            caption: "Grove Distributed Synchronization Architecture",
          },
        ],
        status: "published",
      }),
    });
    assert.strictEqual(createBlogRes.status, 201, "Blog creation must return 201");
    const testBlogId = createBlogRes.body.data.id;
    const testBlogSlug = createBlogRes.body.data.slug;
    assert.ok(testBlogId);
    assert.ok(testBlogSlug);

    const publicBlogsRes = await request("/blogs");
    assert.strictEqual(publicBlogsRes.status, 200);
    assert.ok(Array.isArray(publicBlogsRes.body.data.blogs));

    const blogDetailRes = await request(`/blogs/${testBlogSlug}`);
    assert.strictEqual(blogDetailRes.status, 200);
    assert.strictEqual(blogDetailRes.body.data.title, "Crafting Resilient Enterprise Workspaces with Grove");
    assert.strictEqual(blogDetailRes.body.data.sections.length, 4);

    const updateBlogRes = await request(`/admin/blogs/${testBlogId}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        summary: "Updated article summary for validation",
      }),
    });
    assert.strictEqual(updateBlogRes.status, 200);

    const deleteBlogRes = await request(`/admin/blogs/${testBlogId}?force=true`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(deleteBlogRes.status, 200);

    // 16. Catalogue Pricelist JSON, CRUD & Live Estimate Calculation
    const catalogueListRes = await request("/catalogue");
    assert.strictEqual(catalogueListRes.status, 200, "Public GET /api/catalogue must return 200");
    assert.ok(catalogueListRes.body.data.packages.length >= 7, "Catalogue must contain seeded packages");
    assert.ok(catalogueListRes.body.data.addons.length >= 7, "Catalogue must contain seeded add-ons");

    const catalogueJsonRes = await request("/catalogue/json");
    assert.strictEqual(catalogueJsonRes.status, 200, "Public GET /api/catalogue/json must return 200");
    assert.strictEqual(catalogueJsonRes.body.data.currency, "IDR");
    assert.ok(Array.isArray(catalogueJsonRes.body.data.packages));

    const estimateRes = await request("/catalogue/estimate", {
      method: "POST",
      body: JSON.stringify({
        brief: "Saya butuh toko online katalog produk lengkap dengan payment gateway",
        language: "id",
      }),
    });
    assert.strictEqual(estimateRes.status, 200, "POST /api/catalogue/estimate must return 200");
    assert.strictEqual(estimateRes.body.data.matchedPackage.code, "ecommerce-catalog");
    assert.strictEqual(estimateRes.body.data.currency, "IDR");
    assert.strictEqual(estimateRes.body.data.totalAmount, 8500000);
    assert.strictEqual(estimateRes.body.data.dpAmount, 4250000);
    assert.strictEqual(estimateRes.body.data.finalAmount, 4250000);

    const estimateUsdRes = await request("/catalogue/estimate", {
      method: "POST",
      body: JSON.stringify({
        brief: "I need an online store product catalog with payment gateway",
        language: "en",
      }),
    });
    assert.strictEqual(estimateUsdRes.status, 200, "English estimate must return 200");
    assert.strictEqual(estimateUsdRes.body.data.currency, "USD");
    assert.strictEqual(estimateUsdRes.body.data.totalAmount, 535);
    assert.strictEqual(estimateUsdRes.body.data.dpAmount, 268);
    assert.strictEqual(estimateUsdRes.body.data.finalAmount, 267);
    assert.ok(estimateUsdRes.body.data.totalCost.includes("$"), "USD totalCost must use dollar sign");

    const createCatRes = await request("/admin/catalogue", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        code: "e2e-test-addon",
        itemType: "addon",
        category: "Integration",
        name: "E2E Test Integration Add-on",
        price: 500000,
        billingCycle: "one-time",
        isActive: false,
      }),
    });
    assert.strictEqual(createCatRes.status, 201);
    const createdCatId = createCatRes.body.data.id;

    const updateCatRes = await request(`/admin/catalogue/${createdCatId}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ price: 650000 }),
    });
    assert.strictEqual(updateCatRes.status, 200);
    assert.strictEqual(updateCatRes.body.data.price, 650000);

    const deleteCatRes = await request(`/admin/catalogue/${createdCatId}?force=true`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(deleteCatRes.status, 200);

    // 17. ManageEngine Ticketing Fields (Ticket Number, Type, Urgent Priority, On Hold Status)
    const createTicketRes = await request("/admin/tasks", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        workspaceId,
        title: "Production webhook latency spike",
        ticketType: "incident",
        category: "Infrastructure",
        priority: "urgent",
        status: "on-hold",
        onHoldReason: "Waiting for upstream webhook logs",
        onHoldUntil: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        onHoldNextStatus: "in-progress",
        requesterName: "Operations Team",
        requesterEmail: "ops@grove.test",
      }),
    });
    assert.strictEqual(createTicketRes.status, 201);
    const ticketId = createTicketRes.body.data.id;
    assert.match(createTicketRes.body.data.ticketNumber, /^REQ-\d{4}$/);
    assert.strictEqual(createTicketRes.body.data.ticketType, "incident");
    assert.strictEqual(createTicketRes.body.data.priority, "urgent");
    assert.strictEqual(createTicketRes.body.data.status, "on-hold");

    await request(`/admin/tasks/${ticketId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    // 13. Workspace Teardown & Task Cleanup
    await request(`/admin/tasks/${taskId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    await request(`/admin/invoices/${generatedInvoice.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    await request(`/admin/workspaces/${workspaceId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    console.log("All 17 E2E Integration Test suites executed and passed successfully.");
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

runE2ETests()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error("E2E Integration Test Suite Failed:", err);
    process.exit(1);
  });
