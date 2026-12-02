
const ALLOWED_ORIGINS = [
  "https://benscalzo.me",
  "https://www.benscalzo.me"
];

const STORAGE_KEY = "global_top_scores";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");

    // Allow direct browser testing (no Origin header),
    // while restricting website requests to approved domains.
    if (origin && !ALLOWED_ORIGINS.includes(origin)) {
      return json({ error: "Origin not allowed" }, 403);
    }

    const headers = {
      "Content-Type": "application/json",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (origin) {
      headers["Access-Control-Allow-Origin"] = origin;
      headers["Vary"] = "Origin";
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    if (url.pathname === "/leaderboard" && request.method === "GET") {
      try {
        const scores = await env.LEADERBOARD_KV.get(STORAGE_KEY, "json");
        return new Response(
          JSON.stringify(scores || []),
          { status: 200, headers }
        );
      } catch (error) {
        return new Response(
          JSON.stringify({ error: "Could not load leaderboard" }),
          { status: 500, headers }
        );
      }
    }

    if (url.pathname === "/scores" && request.method === "POST") {
      try {
        const body = await request.json();

        const name = String(body.name || "Anonymous").trim().slice(0, 20);
        const wpm = Number(body.wpm);
        const accuracy = Number(body.accuracy);

        if (
          !Number.isFinite(wpm) ||
          !Number.isFinite(accuracy) ||
          wpm < 0 ||
          wpm > 300 ||
          accuracy < 0 ||
          accuracy > 100
        ) {
          return new Response(
            JSON.stringify({ error: "Invalid score" }),
            { status: 400, headers }
          );
        }

        const scores =
          (await env.LEADERBOARD_KV.get(STORAGE_KEY, "json")) || [];

        scores.push({
          name,
          wpm,
          accuracy,
          date: new Date().toISOString()
        });

        scores.sort((a, b) => b.wpm - a.wpm);
        const topScores = scores.slice(0, 3);

        await env.LEADERBOARD_KV.put(
          STORAGE_KEY,
          JSON.stringify(topScores)
        );

        return new Response(
          JSON.stringify({
            success: true,
            leaderboard: topScores
          }),
          { status: 200, headers }
        );
      } catch (error) {
        return new Response(
          JSON.stringify({ error: "Could not save score" }),
          { status: 500, headers }
        );
      }
    }

    return new Response(
      JSON.stringify({ error: "Not found" }),
      { status: 404, headers }
    );
  }
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}
