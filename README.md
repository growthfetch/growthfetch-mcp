# `growthfetch-mcp` — Official GrowthFetch Labs MCP Server

[![npm version](https://img.shields.io/npm/v/growthfetch-mcp.svg)](https://www.npmjs.com/package/growthfetch-mcp)
[![Glama MCP Server](https://glama.ai/mcp/servers/growthfetch/growthfetch-mcp/badge)](https://glama.ai/mcp/servers/growthfetch/growthfetch-mcp)
[![Official MCP Registry](https://img.shields.io/badge/MCP%20Registry-io.github.growthfetch%2Fgrowthfetch--mcp-blue)](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.growthfetch/growthfetch-mcp)
[![Apify Store](https://img.shields.io/badge/Apify-GrowthFetch%20Labs-00C853)](https://apify.com/growthfetch)

Give **Claude Desktop, Claude Code, Cursor, Windsurf, OpenClaw**, and autonomous AI agents instant, spend-capped access to all **10 GrowthFetch Labs Pay-Per-Event Apify Actors** — zero monthly SaaS subscriptions, zero brittle scrapers.

Every tool passes your `APIFY_TOKEN` strictly via `Authorization: Bearer` headers and enforces an automatic **`maxTotalChargeUsd`** spend cap on every call.

---

## Included MCP Tools (10 Narrow, Task-Specific Tools)

| MCP Tool | Apify Actor | Starting Price (PPE) |
| :--- | :--- | :--- |
| `audit_smb_website` | `growthfetch/smb-website-lead-audit` | `$0.02/site` |
| `get_ats_hiring_signals` | `growthfetch/ats-jobs-hiring-signals-api` | `$0.015/company` |
| `detect_company_tech_stack` | `growthfetch/company-tech-stack-pixels-api` | `$0.005/domain` |
| `get_youtube_transcript_and_brief` | `growthfetch/youtube-transcript-ai-hooks-api` | `$0.01/video` (`+$0.02` AI brief) |
| `spy_google_ads_transparency` | `growthfetch/google-ads-transparency-spy-api` | `$0.04/advertiser` + `$0.001/ad` |
| `run_local_maps_rank_grid` | `growthfetch/local-seo-maps-rank-grid-api` | `$0.015/pin` (`3×3 = $0.135`) |
| `audit_ai_search_visibility` | `growthfetch/ai-search-visibility-auditor` | `$0.08/5-engine prompt` |
| `get_seo_keywords_and_backlinks` | `growthfetch/seo-keyword-backlinks-api` | `$0.20/100 kws` · `$0.09/domain` |
| `analyze_meta_video_ad_hooks` | `growthfetch/meta-ads-video-hook-analyzer` | `$0.012` transcript / `$0.035` hook AI |
| `analyze_reels_tiktok_hooks` | `growthfetch/reels-tiktok-hook-analyzer` | `$0.010` transcript / `$0.030` hook AI |

---

## Quick Setup

### 1. Claude Code (CLI)

```bash
claude mcp add growthfetch \
  -e APIFY_TOKEN="apify_api_YOUR_TOKEN" \
  -- npx -y growthfetch-mcp
```

### 2. Claude Desktop / Cursor (`mcp.json`)

```json
{
  "mcpServers": {
    "growthfetch": {
      "command": "npx",
      "args": ["-y", "growthfetch-mcp"],
      "env": {
        "APIFY_TOKEN": "apify_api_YOUR_TOKEN"
      }
    }
  }
}
```

### 3. Docker (Glama / Self-Hosted)

```bash
docker build -t growthfetch-mcp .
docker run --rm -i -e APIFY_TOKEN="apify_api_YOUR_TOKEN" growthfetch-mcp
```

---

## Publishing Checklist (Maintainers)

1. **Publish to npm:**
   ```bash
   cd packages/growthfetch-mcp && npm test && npm publish --access public
   ```
2. **Push to public GitHub repo (`github.com/growthfetch/growthfetch-mcp`):**
   - Includes `smithery.yaml`, `glama.json`, and `Dockerfile` at repo root.
3. **Register on MCP Directories (Zero-Touch Distribution):**
   - **Smithery:** `https://smithery.ai/new` -> connect `growthfetch/growthfetch-mcp` (auto-reads `smithery.yaml`).
   - **Glama:** `https://glama.ai/mcp/servers` -> submit `growthfetch/growthfetch-mcp` (auto-reads `glama.json` + `Dockerfile`).
   - **Official MCP Registry:** submit via `modelcontextprotocol/servers` PR.
