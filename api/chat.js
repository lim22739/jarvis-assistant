
export default async function handler(req, res) {
  const allowedOrigin = "https://lim22739.github.io";
  const origin = req.headers.origin;

  res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization"
  );
  res.setHeader("Vary", "Origin");

  if (origin && origin !== allowedOrigin) {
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

  try {
    const env = globalThis.process?.env || {};

    if (
      !env.GROQ_API_KEY ||
      !env.SUPABASE_URL ||
      !env.SUPABASE_ANON_KEY
    ) {
      return res.status(500).json({
        error: "Konfigurasi environment belum lengkap"
      });
    }

    // 1. Ambil token Supabase
    const authorization = req.headers.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "Token autentikasi tidak ditemukan"
      });
    }

    const token = authorization.slice(7);

    // 2. Verifikasi token ke Supabase Auth
    const authResponse = await fetch(
      `${env.SUPABASE_URL}/auth/v1/user`,
      {
        method: "GET",
        headers: {
          apikey: env.SUPABASE_ANON_KEY,
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!authResponse.ok) {
      return res.status(401).json({
        error: "Sesi Supabase tidak valid"
      });
    }

    const user = await authResponse.json();

    if (!user.id) {
      return res.status(401).json({
        error: "Identitas pengguna tidak valid"
      });
    }

    // 3. Validasi pesan
    const { messages } = req.body || {};

    if (!Array.isArray(messages)) {
      return res.status(400).json({
        error: "Messages tidak valid"
      });
    }

    // 4. Hubungkan ke Groq
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: env.GROQ_MODEL || "openai/gpt-oss-20b",
          messages: messages.slice(-20),
          max_completion_tokens: 1024
        })
      }
    );

    const result = await response.json();

    return res.status(response.status).json(result);

  } catch (error) {
    console.error("JARVIS ERROR:", error);

    return res.status(500).json({
      error: "Terjadi kesalahan pada server"
    });
  }
}
