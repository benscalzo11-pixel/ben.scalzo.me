
const ALLOWED_ORIGINS = [
  "https://benscalzo.me",
  "https://www.benscalzo.me"
];

const LEADERBOARD_KEY = "global_top_scores";

function respond(data, status, origin) {
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };

  if (ALLOWED_ORIGINS.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Vary"] = "Origin";
  }

  return new Response(JSON.stringify(data), {
    status,
    headers
  });
}

function rankScores(scores) {
  return scores.sort((a, b) =>
    b.wpm - a.wpm ||
    b.accuracy - a.accuracy ||
    a.createdAt - b.createdAt
  ).slice(0, 3);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return respond({ success: true }, 200, origin);
    }

    if (!ALLOWED_ORIGINS.includes(origin)) {
      return respond({ error: "Origin not allowed" }, 403, origin);
    }

    if (url.pathname === "/leaderboard" && request.method === "GET") {
      const scores =
        await env.LEADERBOARD_KV.get(LEADERBOARD_KEY, "json") || [];

      return respond({
        success: true,
        scores: rankScores(scores)
      }, 200, origin);
    }

    if (url.pathname === "/scores" && request.method === "POST") {
      let body;

      try {
        body = await request.json();
      } catch {
        return respond({ error: "Invalid JSON" }, 400, origin);
      }

      const username = String(body.username || "").trim();
      const wpm = Number(body.wpm);
      const accuracy = Number(body.accuracy);

      if (!username || username.length > 20) {
        return respond({ error: "Invalid username" }, 400, origin);
      }

      if (!Number.isInteger(wpm) || wpm < 1 || wpm > 1000) {
        return respond({ error: "Invalid WPM" }, 400, origin);
      }

      if (!Number.isFinite(accuracy) || accuracy < 0 || accuracy > 100) {
        return respond({ error: "Invalid accuracy" }, 400, origin);
      }

      const scores =
        await env.LEADERBOARD_KV.get(LEADERBOARD_KEY, "json") || [];

      scores.push({
        username,
        wpm,
        accuracy,
        createdAt: Date.now()
      });

      const updatedScores = rankScores(scores);

      await env.LEADERBOARD_KV.put(
        LEADERBOARD_KEY,
        JSON.stringify(updatedScores)
      );

      return respond({
        success: true,
        scores: updatedScores
      }, 200, origin);
    }

    return respond({ error: "Not found" }, 404, origin);
  }
};
