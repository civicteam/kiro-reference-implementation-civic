---
inclusion: always
---

# Project Structure

```
.
├── .kiro/
│   ├── settings/
│   │   └── mcp.json              # Civic MCP gateway configuration
│   ├── steering/
│   │   ├── product.md            # Product context
│   │   ├── tech.md               # Technology stack
│   │   └── structure.md          # This file
│   └── specs/
│       └── calendar-gmail-integration/
│           ├── requirements.md   # Feature requirements
│           ├── design.md         # Technical design
│           └── tasks.md          # Implementation tasks
├── src/
│   ├── server.js                 # Express server entry point
│   ├── mcp-client.js             # Civic MCP client wrapper
│   └── routes.js                 # API route handlers
├── public/
│   └── index.html                # Single-page frontend
├── .env.example                  # Environment variable template
├── .gitignore
├── package.json
└── README.md
```

## Conventions
- One module per concern (server, MCP client, routes)
- API routes prefixed with `/api/`
- Frontend is a single HTML file with inline CSS/JS for simplicity
- Error responses use `{ error: string }` format
