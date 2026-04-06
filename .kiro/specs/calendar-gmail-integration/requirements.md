# Calendar & Gmail Integration — Requirements

## User Stories

### US-1: View Upcoming Calendar Events
**As a** user,
**I want to** see my upcoming Google Calendar events in a local web interface,
**so that** I can review my schedule without leaving the development environment.

**Acceptance Criteria:**
- Events are fetched from Google Calendar via Civic MCP gateway
- Events display title, date/time, and description
- Events are sorted chronologically
- Loading and error states are handled gracefully

### US-2: Create Calendar Events
**As a** user,
**I want to** create new Google Calendar events from the local interface,
**so that** I can schedule meetings while working.

**Acceptance Criteria:**
- Form collects title, start time, end time, and optional description
- Event is created via the Civic MCP `create_event` tool
- Success/failure feedback is shown to the user

### US-3: View Recent Gmail Messages
**As a** user,
**I want to** see my recent Gmail messages,
**so that** I can stay on top of email without context-switching.

**Acceptance Criteria:**
- Messages are fetched via Civic MCP Gmail tools
- Messages display sender, subject, and date
- Message list is paginated or limited to recent messages

### US-4: Draft Gmail Messages
**As a** user,
**I want to** draft a Gmail message from the local interface,
**so that** I can compose email while working.

**Acceptance Criteria:**
- Form collects recipient, subject, and body
- Draft is created via the Civic MCP Gmail draft tool
- Success/failure feedback is shown to the user
