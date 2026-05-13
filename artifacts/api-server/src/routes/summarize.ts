import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

router.post("/api/summarize", async (req, res) => {
  const { transcript } = req.body as { transcript?: string };

  if (!transcript || typeof transcript !== "string" || transcript.trim().length < 20) {
    res.status(400).json({ error: "Transcript is too short to summarize." });
    return;
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 512,
      messages: [
        {
          role: "system",
          content: `You are a classroom note-taker helping students with hearing disabilities follow along in class.
Your job: read what the teacher just said and extract the KEY EDUCATIONAL CONTENT being taught.
Output 2–5 concise bullet points that summarize the actual concepts, processes, or facts explained.
Rules:
- Focus on the educational content (definitions, steps, formulas, processes, facts).
- Do NOT include filler words, "the teacher said", or meta-commentary.
- Use short, clear language a student can quickly read.
- Preserve important numbers, terms, and units exactly (e.g. "22.4 L/mol", "Avogadro's number").
- If the speech covers multiple topics, group them logically.
- Start each bullet with the concept name when possible (e.g. "Moles → Grams: use molar mass").
- Output ONLY the bullet points, one per line, starting each line with "•".`,
        },
        {
          role: "user",
          content: `Teacher just said:\n"${transcript.trim()}"`,
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? "";
    const notes = raw
      .split("\n")
      .map(l => l.replace(/^[•\-\*]\s*/, "").trim())
      .filter(l => l.length > 0);

    res.json({ notes });
  } catch (err: any) {
    req.log?.error({ err }, "Summarize failed");
    res.status(500).json({ error: "Failed to generate summary. Please try again." });
  }
});

export default router;
