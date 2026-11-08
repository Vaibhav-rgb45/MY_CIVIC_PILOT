import { useState, useRef, useEffect } from 'react';
import { Shield, ChevronLeft, Compass, Home, LogIn, UserCircle, LogOut, LayoutDashboard } from 'lucide-react';
import type { AppView } from '../types';
import { useLanguage } from '../lib/language';
import LanguageSelector from './LanguageSelector';

interface HeaderProps {
  view: AppView;
  onBack: () => void;
  onBrowse: () => void;
  onHome: () => void;
  onLogin: () => void;
  onRegister: () => void;
  onDashboard: () => void;
  onSignOut: () => void;
  isAuthenticated: boolean;
  displayName?: string;
}

export default function Header({ view, onBack, onBrowse, onHome, onLogin, onRegister, onDashboard, onSignOut, isAuthenticated, displayName }: HeaderProps) {
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const navButton = (active: boolean) =>
    `flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition-colors ${
      active ? 'text-blue-700 bg-blue-50' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
    }`;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-slate-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            {view !== 'home' && (
              <button
                onClick={onBack}
                className="flex items-center gap-1.5 text-slate-500 hover:text-slate-800 transition-colors mr-2 text-sm font-medium"
              >
                <ChevronLeft className="w-4 h-4" />
                {t('nav.back')}
              </button>
            )}
            <button onClick={onHome} className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 bg-blue-700 rounded-lg flex items-center justify-center flex-shrink-0">
                <Shield className="w-4.5 h-4.5 text-white" style={{ width: 18, height: 18 }} />
              </div>
              <div className="text-left">
                <div className="text-blue-900 font-bold text-base leading-none tracking-tight">Civic Copilot</div>
                <div className="text-slate-500 text-[10px] leading-none mt-0.5 tracking-wide uppercase font-medium">{t('header.tagline')}</div>
              </div>
            </button>
          </div>
          <div className="flex items-center gap-4">
            <nav className="flex items-center gap-1">
              <button onClick={onHome} className={navButton(view === 'home')}>
                <Home className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t('nav.home')}</span>
              </button>
              <button onClick={onBrowse} className={navButton(view === 'browse')}>
                <Compass className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t('nav.browse')}</span>
                <span className="sm:hidden">{t('nav.browseShort')}</span>
              </button>
            </nav>
            <span className="hidden lg:flex items-center gap-1.5 text-xs text-slate-500 bg-green-50 border border-green-200 rounded-full px-3 py-1">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
              {t('nav.activeSchemes')}
            </span>
            <LanguageSelector />

            {isAuthenticated ? (
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-slate-900 border-2 border-slate-200 hover:border-slate-300 rounded-xl px-3 py-2 transition-colors"
                >
                  <UserCircle className="w-4 h-4 text-blue-700" />
                  <span className="hidden sm:inline max-w-[100px] truncate">{displayName || t('nav.account')}</span>
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 py-1 z-50">
                    <button
                      onClick={() => { setMenuOpen(false); onDashboard(); }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors text-left"
                    >
                      <LayoutDashboard className="w-4 h-4 text-slate-400" />
                      {t('nav.dashboard')}
                    </button>
                    <div className="border-t border-slate-100 my-1"></div>
                    <button
                      onClick={() => { setMenuOpen(false); onSignOut(); }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      {t('nav.signOut')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={onLogin}
                  className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition-colors ${view === 'login' ? 'text-blue-700 bg-blue-50' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t('nav.signIn')}</span>
                </button>
                <button
                  onClick={onRegister}
                  className="flex items-center gap-1.5 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white px-3 py-2 rounded-lg transition-colors"
                >
                  {t('nav.register')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
