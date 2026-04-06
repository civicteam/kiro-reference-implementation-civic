import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

let client = null;
let tools = [];

export async function connect() {
  const url = process.env.CIVIC_URL;
  const token = process.env.CIVIC_TOKEN;

  if (!url || !token) {
    throw new Error(
      "Missing CIVIC_URL or CIVIC_TOKEN. Copy .env.example to .env and fill in your credentials."
    );
  }

  client = new Client({ name: "kiro-civic-reference", version: "1.0.0" });

  const transport = new StreamableHTTPClientTransport(new URL(url), {
    requestInit: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });

  await client.connect(transport);

  const result = await client.listTools();
  tools = result.tools || [];
  console.log(
    `Connected to Civic MCP gateway — ${tools.length} tools available`
  );
  console.log(
    "Tools:",
    tools.map((t) => t.name).join(", ")
  );

  return tools;
}

export function getTools() {
  return tools;
}

export async function callTool(name, args = {}) {
  if (!client) {
    throw new Error("MCP client not connected. Call connect() first.");
  }
  const result = await client.callTool({ name, arguments: args });
  return result;
}

export async function disconnect() {
  if (client) {
    await client.close();
    client = null;
    tools = [];
  }
}
