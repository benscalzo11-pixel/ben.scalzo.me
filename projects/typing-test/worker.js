
const ALLOWED_ORIGINS = [
  "https://benscalzo.me",
  "https://www.benscalzo.me"
];

// TYPING TEST STORAGE
const STORAGE_KEY = "global_top_scores";
const TIMER_KEY = "global_top_scores_timer";

const MAX_SCORES = 10;
const MIN_ACCURACY = 96;
const ROUND_LENGTH_SECONDS = 60 * 60;

// BLUE FLAG TRAP STORAGE
const GAME_STORAGE_KEY = "blue_flag_trap_top_times";
const GAME_MAX_SCORES = 5;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");

    const headers = {
      "Content-Type": "application/json",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (origin && !ALLOWED_ORIGINS.includes(origin)) {
      return new Response(
        JSON.stringify({ error: "Origin not allowed" }),
        { status: 403, headers }
      );
    }

    if (origin) {
      headers["Access-Control-Allow-Origin"] = origin;
      headers["Vary"] = "Origin";
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    // =====================================
    // TYPING TEST: GET LEADERBOARD
    // =====================================

    if (url.pathname === "/leaderboard" && request.method === "GET") {
      try {
        const timer = await env.LEADERBOARD_KV.get(TIMER_KEY);

        if (!timer) {
          return response([], 200, headers);
        }

        const scores =
          (await env.LEADERBOARD_KV.get(STORAGE_KEY, "json")) || [];

        return response(scores.slice(0, MAX_SCORES), 200, headers);
      } catch (error) {
        return response(
          { error: "Could not load leaderboard" },
          500,
          headers
        );
      }
    }

    // =====================================
    // TYPING TEST: SUBMIT SCORE
    // =====================================

    if (url.pathname === "/scores" && request.method === "POST") {
      try {
        const body = await request.json();

        const name = String(body.name || "Anonymous")
          .trim()
          .slice(0, 20);

        const wpm = Number(body.wpm);
        const accuracy = Number(body.accuracy);

        if (
          !Number.isFinite(wpm) ||
          !Number.isFinite(accuracy) ||
          wpm < 0 ||
          wpm > 300 ||
          accuracy < MIN_ACCURACY ||
          accuracy > 100
        ) {
          return response({ error: "Invalid score" }, 400, headers);
        }

        const timer = await env.LEADERBOARD_KV.get(TIMER_KEY);

        let scores = [];

        if (timer) {
          scores =
            (await env.LEADERBOARD_KV.get(STORAGE_KEY, "json")) || [];
        }

        scores.push({
          name,
          wpm,
          accuracy,
          date: new Date().toISOString()
        });

        scores.sort((a, b) => b.wpm - a.wpm);

        const topScores = scores.slice(0, MAX_SCORES);

        await env.LEADERBOARD_KV.put(
          STORAGE_KEY,
          JSON.stringify(topScores)
        );

        if (!timer) {
          await env.LEADERBOARD_KV.put(
            TIMER_KEY,
            new Date().toISOString(),
            { expirationTtl: ROUND_LENGTH_SECONDS }
          );
        }

        return response({
          success: true,
          leaderboard: topScores
        }, 200, headers);

      } catch (error) {
        return response(
          { error: "Could not save score" },
          500,
          headers
        );
      }
    }

    // =====================================
    // BLUE FLAG TRAP: GET LEADERBOARD
    // =====================================

    if (
      url.pathname === "/blue-flag-trap/leaderboard" &&
      request.method === "GET"
    ) {
      try {
        const scores =
          (await env.LEADERBOARD_KV.get(GAME_STORAGE_KEY, "json")) || [];

        return response(
          scores.slice(0, GAME_MAX_SCORES),
          200,
          headers
        );

      } catch (error) {
        return response(
          { error: "Could not load Blue Flag Trap leaderboard" },
          500,
          headers
        );
      }
    }

    // =====================================
    // BLUE FLAG TRAP: SUBMIT COMPLETION TIME
    // =====================================

    if (
      url.pathname === "/blue-flag-trap/scores" &&
      request.method === "POST"
    ) {
      try {
        const body = await request.json();

        const name = String(body.name || "Anonymous")
          .trim()
          .slice(0, 20);

        const timeMs = Number(body.timeMs);

        // Validate completion time.
        if (
          !Number.isSafeInteger(timeMs) ||
          timeMs < 1000 ||
          timeMs > 3600000
        ) {
          return response(
            { error: "Invalid completion time" },
            400,
            headers
          );
        }

        let scores =
          (await env.LEADERBOARD_KV.get(GAME_STORAGE_KEY, "json")) || [];

        // Add this completed run.
        scores.push({
          name,
          timeMs,
          date: new Date().toISOString()
        });

        // Fastest times first.
        scores.sort((a, b) => a.timeMs - b.timeMs);

        // Keep the five fastest times.
        const topScores = scores.slice(0, GAME_MAX_SCORES);

        await env.LEADERBOARD_KV.put(
          GAME_STORAGE_KEY,
          JSON.stringify(topScores)
        );

        return response({
          success: true,
          leaderboard: topScores
        }, 200, headers);

      } catch (error) {
        return response(
          { error: "Could not save Blue Flag Trap score" },
          500,
          headers
        );
      }
    }

    return response({ error: "Not found" }, 404, headers);
  }
};

function response(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers
  });
}
