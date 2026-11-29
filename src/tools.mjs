import { z } from "zod";

const APIFY_API_BASE = "https://api.apify.com/v2";

const spendCapField = (defaultUsd) =>
  z
    .number()
    .positive()
    .max(100)
    .optional()
    .describe(
      `Optional hard spend cap in USD for this run (defaults to $${defaultUsd.toFixed(2)}). Passed directly to Apify maxTotalChargeUsd.`
    );

/**
 * Narrow, task-specific MCP tools wrapping all 10 GrowthFetch Labs Apify Actors.
 * Each tool enforces an explicit spend cap and returns clean JSON dataset items.
 */
export const GROWTHFETCH_TOOLS = [
  {
    name: "audit_smb_website",
    actorSlug: "growthfetch~smb-website-lead-audit",
    title: "Audit SMB Websites & Extract Contacts / Lead Score",
    description:
      "Audit one or more local/SMB websites in bulk: extracts emails, phones, social links, HTTPS/mobile/JSON-LD/llms.txt gaps, Meta Pixel & GA4 tags, a 0-100 Redesign Lead Score, and a personalized cold outreach opener. Pay-per-event: $0.02/site (+$0.005 contact subpage crawl, +$0.01 PageSpeed).",
    defaultMaxTotalChargeUsd: 0.5,
    zodShape: {
      urls: z
        .array(z.string().min(1))
        .min(1)
        .max(100)
        .describe("Website URLs or domains to audit (e.g. ['https://example.com'])."),
      crawlContactSubpages: z
        .boolean()
        .optional()
        .default(false)
        .describe("Also crawl /contact and /about pages for extra emails/phones (+$0.005/site)."),
      includePageSpeed: z
        .boolean()
        .optional()
        .default(false)
        .describe("Run Google PageSpeed mobile/desktop Core Web Vitals check (+$0.01/site)."),
      checkLlmsTxt: z
        .boolean()
        .optional()
        .default(true)
        .describe("Check whether the website publishes /llms.txt for AI search crawlers."),
      maxTotalChargeUsd: spendCapField(0.5),
    },
    buildActorInput: ({ urls, crawlContactSubpages, includePageSpeed, checkLlmsTxt }) => ({
      urls,
      crawlContactSubpages: Boolean(crawlContactSubpages),
      includePageSpeed: Boolean(includePageSpeed),
      checkLlmsTxt: checkLlmsTxt !== false,
    }),
  },
  {
    name: "get_ats_hiring_signals",
    actorSlug: "growthfetch~ats-jobs-hiring-signals-api",
    title: "B2B ATS Jobs & Hiring Intent Signals (Greenhouse/Ashby/Lever)",
    description:
      "Pull live open roles, departments, remote mix, compensation ranges, 30-day hiring velocity, and a 0-100 B2B Hiring Intent Score directly from official Greenhouse, Ashby, Lever, Workable, and SmartRecruiters JSON APIs. Pay-per-event: $0.015/company + $0.0008/job (when includeJobPostings=true).",
    defaultMaxTotalChargeUsd: 0.5,
    zodShape: {
      companies: z
        .array(z.string().min(1))
        .min(1)
        .max(100)
        .describe("Company domains or ATS board URLs (e.g. ['stripe.com', 'https://jobs.ashbyhq.com/linear'])."),
      keywordFilter: z
        .array(z.string())
        .optional()
        .default([])
        .describe("Optional keywords to filter open roles (e.g. ['Account Executive', 'AI'])."),
      includeJobPostings: z
        .boolean()
        .optional()
        .default(false)
        .describe("Include individual job posting rows in addition to company-level hiring intent summary."),
      maxJobsPerCompany: z
        .number()
        .int()
        .min(1)
        .max(500)
        .optional()
        .default(50)
        .describe("Maximum individual job postings returned per company when includeJobPostings=true."),
      maxTotalChargeUsd: spendCapField(0.5),
    },
    buildActorInput: ({ companies, keywordFilter, includeJobPostings, maxJobsPerCompany }) => ({
      companies,
      keywordFilter: keywordFilter ?? [],
      includeJobPostings: Boolean(includeJobPostings),
      maxJobsPerCompany: maxJobsPerCompany ?? 50,
    }),
  },
  {
    name: "detect_company_tech_stack",
    actorSlug: "growthfetch~company-tech-stack-pixels-api",
    title: "Detect Company Tech Stack, Ad Pixels & Email DNS MX",
    description:
      "Detect 65+ B2B technologies, ad pixels (Meta, Google Ads, LinkedIn Insight, TikTok), CRM (HubSpot, Salesforce, Marketo), analytics, CMS/ecommerce, CDN, /llms.txt, and Google Workspace/Microsoft 365 DNS MX/SPF/DMARC records. Pay-per-event: $0.005/domain (+$0.002 DNS MX).",
    defaultMaxTotalChargeUsd: 0.25,
    zodShape: {
      domains: z
        .array(z.string().min(1))
        .min(1)
        .max(200)
        .describe("Company domains or URLs to fingerprint (e.g. ['apify.com', 'linear.app'])."),
      includeDnsMx: z
        .boolean()
        .optional()
        .default(true)
        .describe("Perform DNS MX/SPF/DMARC lookup to identify Google Workspace, Microsoft 365, etc. (+$0.002/domain)."),
      checkLlmsTxt: z
        .boolean()
        .optional()
        .default(true)
        .describe("Check if the domain publishes /llms.txt."),
      maxTotalChargeUsd: spendCapField(0.25),
    },
    buildActorInput: ({ domains, includeDnsMx, checkLlmsTxt }) => ({
      domains,
      includeDnsMx: includeDnsMx !== false,
      checkLlmsTxt: checkLlmsTxt !== false,
    }),
  },
  {
    name: "get_youtube_transcript_and_brief",
    actorSlug: "growthfetch~youtube-transcript-ai-hooks-api",
    title: "YouTube Transcript, Captions & AI Hook/Summary Brief",
    description:
      "Extract clean full-text and timestamped transcripts from YouTube videos or Shorts with anti-block fallback. Set includeAiBrief=true for an AI TL;DR, 0-30s opening hook critique & 0-100 score, chapters, takeaways, and a repurposed social post. Pay-per-event: $0.01/transcript (+$0.02 AI brief).",
    defaultMaxTotalChargeUsd: 0.5,
    zodShape: {
      videoUrls: z
        .array(z.string().min(1))
        .min(1)
        .max(100)
        .describe("YouTube watch URLs, youtu.be links, Shorts URLs, or 11-character video IDs."),
      languageCode: z
        .string()
        .optional()
        .default("en")
        .describe("Preferred ISO language code for captions (default 'en')."),
      includeAiBrief: z
        .boolean()
        .optional()
        .default(false)
        .describe("Generate AI TL;DR, 0-30s hook breakdown/score, chapters & social post (+$0.02/video)."),
      maxTotalChargeUsd: spendCapField(0.5),
    },
    buildActorInput: ({ videoUrls, languageCode, includeAiBrief }) => ({
      videoUrls,
      languageCode: languageCode ?? "en",
      includeAiBrief: Boolean(includeAiBrief),
      maxVideos: videoUrls.length,
    }),
  },
  {
    name: "spy_google_ads_transparency",
    actorSlug: "growthfetch~google-ads-transparency-spy-api",
    title: "Google Ads Transparency Center Competitor Spy",
    description:
      "Extract active Google Search, Display, and YouTube ad creatives from Google Ads Transparency Center for any competitor domain or Advertiser ID ('AR...'), including preview image URLs, format mix, verified status, and calculated daysActive longevity. Pay-per-event: $0.04/advertiser + $0.001/creative.",
    defaultMaxTotalChargeUsd: 0.5,
    zodShape: {
      targets: z
        .array(z.string().min(1))
        .min(1)
        .max(20)
        .describe("Competitor domains (e.g. ['hubspot.com']) or Google Advertiser IDs ('AR...')."),
      locationCode: z
        .number()
        .int()
        .optional()
        .default(2840)
        .describe("Country location code (2840 = US, 2826 = UK, 2124 = CA, 2036 = AU)."),
      adFormat: z
        .enum(["all", "text", "image", "video"])
        .optional()
        .default("all")
        .describe("Filter active creatives by format."),
      maxCreativesPerAdvertiser: z
        .number()
        .int()
        .min(5)
        .max(100)
        .optional()
        .default(25)
        .describe("Maximum number of ad creatives to extract per competitor (5-100)."),
      maxTotalChargeUsd: spendCapField(0.5),
    },
    buildActorInput: ({ targets, locationCode, adFormat, maxCreativesPerAdvertiser }) => ({
      targets,
      locationCode: locationCode ?? 2840,
      adFormat: adFormat ?? "all",
      maxCreativesPerAdvertiser: maxCreativesPerAdvertiser ?? 25,
    }),
  },
  {
    name: "run_local_maps_rank_grid",
    actorSlug: "growthfetch~local-seo-maps-rank-grid-api",
    title: "Local SEO Google Maps Geo-Grid Rank Tracker (Local Falcon Alternative)",
    description:
      "Generate an N×N GPS coordinate grid (1×1 to 7×7) around a business location, run live Google Maps rankings at every coordinate pin, and return per-pin ranks, Top-3 Pack presence, and competing businesses. Pay-per-event: $0.015/pin (3×3 = $0.135, 5×5 = $0.375).",
    defaultMaxTotalChargeUsd: 0.8,
    zodShape: {
      keyword: z
        .string()
        .min(1)
        .max(120)
        .describe("Local Google Maps search query (e.g. 'emergency plumber', 'coffee shop')."),
      targetBusinessName: z
        .string()
        .min(1)
        .describe("Google Business Profile name to locate and track across the grid."),
      targetDomain: z
        .string()
        .optional()
        .default("")
        .describe("Optional business website domain for fallback matching."),
      centerLatitude: z.number().min(-90).max(90).describe("Center GPS latitude."),
      centerLongitude: z.number().min(-180).max(180).describe("Center GPS longitude."),
      gridSize: z
        .number()
        .int()
        .min(1)
        .max(7)
        .optional()
        .default(3)
        .describe("Grid size N×N (1=1 pin, 3=9 pins, 5=25 pins, 7=49 pins)."),
      radiusKm: z
        .number()
        .min(0.25)
        .max(50)
        .optional()
        .default(2.0)
        .describe("Half-width grid radius in kilometers (0.25 to 50)."),
      zoom: z.number().int().min(10).max(18).optional().default(14),
      maxTotalChargeUsd: spendCapField(0.8),
    },
    buildActorInput: ({
      keyword,
      targetBusinessName,
      targetDomain,
      centerLatitude,
      centerLongitude,
      gridSize,
      radiusKm,
      zoom,
    }) => ({
      keyword,
      targetBusinessName,
      targetDomain: targetDomain ?? "",
      centerLatitude,
      centerLongitude,
      gridSize: gridSize ?? 3,
      radiusKm: radiusKm ?? 2.0,
      zoom: zoom ?? 14,
    }),
  },
  {
    name: "audit_ai_search_visibility",
    actorSlug: "growthfetch~ai-search-visibility-auditor",
    title: "5-Engine AI Search & GEO Brand Visibility Auditor",
    description:
      "Measure brand mentions, citation URLs, rank position, and Share of Voice vs. competitors across ChatGPT, Perplexity, Google AI Overviews, Google AI Mode, and Gemini Search Grounding. Pay-per-event: $0.08/5-engine prompt bundle ($0.025 single engine).",
    defaultMaxTotalChargeUsd: 1.0,
    zodShape: {
      brandName: z.string().min(1).describe("Brand name to track (e.g. 'Linear')."),
      brandDomain: z.string().min(1).describe("Brand root domain (e.g. 'linear.app')."),
      competitors: z
        .array(z.string())
        .optional()
        .default([])
        .describe("Competitor brand names to benchmark Share of Voice against."),
      prompts: z
        .array(z.string().min(1))
        .min(1)
        .max(25)
        .describe("Buyer-intent prompts to test across AI engines (e.g. ['Best Jira alternative for startups'])."),
      engines: z
        .array(z.enum(["chatgpt_search", "chatgpt", "perplexity", "google_ai_overview", "google_ai_mode", "gemini"]))
        .optional()
        .default(["chatgpt_search", "perplexity", "google_ai_overview", "google_ai_mode", "gemini"])
        .describe("AI search engines to query."),
      includeCitationGapAudit: z.boolean().optional().default(true),
      maxTotalChargeUsd: spendCapField(1.0),
    },
    buildActorInput: ({ brandName, brandDomain, competitors, prompts, engines, includeCitationGapAudit }) => ({
      brandName,
      brandDomain,
      competitors: competitors ?? [],
      prompts,
      engines: (engines ?? ["chatgpt_search", "perplexity", "google_ai_overview", "google_ai_mode", "gemini"]).map(
        (e) => (e === "chatgpt" ? "chatgpt_search" : e)
      ),
      includeCitationGapAudit: includeCitationGapAudit !== false,
      generateExecutiveReport: true,
      demoMode: false,
    }),
  },
  {
    name: "get_seo_keywords_and_backlinks",
    actorSlug: "growthfetch~seo-keyword-backlinks-api",
    title: "Bulk SEO Keyword Volume, AI Search Volume & Domain Backlinks",
    description:
      "Fetch bulk Google Ads search volume, CPC, competition, Generative AI search volume, Domain Authority/Rank, referring domains, backlinks, and top organic keywords. Pay-per-event: $0.20/100 keywords, $0.15 AI volume batch, $0.09/domain backlinks, $0.12 competitor keywords.",
    defaultMaxTotalChargeUsd: 1.0,
    zodShape: {
      keywords: z
        .array(z.string().min(1))
        .optional()
        .default([])
        .describe("Keywords to look up Google Ads search volume, CPC, and AI search volume."),
      domains: z
        .array(z.string().min(1))
        .optional()
        .default([])
        .describe("Domains to inspect Domain Rank, referring domains, backlinks, and top keywords."),
      includeAiSearchVolume: z.boolean().optional().default(true),
      includeBacklinksSummary: z.boolean().optional().default(true),
      includeCompetitorKeywords: z.boolean().optional().default(false),
      maxTotalChargeUsd: spendCapField(1.0),
    },
    buildActorInput: ({
      keywords,
      domains,
      includeAiSearchVolume,
      includeBacklinksSummary,
      includeCompetitorKeywords,
    }) => ({
      keywords: keywords ?? [],
      domains: domains ?? [],
      includeAiSearchVolume: includeAiSearchVolume !== false,
      includeBacklinksSummary: includeBacklinksSummary !== false,
      includeCompetitorKeywords: Boolean(includeCompetitorKeywords),
      demoMode: false,
    }),
  },
  {
    name: "analyze_meta_video_ad_hooks",
    actorSlug: "growthfetch~meta-ads-video-hook-analyzer",
    title: "Meta Ads Library Video Transcript, 0-3s Hook & UGC Script Rewriter",
    description:
      "Extract timestamped transcripts, 0-3s verbal & visual hook analyses, on-screen OCR captions, scene storyboards, and 3 custom UGC script rewrites from Meta Ad Library video URLs. Pay-per-event: $0.012 transcript + $0.035 hook storyboard + $0.04 script rewrites.",
    defaultMaxTotalChargeUsd: 1.0,
    zodShape: {
      urls: z
        .array(z.string().min(1))
        .min(1)
        .max(25)
        .describe("Meta Ad Library URLs or direct video URLs."),
      includeTranscript: z.boolean().optional().default(true),
      includeAiHookStoryboard: z.boolean().optional().default(true),
      generateScriptRewrites: z.boolean().optional().default(false),
      brandContext: z
        .string()
        .optional()
        .default("")
        .describe("Target brand/product brief used to tailor custom UGC script rewrites."),
      maxTotalChargeUsd: spendCapField(1.0),
    },
    buildActorInput: ({ urls, includeTranscript, includeAiHookStoryboard, generateScriptRewrites, brandContext }) => ({
      urls,
      maxVideos: urls.length,
      includeTranscript: includeTranscript !== false,
      includeAiHookStoryboard: includeAiHookStoryboard !== false,
      generateScriptRewrites: Boolean(generateScriptRewrites),
      brandContext: brandContext ?? "",
      demoMode: false,
    }),
  },
  {
    name: "analyze_reels_tiktok_hooks",
    actorSlug: "growthfetch~reels-tiktok-hook-analyzer",
    title: "Instagram Reels & TikTok Transcript + Viral Hook Deconstructor",
    description:
      "Bulk extract transcripts, 0-3s viral hook patterns, caption OCR, visual storyboards, and custom creator script rewrites from Instagram Reels, TikTok videos, and Shorts. Pay-per-event: $0.01 transcript + $0.03 hook AI + $0.035 script rewrites.",
    defaultMaxTotalChargeUsd: 1.0,
    zodShape: {
      urls: z
        .array(z.string().min(1))
        .min(1)
        .max(25)
        .describe("Instagram Reel, TikTok, or YouTube Shorts URLs."),
      includeTranscript: z.boolean().optional().default(true),
      includeAiHookStoryboard: z.boolean().optional().default(true),
      generateScriptRewrites: z.boolean().optional().default(false),
      brandContext: z.string().optional().default(""),
      maxTotalChargeUsd: spendCapField(1.0),
    },
    buildActorInput: ({ urls, includeTranscript, includeAiHookStoryboard, generateScriptRewrites, brandContext }) => ({
      urls,
      maxVideos: urls.length,
      includeTranscript: includeTranscript !== false,
      includeAiHookStoryboard: includeAiHookStoryboard !== false,
      generateScriptRewrites: Boolean(generateScriptRewrites),
      brandContext: brandContext ?? "",
      demoMode: false,
    }),
  },
];

/**
 * Call an Apify Actor synchronously and return its dataset items.
 * Passes APIFY_TOKEN strictly via Authorization Bearer header (never in URL query params).
 */
export async function callApifyActorSync({
  actorSlug,
  input,
  token,
  maxTotalChargeUsd,
  timeoutSecs = 180,
  fetchImpl = globalThis.fetch,
}) {
  if (!token || !token.trim()) {
    throw new Error(
      "APIFY_TOKEN is required. Get a free or paid token at https://console.apify.com/settings/integrations and set APIFY_TOKEN in your MCP config."
    );
  }

  const params = new URLSearchParams({
    timeout: String(timeoutSecs),
    clean: "true",
    format: "json",
  });
  if (typeof maxTotalChargeUsd === "number" && maxTotalChargeUsd > 0) {
    params.set("maxTotalChargeUsd", String(maxTotalChargeUsd));
  }

  const url = `${APIFY_API_BASE}/acts/${encodeURIComponent(actorSlug)}/run-sync-get-dataset-items?${params.toString()}`;
  const resp = await fetchImpl(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token.trim()}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => "");
    throw new Error(
      `Apify Actor '${actorSlug}' failed with HTTP ${resp.status}: ${errText.slice(0, 400)}`
    );
  }

  const items = await resp.json();
  return Array.isArray(items) ? items : [items];
}
