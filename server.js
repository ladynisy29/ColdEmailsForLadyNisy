const path = require("path");
const express = require("express");
const dotenv = require("dotenv");
const OpenAI = require("openai");
const { buildColdEmailPrompt } = require("./services/promptBuilder");

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

function getProvider() {
  return (process.env.MODEL_PROVIDER || "openai").toLowerCase();
}

async function createChatCompletion(messages, temperature) {
  const provider = getProvider();

  if (provider === "github") {
    const token = process.env.GITHUB_MODELS_TOKEN;
    if (!token) {
      throw new Error("Missing GITHUB_MODELS_TOKEN. Add it to your .env file.");
    }

    const response = await fetch("https://models.github.ai/inference/chat/completions", {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": process.env.GITHUB_API_VERSION || "2022-11-28",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.GITHUB_MODELS_MODEL || "openai/gpt-4.1-mini",
        temperature,
        messages
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.message || data?.error || "GitHub Models request failed.");
    }

    return data?.choices?.[0]?.message?.content?.trim();
  }

  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Missing OPENAI_API_KEY. Add it to your .env file.");
  }

  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });

  const completion = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    temperature,
    messages
  });

  return completion.choices?.[0]?.message?.content?.trim();
}

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/generate-email", async (req, res) => {
  try {
    const {
      senderName = "",
      senderRole = "",
      senderCompany = "",
      senderOffer = "",
      targetName = "",
      targetRole = "",
      targetCompany = "",
      painPoints = "",
      tone = "professional and friendly",
      emailGoal = "Book a short intro call",
      callToAction = "Would you be open to a 15-minute call next week?",
      extraContext = "",
      maxWords = 140,
      variantCount = 3
    } = req.body || {};

    if (!senderName || !senderCompany || !senderOffer || !targetCompany) {
      return res.status(400).json({
        error: "Please provide senderName, senderCompany, senderOffer, and targetCompany."
      });
    }

    const prompt = buildColdEmailPrompt({
      senderName,
      senderRole,
      senderCompany,
      senderOffer,
      targetName,
      targetRole,
      targetCompany,
      painPoints,
      tone,
      emailGoal,
      callToAction,
      extraContext,
      maxWords: Number(maxWords) || 140,
      variantCount: Math.min(5, Math.max(1, Number(variantCount) || 3))
    });

    const raw = await createChatCompletion(
      [
        {
          role: "system",
          content:
            "You write concise, personalized cold emails for business outreach."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      0.8
    );

    if (!raw) {
      return res.status(502).json({ error: "Model returned an empty response." });
    }

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (_error) {
      return res.status(502).json({
        error: "Model returned invalid JSON.",
        detail: raw
      });
    }

    const emails = Array.isArray(parsed?.emails)
      ? parsed.emails.filter((item) => typeof item === "string" && item.trim())
      : [];

    if (!emails.length) {
      return res.status(502).json({
        error: "Model returned no usable email variants.",
        detail: raw
      });
    }

    return res.json({ emails });
  } catch (error) {
    const detail = error?.response?.data || error?.message || "Unknown error";
    return res.status(500).json({
      error: "Failed to generate email.",
      detail
    });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(port, () => {
  console.log(`Cold email app running at http://localhost:${port}`);
});
