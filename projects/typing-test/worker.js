
const ALLOWED_ORIGINS = [
  "https://benscalzo.me",
  "https://www.benscalzo.me"
];

const STORAGE_KEY = "global_top_scores";
const TIMER_KEY = "global_top_scores_timer";

const MAX_SCORES = 10;
const MIN_ACCURACY = 96;
const ROUND_LENGTH_SECONDS = 60 * 60;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");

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

    // GET LEADERBOARD
    if (url.pathname === "/leaderboard" && request.method === "GET") {
      try {
        const timer = await env.LEADERBOARD_KV.get(TIMER_KEY);

        // No active round means an empty leaderboard.
        if (!timer) {
          return new Response(
            JSON.stringify([]),
            { status: 200, headers }
          );
        }

        const scores =
          (await env.LEADERBOARD_KV.get(STORAGE_KEY, "json")) || [];

        return new Response(
          JSON.stringify(scores.slice(0, MAX_SCORES)),
          { status: 200, headers }
        );
      } catch (error) {
        return new Response(
          JSON.stringify({ error: "Could not load leaderboard" }),
          { status: 500, headers }
        );
      }
    }

    // SUBMIT SCORE
    if (url.pathname === "/scores" && request.method === "POST") {
      try {
        const body = await request.json();

        const name = String(body.name || "Anonymous")
          .trim()
          .slice(0, 20);

        const wpm = Number(body.wpm);
        const accuracy = Number(body.accuracy);

        // Validate score.
        if (
          !Number.isFinite(wpm) ||
          !Number.isFinite(accuracy) ||
          wpm < 0 ||
          wpm > 300 ||
          accuracy < MIN_ACCURACY ||
          accuracy > 100
        ) {
          return new Response(
            JSON.stringify({ error: "Invalid score" }),
            { status: 400, headers }
          );
        }

        // Check whether a round is active.
        const timer = await env.LEADERBOARD_KV.get(TIMER_KEY);

        let scores = [];

        if (timer) {
          scores =
            (await env.LEADERBOARD_KV.get(STORAGE_KEY, "json")) || [];
        }

        // Add the new score.
        scores.push({
          name,
          wpm,
          accuracy,
          date: new Date().toISOString()
        });

        // Sort highest WPM first.
        scores.sort((a, b) => b.wpm - a.wpm);

        // Keep only the top 10.
        const topScores = scores.slice(0, MAX_SCORES);

        await env.LEADERBOARD_KV.put(
          STORAGE_KEY,
          JSON.stringify(topScores)
        );

        // Start a new one-hour round if needed.
        if (!timer) {
          await env.LEADERBOARD_KV.put(
            TIMER_KEY,
            new Date().toISOString(),
            { expirationTtl: ROUND_LENGTH_SECONDS }
          );
        }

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
