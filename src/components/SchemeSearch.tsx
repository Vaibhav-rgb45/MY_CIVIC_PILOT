import { useState, useMemo, useEffect, useCallback } from 'react';
import { Search, X, ExternalLink, FileText, ChevronDown, ChevronUp, ShieldCheck, ShieldAlert, IndianRupee, Filter, Bookmark, BookmarkCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import type { Scheme, SchemeCategory } from '../types';

interface SchemeSearchProps {
  onStart: () => void;
  onLogin: () => void;
}

type JurisdictionFilter = 'all' | 'central' | 'state';
type CategoryFilter = 'all' | string;
type VerifyFilter = 'all' | 'verified' | 'partially_verified';

export default function SchemeSearch({ onStart, onLogin }: SchemeSearchProps) {
  const { user } = useAuth();
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [categories, setCategories] = useState<SchemeCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [savingId, setSavingId] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [jurisdiction, setJurisdiction] = useState<JurisdictionFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [verifyFilter, setVerifyFilter] = useState<VerifyFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadSchemes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase
        .from('schemes')
        .select(`*, category:scheme_categories(id, name, slug, icon_name, color)`)
        .eq('is_active', true)
        .order('name');

      if (err) throw new Error(`Unable to load schemes: ${err.message}`);
      if (!data) throw new Error('No schemes returned');

      setSchemes(data as Scheme[]);

      const catMap = new Map<string, SchemeCategory>();
      (data as Scheme[]).forEach((s) => {
        if (s.category && s.category.id) {
          catMap.set(s.category.id, s.category);
        }
      });
      setCategories(Array.from(catMap.values()));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load schemes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSchemes();
  }, [loadSchemes]);

  // Load saved scheme IDs for logged-in users
  useEffect(() => {
    if (!user) { setSavedIds(new Set()); return; }
    (async () => {
      const { data } = await supabase
        .from('saved_schemes')
        .select('scheme_id')
        .eq('user_id', user.id);
      if (data) setSavedIds(new Set(data.map((r: { scheme_id: string }) => r.scheme_id)));
    })();
  }, [user]);

  const handleToggleSave = useCallback(async (schemeId: string) => {
    if (!user) { onLogin(); return; }
    setSavingId(schemeId);
    try {
      if (savedIds.has(schemeId)) {
        const { error: delError } = await supabase
          .from('saved_schemes')
          .delete()
          .eq('user_id', user.id)
          .eq('scheme_id', schemeId);
        if (delError) throw new Error(delError.message);
        setSavedIds((prev) => { const next = new Set(prev); next.delete(schemeId); return next; });
      } else {
        const { error: insError } = await supabase
          .from('saved_schemes')
          .insert({ user_id: user.id, scheme_id: schemeId });
        if (insError) {
          if (insError.code === '23505') {
            setSavedIds((prev) => new Set(prev).add(schemeId));
          } else {
            throw new Error(insError.message);
          }
        } else {
          setSavedIds((prev) => new Set(prev).add(schemeId));
        }
      }
    } catch (e) {
      console.error('Save toggle failed:', e);
    } finally {
      setSavingId(null);
    }
  }, [user, savedIds, onLogin]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return schemes.filter((s) => {
      if (jurisdiction !== 'all' && s.scheme_type !== jurisdiction) return false;
      if (categoryFilter !== 'all' && s.category?.slug !== categoryFilter) return false;
      if (verifyFilter === 'verified' && s.verification_status !== 'verified') return false;
      if (verifyFilter === 'partially_verified' && s.verification_status !== 'partially_verified') return false;

      if (q) {
        const haystack = [
          s.name, s.short_name, s.description, s.ministry,
          s.benefit_amount, s.benefits,
          ...(s.tags || []),
          ...(s.required_documents || []),
        ].join(' ').toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [schemes, query, jurisdiction, categoryFilter, verifyFilter]);

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const clearFilters = () => {
    setQuery('');
    setJurisdiction('all');
    setCategoryFilter('all');
    setVerifyFilter('all');
  };

  const hasActiveFilters = query || jurisdiction !== 'all' || categoryFilter !== 'all' || verifyFilter !== 'all';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/20 pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">

        {/* Page header */}
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-slate-900 mb-1">Browse Government Schemes</h1>
          <p className="text-slate-500 text-sm">
            Search and explore {schemes.length} central government schemes by name, benefit, or keyword. Click any scheme for eligibility, documents, and application steps.
          </p>
        </div>

        {/* Search bar */}
        <div className="relative mb-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by scheme name, benefit, or keyword (e.g. 'scholarship', 'farmer', 'housing')..."
            className="w-full pl-12 pr-12 py-4 border-2 border-slate-200 rounded-2xl text-sm text-slate-800 bg-white focus:outline-none focus:border-blue-500 transition-colors shadow-sm"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Filters row */}
        <div className="flex items-center gap-2 flex-wrap mb-6">
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <Filter className="w-4 h-4" />
            <span className="font-semibold">Filters:</span>
          </div>

          {/* Jurisdiction */}
          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 shadow-sm">
            {(['all', 'central', 'state'] as JurisdictionFilter[]).map((j) => (
              <button
                key={j}
                onClick={() => setJurisdiction(j)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                  jurisdiction === j ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {j === 'all' ? 'All Govt.' : j === 'central' ? 'Central' : 'State'}
              </button>
            ))}
          </div>

          {/* Category */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs border-2 border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-600 bg-white focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>{cat.name}</option>
            ))}
          </select>

          {/* Verification status */}
          <select
            value={verifyFilter}
            onChange={(e) => setVerifyFilter(e.target.value as VerifyFilter)}
            className="text-xs border-2 border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-600 bg-white focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="all">All Verification</option>
            <option value="verified">Verified Only</option>
            <option value="partially_verified">Partially Verified</option>
          </select>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-700 px-3 py-2"
            >
              <X className="w-3.5 h-3.5" />
              Clear
            </button>
          )}

          <div className="ml-auto text-xs text-slate-400 font-medium">
            {filtered.length} scheme{filtered.length !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-12 h-12 border-4 border-blue-700 border-t-transparent rounded-full animate-spin"></div>
            <div className="text-slate-500 text-sm font-medium">Loading schemes...</div>
          </div>
        )}

        {/* Error state */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-4 text-sm">
            <p className="font-semibold mb-1">Unable to load schemes</p>
            <p className="text-red-600 text-xs">{error}</p>
            <button onClick={loadSchemes} className="mt-3 text-sm font-semibold text-red-700 hover:text-red-900 underline">
              Try again
            </button>
          </div>
        )}

        {/* Empty results */}
        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-16">
            <Search className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p className="font-semibold text-slate-500 mb-1">No schemes match your search</p>
            <p className="text-sm text-slate-400">Try a different keyword or clear your filters.</p>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="mt-4 text-sm font-semibold text-blue-700 hover:text-blue-900">
                Clear all filters
              </button>
            )}
          </div>
        )}

        {/* Results list */}
        {!loading && !error && filtered.length > 0 && (
          <div className="space-y-3">
            {filtered.map((scheme) => {
              const isExpanded = expandedId === scheme.id;
              const catSlug = scheme.category?.slug ?? 'finance';
              const badgeClass = categoryBadgeClass(catSlug);

              return (
                <div key={scheme.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                  <div className="p-5">
                    {/* Header row */}
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${badgeClass}`}>
                            {scheme.category?.name ?? 'General'}
                          </span>
                          <span className="text-xs text-slate-400 font-medium">
                            {scheme.scheme_type === 'central' ? 'Central Govt.' : 'State Govt.'}
                          </span>
                          <VerificationBadge status={scheme.verification_status} />
                        </div>
                        <h3 className="font-bold text-slate-900 text-base leading-snug">{scheme.name}</h3>
                        <p className="text-xs text-slate-500 mt-0.5 font-medium">{scheme.short_name}</p>
                      </div>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed mb-3">{scheme.description}</p>

                    {/* Benefit */}
                    <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-4 py-2.5 mb-3">
                      <IndianRupee className="w-4 h-4 text-slate-500 flex-shrink-0" />
                      <div>
                        <div className="text-xs text-slate-400 font-medium">Benefit</div>
                        <div className="text-sm font-bold text-slate-800">{scheme.benefit_amount}</div>
                      </div>
                    </div>

                    {/* Tags */}
                    {scheme.tags && scheme.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {scheme.tags.slice(0, 5).map((tag) => (
                          <span key={tag} className="text-[10px] font-medium bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Expand toggle + save + official link */}
                    <div className="flex items-center justify-between gap-2">
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : scheme.id)}
                        className="flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900 transition-colors"
                      >
                        {isExpanded ? (
                          <>Less details <ChevronUp className="w-4 h-4" /></>
                        ) : (
                          <>Eligibility, documents & steps <ChevronDown className="w-4 h-4" /></>
                        )}
                      </button>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleToggleSave(scheme.id)}
                          disabled={savingId === scheme.id}
                          className={`flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                            savedIds.has(scheme.id)
                              ? 'text-green-700 hover:text-green-900'
                              : 'text-slate-500 hover:text-blue-700'
                          }`}
                        >
                          {savingId === scheme.id ? (
                            <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                          ) : savedIds.has(scheme.id) ? (
                            <><BookmarkCheck className="w-4 h-4" /> Saved</>
                          ) : (
                            <><Bookmark className="w-4 h-4" /> Save</>
                          )}
                        </button>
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
                    </div>
                  </div>

                  {/* Expanded details */}
                  {isExpanded && (
                    <div className="border-t border-slate-100 bg-slate-50/50 p-5 space-y-5">
                      {/* Eligibility summary from criteria */}
                      <div>
                        <h4 className="text-sm font-bold text-slate-700 mb-2">Key Eligibility</h4>
                        <div className="space-y-1.5">
                          <EligibilitySummary scheme={scheme} />
                        </div>
                      </div>

                      {/* Application Steps */}
                      {scheme.application_steps && scheme.application_steps.length > 0 && (
                        <div>
                          <h4 className="text-sm font-bold text-slate-700 mb-3">How to Apply — Step by Step</h4>
                          <div className="space-y-3">
                            {scheme.application_steps.map((s) => (
                              <div key={s.step} className="flex gap-3">
                                <div className="w-6 h-6 rounded-full bg-blue-700 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                                  {s.step}
                                </div>
                                <div>
                                  <div className="text-sm font-semibold text-slate-800">{s.title}</div>
                                  <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">{s.description}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Documents */}
                      {scheme.required_documents && scheme.required_documents.length > 0 && (
                        <div>
                          <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            Required Documents
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {scheme.required_documents.map((doc) => (
                              <div key={doc} className="flex items-center gap-2 text-xs text-slate-600 bg-white rounded-lg px-3 py-2 border border-slate-200">
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full flex-shrink-0"></div>
                                {doc}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Source attribution */}
                      <div className="border-t border-slate-200 pt-4 space-y-1.5">
                        <div className="text-xs text-slate-500">
                          <span className="font-semibold text-slate-600">Ministry:</span> {scheme.ministry}
                        </div>
                        {scheme.source_url && (
                          <div className="text-xs text-slate-500">
                            <span className="font-semibold text-slate-600">Source:</span>{' '}
                            <a
                              href={scheme.source_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-700 hover:text-blue-900 underline"
                            >
                              {scheme.source_url.replace(/^https?:\/\//, '')}
                            </a>
                          </div>
                        )}
                        {scheme.last_verified_date && (
                          <div className="text-xs text-slate-500">
                            <span className="font-semibold text-slate-600">Last verified:</span> {formatDate(scheme.last_verified_date)}
                            {scheme.source_date && (
                              <span className="text-slate-400"> · Source date: {formatDate(scheme.source_date)}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* CTA to eligibility check */}
        {!loading && !error && (
          <div className="mt-10 bg-blue-700 rounded-2xl p-6 text-center">
            <h3 className="text-white font-bold text-lg mb-1">Not sure which schemes apply to you?</h3>
            <p className="text-blue-200 text-sm mb-4">
              Answer a few questions about your situation and we'll check your eligibility across all schemes automatically.
            </p>
            <button
              onClick={onStart}
              className="inline-flex items-center gap-2 bg-white text-blue-700 hover:bg-blue-50 font-bold px-6 py-3 rounded-xl transition-all"
            >
              Check My Eligibility
            </button>
          </div>
        )}

        {/* Disclaimer */}
        <div className="mt-6 text-center text-xs text-slate-400 bg-white rounded-xl p-4 border border-slate-100">
          <p className="font-semibold text-slate-500 mb-1">Important Disclaimer</p>
          <p>This tool provides indicative information only. Always verify with the official government portal. Eligibility rules may change; this data was last verified in October 2026.</p>
        </div>
      </div>
    </div>
  );
}

function VerificationBadge({ status }: { status: Scheme['verification_status'] }) {
  if (!status || status === 'unverified') {
    return (
      <span className="flex items-center gap-1 text-xs bg-slate-100 text-slate-500 font-semibold px-2 py-0.5 rounded-full">
        <ShieldAlert className="w-3 h-3" />
        Unverified
      </span>
    );
  }
  if (status === 'partially_verified') {
    return (
      <span className="flex items-center gap-1 text-xs bg-amber-100 text-amber-700 font-semibold px-2 py-0.5 rounded-full">
        <ShieldAlert className="w-3 h-3" />
        Partially Verified
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-xs bg-green-100 text-green-700 font-semibold px-2 py-0.5 rounded-full">
      <ShieldCheck className="w-3 h-3" />
      Verified
    </span>
  );
}

function EligibilitySummary({ scheme }: { scheme: Scheme }) {
  const c = scheme.eligibility_criteria;
  const items: string[] = [];

  if (c.age_min !== undefined && c.age_min !== null) items.push(`Minimum age: ${c.age_min} years`);
  if (c.age_max !== undefined && c.age_max !== null) items.push(`Maximum age: ${c.age_max} years`);
  if (c.gender) items.push(`Gender: ${c.gender}`);
  if (c.annual_income_max) items.push(`Annual income limit: ₹${c.annual_income_max.toLocaleString('en-IN')}`);
  if (c.annual_income_groups) {
    const groups = Object.entries(c.annual_income_groups).map(([k, v]) => `${k} (≤₹${(v as number).toLocaleString('en-IN')})`);
    items.push(`Income groups: ${groups.join(', ')}`);
  }
  if (c.occupation && c.occupation.length > 0) items.push(`Occupation: ${c.occupation.join(', ')}`);
  if (c.location && c.location.length > 0) items.push(`Area: ${c.location.join('/')}`);
  if (c.caste_eligibility && c.caste_eligibility.length > 0) items.push(`Caste: ${c.caste_eligibility.join(', ')}`);
  if (c.caste && c.caste.length > 0) items.push(`Caste: ${c.caste.join(', ')}`);
  if (c.bank_account || c.bank_account_required) items.push('Bank account required');
  if (c.secc_listed) items.push('Must be SECC-2011 listed');
  if (c.pregnancy_status && c.pregnancy_status.length > 0) items.push('Pregnant or lactating mother');
  if (c.first_child) items.push('First living child only');
  if (c.land_holding_min) items.push(`Minimum land: ${c.land_holding_min} acres`);
  if (c.crop_cultivating) items.push('Must be cultivating crops');
  if (c.willingness_for_manual_work) items.push('Willingness for manual work');
  if (c.excluded_income_tax_payers) items.push('Income tax payers excluded');
  if (c.business_type && c.business_type.length > 0) items.push(`Business type: ${c.business_type.join(', ')}`);
  if (c.investment_min) items.push(`Minimum investment: ₹${c.investment_min.toLocaleString('en-IN')}`);
  if (c.investment_max) items.push(`Maximum investment: ₹${c.investment_max.toLocaleString('en-IN')}`);
  if (c.first_time_buyer) items.push('First-time home buyer');

  if (items.length === 0) {
    return <p className="text-xs text-slate-400">Eligibility criteria not specified — please check the official portal.</p>;
  }

  return (
    <>
      {items.map((item, i) => (
        <div key={i} className="flex items-start gap-2 text-xs text-slate-600">
          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full flex-shrink-0 mt-1"></div>
          <span>{item}</span>
        </div>
      ))}
    </>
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
