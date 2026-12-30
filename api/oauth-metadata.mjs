export function GET() {
  const issuer = (process.env.OAUTH_ISSUER || "").trim();
  const body = {
    resource: "https://myra-plugin.vercel.app/mcp",
    bearer_methods_supported: ["header"],
    scopes_supported: [
      "mcp:read",
      "mcp:write",
      "github:read",
      "calendar:read",
      "calendar:write",
      "drive:read",
      "slack:read",
      "slack:write",
      "notion:read"
    ],
    resource_documentation: "https://myra-plugin.vercel.app/",
    ...(issuer ? { authorization_servers: [issuer] } : {})
  };
  return new Response(JSON.stringify(body, null, 2), {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Content-Type": "application/json; charset=utf-8"
    }
  });
}