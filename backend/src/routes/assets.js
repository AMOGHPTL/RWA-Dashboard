import { Router } from 'express';
import { getAssets, getAssetById } from '../services/aggregator.js';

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

router.get('/:id', async (req, res) => {
  try {
    const asset = await getAssetById(req.params.id);
    if (!asset) return res.status(404).json({ error: 'Asset not found' });
    res.json(asset);
  } catch (err) {
    console.error('asset detail error:', err);
    res.status(500).json({ error: 'Failed to fetch asset' });
  }
});

export default router;
