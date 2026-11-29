import assert from "node:assert/strict";
import test from "node:test";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";

import { createGrowthFetchServer } from "../src/index.mjs";
import { GROWTHFETCH_TOOLS, callApifyActorSync } from "../src/tools.mjs";

test("registers all 10 narrow GrowthFetch MCP tools", async () => {
  const server = createGrowthFetchServer({ token: "test-token" });
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  await Promise.all([
    server.connect(serverTransport),
    client.connect(clientTransport),
  ]);

  const { tools } = await client.listTools();
  assert.equal(tools.length, 10);

  const names = new Set(tools.map((t) => t.name));
  for (const expected of [
    "audit_smb_website",
    "get_ats_hiring_signals",
    "detect_company_tech_stack",
    "get_youtube_transcript_and_brief",
    "spy_google_ads_transparency",
    "run_local_maps_rank_grid",
    "audit_ai_search_visibility",
    "get_seo_keywords_and_backlinks",
    "analyze_meta_video_ad_hooks",
    "analyze_reels_tiktok_hooks",
  ]) {
    assert.ok(names.has(expected), `missing tool ${expected}`);
  }

  await client.close();
  await server.close();
});

test("tool invocation wires Bearer auth, spend cap query param, and Actor input", async () => {
  let capturedUrl = "";
  let capturedHeaders = {};
  let capturedBody = {};

  const mockFetch = async (url, init) => {
    capturedUrl = String(url);
    capturedHeaders = init.headers;
    capturedBody = JSON.parse(init.body);
    return new Response(
      JSON.stringify([{ keyword: "coffee shop", targetRank: 1, inTop3Pack: true }]),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  };

  const server = createGrowthFetchServer({
    token: "apify_secret_test_tok",
    fetchImpl: mockFetch,
  });
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);

  const result = await client.callTool({
    name: "run_local_maps_rank_grid",
    arguments: {
      keyword: "coffee shop",
      targetBusinessName: "Kapéj Coffee Roasters",
      centerLatitude: 41.911,
      centerLongitude: -87.6435,
      gridSize: 3,
      radiusKm: 2.0,
      maxTotalChargeUsd: 0.25,
    },
  });

  assert.equal(result.isError, undefined);
  assert.ok(capturedUrl.includes("growthfetch~local-seo-maps-rank-grid-api/run-sync-get-dataset-items"));
  assert.ok(capturedUrl.includes("maxTotalChargeUsd=0.25"));
  assert.ok(!capturedUrl.includes("apify_secret_test_tok"), "token must never appear in URL query string");
  assert.equal(capturedHeaders.Authorization, "Bearer apify_secret_test_tok");
  assert.equal(capturedBody.gridSize, 3);
  assert.equal(capturedBody.maxTotalChargeUsd, undefined, "spend cap must not leak into Actor input body");

  const payload = JSON.parse(result.content[0].text);
  assert.equal(payload.itemCount, 1);
  assert.equal(payload.items[0].targetRank, 1);

  await client.close();
  await server.close();
});

test("callApifyActorSync fails clearly when APIFY_TOKEN is missing", async () => {
  await assert.rejects(
    () =>
      callApifyActorSync({
        actorSlug: "growthfetch~smb-website-lead-audit",
        input: { urls: ["https://example.com"] },
        token: "",
      }),
    /APIFY_TOKEN is required/
  );
  assert.equal(GROWTHFETCH_TOOLS.length, 10);
});
