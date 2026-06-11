import { Router } from 'express';
import { getEnrichedIssuers } from '../services/aggregator.js';
import { getProtocolHistory } from '../services/defiLlama.js';
import { issuers } from '../registry/tokens.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const data = await getEnrichedIssuers();
    res.json(data);
  } catch (err) {
    console.error('issuers error:', err);
    res.status(500).json({ error: 'Failed to fetch issuers' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const all = await getEnrichedIssuers();
    const issuer = all.find(i => i.id === req.params.id);
    if (!issuer) return res.status(404).json({ error: 'Issuer not found' });

    let history = [];
    if (issuer.llamaSlug) {
      history = await getProtocolHistory(issuer.llamaSlug);
    }

    res.json({ ...issuer, history });
  } catch (err) {
    console.error('issuer detail error:', err);
    res.status(500).json({ error: 'Failed to fetch issuer' });
  }
});

export default router;
