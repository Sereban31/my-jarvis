import express from "express";
import cors from "cors";

const app = express();

app.use(cors({
  origin: "https://sereban31.github.io"
}));

app.use(express.json({ limit: "10kb" }));

app.get("/", (req, res) => {
  res.send("JARVIS SERVER ONLINE");
});

app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body.message;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Напиши повідомлення"
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({
        error: "ШІ ще не підключений"
      });
    }

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-6.2-astra",
          instructions: "Ти JARVIS, український персональний помічник. Відповідай українською, чітко та доброзичливо.",
          input: message.trim().slice(0, 2000)
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        error: "Помилка підключення до ШІ"
      });
    }

    const answer = (data.output || [])
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n");

    res.json({
      answer: answer || "Не вдалося отримати відповідь."
    });

  } catch (error) {
    res.status(500).json({
      error: "Помилка сервера JARVIS"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("JARVIS запущений на порту " + PORT);
});
