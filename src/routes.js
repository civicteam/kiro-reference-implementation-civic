import { Router } from "express";
import { callTool, getTools } from "./mcp-client.js";

const router = Router();

// Extract text from MCP content blocks
function contentText(result) {
  if (!result || !result.content) return "";
  if (Array.isArray(result.content)) {
    return result.content.map((c) => c.text || "").join("\n");
  }
  return String(result.content);
}

// Detect if a Civic response contains an auth/job continuation request
// Returns { needsAuth: true, jobId, message } or { needsAuth: false }
function detectAuthRequest(result) {
  const text = contentText(result);
  // Civic returns a jobId when OAuth authorization is required
  const jobMatch = text.match(/jobId[:\s]+["']?([a-zA-Z0-9_-]+)["']?/i);
  if (!jobMatch) {
    // Also check for common auth patterns
    const hasAuthUrl =
      text.includes("authorize") ||
      text.includes("authentication") ||
      text.includes("approval");
    if (hasAuthUrl && text.includes("http")) {
      return { needsAuth: true, jobId: null, message: text };
    }
    return { needsAuth: false };
  }
  return { needsAuth: true, jobId: jobMatch[1], message: text };
}

// Wrap a tool call to detect and surface auth requests
async function callToolWithAuth(name, args) {
  const result = await callTool(name, args);
  const auth = detectAuthRequest(result);
  if (auth.needsAuth) {
    return { _authRequired: true, jobId: auth.jobId, message: auth.message };
  }
  if (result.isError) {
    throw new Error(contentText(result) || "Tool call failed");
  }
  return result;
}

// List available MCP tools (useful for debugging)
router.get("/api/tools", (_req, res) => {
  const tools = getTools();
  res.json(tools.map((t) => ({ name: t.name, description: t.description })));
});

// Continue a job after browser authorization
router.post("/api/continue-job", async (req, res) => {
  const { jobId } = req.body;
  if (!jobId) {
    return res.status(400).json({ error: "jobId is required" });
  }
  try {
    const result = await callTool("continue_job", { jobId });
    const auth = detectAuthRequest(result);
    if (auth.needsAuth) {
      return res.json({
        _authRequired: true,
        jobId: auth.jobId,
        message: auth.message,
      });
    }
    res.json(result);
  } catch (err) {
    console.error("Failed to continue job:", err.message);
    res.status(502).json({ error: err.message });
  }
});

// List upcoming calendar events
router.get("/api/events", async (req, res) => {
  try {
    const result = await callToolWithAuth("google-calendar-get_events", {
      calendar_id: "primary",
      max_results: 10,
      time_min: new Date().toISOString(),
    });
    res.json(result);
  } catch (err) {
    console.error("Failed to fetch events:", err.message);
    res.status(502).json({ error: err.message });
  }
});

// Create a calendar event
router.post("/api/events", async (req, res) => {
  const { summary, start, end, description } = req.body;
  if (!summary || !start || !end) {
    return res
      .status(400)
      .json({ error: "summary, start, and end are required" });
  }
  try {
    const result = await callToolWithAuth("google-calendar-create_event", {
      summary,
      start_time: start,
      end_time: end,
      description: description || undefined,
    });
    res.json(result);
  } catch (err) {
    console.error("Failed to create event:", err.message);
    res.status(502).json({ error: err.message });
  }
});

// Search Gmail messages then batch-fetch their metadata
router.get("/api/messages", async (req, res) => {
  try {
    const query = req.query.q || "in:inbox";
    const searchResult = await callToolWithAuth(
      "google-gmail-search_gmail_messages",
      { query, page_size: 10 }
    );

    // If auth is required, pass it through
    if (searchResult._authRequired) return res.json(searchResult);

    // Parse message IDs from the search response
    const searchText = contentText(searchResult);
    const ids = [...searchText.matchAll(/Message ID:\s*(\S+)/g)].map(
      (m) => m[1]
    );

    if (ids.length === 0) {
      return res.json({ messages: [], raw: searchText });
    }

    // Batch fetch metadata for all found messages
    const batchResult = await callToolWithAuth(
      "google-gmail-get_gmail_messages_content_batch",
      { message_ids: ids, format: "metadata" }
    );

    if (batchResult._authRequired) return res.json(batchResult);

    // Parse the batch response into structured messages
    const batchText = contentText(batchResult);
    const messages = parseBatchMessages(batchText);

    // Extract pagination token
    const pageMatch = searchText.match(/page_token='([^']+)'/);

    res.json({
      messages,
      nextPageToken: pageMatch ? pageMatch[1] : null,
      raw: messages.length === 0 ? batchText : undefined,
    });
  } catch (err) {
    console.error("Failed to fetch messages:", err.message);
    res.status(502).json({ error: err.message });
  }
});

// Parse batch message text into structured objects
function parseBatchMessages(text) {
  const messages = [];
  // Split on message boundaries (numbered messages or separators)
  const blocks = text.split(/(?=(?:^|\n)(?:---|\d+\.\s*$|\s*Message\s+\d+))/);

  // Try line-by-line parsing for the header format
  let current = null;
  for (const line of text.split("\n")) {
    const subjectMatch = line.match(/^Subject:\s*(.+)/);
    const fromMatch = line.match(/^From:\s*(.+)/);
    const dateMatch = line.match(/^Date:\s*(.+)/);
    const toMatch = line.match(/^To:\s*(.+)/);
    const idMatch = line.match(/^Message-ID:\s*(.+)/);

    if (subjectMatch) {
      if (current && current.subject) messages.push(current);
      current = { subject: subjectMatch[1].trim() };
    }
    if (current) {
      if (fromMatch) current.from = fromMatch[1].trim();
      if (dateMatch) current.date = dateMatch[1].trim();
      if (toMatch) current.to = toMatch[1].trim();
      if (idMatch) current.messageId = idMatch[1].trim();
    }
  }
  if (current && current.subject) messages.push(current);

  return messages;
}

// Get full content of a specific Gmail message
router.get("/api/messages/:id", async (req, res) => {
  try {
    const result = await callToolWithAuth(
      "google-gmail-get_gmail_message_content",
      { message_id: req.params.id }
    );
    if (result._authRequired) return res.json(result);
    res.json(result);
  } catch (err) {
    console.error("Failed to fetch message:", err.message);
    res.status(502).json({ error: err.message });
  }
});

export default router;
