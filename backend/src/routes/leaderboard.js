import { Router } from 'express';
import { getLeaderboard } from '../services/aggregator.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const data = await getLeaderboard();
    res.json(data);
  } catch (err) {
    console.error('leaderboard error:', err);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

export default router;
