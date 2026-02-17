import express from "express";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json({ limit: "1mb" }));

const OPENAI_KEY = process.env.OPENAI_API_KEY;
if (!OPENAI_KEY) {
  console.error("Missing OPENAI_API_KEY in env");
  process.exit(1);
}

// Helper to build prompt
function buildPrompt(data) {
  return `
You are an expert analytics assistant. Generate a concise (3-5 sentence) summary for a pharmaceutical deviation dashboard.
Be analytical and mention time period, main KPIs, top contributors, trend, and one short recommendation.
Data JSON:
${JSON.stringify(data)}
  `;
}

app.post("/api/summary/stream", async (req, res) => {
  try {
    const payload = req.body; // filtered dashboard JSON from client
    const prompt = buildPrompt(payload);

    const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.35,
        max_tokens: 400,
        stream: true
      })
    });

    if (!openaiRes.ok) {
      const txt = await openaiRes.text();
      console.error("OpenAI error:", txt);
      return res.status(500).send("OpenAI error");
    }

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("X-Accel-Buffering", "no"); // disable buffering on some proxies

    const reader = openaiRes.body.getReader();
    const decoder = new TextDecoder("utf-8");

    let done = false;
    while (!done) {
      const { value, done: readerDone } = await reader.read();
      if (readerDone) {
        done = true;
        break;
      }
      const chunkStr = decoder.decode(value, { stream: true });

      const lines = chunkStr.split(/\r?\n/).filter(Boolean);
      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const dataStr = line.replace("data: ", "").trim();
          if (dataStr === "[DONE]") {
            done = true;
            break;
          }
          try {
            const parsed = JSON.parse(dataStr);
            const delta = parsed.choices?.[0]?.delta;
            const text = delta?.content;
            if (text) {
              res.write(text);
            }
          } catch (err) {
            res.write(line + "\n");
          }
        } else {
          res.write(line);
        }
      }
    }

    res.end();
  } catch (err) {
    console.error("Stream error:", err);
    try { res.status(500).send("Server error"); } catch (e) {}
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
