import { Router } from 'express';
import { getCategoryBreakdown } from '../services/aggregator.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const data = await getCategoryBreakdown();
    res.json(data);
  } catch (err) {
    console.error('categories error:', err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

export default router;
