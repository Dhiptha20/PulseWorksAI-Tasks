import { Router } from "express";
import { analyzeContent } from "../ai/gemini-test.js";

const router = Router();

router.post("/analyze", async (req, res) => {
    const content = req.body?.content;
    if (typeof content !== 'string' || content.trim() === "") {
        return res.status(400).json({ message: "Content is required" });
    }

    try {
        const result = await analyzeContent(content.trim());
        res.json({ message: "Analysis complete", result });
    } catch (err) {
        console.error('AI analysis failed:', err.message);
        res.status(500).json({ message: err.message || "AI analysis failed" });
    }
});

export default router;
