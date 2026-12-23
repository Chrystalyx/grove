/**
 * Live Web Research & Trending News Service for Grove AI Agents (Balmond).
 * Priority:
 * 1. Tavily Search API (if TAVILY_API_KEY is set in backend/.env)
 * 2. Serper Google Search API (if SERPER_API_KEY is set in backend/.env)
 * 3. Built-in zero-key fallback: DuckDuckGo HTML + Google News RSS + Wikipedia API
 *
 * Always returns verified, real `https://` URLs so AI agents never fabricate citations.
 */

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

function decodeHtmlEntities(str = "") {
  return String(str)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function unwrapDuckDuckGoUrl(rawHref = "") {
  try {
    const cleaned = decodeHtmlEntities(rawHref);
    if (cleaned.startsWith("//")) {
      const u = new URL(`https:${cleaned}`);
      const uddg = u.searchParams.get("uddg");
      if (uddg && /^https?:\/\//i.test(uddg)) return uddg;
      return u.toString();
    }
    if (cleaned.startsWith("/l/?")) {
      const u = new URL(`https://duckduckgo.com${cleaned}`);
      const uddg = u.searchParams.get("uddg");
      if (uddg && /^https?:\/\//i.test(uddg)) return uddg;
    }
    if (/^https?:\/\//i.test(cleaned)) return cleaned;
  } catch {
    // ignore malformed URLs
  }
  return null;
}

async function searchWithTavily(query, limit, topic) {
  const apiKey = String(process.env.TAVILY_API_KEY || "").trim();
  if (!apiKey) return null;

  const res = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      topic: topic === "news" ? "news" : "general",
      max_results: limit,
      search_depth: "basic",
    }),
  });
  if (!res.ok) return null;
  const data = await res.json().catch(() => ({}));
  const results = Array.isArray(data?.results) ? data.results : [];
  return {
    provider: "tavily",
    results: results
      .filter((r) => r?.url && /^https?:\/\//i.test(r.url))
      .slice(0, limit)
      .map((r) => ({
        title: String(r.title || "").trim(),
        url: r.url,
        snippet: String(r.content || "").trim().slice(0, 320),
        publishedAt: r.published_date || null,
      })),
  };
}

async function searchWithSerper(query, limit, topic) {
  const apiKey = String(process.env.SERPER_API_KEY || "").trim();
  if (!apiKey) return null;

  const endpoint =
    topic === "news"
      ? "https://google.serper.dev/news"
      : "https://google.serper.dev/search";

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "X-API-KEY": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ q: query, gl: "id", hl: "id", num: limit }),
  });
  if (!res.ok) return null;
  const data = await res.json().catch(() => ({}));
  const list = topic === "news" ? data?.news || [] : data?.organic || [];
  return {
    provider: "serper",
    results: list
      .filter((r) => r?.link && /^https?:\/\//i.test(r.link))
      .slice(0, limit)
      .map((r) => ({
        title: String(r.title || "").trim(),
        url: r.link,
        snippet: String(r.snippet || "").trim().slice(0, 320),
        publishedAt: r.date || null,
      })),
  };
}

async function searchDuckDuckGoHtml(query, limit) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
      signal: controller.signal,
    });
    if (!res.ok) return [];
    const html = await res.text();

    const results = [];
    const linkRe =
      /<a[^>]*class="[^"]*result__a[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
    const snippetRe = /<a[^>]*class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/a>/gi;

    const links = [];
    let m;
    while ((m = linkRe.exec(html)) !== null) {
      const realUrl = unwrapDuckDuckGoUrl(m[1]);
      if (realUrl) {
        links.push({ url: realUrl, title: decodeHtmlEntities(m[2]) });
      }
    }

    const snippets = [];
    while ((m = snippetRe.exec(html)) !== null) {
      snippets.push(decodeHtmlEntities(m[1]));
    }

    for (let i = 0; i < links.length && results.length < limit; i += 1) {
      results.push({
        title: links[i].title,
        url: links[i].url,
        snippet: (snippets[i] || "").slice(0, 320),
        publishedAt: null,
      });
    }
    return results;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function searchGoogleNewsRss(query, limit, lang = "id") {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const hl = lang === "en" ? "en-US" : "id";
    const gl = lang === "en" ? "US" : "ID";
    const ceid = lang === "en" ? "US:en" : "ID:id";
    const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(
      query
    )}&hl=${hl}&gl=${gl}&ceid=${ceid}`;

    const res = await fetch(rssUrl, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/rss+xml, application/xml" },
      signal: controller.signal,
    });
    if (!res.ok) return [];
    const xml = await res.text();

    const items = [];
    const itemRe = /<item>([\s\S]*?)<\/item>/gi;
    let m;
    while ((m = itemRe.exec(xml)) !== null && items.length < limit) {
      const block = m[1];
      const titleMatch = /<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>|<title>([\s\S]*?)<\/title>/i.exec(
        block
      );
      const linkMatch = /<link>([\s\S]*?)<\/link>/i.exec(block);
      const pubDateMatch = /<pubDate>([\s\S]*?)<\/pubDate>/i.exec(block);
      const sourceMatch = /<source[^>]*url="([^"]+)"[^>]*>([\s\S]*?)<\/source>/i.exec(block);

      const title = decodeHtmlEntities(titleMatch?.[1] || titleMatch?.[2] || "");
      const link = decodeHtmlEntities(linkMatch?.[1] || "");
      const sourceName = decodeHtmlEntities(sourceMatch?.[2] || "");
      const sourceHome = sourceMatch?.[1] || null;

      if (title && /^https?:\/\//i.test(link)) {
        items.push({
          title,
          url: link,
          source: sourceName || null,
          sourceUrl: sourceHome,
          snippet: sourceName ? `Berita dari ${sourceName}: ${title}` : title,
          publishedAt: pubDateMatch ? decodeHtmlEntities(pubDateMatch[1]) : null,
        });
      }
    }
    return items;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function searchWikipedia(query, limit, lang = "id") {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const api = `https://${lang}.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(
      query
    )}&limit=${limit}&namespace=0&format=json`;
    const res = await fetch(api, {
      headers: { "User-Agent": USER_AGENT },
      signal: controller.signal,
    });
    if (!res.ok) return [];
    const data = await res.json().catch(() => []);
    const titles = Array.isArray(data?.[1]) ? data[1] : [];
    const descs = Array.isArray(data?.[2]) ? data[2] : [];
    const urls = Array.isArray(data?.[3]) ? data[3] : [];
    const results = [];
    for (let i = 0; i < titles.length && results.length < limit; i += 1) {
      if (urls[i] && /^https?:\/\//i.test(urls[i])) {
        results.push({
          title: titles[i],
          url: urls[i],
          snippet: descs[i] || titles[i],
          publishedAt: null,
        });
      }
    }
    return results;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function searchWeb({ query, topic = "general", limit = 6, lang = "id" } = {}) {
  const cleanQuery = String(query || "").trim();
  if (!cleanQuery) {
    return { ok: false, error: "Query pencarian tidak boleh kosong.", results: [] };
  }
  const safeLimit = Math.min(Math.max(Number(limit) || 6, 1), 10);

  // 1. Premium AI Search APIs if configured
  const tavily = await searchWithTavily(cleanQuery, safeLimit, topic).catch(() => null);
  if (tavily && tavily.results.length > 0) {
    return { ok: true, query: cleanQuery, ...tavily };
  }

  const serper = await searchWithSerper(cleanQuery, safeLimit, topic).catch(() => null);
  if (serper && serper.results.length > 0) {
    return { ok: true, query: cleanQuery, ...serper };
  }

  // 2. Zero-key live fallback (Google News RSS for trending news + DuckDuckGo HTML + Wikipedia)
  if (topic === "news") {
    const news = await searchGoogleNewsRss(cleanQuery, safeLimit, lang);
    if (news.length > 0) {
      return { ok: true, query: cleanQuery, provider: "google-news-rss", results: news };
    }
  }

  const ddg = await searchDuckDuckGoHtml(cleanQuery, safeLimit);
  if (ddg.length > 0) {
    return { ok: true, query: cleanQuery, provider: "duckduckgo", results: ddg };
  }

  const newsFallback = await searchGoogleNewsRss(cleanQuery, safeLimit, lang);
  if (newsFallback.length > 0) {
    return { ok: true, query: cleanQuery, provider: "google-news-rss", results: newsFallback };
  }

  const wiki = await searchWikipedia(cleanQuery, safeLimit, lang);
  if (wiki.length > 0) {
    return { ok: true, query: cleanQuery, provider: "wikipedia", results: wiki };
  }

  return {
    ok: false,
    query: cleanQuery,
    provider: "none",
    results: [],
    error: "Tidak ada hasil pencarian ditemukan saat ini. Coba kata kunci yang lebih singkat.",
  };
}

module.exports = {
  searchWeb,
};
