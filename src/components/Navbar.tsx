import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppRoute } from '../router/navigation';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (path: string) => void;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home', path: '/' },
  { id: 'explore', label: 'Explore Topics', path: '/explore' },
  { id: 'pathways', label: 'Grade Pathways', path: '/pathways' },
  { id: 'admin', label: 'Admin', path: '/admin' },
] as const;

function isNavActive(
  itemId: 'home' | 'explore' | 'pathways' | 'admin',
  route: AppRoute
) {
  if (itemId === 'home') return route.page === 'home';
  if (itemId === 'admin') return route.page === 'admin';
  if (itemId === 'explore') {
    return (
      route.page === 'explore' ||
      route.page === 'category' ||
      route.page === 'topic'
    );
  }
  return (
    route.page === 'pathways' ||
    route.page === 'stream-grades' ||
    route.page === 'grade'
  );
}

export default function Navbar({ route, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0D1C34]/95 backdrop-blur-sm border-b border-[#1E3659]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="inline-flex items-center gap-2.5 text-white hover:opacity-90 transition-opacity shrink-0"
        >
          <svg
            className="w-7 h-7 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="2"
              y="2"
              width="20"
              height="20"
              rx="5"
              className="fill-[#0B172A] stroke-teal-400/75"
              strokeWidth="1.5"
            />
            <path
              d="M12 5V19M5 12H19"
              className="stroke-slate-400/70"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <rect
              x="13.5"
              y="6.5"
              width="4.5"
              height="4"
              rx="0.75"
              className="fill-sky-400/35 stroke-sky-400"
              strokeWidth="1.25"
            />
            <rect
              x="6"
              y="13.5"
              width="4"
              height="4.5"
              rx="0.75"
              className="fill-teal-400/30 stroke-teal-400"
              strokeWidth="1.25"
            />
          </svg>
          <span className="text-base lg:text-lg font-bold tracking-tight whitespace-nowrap">
            Solve<span className="text-teal-400">Quant</span>{' '}
            <span className="font-medium text-slate-300">
              Learning Companion
            </span>
          </span>
        </a>

        {/* Desktop Navigation */}
        <nav
          className="hidden md:flex items-center gap-1 lg:gap-1.5"
          aria-label="Main navigation"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.id, route);
            return (
              <a
                key={item.id}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                aria-current={active ? 'page' : undefined}
                className={`px-2.5 lg:px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-teal-500/15 border-teal-400/50 text-teal-200'
                    : 'border-transparent text-slate-300 hover:bg-[#142847] hover:text-white'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#233E66] bg-[#142847] text-slate-200 hover:text-white cursor-pointer"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          className="md:hidden border-t border-[#1E3659] bg-[#0F1E36] px-4 py-3 flex flex-col gap-1.5"
          aria-label="Mobile navigation"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.id, route);
            return (
              <a
                key={item.id}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                aria-current={active ? 'page' : undefined}
                className={`min-h-[44px] px-3.5 py-2.5 text-sm font-medium rounded-lg border flex items-center transition-colors ${
                  active
                    ? 'bg-teal-500/15 border-teal-400/50 text-teal-200'
                    : 'border-[#1E3659] bg-[#142847] text-slate-200 hover:text-white'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      )}
    </header>
  );
}
