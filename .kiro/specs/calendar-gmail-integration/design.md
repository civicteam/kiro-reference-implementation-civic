# Calendar & Gmail Integration — Design

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│  Browser UI  │────▶│ Express API  │────▶│  MCP Client  │────▶│  Civic Hub   │
│ (index.html) │◀────│ (routes.js)  │◀────│(mcp-client.js│◀────│  (remote)    │
└─────────────┘     └─────────────┘     └──────────────┘     └──────────────┘
                                                                     │
                                                              ┌──────┴──────┐
                                                              │Google Calendar│
                                                              │   Google Gmail│
                                                              └─────────────┘
```

## Components

### 1. MCP Client (`src/mcp-client.js`)
- Connects to Civic Hub via Streamable HTTP transport
- Authenticates with Bearer token
- Discovers available tools on connect
- Provides `callTool(name, args)` method for route handlers
- Handles reconnection on transport errors

### 2. Express API (`src/routes.js`)
- `GET  /api/events` — List upcoming calendar events
- `POST /api/events` — Create a new calendar event
- `GET  /api/messages` — List recent Gmail messages
- `POST /api/drafts` — Create a Gmail draft

### 3. Frontend (`public/index.html`)
- Single HTML file with two tabs: Calendar and Gmail
- Fetches data from Express API
- Simple forms for creating events and drafts
- No framework — vanilla HTML/CSS/JS

## Error Handling
- MCP connection failures return 503 with retry guidance
- Tool call failures return 502 with the upstream error message
- Input validation errors return 400

## Security
- No secrets in frontend code
- All MCP calls proxied through Express (never direct from browser)
- Civic handles OAuth token storage and API key management server-side
