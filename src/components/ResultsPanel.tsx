import { useState } from 'react';
import { CheckCircle2, XCircle, RefreshCw, Filter, Download } from 'lucide-react';
import SchemeCard from './SchemeCard';
import { useLanguage } from '../lib/language';
import type { EligibilityResult, UserProfile } from '../types';

interface ResultsPanelProps {
  results: EligibilityResult[];
  profile: UserProfile;
  onRestart: () => void;
}

type FilterMode = 'all' | 'eligible' | 'partial';

export default function ResultsPanel({ results, profile, onRestart }: ResultsPanelProps) {
  const { t, language } = useLanguage();
  const [filter, setFilter] = useState<FilterMode>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const eligible = results.filter((r) => r.isEligible);
  const partial = results.filter((r) => !r.isEligible && r.score >= 40);

  const categories = Array.from(
    new Set(results.map((r) => r.scheme.category?.name).filter(Boolean))
  ) as string[];

  const filtered = results.filter((r) => {
    const modeMatch =
      filter === 'all' ||
      (filter === 'eligible' && r.isEligible) ||
      (filter === 'partial' && !r.isEligible && r.score >= 40);
    const catMatch = categoryFilter === 'all' || r.scheme.category?.name === categoryFilter;
    return modeMatch && catMatch;
  });

  const exportJSON = () => {
    const output = {
      profile: { name: profile.name, age: profile.age, state: profile.state },
      generatedAt: new Date().toISOString(),
      summary: { totalChecked: results.length, eligible: eligible.length, partial: partial.length },
      eligibleSchemes: eligible.map((r) => ({
        name: r.scheme.name,
        benefit: r.scheme.benefit_amount,
        officialUrl: r.scheme.official_url,
        requiredDocuments: r.scheme.required_documents,
        applicationSteps: r.scheme.application_steps,
      })),
    };
    const blob = new Blob([JSON.stringify(output, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `civic-copilot-results-${profile.name || 'report'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/20 pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">

        {/* Summary header */}
        <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-100 p-6 mb-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                {profile.name
                  ? t('results.title', { name: profile.name })
                  : t('results.titleGuest')}
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                {t('results.profileIn', {
                  state: profile.state,
                  date: new Date().toLocaleDateString(language === 'en' ? 'en-IN' : language, { day: 'numeric', month: 'long', year: 'numeric' }),
                })}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={exportJSON}
                className="flex items-center gap-2 text-sm font-semibold text-slate-600 border-2 border-slate-200 hover:border-slate-400 px-4 py-2 rounded-xl transition-all"
              >
                <Download className="w-4 h-4" />
                {t('results.export')}
              </button>
              <button
                onClick={onRestart}
                className="flex items-center gap-2 text-sm font-semibold text-blue-700 border-2 border-blue-200 hover:border-blue-400 px-4 py-2 rounded-xl transition-all"
              >
                <RefreshCw className="w-4 h-4" />
                {t('results.retake')}
              </button>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100">
            <div className="text-center">
              <div className="text-3xl font-black text-green-700">{eligible.length}</div>
              <div className="text-xs text-slate-500 mt-1 font-medium">{t('results.eligibleCount')}</div>
            </div>
            <div className="text-center border-x border-slate-100">
              <div className="text-3xl font-black text-amber-600">{partial.length}</div>
              <div className="text-xs text-slate-500 mt-1 font-medium">{t('results.partialCount')}</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-slate-400">{results.length}</div>
              <div className="text-xs text-slate-500 mt-1 font-medium">{t('results.totalChecked')}</div>
            </div>
          </div>

          {eligible.length > 0 && (
            <div className="mt-5 bg-green-50 border border-green-200 rounded-xl px-4 py-3 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-bold text-green-800">
                  {t('results.greatNews', { count: eligible.length })}
                </div>
                <div className="text-xs text-green-600 mt-0.5">
                  {t('results.scrollGuide')}
                </div>
              </div>
            </div>
          )}
          {eligible.length === 0 && (
            <div className="mt-5 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-3">
              <XCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-bold text-amber-800">
                  {t('results.noMatches', { count: partial.length })}
                </div>
                <div className="text-xs text-amber-600 mt-0.5">
                  {t('results.reviewPartial')}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap mb-5">
          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 shadow-sm">
            <Filter className="w-4 h-4 text-slate-400 ml-2" />
            {(['all', 'eligible', 'partial'] as FilterMode[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                  filter === f ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {f === 'all' ? t('results.all', { count: results.length }) : f === 'eligible' ? t('results.eligibleFilter', { count: eligible.length }) : t('results.partialFilter', { count: partial.length })}
              </button>
            ))}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs border-2 border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-600 bg-white focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="all">{t('results.allCategories')}</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Results list */}
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <XCircle className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="font-semibold">{t('results.noFilterMatch')}</p>
            </div>
          ) : (
            filtered.map((result, i) => (
              <SchemeCard key={result.scheme.id} result={result} rank={i + 1} />
            ))
          )}
        </div>

        {/* Footer disclaimer */}
        <div className="mt-8 text-center text-xs text-slate-400 bg-white rounded-xl p-4 border border-slate-100">
          <p className="font-semibold text-slate-500 mb-1">{t('results.disclaimerTitle')}</p>
          <p>{t('results.disclaimer')}</p>
        </div>
      </div>
    </div>
  );
}
