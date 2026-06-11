import { Router } from 'express';
import { getOverview, getTvlHistory, getTvlHistoryByCategory } from '../services/aggregator.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const data = await getOverview();
    res.json(data);
  } catch (err) {
    console.error('overview error:', err);
    res.status(500).json({ error: 'Failed to fetch overview' });
  }
});

router.get('/history', async (req, res) => {
  try {
    const data = await getTvlHistory();
    res.json(data);
  } catch (err) {
    console.error('history error:', err);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

router.get('/history/categories', async (req, res) => {
  try {
    const data = await getTvlHistoryByCategory();
    res.json(data);
  } catch (err) {
    console.error('history by category error:', err);
    res.status(500).json({ error: 'Failed to fetch category history' });
  }
});

export default router;
