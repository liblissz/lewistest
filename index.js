import express from "express";
import axios from "axios";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";


app.post("/generate-quiz", async (req, res) => {
  try {
    const { topic } = req.body;

    if (!topic) return res.status(400).json({ error: "Topic is required" });

    const numQuestions = 15;

    const messages = [
      {
        role: "system",
        content: "You are a quiz generator. Respond **only** in valid JSON format."
      },
      {
        role: "user",
        content: `Generate ${numQuestions} multiple-choice quiz questions about "${topic}". 
        Each question must have four options and specify the correct answer. 
        Respond in this format: 
        [
          {"question": "...", "options": ["...","...","...","..."], "correct_answer": "..."},
          ...
        ]`
      }
    ];

    const response = await axios.post(
      OPENROUTER_API_URL,
      {
        model: "openai/gpt-3.5-turbo",
        messages,
        max_tokens: 2000 
      },
      {
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    const aiText = response.data.choices[0].message.content;

    let quizData;
    try {
      quizData = JSON.parse(aiText);
    } catch (err) {
      return res.status(500).json({ error: "Failed to parse quiz JSON", raw: aiText });
    }

    res.json(quizData);

  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(500).json({ error: "Failed to generate quiz" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
