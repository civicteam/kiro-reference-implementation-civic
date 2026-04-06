---
inclusion: always
---

# Technology Stack

## Runtime
- Node.js 20+
- ES Modules (`"type": "module"` in package.json)

## Dependencies
- `@modelcontextprotocol/sdk` — MCP client SDK for connecting to Civic's remote gateway
- `express` — HTTP server for the local web interface
- `dotenv` — Load environment variables from `.env`

## External Services
- **Civic Hub** — Remote MCP gateway (Streamable HTTP transport)
  - Google Calendar MCP server (list events, create events, query free/busy)
  - Google Gmail MCP server (list messages, draft messages)
- Authentication is handled by Civic — OAuth tokens are stored server-side, never exposed locally

## Development
- No build step required — plain Node.js with ES modules
- Hot reload not configured (restart server after changes)
- All secrets stored in `.env` (never committed)
