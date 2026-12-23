const canvaService = require("./canvaService");

const DEFAULT_CANVA_MCP_URL = "https://mcp.canva.com/mcp";

const MCP_FORMAT_MAP = {
  instagram_post: "Instagram Post (4:5)",
  instagram_feed: "Instagram Post (4:5)",
  instagram_square: "Instagram Post",
  instagram_story: "Instagram Story",
  tiktok_story: "Instagram Story",
  presentation: "Presentation",
  poster: "Poster (Portrait)",
  facebook_post: "Facebook Post",
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getMcpConfig() {
  const url = String(process.env.CANVA_MCP_URL || DEFAULT_CANVA_MCP_URL).trim();
  const explicitToken = String(process.env.CANVA_MCP_ACCESS_TOKEN || "").trim();
  const canvaStatus = canvaService.getStatus();
  return {
    url,
    hasExplicitToken: Boolean(explicitToken),
    hasCanvaOAuthToken: Boolean(canvaStatus.connected),
    configured: Boolean(explicitToken || canvaStatus.connected),
  };
}

async function resolveBearerToken() {
  const explicitToken = String(process.env.CANVA_MCP_ACCESS_TOKEN || "").trim();
  if (explicitToken) return explicitToken;
  return await canvaService.getValidAccessToken();
}

/**
 * Connects a short-lived MCP client to Canva's hosted Streamable HTTP MCP server
 * (`https://mcp.canva.com/mcp`) using the official `@modelcontextprotocol/sdk`.
 */
async function withCanvaMcpClient(fn) {
  const cfg = getMcpConfig();
  if (!cfg.configured) {
    throw new Error(
      "Canva MCP belum memiliki token. Hubungkan Canva lewat /api/auth/canva/connect atau isi CANVA_MCP_ACCESS_TOKEN di backend/.env."
    );
  }

  const token = await resolveBearerToken();

  const [{ Client }, { StreamableHTTPClientTransport }] = await Promise.all([
    import("@modelcontextprotocol/sdk/client/index.js"),
    import("@modelcontextprotocol/sdk/client/streamableHttp.js"),
  ]);

  const transport = new StreamableHTTPClientTransport(new URL(cfg.url), {
    requestInit: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });

  const client = new Client(
    { name: "grove-virtual-office", version: "1.0.0" },
    { capabilities: {} }
  );

  await client.connect(transport);
  try {
    return await fn(client);
  } finally {
    try {
      await client.close();
    } catch {
      // ignore close errors
    }
  }
}

function parseMcpToolResult(res) {
  const rawText = (res?.content || [])
    .map((c) => (c.type === "text" ? c.text : JSON.stringify(c)))
    .join("\n");
  try {
    return { parsed: JSON.parse(rawText), rawText };
  } catch {
    return { parsed: null, rawText };
  }
}

async function listMcpTools() {
  return withCanvaMcpClient(async (client) => {
    const result = await client.listTools();
    const tools = Array.isArray(result?.tools) ? result.tools : [];
    return {
      ok: true,
      count: tools.length,
      tools: tools.map((t) => ({
        name: t.name,
        description: t.description || "",
      })),
    };
  });
}

/**
 * Calls Canva MCP's native `create-design` (with optional Unsplash `photoUrl` passed via `references`)
 * and polls `get-create-design-async-job` until Canva finishes generating the editable design,
 * then exports a PNG preview to backend/uploads/ai-media/.
 */
async function generateDesignViaMcp({
  query,
  designType = "instagram_post",
  photoUrl = null,
  exportToLocal = true,
} = {}) {
  const safeBrief = String(query || "").trim();
  if (!safeBrief) {
    return { ok: false, error: "Brief desain untuk Canva MCP wajib diisi." };
  }

  let uploadedAssetId = null;
  if (photoUrl) {
    try {
      const uploaded = await canvaService.uploadAssetFromLocal(photoUrl, "Grove Unsplash Reference");
      uploadedAssetId = uploaded?.assetId || null;
    } catch {
      // Continue without reference if local photo upload fails
    }
  }

  try {
    const mcpResult = await withCanvaMcpClient(async (client) => {
      const args = {
        brief: safeBrief,
        format: MCP_FORMAT_MAP[designType] || "Instagram Post (4:5)",
        user_intent: "Create an on-brand editable social media design for Grove.",
      };
      if (uploadedAssetId) {
        args.references = [uploadedAssetId];
      }

      const startRes = await client.callTool({
        name: "create-design",
        arguments: args,
      });

      const { parsed: startParsed, rawText: startRaw } = parseMcpToolResult(startRes);
      if (startRes?.isError || !startParsed) {
        return {
          ok: false,
          error: `Canva MCP create-design gagal: ${startRaw.slice(0, 500)}`,
        };
      }

      // Some responses may already contain the completed design
      if (startParsed?.design?.id || startParsed?.designs?.[0]?.id) {
        return { ok: true, data: startParsed };
      }

      let jobId = startParsed?.job_id || startParsed?.job?.id;
      let continuationToken = startParsed?.continuation_token;
      let waitSeconds = Number(startParsed?.polling_policy?.wait_seconds || 3);

      if (!jobId || !continuationToken) {
        return {
          ok: false,
          error: `Canva MCP tidak mengembalikan job_id / continuation_token: ${startRaw.slice(0, 500)}`,
        };
      }

      for (let attempt = 0; attempt < 25; attempt++) {
        await sleep(Math.max(1, Math.min(10, waitSeconds)) * 1000);

        const pollRes = await client.callTool({
          name: "get-create-design-async-job",
          arguments: {
            job_id: jobId,
            continuation_token: continuationToken,
            user_intent: "Poll Canva design generation job until ready.",
          },
        });

        const { parsed: pollParsed, rawText: pollRaw } = parseMcpToolResult(pollRes);
        if (pollRes?.isError) {
          return {
            ok: false,
            error: `Canva MCP polling gagal: ${pollRaw.slice(0, 500)}`,
          };
        }

        const status = String(pollParsed?.status || pollParsed?.job?.status || "").toLowerCase();
        if (
          status === "success" ||
          status === "completed" ||
          pollParsed?.design?.id ||
          pollParsed?.designs?.[0]?.id
        ) {
          return { ok: true, data: pollParsed };
        }
        if (status === "failed" || status === "error") {
          return {
            ok: false,
            error: `Canva MCP job gagal: ${pollParsed?.error?.message || pollRaw.slice(0, 500)}`,
          };
        }

        if (pollParsed?.continuation_token) {
          continuationToken = pollParsed.continuation_token;
        }
        if (pollParsed?.polling_policy?.wait_seconds) {
          waitSeconds = Number(pollParsed.polling_policy.wait_seconds);
        }
      }

      return { ok: false, error: "Canva MCP create-design timeout setelah menunggu hasil." };
    });

    if (!mcpResult.ok) {
      return mcpResult;
    }

    const payload = mcpResult.data || {};
    const primaryDesign =
      payload?.design ||
      payload?.designs?.[0] ||
      payload?.result?.designs?.[0] ||
      null;

    const designId = primaryDesign?.id || primaryDesign?.design_id || null;
    const editUrl =
      primaryDesign?.url ||
      primaryDesign?.edit_url ||
      primaryDesign?.urls?.edit_url ||
      null;

    let exportedUrl = null;
    let exportWarning = null;
    if (exportToLocal && designId) {
      try {
        const exported = await canvaService.exportDesignToLocal(designId, { format: "png" });
        exportedUrl = exported?.url || null;
      } catch (expErr) {
        exportWarning = expErr.message;
      }
    }

    return {
      ok: true,
      toolUsed: "create-design",
      designId,
      title: primaryDesign?.title || "Grove Canva MCP Design",
      editUrl,
      exportedUrl,
      exportWarning,
      referenceAssetId: uploadedAssetId,
      rawSummary: !designId ? JSON.stringify(payload).slice(0, 800) : undefined,
    };
  } catch (err) {
    return {
      ok: false,
      error: err.message,
      hint:
        "Pastikan Canva sudah terhubung lewat /api/auth/canva/connect dan Canva MCP aktif di Outside Canva.",
    };
  }
}

module.exports = {
  getMcpConfig,
  listMcpTools,
  generateDesignViaMcp,
};
