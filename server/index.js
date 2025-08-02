import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json());

app.post("/solve", async (req, res) => {
  const { equation, mode } = req.body;
  if (!equation) {
    return res.status(400).json({ error: "No equation provided" });
  }

  // Build the prompt based on the selected mode
  const prompt =
    mode === "quick"
      ? `Solve and return ONLY the final answer: ${equation}`
      : mode === "tutor"
      ? `You are a friendly tutor. Show a clear step-by-step solution for: ${equation}`
      : `Show concise step-by-step instructions for: ${equation}`;

  try {
    // Call OpenAI via your env-var key
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: mode === "quick" ? 30 : 256,
        temperature: 0.2
      })
    });
    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content?.trim();
    return res.json({ answer });
  } catch (err) {
    console.error("OpenAI request failed:", err);
    return res.status(500).json({ error: "OpenAI request failed" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Mathly proxy listening on port ${PORT}`);
});
