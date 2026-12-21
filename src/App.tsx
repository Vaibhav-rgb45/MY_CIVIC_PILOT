import { useState, useCallback, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { runAllEligibilityChecks } from './lib/eligibility';
import { useAuth } from './lib/auth';
import { useLanguage } from './lib/language';
import Header from './components/Header';
import Hero from './components/Hero';
import StepForm from './components/StepForm';
import ResultsPanel from './components/ResultsPanel';
import SchemeSearch from './components/SchemeSearch';
import AuthPage from './components/AuthPage';
import ForgotPassword from './components/ForgotPassword';
import Dashboard from './components/Dashboard';
import PrivacyNotice from './components/PrivacyNotice';
import PilotChat from './components/PilotChat';
import type { AppView, UserProfile, EligibilityResult, Scheme } from './types';

export default function App() {
  const { user, profile, loading: authLoading, signOut, passwordRecovery, clearPasswordRecovery } = useAuth();
  const { t } = useLanguage();
  const [view, setView] = useState<AppView>('home');
  const [results, setResults] = useState<EligibilityResult[]>([]);
  const [profileData, setProfileData] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scrollToTop = useCallback(() => window.scrollTo({ top: 0, behavior: 'smooth' }), []);

  const setViewScroll = useCallback((v: AppView) => {
    setView(v);
    scrollToTop();
  }, [scrollToTop]);

  const handleStart = useCallback(() => setViewScroll('form'), [setViewScroll]);
  const handleBrowse = useCallback(() => setViewScroll('browse'), [setViewScroll]);
  const handleLogin = useCallback(() => setViewScroll('login'), [setViewScroll]);
  const handleRegister = useCallback(() => setViewScroll('register'), [setViewScroll]);
  const handleForgot = useCallback(() => setViewScroll('forgot'), [setViewScroll]);
  const handleDashboard = useCallback(() => setViewScroll('dashboard'), [setViewScroll]);

  const handleHome = useCallback(() => setViewScroll('home'), [setViewScroll]);

  const handleBack = useCallback(() => {
    if (view === 'results') setView('form');
    else if (view === 'form' || view === 'browse' || view === 'login' || view === 'register' || view === 'forgot' || view === 'dashboard' || view === 'privacy') setView('home');
    scrollToTop();
  }, [view, scrollToTop]);

  const handleRestart = useCallback(() => {
    setResults([]);
    setProfileData(null);
    setViewScroll('home');
  }, [setViewScroll]);

  const handleAuthSuccess = useCallback(() => {
    setViewScroll('dashboard');
  }, [setViewScroll]);

  const handleSignOut = useCallback(async () => {
    await signOut();
    setViewScroll('home');
  }, [signOut, setViewScroll]);

  // Protect dashboard: redirect to login if not authenticated
  useEffect(() => {
    if (view === 'dashboard' && !authLoading && !user) {
      setViewScroll('login');
    }
  }, [view, authLoading, user, setViewScroll]);

  // Handle password recovery redirect from email link
  useEffect(() => {
    if (passwordRecovery) {
      setViewScroll('forgot');
      clearPasswordRecovery();
    }
  }, [passwordRecovery, clearPasswordRecovery, setViewScroll]);

  const handleFormSubmit = useCallback(async (userProfile: UserProfile) => {
    setLoading(true);
    setError(null);
    setProfileData(userProfile);

    try {
      const { data: schemesData, error: schemesError } = await supabase
        .from('schemes')
        .select(`*, category:scheme_categories(id, name, slug, icon_name, color)`)
        .eq('is_active', true);

      if (schemesError) throw new Error(`Database error: ${schemesError.message}`);
      if (!schemesData || schemesData.length === 0) throw new Error('No schemes data found in database');

      const schemes = schemesData as Scheme[];
      const eligibilityResults = runAllEligibilityChecks(schemes, userProfile);

      if (eligibilityResults.length === 0) throw new Error('Eligibility check failed - no results');

      setResults(eligibilityResults);
      setViewScroll('results');
    } catch (err) {
      console.error('Form submission error:', err);
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setLoading(false);
    } finally {
      setLoading(false);
    }
  }, [setViewScroll]);

  return (
    <div className="font-sans">
      <Header
        view={view}
        onBack={handleBack}
        onBrowse={handleBrowse}
        onHome={handleHome}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onDashboard={handleDashboard}
        onSignOut={handleSignOut}
        isAuthenticated={!!user}
        displayName={profile?.display_name}
      />

      {loading && (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center gap-4">
          <div className="w-14 h-14 border-4 border-blue-700 border-t-transparent rounded-full animate-spin"></div>
          <div className="text-slate-700 font-semibold">Checking eligibility across 14 schemes...</div>
          <div className="text-slate-400 text-sm">Comparing your profile against official criteria</div>
        </div>
      )}

      {error && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-3 shadow-lg text-sm font-medium flex items-center gap-2">
          <span className="text-red-500">!</span> {error}
          <button onClick={() => setError(null)} className="ml-3 text-red-400 hover:text-red-600 text-lg leading-none">&times;</button>
        </div>
      )}

      {view === 'home' && <Hero onStart={handleStart} onBrowse={handleBrowse} />}
      {view === 'form' && <StepForm onSubmit={handleFormSubmit} />}
      {view === 'results' && profileData && (
        <ResultsPanel results={results} profile={profileData} onRestart={handleRestart} />
      )}
      {view === 'browse' && <SchemeSearch onStart={handleStart} onLogin={handleLogin} />}
      {(view === 'login' || view === 'register') && (
        <AuthPage
          initialMode={view}
          onModeChange={(m) => setView(m)}
          onForgotPassword={handleForgot}
          onSuccess={handleAuthSuccess}
          onHome={handleHome}
          onPrivacy={() => setViewScroll('privacy')}
        />
      )}
      {view === 'forgot' && (
        <ForgotPassword onBack={handleLogin} onHome={handleHome} />
      )}
      {view === 'dashboard' && user && (
        <Dashboard onBrowse={handleBrowse} onHome={handleHome} />
      )}
      {view === 'privacy' && <PrivacyNotice onBack={handleBack} />}

      <PilotChat onNavigate={setViewScroll} />

      {/* Global footer */}
      <footer className="bg-slate-900 text-slate-400 text-center py-5 text-xs">
        <p>{t('footer.line1')}</p>
        <p className="mt-1">{t('footer.line2')}</p>
        <button onClick={() => setViewScroll('privacy')} className="mt-2 text-slate-500 hover:text-slate-300 transition-colors underline">
          {t('footer.privacy')}
        </button>
      </footer>
    </div>
  );
}
