---
name: growthfetch-apify-intelligence
description: Invoke all 10 high-margin GrowthFetch Labs Pay-Per-Event (PPE) Apify Actors via `growthfetch-mcp`, Apify MCP Server, or REST API: Meta Ads & Reels/TikTok Video Hook Analyzers, 5-Engine GEO AI Visibility Auditor, SEO & AI Search Volume / Backlinks API, SMB Website Lead Auditor, ATS Hiring Signals API, Company Tech Stack & Ad Pixels API, YouTube Transcript & AI Hook Brief API, Google Ads Transparency Spy API, and Local SEO Google Maps Geo-Grid Rank Tracker.
---

# GrowthFetch Labs Agent Skill (`SKILL.md`)

Use these **10 Pay-Per-Event Apify Actors** (or install the official `growthfetch-mcp` server) whenever an AI agent (Claude Code, Cursor, Codex, OpenClaw) needs live marketing, SEO, GEO, B2B buying-intent, or competitor ad intelligence — with zero monthly SaaS subscriptions and built-in spend caps.

## Quick Tool Selector (All 10 GrowthFetch Actors)

| Need | MCP Tool (`growthfetch-mcp`) | Actor Slug (`growthfetch/<slug>`) | Primary Event (Bronze) |
| :--- | :--- | :--- | :---: |
| Audit SMB websites (emails, phones, socials, HTTPS, JSON-LD, `/llms.txt`, Meta Pixel, 0–100 lead score & cold opener) | `audit_smb_website` | `growthfetch/smb-website-lead-audit` | \$0.020 / website |
| Scan company ATS boards (Greenhouse, Ashby, Lever, Workable, SmartRecruiters) for open roles & 0–100 B2B Hiring Intent | `get_ats_hiring_signals` | `growthfetch/ats-jobs-hiring-signals-api` | \$0.015 / company · \$0.0008 / job |
| Detect 65+ B2B technologies, ad pixels (Meta/Google/LinkedIn/TikTok), CRM, CMS, `/llms.txt` & Workspace/M365 DNS MX | `detect_company_tech_stack` | `growthfetch/company-tech-stack-pixels-api` | \$0.005 / domain · \$0.002 DNS/MX |
| Extract timestamped YouTube transcripts & captions (anti-block fallback) + optional AI TL;DR, 0–30s hook score & chapters | `get_youtube_transcript_and_brief` | `growthfetch/youtube-transcript-ai-hooks-api` | \$0.010 / transcript · \$0.020 AI brief |
| Spy on competitor Google Search, Display & YouTube ads (Google Ads Transparency Center, previews & `daysActive`) | `spy_google_ads_transparency` | `growthfetch/google-ads-transparency-spy-api` | \$0.040 / advertiser · \$0.001 / ad |
| Run Local Falcon-style N×N GPS geo-grid Google Maps rank checks with Average Rank, Top-3 SoLV % & competitors | `run_local_maps_rank_grid` | `growthfetch/local-seo-maps-rank-grid-api` | \$0.015 / GPS pin (3×3 = \$0.135) |
| Audit brand visibility, citations & Share of Voice across ChatGPT, Perplexity, Google AI Overviews/Mode & Gemini | `audit_ai_search_visibility` | `growthfetch/ai-search-visibility-auditor` | \$0.080 / 5-engine prompt bundle |
| Pull bulk Google Search Volume, CPC, Generative AI Search Volume, Domain Authority & Backlinks | `get_seo_keywords_and_backlinks` | `growthfetch/seo-keyword-backlinks-api` | \$0.20 / 100 kws · \$0.09 / domain |
| Transcribe & deconstruct Meta Ad Library video ads (0–3s hook, OCR, storyboard, 3 UGC rewrites) | `analyze_meta_video_ad_hooks` | `growthfetch/meta-ads-video-hook-analyzer` | \$0.012 transcript / \$0.035 hook AI |
| Extract transcripts, viral hooks & storyboards from Instagram Reels, TikTok, or Shorts | `analyze_reels_tiktok_hooks` | `growthfetch/reels-tiktok-hook-analyzer` | \$0.010 transcript / \$0.030 hook AI |

## Option 1: Install Official `growthfetch-mcp` Server (Recommended)

```bash
claude mcp add growthfetch \
  -e APIFY_TOKEN="${APIFY_TOKEN}" \
  -- npx -y growthfetch-mcp
```

Or add to Claude Desktop / Cursor `mcp.json`:

```json
{
  "mcpServers": {
    "growthfetch": {
      "command": "npx",
      "args": ["-y", "growthfetch-mcp"],
      "env": { "APIFY_TOKEN": "apify_api_YOUR_TOKEN" }
    }
  }
}
```

## Option 2: Call Any Actor Synchronously via REST API

```bash
curl -X POST \
  "https://api.apify.com/v2/acts/growthfetch~local-seo-maps-rank-grid-api/run-sync-get-dataset-items?maxTotalChargeUsd=0.50" \
  -H "Authorization: Bearer ${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "keyword": "coffee shop",
    "targetBusinessName": "Kapéj Coffee Roasters",
    "centerLatitude": 41.9110,
    "centerLongitude": -87.6435,
    "gridSize": 3,
    "radiusKm": 2.0
  }'
```
