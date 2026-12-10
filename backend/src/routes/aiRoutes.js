import { Router } from 'express';
import { analyzeTask } from '../ai/gemini.js';

const router = Router();

router.post('/analyze', async (req, res) => {
    const { title, description, status, owner } = req.body ?? {};

    if (!title || typeof title !== 'string' || title.trim().length < 3) {
        return res.status(400).json({ message: 'Task title is required (min 3 characters)' });
    }

    try {
        const result = await analyzeTask({ title, description, status, owner });
        res.json(result);
    } catch (err) {
        console.error('Gemini error:', err.message);
        res.status(500).json({ message: 'AI analysis failed', error: err.message });
    }
}); 

export default router;
