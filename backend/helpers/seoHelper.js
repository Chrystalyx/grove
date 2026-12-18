const seoHelper = {
  "generate-JsonLdSchema": (type = "WebSite", payload = {}) => {
    const baseSchema = {
      "@context": "https://schema.org",
      "@type": type,
      name: payload.name || "Grove Workspace Studio",
      url: payload.url || "https://grovelabs.id",
      description: payload.description || "Next-Generation Engineering Workspace Studio",
    };

    if (type === "Organization") {
      baseSchema.logo = payload.logo || "https://grovelabs.id/Logo_Grove.png";
      baseSchema.sameAs = payload.socialLinks || [
        "https://instagram.com/grove.id",
        "https://tiktok.com/@grove.creative",
        "https://x.com/grove_studio",
      ];
    }

    if (type === "SoftwareApplication") {
      baseSchema.applicationCategory = "BusinessApplication";
      baseSchema.operatingSystem = "Web, iOS, Android";
      baseSchema.offers = {
        "@type": "Offer",
        price: payload.price || "0",
        priceCurrency: "IDR",
      };
    }

    return baseSchema;
  },

  "format-MetaTags": (seoRecord = {}) => {
    if (!seoRecord) return null;

    return {
      title: seoRecord.metaTitle || seoRecord.meta_title,
      meta: [
        { name: "description", content: seoRecord.metaDescription || seoRecord.meta_description },
        { name: "keywords", content: seoRecord.metaKeywords || seoRecord.meta_keywords || "" },
        { name: "robots", content: seoRecord.isIndexed ? "index, follow" : "noindex, nofollow" },
        { property: "og:title", content: seoRecord.ogTitle || seoRecord.metaTitle },
        { property: "og:description", content: seoRecord.ogDescription || seoRecord.metaDescription },
        { property: "og:image", content: seoRecord.ogImage || "https://grovelabs.id/hero-building.png" },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: seoRecord.ogTitle || seoRecord.metaTitle },
        { name: "twitter:description", content: seoRecord.ogDescription || seoRecord.metaDescription },
      ],
      link: [
        { rel: "canonical", href: seoRecord.canonicalUrl || seoRecord.canonical_url || "https://grovelabs.id" },
      ],
      structuredData: seoRecord.structuredData || seoRecord.structured_data || null,
    };
  },

  "build-SitemapXml": (seoRecords = [], baseUrl = "https://grovelabs.id") => {
    return seoHelper["generate-SitemapXml"](seoRecords, baseUrl);
  },

  "generate-SitemapXml": (seoRecords = [], baseUrl = "https://grovelabs.id") => {
    const urls = seoRecords
      .filter((rec) => rec.isIndexed !== false)
      .map((rec) => {
        const path = (rec.pagePath || rec.page_path || "/").replace(/^\//, "");
        const loc = `${baseUrl}/${path}`.replace(/\/+$/, "");
        const lastmod = rec.updatedAt
          ? new Date(rec.updatedAt).toISOString().slice(0, 10)
          : new Date().toISOString().slice(0, 10);
        const changefreq = rec.changeFrequency || rec.change_frequency || "weekly";
        const priority = rec.priority || 0.8;

        return `  <url>\n    <loc>${loc || baseUrl}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
      })
      .join("\n");

    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
  },

  "build-RobotsTxt": (baseUrl = "https://grovelabs.id", isProduction = true) => {
    if (!isProduction) {
      return `User-agent: *\nDisallow: /\n\nSitemap: ${baseUrl}/sitemap.xml`;
    }
    return `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml`;
  },
};

module.exports = seoHelper;
