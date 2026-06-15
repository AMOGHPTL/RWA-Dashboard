import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import { PageSkeleton } from './components/Skeleton';

const Overview = lazy(() => import('./pages/Overview'));
const Assets = lazy(() => import('./pages/Assets'));
const AssetDetail = lazy(() => import('./pages/AssetDetail'));
const Issuers = lazy(() => import('./pages/Issuers'));
const IssuerDetail = lazy(() => import('./pages/IssuerDetail'));
const Categories = lazy(() => import('./pages/Categories'));
const Chains = lazy(() => import('./pages/Chains'));
const Leaderboard = lazy(() => import('./pages/Leaderboard'));

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-bg-primary text-zinc-100">
        <Navbar />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:py-8">
          <Suspense fallback={<PageSkeleton />}>
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/assets" element={<Assets />} />
              <Route path="/assets/:id" element={<AssetDetail />} />
              <Route path="/issuers" element={<Issuers />} />
              <Route path="/issuers/:id" element={<IssuerDetail />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/chains" element={<Chains />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
            </Routes>
          </Suspense>
        </main>

        <footer className="mt-12 border-t border-bg-border/60 py-6">
          <div className="mx-auto max-w-7xl px-4 text-center text-xs leading-relaxed text-zinc-600">
            <span className="font-semibold text-zinc-500">ScripFi RWA Dashboard</span> — market
            cap data via DeFiLlama · all RWA-classified protocols · not financial advice
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}

