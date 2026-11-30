export default async function handler(req, res) {
    console.log("JARVIS API TERPANGGIL");
  console.log("METHOD:", req.method);
  console.log("ORIGIN:", req.headers.origin);
  const allowedOrigin = "https://lim22739.github.io";

  res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
res.setHeader("Access-Control-Allow-Headers", "Content-Type");
res.setHeader("Vary", "Origin");

  if (req.headers.origin && req.headers.origin !== allowedOrigin) {
    return res.status(403).json({
      error: "Origin tidak diizinkan"
    });
  }

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Gunakan POST"
    });
  }

  if (!process.env.GROQ_API_KEY) {
    return res.status(500).json({
      error: "GROQ_API_KEY belum diatur"
    });
  }

  try {
    const { messages } = req.body || {};

    if (!Array.isArray(messages)) {
      return res.status(400).json({
        error: "Messages tidak valid"
      });
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
          messages: messages.slice(-20),
          max_completion_tokens: 1024
        })
      }
    );

    const result = await response.json();
    return res.status(response.status).json(result);

  } catch (error) {
    return res.status(500).json({
      error: "Gagal menghubungi Groq"
    });
  }
}
