const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Content-Type": "application/json; charset=utf-8"
};

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(request) {
  const url = new URL(request.url);
  const query = (url.searchParams.get("query") || "").trim();

  if (!query) {
    return new Response(
      JSON.stringify({ error: "Missing required 'query' parameter." }),
      { status: 400, headers: CORS_HEADERS }
    );
  }

  try {
    const endpoint = new URL("https://en.wikipedia.org/w/api.php");
    endpoint.searchParams.set("action", "opensearch");
    endpoint.searchParams.set("format", "json");
    endpoint.searchParams.set("limit", "5");
    endpoint.searchParams.set("search", query);

    const upstream = await fetch(endpoint.toString(), {
      headers: { "User-Agent": "MYRA-Assistant-Plugin/1.0" },
      signal: AbortSignal.timeout(8000)
    });

    if (!upstream.ok) {
      console.error("Search upstream HTTP error", upstream.status);
      return new Response(
        JSON.stringify({ error: "Upstream search failed.", status: upstream.status }),
        { status: 502, headers: CORS_HEADERS }
      );
    }

    const [, titles = [], descriptions = [], links = []] = await upstream.json();
    const results = titles.map((title, index) => ({
      title,
      snippet: descriptions[index] || "",
      url: links[index] || ""
    }));

    return new Response(
      JSON.stringify({ query, count: results.length, results }),
      { status: 200, headers: CORS_HEADERS }
    );
  } catch (err) {
    console.error("Search handler error", err);
    return new Response(
      JSON.stringify({ error: "Search request failed." }),
      { status: 502, headers: CORS_HEADERS }
    );
  }
}