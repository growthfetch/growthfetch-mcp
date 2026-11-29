#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { GROWTHFETCH_TOOLS, callApifyActorSync } from "./tools.mjs";

/**
 * Create and register all 10 GrowthFetch Labs Pay-Per-Event MCP tools.
 */
export function createGrowthFetchServer({
  token = process.env.APIFY_TOKEN || "",
  fetchImpl = globalThis.fetch,
} = {}) {
  const server = new McpServer({
    name: "growthfetch-mcp",
    version: "1.0.0",
  });

  for (const tool of GROWTHFETCH_TOOLS) {
    server.tool(
      tool.name,
      tool.description,
      tool.zodShape,
      async (args) => {
        const capUsd =
          typeof args.maxTotalChargeUsd === "number"
            ? args.maxTotalChargeUsd
            : tool.defaultMaxTotalChargeUsd;
        const actorInput = tool.buildActorInput(args);

        try {
          const items = await callApifyActorSync({
            actorSlug: tool.actorSlug,
            input: actorInput,
            token: token || process.env.APIFY_TOKEN || "",
            maxTotalChargeUsd: capUsd,
            fetchImpl,
          });
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(
                  {
                    actor: tool.actorSlug,
                    maxTotalChargeUsd: capUsd,
                    itemCount: items.length,
                    items,
                  },
                  null,
                  2
                ),
              },
            ],
          };
        } catch (err) {
          return {
            isError: true,
            content: [
              {
                type: "text",
                text: `GrowthFetch MCP tool '${tool.name}' error: ${err instanceof Error ? err.message : String(err)}`,
              },
            ],
          };
        }
      }
    );
  }

  return server;
}

const isMain = (() => {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]);
  } catch {
    return fileURLToPath(import.meta.url) === process.argv[1];
  }
})();
if (isMain) {
  const server = createGrowthFetchServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
