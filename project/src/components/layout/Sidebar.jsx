import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, GraduationCap, Users, CalendarCheck, Wallet, Building2,
  X, GraduationCap as Cap,
} from 'lucide-react';
import { NAV_ITEMS, APP_NAME } from '@/utils/constants';

const ICONS = {
  LayoutDashboard, GraduationCap, Users, CalendarCheck, Wallet, Building2,
};

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-secondary-900/50 backdrop-blur-sm lg:hidden animate-fade-in"
          onClick={onClose}
        />
      )}

      <aside
        className={[
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-secondary-800 text-secondary-100',
          'transition-transform duration-300 ease-out lg:translate-x-0',
          open ? 'translate-x-0 animate-slide-in' : '-translate-x-full',
        ].join(' ')}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between gap-2 border-b border-secondary-700/60 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 text-white shadow-sm">
              <Cap className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold tracking-tight text-white">{APP_NAME}</p>
              <p className="text-[11px] text-secondary-400">College ERP</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-secondary-400 transition hover:bg-secondary-700 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1 overflow-y-auto scrollbar-thin px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = ICONS[item.icon] || LayoutDashboard;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  [
                    'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
                    isActive
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'text-secondary-300 hover:bg-secondary-700/70 hover:text-white',
                  ].join(' ')
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={[
                        'h-5 w-5 transition-transform group-hover:scale-110',
                        isActive ? 'text-white' : 'text-secondary-400 group-hover:text-white',
                      ].join(' ')}
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-secondary-700/60 p-4">
          <div className="rounded-lg bg-secondary-700/40 p-3 text-center">
            <p className="text-xs font-medium text-secondary-300">v1.0.0 — Demo Build</p>
            <p className="mt-0.5 text-[11px] text-secondary-500">Built for evaluation</p>
          </div>
        </div>
      </aside>
    </>
  );
}
