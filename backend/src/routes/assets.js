import { Router } from 'express';
import { getAssets } from '../services/aggregator.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const data = await getAssets();
    res.json(data);
  } catch (err) {
    console.error('assets error:', err);
    res.status(500).json({ error: 'Failed to fetch assets' });
  }
});

export default router;
