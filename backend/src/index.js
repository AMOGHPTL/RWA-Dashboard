import express from 'express';
import cors from 'cors';
import overviewRouter from './routes/overview.js';
import issuersRouter from './routes/issuers.js';
import categoriesRouter from './routes/categories.js';
import chainsRouter from './routes/chains.js';
import assetsRouter from './routes/assets.js';
import leaderboardRouter from './routes/leaderboard.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/overview', overviewRouter);
app.use('/api/issuers', issuersRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/chains', chainsRouter);
app.use('/api/assets', assetsRouter);
app.use('/api/leaderboard', leaderboardRouter);

app.get('/api/health', (req, res) => res.json({ status: 'ok', ts: Date.now() }));

app.listen(PORT, () => {
  console.log(`RWA Dashboard API running on http://localhost:${PORT}`);
});
