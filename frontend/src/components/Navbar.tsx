import { NavLink } from 'react-router-dom';
import { BarChart3, Layers, Tag, Link2, Coins, Trophy, Sparkles } from 'lucide-react';

const links = [
  { to: '/', label: 'Overview', icon: BarChart3 },
  { to: '/assets', label: 'Assets', icon: Coins },
  { to: '/issuers', label: 'Issuers', icon: Layers },
  { to: '/categories', label: 'Categories', icon: Tag },
  { to: '/chains', label: 'Chains', icon: Link2 },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-bg-border/80 bg-bg-primary/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <NavLink to="/" className="group flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-accent-blue to-accent-purple shadow-glow transition-transform duration-200 group-hover:scale-105">
            <Sparkles size={15} className="text-white" />
          </div>
          <div className="leading-tight">
            <span className="block text-sm font-bold tracking-tight text-zinc-100">
              ScripFi <span className="text-gradient">RWA</span>
            </span>
            <span className="hidden text-[10px] font-medium text-zinc-500 sm:block">
              on-chain analytics
            </span>
          </div>
        </NavLink>

        <nav className="flex items-center gap-1 overflow-x-auto">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-accent-blue/15 text-accent-blue'
                    : 'text-zinc-400 hover:bg-bg-hover hover:text-zinc-100'
                }`
              }
            >
              <Icon size={14} />
              <span className="hidden md:inline">{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

