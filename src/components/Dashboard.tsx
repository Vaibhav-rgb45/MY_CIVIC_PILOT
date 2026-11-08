import { useState, useEffect, useCallback } from 'react';
import {
  User, Bookmark, Settings, LogOut, Save, Trash2, ExternalLink,
  CheckCircle, AlertCircle, ChevronRight, Shield
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import type { Scheme } from '../types';
import { LANGUAGES } from '../lib/i18n/languages';

interface DashboardProps {
  onBrowse: () => void;
  onHome: () => void;
}

type Tab = 'overview' | 'profile' | 'saved' | 'preferences';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal', 'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Chandigarh', 'Puducherry',
];

export default function Dashboard({ onBrowse, onHome }: DashboardProps) {
  const { user, profile, signOut, updateProfile } = useAuth();
  const [tab, setTab] = useState<Tab>('overview');
  const [savedSchemes, setSavedSchemes] = useState<Scheme[]>([]);
  const [savedLoading, setSavedLoading] = useState(true);
  const [savedError, setSavedError] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState(profile?.display_name ?? '');
  const [preferredState, setPreferredState] = useState(profile?.preferred_state ?? '');
  const [preferredLanguage, setPreferredLanguage] = useState(profile?.preferred_language ?? 'en');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const loadSavedSchemes = useCallback(async () => {
    if (!user) return;
    setSavedLoading(true);
    setSavedError(null);
    try {
      const { data, error } = await supabase
        .from('saved_schemes')
        .select(`
          id, scheme_id, created_at,
          scheme:schemes(id, name, short_name, description, ministry, benefit_amount, official_url, scheme_type, is_active, category:scheme_categories(id, name, slug, icon_name, color))
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);

      const schemes = (data as unknown as Array<{ scheme: Scheme }>).map((row) => row.scheme).filter(Boolean);
      setSavedSchemes(schemes);
    } catch (e) {
      setSavedError(e instanceof Error ? e.message : 'Failed to load saved schemes');
    } finally {
      setSavedLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadSavedSchemes();
  }, [loadSavedSchemes]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name);
      setPreferredState(profile.preferred_state ?? '');
      setPreferredLanguage(profile.preferred_language);
    }
  }, [profile]);

  const handleRemoveSaved = async (schemeId: string) => {
    if (!user) return;
    setSavedSchemes((prev) => prev.filter((s) => s.id !== schemeId));
    try {
      const { error } = await supabase
        .from('saved_schemes')
        .delete()
        .eq('user_id', user.id)
        .eq('scheme_id', schemeId);
      if (error) throw new Error(error.message);
    } catch (e) {
      setSavedError(e instanceof Error ? e.message : 'Failed to remove scheme');
      loadSavedSchemes();
    }
  };

  const handleSaveProfile = async () => {
    setProfileSaving(true);
    setProfileError(null);
    setProfileSaved(false);

    const { error } = await updateProfile({
      display_name: displayName.trim(),
      preferred_state: preferredState || null,
      preferred_language: preferredLanguage,
    });

    setProfileSaving(false);
    if (error) {
      setProfileError(error);
    } else {
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3000);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    onHome();
  };

  const tabs: { id: Tab; label: string; icon: typeof User }[] = [
    { id: 'overview', label: 'Overview', icon: Shield },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'saved', label: 'Saved Schemes', icon: Bookmark },
    { id: 'preferences', label: 'Preferences', icon: Settings },
  ];

  const greetingName = profile?.display_name || user?.email?.split('@')[0] || 'there';
  const inputClass = "w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 bg-white focus:outline-none focus:border-blue-500 transition-colors";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/20 pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">

        {/* Welcome header */}
        <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-100 p-6 mb-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Welcome, {greetingName}
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                {user?.email} · Member since {profile ? new Date(profile.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : 'Recently'}
              </p>
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 text-sm font-semibold text-slate-600 border-2 border-slate-200 hover:border-red-300 hover:text-red-600 px-4 py-2 rounded-xl transition-all"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 mb-6 shadow-sm overflow-x-auto">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                tab === id ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {tab === 'overview' && (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                    <Bookmark className="w-5 h-5 text-blue-700" />
                  </div>
                  <div>
                    <div className="text-2xl font-black text-slate-900">{savedSchemes.length}</div>
                    <div className="text-xs text-slate-500">Saved Schemes</div>
                  </div>
                </div>
                <button onClick={() => setTab('saved')} className="text-sm font-semibold text-blue-700 hover:text-blue-900 flex items-center gap-1 mt-2">
                  View saved schemes <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
                    <User className="w-5 h-5 text-green-700" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-800">{profile?.display_name || 'Not set'}</div>
                    <div className="text-xs text-slate-500">Display Name</div>
                  </div>
                </div>
                <button onClick={() => setTab('profile')} className="text-sm font-semibold text-blue-700 hover:text-blue-900 flex items-center gap-1 mt-2">
                  Edit profile <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5">
              <h3 className="font-bold text-blue-900 text-sm mb-2">Discover More Schemes</h3>
              <p className="text-sm text-blue-700 mb-3">Browse all 14 government schemes or check your eligibility with our quick assessment.</p>
              <div className="flex gap-2 flex-wrap">
                <button onClick={onBrowse} className="text-sm font-semibold bg-white text-blue-700 hover:bg-blue-50 px-4 py-2 rounded-xl transition-colors">
                  Browse Schemes
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'profile' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <h2 className="font-bold text-slate-900 text-lg mb-5">My Profile</h2>
            <div className="space-y-4 max-w-md">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Display Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className={inputClass}
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={user?.email ?? ''}
                  disabled
                  className={`${inputClass} opacity-60 cursor-not-allowed`}
                />
                <p className="text-xs text-slate-400 mt-1">Email cannot be changed here.</p>
              </div>

              {profileError && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{profileError}</span>
                </div>
              )}
              {profileSaved && (
                <div className="flex items-start gap-2 bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">
                  <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>Profile updated successfully.</span>
                </div>
              )}

              <button
                onClick={handleSaveProfile}
                disabled={profileSaving}
                className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white font-semibold px-6 py-3 rounded-xl transition-all"
              >
                {profileSaving ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <><Save className="w-4 h-4" /> Save Profile</>
                )}
              </button>
            </div>
          </div>
        )}

        {tab === 'saved' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-900 text-lg">Saved Schemes</h2>
              <button onClick={onBrowse} className="text-sm font-semibold text-blue-700 hover:text-blue-900">
                Browse more schemes
              </button>
            </div>

            {savedLoading && (
              <div className="flex items-center justify-center py-12 gap-3">
                <div className="w-10 h-10 border-4 border-blue-700 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-slate-500 text-sm">Loading saved schemes...</span>
              </div>
            )}

            {savedError && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                {savedError}
              </div>
            )}

            {!savedLoading && !savedError && savedSchemes.length === 0 && (
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-100">
                <Bookmark className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p className="font-semibold text-slate-500 mb-1">No saved schemes yet</p>
                <p className="text-sm text-slate-400 mb-4">Browse schemes and save them for quick access.</p>
                <button onClick={onBrowse} className="text-sm font-semibold text-blue-700 hover:text-blue-900">
                  Browse Schemes
                </button>
              </div>
            )}

            {!savedLoading && !savedError && savedSchemes.length > 0 && (
              <div className="space-y-3">
                {savedSchemes.map((scheme) => {
                  const catSlug = scheme.category?.slug ?? 'finance';
                  const badgeClass = categoryBadgeClass(catSlug);
                  return (
                    <div key={scheme.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${badgeClass}`}>
                              {scheme.category?.name ?? 'General'}
                            </span>
                            <span className="text-xs text-slate-400 font-medium">
                              {scheme.scheme_type === 'central' ? 'Central Govt.' : 'State Govt.'}
                            </span>
                          </div>
                          <h3 className="font-bold text-slate-900 text-base leading-snug">{scheme.name}</h3>
                          <p className="text-xs text-slate-500 mt-0.5">{scheme.short_name}</p>
                        </div>
                        <button
                          onClick={() => handleRemoveSaved(scheme.id)}
                          className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-red-600 transition-colors flex-shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed mb-3">{scheme.description}</p>
                      <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-4 py-2.5 mb-3">
                        <span className="text-xs text-slate-400 font-medium">Benefit:</span>
                        <span className="text-sm font-bold text-slate-800">{scheme.benefit_amount}</span>
                      </div>
                      {scheme.official_url && (
                        <a
                          href={scheme.official_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 transition-colors"
                        >
                          Official Portal <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'preferences' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <h2 className="font-bold text-slate-900 text-lg mb-5">Preferences</h2>
            <div className="space-y-4 max-w-md">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Preferred State</label>
                <select
                  value={preferredState}
                  onChange={(e) => setPreferredState(e.target.value)}
                  className={inputClass}
                >
                  <option value="">No preference</option>
                  {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <p className="text-xs text-slate-400 mt-1">Used to highlight state-relevant schemes in future.</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Preferred Language</label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className={inputClass}
                >
                  {LANGUAGES.map((option) => <option key={option.code} value={option.code}>{option.name} ({option.native})</option>)}
                </select>
                <p className="text-xs text-slate-400 mt-1">Also changeable from the language menu in the header.</p>
              </div>

              {profileError && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{profileError}</span>
                </div>
              )}
              {profileSaved && (
                <div className="flex items-start gap-2 bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">
                  <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>Preferences saved successfully.</span>
                </div>
              )}

              <button
                onClick={handleSaveProfile}
                disabled={profileSaving}
                className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white font-semibold px-6 py-3 rounded-xl transition-all"
              >
                {profileSaving ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <><Save className="w-4 h-4" /> Save Preferences</>
                )}
              </button>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100">
              <h3 className="font-semibold text-slate-700 text-sm mb-2">Account Management</h3>
              <p className="text-xs text-slate-500 leading-relaxed mb-3">
                To delete your account and all associated data (saved schemes, profile, preferences), please sign out and contact us. Account deletion removes your auth account and cascades to all user-specific data in our database.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function categoryBadgeClass(slug: string): string {
  const map: Record<string, string> = {
    healthcare: 'bg-red-100 text-red-700',
    finance: 'bg-blue-100 text-blue-700',
    agriculture: 'bg-green-100 text-green-700',
    housing: 'bg-amber-100 text-amber-700',
    education: 'bg-teal-100 text-teal-700',
    'women-child': 'bg-pink-100 text-pink-700',
    employment: 'bg-cyan-100 text-cyan-700',
    'social-security': 'bg-lime-100 text-lime-700',
  };
  return map[slug] ?? 'bg-slate-100 text-slate-700';
}
