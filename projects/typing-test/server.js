
const http = require("http");

const PORT = process.env.PORT || 3000;

const allowedOrigins = [
  "https://benscalzo.me",
  "https://www.benscalzo.me",
  "http://localhost:5500",
  "http://127.0.0.1:5500"
];

let leaderboard = [];

function send(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const origin = req.headers.origin;

  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }

  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  if (req.method === "GET" && req.url === "/leaderboard") {
    return send(res, 200, { scores: leaderboard });
  }

  if (req.method === "POST" && req.url === "/scores") {
    let body = "";

    req.on("data", chunk => {
      body += chunk;
      if (body.length > 5000) req.destroy();
    });

    req.on("end", () => {
      try {
        const score = JSON.parse(body);

        const username = String(score.username || "").trim();
        const wpm = Number(score.wpm);
        const accuracy = Number(score.accuracy);

        if (
          !username ||
          username.length > 20 ||
          !Number.isInteger(wpm) ||
          wpm < 1 ||
          wpm > 1000 ||
          !Number.isFinite(accuracy) ||
          accuracy < 96 ||
          accuracy > 100
        ) {
          return send(res, 400, { error: "Invalid score." });
        }

        const newScore = {
          username,
          wpm,
          accuracy,
          savedAt: Date.now()
        };

        leaderboard.push(newScore);

        leaderboard.sort(
          (a, b) =>
            b.wpm - a.wpm ||
            b.accuracy - a.accuracy ||
            a.savedAt - b.savedAt
        );

        leaderboard = leaderboard.slice(0, 3);

        return send(res, 200, {
          success: true,
          scores: leaderboard
        });
      } catch {
        return send(res, 400, { error: "Invalid request." });
      }
    });

    return;
  }

  send(res, 404, { error: "Not found." });
});

server.listen(PORT, () => {
  console.log(`Typing leaderboard server running on port ${PORT}`);
});
