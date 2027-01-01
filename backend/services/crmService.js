const { Op } = require("sequelize");
const {
  CrmLead,
  CrmActivity,
  User,
  Workspace,
  Invoice,
} = require("../models");
const leadAuditorService = require("./leadAuditorService");
const sdlcService = require("./sdlcService");
const invoiceService = require("./invoiceService");
const { searchWeb } = require("./ai/webSearchService");

const VALID_STAGES = ["new", "audited", "contacted", "replied", "proposal", "won", "lost"];
const VALID_SOURCES = [
  "manual",
  "csv",
  "google-maps",
  "openstreetmap",
  "web-search",
  "instagram",
  "threads",
  "x",
  "inquiry",
];

const AGGREGATOR_DOMAINS = [
  "facebook.com",
  "instagram.com",
  "tiktok.com",
  "youtube.com",
  "linkedin.com",
  "twitter.com",
  "x.com",
  "wikipedia.org",
  "tripadvisor.",
  "google.com",
  "tokopedia.com",
  "shopee.co.id",
  "bukalapak.com",
  "blibli.com",
  "yelp.com",
];

function escapeOverpassRegex(str) {
  return String(str || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizePhoneDigits(raw) {
  const digits = String(raw || "").replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

async function logActivity({ leadId, type, summary, metadata = null, actorId = null }) {
  return CrmActivity.create({
    leadId,
    type,
    summary,
    metadata,
    actorId: actorId || null,
  });
}

const crmService = {
  "read-CrmOverview": async () => {
    const [leads, recentActivities] = await Promise.all([
      CrmLead.findAll({
        attributes: [
          "id",
          "businessName",
          "category",
          "stage",
          "source",
          "opportunityScore",
          "estimatedValueIdr",
        ],
      }),
      CrmActivity.findAll({
        include: [
          { model: CrmLead, as: "lead", attributes: ["id", "businessName", "category"] },
          { model: User, as: "actor", attributes: ["id", "name", "username"] },
        ],
        order: [["createdAt", "DESC"]],
        limit: 12,
      }),
    ]);

    const counts = {
      total: leads.length,
      new: 0,
      audited: 0,
      contacted: 0,
      replied: 0,
      proposal: 0,
      won: 0,
      lost: 0,
    };

    const byCategory = new Map();

    for (const lead of leads) {
      if (counts[lead.stage] !== undefined) counts[lead.stage] += 1;

      const cat = String(lead.category || "General").trim() || "General";
      if (!byCategory.has(cat)) {
        byCategory.set(cat, {
          category: cat,
          leads: 0,
          contacted: 0,
          replied: 0,
          won: 0,
        });
      }
      const entry = byCategory.get(cat);
      entry.leads += 1;
      if (["contacted", "replied", "proposal", "won"].includes(lead.stage)) {
        entry.contacted += 1;
      }
      if (["replied", "proposal", "won"].includes(lead.stage)) {
        entry.replied += 1;
      }
      if (lead.stage === "won") entry.won += 1;
    }

    const totalContacted = counts.contacted + counts.replied + counts.proposal + counts.won;
    const totalReplied = counts.replied + counts.proposal + counts.won;

    const whatWorks = Array.from(byCategory.values())
      .map((row) => ({
        ...row,
        replyRate: row.contacted > 0 ? Math.round((row.replied / row.contacted) * 100) : 0,
      }))
      .sort((a, b) => b.leads - a.leads);

    return {
      stats: {
        ...counts,
        totalContacted,
        totalReplied,
        replyRate: totalContacted > 0 ? Math.round((totalReplied / totalContacted) * 100) : 0,
        winRate: totalContacted > 0 ? Math.round((counts.won / totalContacted) * 100) : 0,
      },
      whatWorks,
      recentActivities,
      officialWhatsAppConfigured: Boolean(
        String(process.env.WHATSAPP_CLOUD_TOKEN || "").trim() &&
          String(process.env.WHATSAPP_PHONE_NUMBER_ID || "").trim()
      ),
    };
  },

  "read-CrmLeads": async ({ search = "", stage = "all", source = "all", limit = 100 } = {}) => {
    const where = {};
    if (stage && stage !== "all" && VALID_STAGES.includes(stage)) {
      where.stage = stage;
    }
    if (source && source !== "all" && VALID_SOURCES.includes(source)) {
      where.source = source;
    }
    const q = String(search || "").trim();
    if (q) {
      where[Op.or] = [
        { businessName: { [Op.like]: `%${q}%` } },
        { category: { [Op.like]: `%${q}%` } },
        { location: { [Op.like]: `%${q}%` } },
        { websiteUrl: { [Op.like]: `%${q}%` } },
        { whatsapp: { [Op.like]: `%${q}%` } },
      ];
    }

    const safeLimit = Math.min(Math.max(Number(limit) || 100, 1), 300);
    const leads = await CrmLead.findAll({
      where,
      include: [
        { model: User, as: "owner", attributes: ["id", "name", "username"] },
        { model: Workspace, as: "workspace", attributes: ["id", "name"] },
      ],
      order: [["updatedAt", "DESC"]],
      limit: safeLimit,
    });
    return leads;
  },

  "read-CrmLeadDetail": async (leadId) => {
    const lead = await CrmLead.findByPk(leadId, {
      include: [
        { model: User, as: "owner", attributes: ["id", "name", "username"] },
        { model: Workspace, as: "workspace", attributes: ["id", "name"] },
        {
          model: CrmActivity,
          as: "activities",
          include: [{ model: User, as: "actor", attributes: ["id", "name", "username"] }],
        },
      ],
      order: [[{ model: CrmActivity, as: "activities" }, "createdAt", "DESC"]],
    });

    if (!lead) {
      const err = new Error(`CRM lead '${leadId}' not found`);
      err.statusCode = 404;
      throw err;
    }
    return lead;
  },

  "create-CrmLead": async (payload = {}, actorId = null) => {
    const businessName = String(payload.businessName || "").trim();
    if (!businessName) {
      const err = new Error("Business name is required");
      err.statusCode = 400;
      throw err;
    }

    const source = VALID_SOURCES.includes(payload.source) ? payload.source : "manual";
    const stage = VALID_STAGES.includes(payload.stage) ? payload.stage : "new";

    const created = await CrmLead.create({
      businessName,
      category: String(payload.category || "General").trim() || "General",
      location: payload.location ? String(payload.location).trim() : null,
      source,
      websiteUrl: payload.websiteUrl ? String(payload.websiteUrl).trim() : null,
      phone: payload.phone ? String(payload.phone).trim() : null,
      whatsapp: payload.whatsapp ? String(payload.whatsapp).trim() : null,
      email: payload.email ? String(payload.email).trim() : null,
      socialHandle: payload.socialHandle ? String(payload.socialHandle).trim() : null,
      notes: payload.notes ? String(payload.notes).trim() : null,
      stage,
      estimatedValueIdr: Math.max(0, Math.round(Number(payload.estimatedValueIdr) || 0)),
      ownerId: payload.ownerId || actorId || null,
    });

    await logActivity({
      leadId: created.id,
      type: "created",
      summary: `Lead "${businessName}" added from ${source}.`,
      actorId,
    });

    return crmService["read-CrmLeadDetail"](created.id);
  },

  "import-CrmLeads": async (rows = [], actorId = null) => {
    if (!Array.isArray(rows) || rows.length === 0) {
      const err = new Error("Provide at least one row to import");
      err.statusCode = 400;
      throw err;
    }

    const existing = await CrmLead.findAll({
      attributes: ["businessName", "websiteUrl", "whatsapp"],
    });
    const seen = new Set(
      existing.map((e) => `${String(e.businessName || "").toLowerCase()}|${String(e.whatsapp || "")}`)
    );

    let imported = 0;
    let skipped = 0;

    for (const raw of rows.slice(0, 200)) {
      const businessName = String(raw.businessName || raw.name || "").trim();
      if (!businessName) {
        skipped += 1;
        continue;
      }
      const wa = String(raw.whatsapp || raw.phone || "").trim();
      const dedupeKey = `${businessName.toLowerCase()}|${wa}`;
      if (seen.has(dedupeKey)) {
        skipped += 1;
        continue;
      }
      seen.add(dedupeKey);

      const lead = await CrmLead.create({
        businessName,
        category: String(raw.category || "General").trim() || "General",
        location: raw.location ? String(raw.location).trim() : null,
        source: "csv",
        websiteUrl: raw.websiteUrl || raw.website ? String(raw.websiteUrl || raw.website).trim() : null,
        phone: raw.phone ? String(raw.phone).trim() : null,
        whatsapp: wa || null,
        email: raw.email ? String(raw.email).trim() : null,
        socialHandle: raw.socialHandle ? String(raw.socialHandle).trim() : null,
        notes: raw.notes ? String(raw.notes).trim() : null,
        stage: "new",
        estimatedValueIdr: Math.max(0, Math.round(Number(raw.estimatedValueIdr) || 0)),
        ownerId: actorId || null,
      });

      await logActivity({
        leadId: lead.id,
        type: "created",
        summary: `Lead "${businessName}" imported via CSV.`,
        actorId,
      });
      imported += 1;
    }

    return { imported, skipped };
  },

  "update-CrmLead": async (leadId, payload = {}, actorId = null) => {
    const lead = await CrmLead.findByPk(leadId);
    if (!lead) {
      const err = new Error(`CRM lead '${leadId}' not found`);
      err.statusCode = 404;
      throw err;
    }

    const previousStage = lead.stage;
    const updates = {};

    if (payload.businessName !== undefined) {
      const clean = String(payload.businessName || "").trim();
      if (!clean) {
        const err = new Error("Business name cannot be empty");
        err.statusCode = 400;
        throw err;
      }
      updates.businessName = clean;
    }
    if (payload.category !== undefined) updates.category = String(payload.category || "General").trim();
    if (payload.location !== undefined) updates.location = payload.location ? String(payload.location).trim() : null;
    if (payload.websiteUrl !== undefined) updates.websiteUrl = payload.websiteUrl ? String(payload.websiteUrl).trim() : null;
    if (payload.phone !== undefined) updates.phone = payload.phone ? String(payload.phone).trim() : null;
    if (payload.whatsapp !== undefined) updates.whatsapp = payload.whatsapp ? String(payload.whatsapp).trim() : null;
    if (payload.email !== undefined) updates.email = payload.email ? String(payload.email).trim() : null;
    if (payload.socialHandle !== undefined) updates.socialHandle = payload.socialHandle ? String(payload.socialHandle).trim() : null;
    if (payload.notes !== undefined) updates.notes = payload.notes ? String(payload.notes) : null;
    if (payload.outreachMessage !== undefined) updates.outreachMessage = payload.outreachMessage ? String(payload.outreachMessage) : null;
    if (payload.estimatedValueIdr !== undefined) updates.estimatedValueIdr = Math.max(0, Math.round(Number(payload.estimatedValueIdr) || 0));
    if (payload.ownerId !== undefined) updates.ownerId = payload.ownerId || null;
    if (payload.source !== undefined && VALID_SOURCES.includes(payload.source)) updates.source = payload.source;

    if (payload.stage !== undefined) {
      if (!VALID_STAGES.includes(payload.stage)) {
        const err = new Error(`Invalid CRM stage '${payload.stage}'`);
        err.statusCode = 400;
        throw err;
      }
      updates.stage = payload.stage;
      if (payload.stage === "contacted" && !lead.lastContactedAt) {
        updates.lastContactedAt = new Date();
      }
      if (payload.stage === "replied" && !lead.repliedAt) {
        updates.repliedAt = new Date();
      }
    }

    await lead.update(updates);

    if (updates.stage && updates.stage !== previousStage) {
      await logActivity({
        leadId: lead.id,
        type: "stage_changed",
        summary: `Stage changed from ${previousStage} to ${updates.stage}.`,
        metadata: { from: previousStage, to: updates.stage },
        actorId,
      });
    }

    return crmService["read-CrmLeadDetail"](lead.id);
  },

  "delete-CrmLead": async (leadId) => {
    const lead = await CrmLead.findByPk(leadId);
    if (!lead) {
      const err = new Error(`CRM lead '${leadId}' not found`);
      err.statusCode = 404;
      throw err;
    }
    await lead.destroy();
    return { deleted: true, id: leadId };
  },

  "audit-CrmLead": async (leadId, actorId = null, language = "id") => {
    const lead = await CrmLead.findByPk(leadId);
    if (!lead) {
      const err = new Error(`CRM lead '${leadId}' not found`);
      err.statusCode = 404;
      throw err;
    }
    if (!lead.websiteUrl) {
      const err = new Error("Add a Website URL to this lead before running an audit");
      err.statusCode = 400;
      throw err;
    }

    const audit = await leadAuditorService["audit-WebsiteUrl"](lead.websiteUrl);
    const outreachMessage = leadAuditorService["build-OutreachMessage"]({
      businessName: lead.businessName,
      category: lead.category,
      audit,
      language,
    });

    const nextStage = lead.stage === "new" ? "audited" : lead.stage;
    await lead.update({
      websiteUrl: audit.url,
      auditSummary: audit,
      opportunityScore: audit.opportunityScore,
      outreachMessage,
      stage: nextStage,
    });

    await logActivity({
      leadId: lead.id,
      type: "audited",
      summary: `Website audited (${audit.responseMs} ms, score ${audit.opportunityScore}/100, ${audit.findings.length} finding(s)).`,
      metadata: {
        responseMs: audit.responseMs,
        opportunityScore: audit.opportunityScore,
        techStack: audit.techStack,
      },
      actorId,
    });

    return crmService["read-CrmLeadDetail"](lead.id);
  },

  "build-OutreachPayload": async (leadId, actorId = null, { message, markContacted = false } = {}) => {
    const lead = await CrmLead.findByPk(leadId);
    if (!lead) {
      const err = new Error(`CRM lead '${leadId}' not found`);
      err.statusCode = 404;
      throw err;
    }

    const digits = normalizePhoneDigits(lead.whatsapp || lead.phone);
    if (!digits) {
      const err = new Error("Add a WhatsApp or phone number before launching outreach");
      err.statusCode = 400;
      throw err;
    }

    const finalMessage = String(message || lead.outreachMessage || "").trim() ||
      leadAuditorService["build-OutreachMessage"]({
        businessName: lead.businessName,
        category: lead.category,
        audit: lead.auditSummary,
        language: "id",
      });

    const updates = { outreachMessage: finalMessage };
    if (markContacted && ["new", "audited"].includes(lead.stage)) {
      updates.stage = "contacted";
      updates.lastContactedAt = new Date();
    } else if (markContacted) {
      updates.lastContactedAt = new Date();
    }
    await lead.update(updates);

    const whatsappUrl = `https://wa.me/${digits}?text=${encodeURIComponent(finalMessage)}`;
    await logActivity({
      leadId: lead.id,
      type: "outreach_opened",
      summary: markContacted
        ? "WhatsApp outreach prepared and lead marked as contacted."
        : "WhatsApp outreach link generated.",
      actorId,
    });

    return {
      whatsappUrl,
      phoneDigits: digits,
      message: finalMessage,
      lead: await crmService["read-CrmLeadDetail"](lead.id),
    };
  },

  "send-OfficialWhatsApp": async (leadId, actorId = null, { message } = {}) => {
    const token = String(process.env.WHATSAPP_CLOUD_TOKEN || "").trim();
    const phoneNumberId = String(process.env.WHATSAPP_PHONE_NUMBER_ID || "").trim();
    if (!token || !phoneNumberId) {
      const err = new Error(
        "Official WhatsApp Cloud API is not configured. Set WHATSAPP_CLOUD_TOKEN and WHATSAPP_PHONE_NUMBER_ID in backend/.env, or use the safe Click-to-WhatsApp button."
      );
      err.statusCode = 400;
      throw err;
    }

    const lead = await CrmLead.findByPk(leadId);
    if (!lead) {
      const err = new Error(`CRM lead '${leadId}' not found`);
      err.statusCode = 404;
      throw err;
    }
    const digits = normalizePhoneDigits(lead.whatsapp || lead.phone);
    if (!digits) {
      const err = new Error("WhatsApp or phone number is required");
      err.statusCode = 400;
      throw err;
    }
    const text = String(message || lead.outreachMessage || "").trim();
    if (!text) {
      const err = new Error("Outreach message cannot be empty");
      err.statusCode = 400;
      throw err;
    }

    const res = await fetch(
      `https://graph.facebook.com/v20.0/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: digits,
          type: "text",
          text: { body: text },
        }),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data?.error?.message || `WhatsApp Cloud API failed (HTTP ${res.status})`);
      err.statusCode = 502;
      throw err;
    }

    await lead.update({
      outreachMessage: text,
      stage: ["new", "audited"].includes(lead.stage) ? "contacted" : lead.stage,
      lastContactedAt: new Date(),
    });

    await logActivity({
      leadId: lead.id,
      type: "outreach_sent",
      summary: "Sent via official Meta WhatsApp Cloud API.",
      metadata: { messageId: data?.messages?.[0]?.id || null },
      actorId,
    });

    return crmService["read-CrmLeadDetail"](lead.id);
  },

  "add-LeadNote": async (leadId, note, actorId = null) => {
    const clean = String(note || "").trim();
    if (!clean) {
      const err = new Error("Note cannot be empty");
      err.statusCode = 400;
      throw err;
    }
    const lead = await CrmLead.findByPk(leadId);
    if (!lead) {
      const err = new Error(`CRM lead '${leadId}' not found`);
      err.statusCode = 404;
      throw err;
    }
    await logActivity({
      leadId: lead.id,
      type: "note",
      summary: clean,
      actorId,
    });
    return crmService["read-CrmLeadDetail"](lead.id);
  },

  "convert-LeadToWorkspace": async (
    leadId,
    { initSdlc = true, createInvoices = false, clientEmail = "", billingAmount = 0 } = {},
    actorId = null
  ) => {
    const lead = await CrmLead.findByPk(leadId);
    if (!lead) {
      const err = new Error(`CRM lead '${leadId}' not found`);
      err.statusCode = 404;
      throw err;
    }
    if (lead.workspaceId) {
      const err = new Error("This lead has already been converted to a workspace");
      err.statusCode = 409;
      throw err;
    }

    const totalAmt = Math.max(0, Math.round(Number(billingAmount || lead.estimatedValueIdr) || 0));
    const finalEmail = String(clientEmail || lead.email || "").trim();
    if (createInvoices && totalAmt > 0 && !finalEmail) {
      const err = new Error("Client email is required to create explicit 50/50 invoices");
      err.statusCode = 400;
      throw err;
    }

    const workspace = await Workspace.create(
      {
        name: lead.businessName,
        category: lead.category || "Engineering",
        description: `Converted from CRM Lead (${lead.source})${lead.location ? ` · ${lead.location}` : ""}`,
        billingAmount: 0,
        ownerId: actorId || null,
      },
      { skipInvoice: true }
    );

    if (initSdlc) {
      await sdlcService["initialize-WorkspaceSdlc"](workspace.id, actorId || null);
    }

    if (createInvoices && totalAmt > 0) {
      const dpAmt = Math.round(totalAmt * 0.5);
      const finalAmt = totalAmt - dpAmt;

      await invoiceService["create-Invoice"]({
        workspaceId: workspace.id,
        client: lead.businessName,
        contact: finalEmail,
        service: `${lead.businessName} — Phase 1 (50% DP)`,
        amount: dpAmt,
        status: "pending",
      });

      await invoiceService["create-Invoice"]({
        workspaceId: workspace.id,
        client: lead.businessName,
        contact: finalEmail,
        service: `${lead.businessName} — Phase 2 (50% Final Settlement)`,
        amount: finalAmt,
        status: "pending",
      });
    }

    await lead.update({
      workspaceId: workspace.id,
      stage: "won",
      email: finalEmail || lead.email,
      estimatedValueIdr: totalAmt,
    });

    await logActivity({
      leadId: lead.id,
      type: "converted",
      summary: `Converted to Workspace "${workspace.name}"${initSdlc ? " with 8-phase SDLC" : ""}${
        createInvoices && totalAmt > 0 ? " and explicit 50/50 invoices" : ""
      }.`,
      metadata: { workspaceId: workspace.id, totalAmt },
      actorId,
    });

    return {
      workspace,
      lead: await crmService["read-CrmLeadDetail"](lead.id),
    };
  },

  "discover-OpenStreetMapLeads": async ({ query, location } = {}, actorId = null) => {
    const niche = String(query || "").trim();
    const loc = String(location || "").trim();
    if (!niche) {
      const err = new Error("Business niche or category is required");
      err.statusCode = 400;
      throw err;
    }
    if (!loc) {
      const err = new Error("Location (city or area) is required for OpenStreetMap search");
      err.statusCode = 400;
      throw err;
    }

    // 1. Geocode location via Nominatim (100% free, no API key)
    const geoRes = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(loc)}`,
      {
        headers: {
          "User-Agent": "GroveLeadDiscovery/1.0 (+https://grovelabs.id)",
          Accept: "application/json",
        },
      }
    );
    const geoData = await geoRes.json().catch(() => []);
    if (!geoRes.ok || !Array.isArray(geoData) || geoData.length === 0) {
      const err = new Error(`Could not resolve location "${loc}" on OpenStreetMap`);
      err.statusCode = 404;
      throw err;
    }

    const lat = Number(geoData[0].lat);
    const lon = Number(geoData[0].lon);
    const safeRegex = escapeOverpassRegex(niche);

    // 2. Query Overpass API within 8km radius for matching businesses
    const overpassQuery = `
[out:json][timeout:20];
(
  node["name"]["amenity"~"${safeRegex}",i](around:8000,${lat},${lon});
  node["name"]["shop"~"${safeRegex}",i](around:8000,${lat},${lon});
  node["name"]["leisure"~"${safeRegex}",i](around:8000,${lat},${lon});
  node["name"]["healthcare"~"${safeRegex}",i](around:8000,${lat},${lon});
  node["name"~"${safeRegex}",i](around:8000,${lat},${lon});
  way["name"]["amenity"~"${safeRegex}",i](around:8000,${lat},${lon});
  way["name"]["shop"~"${safeRegex}",i](around:8000,${lat},${lon});
);
out center 15;
    `.trim();

    const ovRes = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "GroveLeadDiscovery/1.0 (+https://grovelabs.id)",
      },
      body: new URLSearchParams({ data: overpassQuery }).toString(),
    });
    const ovData = await ovRes.json().catch(() => ({}));
    if (!ovRes.ok) {
      const err = new Error(`OpenStreetMap Overpass API failed (HTTP ${ovRes.status}). Try again shortly.`);
      err.statusCode = 502;
      throw err;
    }

    const elements = Array.isArray(ovData.elements) ? ovData.elements : [];
    const created = [];

    for (const el of elements) {
      const tags = el.tags || {};
      const name = String(tags.name || "").trim();
      if (!name) continue;

      const dup = await CrmLead.findOne({ where: { businessName: name } });
      if (dup) continue;

      const phone = String(tags.phone || tags["contact:phone"] || "").trim() || null;
      const websiteUrl =
        String(tags.website || tags["contact:website"] || "").trim() || null;
      const addrParts = [
        tags["addr:street"],
        tags["addr:housenumber"],
        tags["addr:suburb"] || tags["addr:city"],
      ].filter(Boolean);

      const lead = await CrmLead.create({
        businessName: name,
        category: String(tags.amenity || tags.shop || tags.leisure || niche).trim(),
        location: addrParts.length > 0 ? addrParts.join(" ") : loc,
        source: "openstreetmap",
        websiteUrl,
        phone,
        whatsapp: phone,
        email: String(tags.email || tags["contact:email"] || "").trim() || null,
        stage: "new",
        ownerId: actorId || null,
      });

      await logActivity({
        leadId: lead.id,
        type: "created",
        summary: `Discovered via OpenStreetMap ("${niche}" in "${loc}").`,
        actorId,
      });
      created.push(lead);
    }

    return {
      provider: "openstreetmap",
      found: elements.length,
      imported: created.length,
      leads: created,
    };
  },

  "discover-WebSearchLeads": async ({ query, location } = {}, actorId = null) => {
    const niche = String(query || "").trim();
    const loc = String(location || "").trim();
    if (!niche) {
      const err = new Error("Business niche or keyword is required");
      err.statusCode = 400;
      throw err;
    }

    const searchQuery = [niche, loc].filter(Boolean).join(" ").trim();
    const result = await searchWeb({ query: searchQuery, topic: "general", limit: 10, lang: "id" });
    const rawItems = Array.isArray(result?.results) ? result.results : [];

    const filtered = rawItems.filter((item) => {
      try {
        const host = new URL(item.url).hostname.toLowerCase();
        return !AGGREGATOR_DOMAINS.some((bad) => host.includes(bad));
      } catch {
        return false;
      }
    });

    const created = [];
    for (const item of filtered) {
      const title = String(item.title || "").split(/\s[-|–—]\s/)[0].trim().slice(0, 180);
      if (!title) continue;

      const dup = await CrmLead.findOne({
        where: {
          [Op.or]: [{ businessName: title }, { websiteUrl: item.url }],
        },
      });
      if (dup) continue;

      const lead = await CrmLead.create({
        businessName: title,
        category: niche,
        location: loc || null,
        source: "web-search",
        websiteUrl: item.url,
        notes: item.snippet ? String(item.snippet).slice(0, 400) : null,
        stage: "new",
        ownerId: actorId || null,
      });

      await logActivity({
        leadId: lead.id,
        type: "created",
        summary: `Discovered via Web Search (${result.provider || "web"}): "${searchQuery}".`,
        actorId,
      });
      created.push(lead);
    }

    return {
      provider: result?.provider || "web",
      found: filtered.length,
      imported: created.length,
      leads: created,
    };
  },
};

module.exports = crmService;
