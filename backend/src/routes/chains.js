import { Router } from 'express';
import { getChainBreakdown } from '../services/aggregator.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const data = await getChainBreakdown();
    res.json(data);
  } catch (err) {
    console.error('chains error:', err);
    res.status(500).json({ error: 'Failed to fetch chains' });
  }
});

export default router;
