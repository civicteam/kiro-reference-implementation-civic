import "dotenv/config";
import express from "express";
import { connect } from "./mcp-client.js";
import routes from "./routes.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("public"));
app.use(routes);

async function start() {
  try {
    await connect();
  } catch (err) {
    console.error("Failed to connect to Civic MCP gateway:", err.message);
    console.error("The server will start, but API calls will fail.");
    console.error("Check your .env file and Civic account configuration.");
  }

  app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });
}

start();
