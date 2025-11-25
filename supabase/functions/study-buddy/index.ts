import { createMCPServer } from "mcp-use/server";

// Create MCP server instance
const server = createMCPServer("my-mcp-server", {
  version: "1.0.0",
  description: "My first MCP server with all features",
  baseUrl: Deno.env.get("MCP_URL") || "http://localhost:3000",
});

/**
 * Define UI Widgets
 * All React components in the `resources/` folder
 * are automatically registered as MCP tools and resources.
 *
 * Just export widgetMetadata with description and Zod schema,
 * and mcp-use handles the rest!
 *
 * It will automatically add to your MCP server:
 * - server.tool('kanban-board')
 * - server.tool('display-weather')
 * - server.resource('ui://widget/kanban-board')
 * - server.resource('ui://widget/display-weather')
 *
 * Docs: https://docs.mcp-use.com/typescript/server/ui-widgets
 */



const PORT = Deno.env.get("PORT") ? parseInt(Deno.env.get("PORT")!) : 3000;
console.log(`Server running on port ${PORT}`);

// Add CSP header using correct middleware for Deno/Supabase Edge Functions
server.use(async (c, next) => {
  await next();
  c.res.headers.set(
    "Content-Security-Policy",
    [
      "default-src 'self' http://localhost:3000",
      "script-src 'self' 'wasm-unsafe-eval' 'unsafe-inline' 'unsafe-eval' blob: https://cdn.tailwindcss.com https://cdn.jsdelivr.net https://unpkg.com https://*.oaiusercontent.com https://threejs.org https://*.oaistatic.com https://*.oaiusercontent.com http://localhost:3000 https://bqkkwtoarvztskjekvvo.supabase.co",
      "style-src-elem 'self' 'unsafe-inline' https://cdn.tailwindcss.com https://cdn.jsdelivr.net https://unpkg.com https://*.oaiusercontent.com https://threejs.org https://*.oaistatic.com https://*.oaiusercontent.com http://localhost:3000 https://bqkkwtoarvztskjekvvo.supabase.co",
      "base-uri 'self'"
    ].join('; ')
  );
});

// Start the server
server.listen(PORT);
