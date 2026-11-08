import { useState } from 'react';
import {
  CheckCircle2, XCircle, ChevronDown, ChevronUp, ExternalLink,
  FileText, ArrowRight, IndianRupee, Award, ShieldCheck, ShieldAlert
} from 'lucide-react';
import type { EligibilityResult } from '../types';

interface SchemeCardProps {
  result: EligibilityResult;
  rank: number;
}

const categoryColors: Record<string, { bg: string; text: string; badge: string }> = {
  healthcare: { bg: 'bg-red-50', text: 'text-red-700', badge: 'bg-red-100 text-red-700' },
  finance: { bg: 'bg-blue-50', text: 'text-blue-700', badge: 'bg-blue-100 text-blue-700' },
  agriculture: { bg: 'bg-green-50', text: 'text-green-700', badge: 'bg-green-100 text-green-700' },
  housing: { bg: 'bg-amber-50', text: 'text-amber-700', badge: 'bg-amber-100 text-amber-700' },
  education: { bg: 'bg-teal-50', text: 'text-teal-700', badge: 'bg-teal-100 text-teal-700' },
  'women-child': { bg: 'bg-pink-50', text: 'text-pink-700', badge: 'bg-pink-100 text-pink-700' },
  employment: { bg: 'bg-cyan-50', text: 'text-cyan-700', badge: 'bg-cyan-100 text-cyan-700' },
  'social-security': { bg: 'bg-lime-50', text: 'text-lime-700', badge: 'bg-lime-100 text-lime-700' },
};

export default function SchemeCard({ result, rank }: SchemeCardProps) {
  const [expanded, setExpanded] = useState(false);
  const { scheme, isEligible, score, matchedCriteria, unmatchedCriteria } = result;

  const slug = scheme.category?.slug ?? 'finance';
  const colors = categoryColors[slug] ?? categoryColors['finance'];

  const scoreColor = score >= 80 ? 'text-green-700' : score >= 50 ? 'text-amber-600' : 'text-red-600';
  const scoreBg = score >= 80 ? 'bg-green-100' : score >= 50 ? 'bg-amber-100' : 'bg-red-100';

  return (
    <div className={`bg-white rounded-2xl border-2 transition-all duration-300 overflow-hidden shadow-sm hover:shadow-md ${
      isEligible ? 'border-green-400' : 'border-slate-200'
    }`}>
      {/* Eligible banner */}
      {isEligible && (
        <div className="bg-green-600 text-white text-xs font-bold px-4 py-1.5 flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5" />
          You are likely eligible for this scheme
        </div>
      )}

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${colors.badge}`}>
                {scheme.category?.name ?? 'General'}
              </span>
              <span className="text-xs text-slate-400 font-medium">{scheme.scheme_type === 'central' ? 'Central Govt.' : 'State Govt.'}</span>
              {rank <= 3 && isEligible && (
                <span className="flex items-center gap-1 text-xs bg-amber-100 text-amber-700 font-bold px-2 py-0.5 rounded-full">
                  <Award className="w-3 h-3" />
                  Top Pick
                </span>
              )}
            </div>
            <h3 className="font-bold text-slate-900 text-base leading-snug">{scheme.name}</h3>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">{scheme.short_name}</p>
          </div>
          {/* Score */}
          <div className={`flex-shrink-0 w-14 h-14 rounded-2xl flex flex-col items-center justify-center ${scoreBg}`}>
            <span className={`text-lg font-black leading-none ${scoreColor}`}>{score}%</span>
            <span className={`text-[9px] font-semibold mt-0.5 ${scoreColor}`}>match</span>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed mb-4">{scheme.description}</p>

        {/* Benefit highlight */}
        <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-4 py-3 mb-4">
          <IndianRupee className="w-4 h-4 text-slate-500 flex-shrink-0" />
          <div>
            <div className="text-xs text-slate-400 font-medium">Benefit</div>
            <div className="text-sm font-bold text-slate-800">{scheme.benefit_amount}</div>
          </div>
        </div>

        {/* Eligibility summary */}
        <div className="mb-4 space-y-2">
          {isEligible ? (
            matchedCriteria.slice(0, 2).map((c, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-green-700">
                <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span className="leading-snug">{c}</span>
              </div>
            ))
          ) : (
            unmatchedCriteria.slice(0, 2).map((c, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-red-600">
                <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span className="leading-snug">{c}</span>
              </div>
            ))
          )}
        </div>

        {/* Expand toggle */}
        <button
          onClick={() => setExpanded((e) => !e)}
          className="flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900 transition-colors"
        >
          {expanded ? (
            <>Less details <ChevronUp className="w-4 h-4" /></>
          ) : (
            <>View application steps & documents <ChevronDown className="w-4 h-4" /></>
          )}
        </button>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="border-t border-slate-100 bg-slate-50/50 p-5 space-y-6">

          {/* All criteria */}
          {(matchedCriteria.length > 0 || unmatchedCriteria.length > 0) && (
            <div>
              <h4 className="text-sm font-bold text-slate-700 mb-3">Eligibility Details</h4>
              <div className="space-y-1.5">
                {matchedCriteria.map((c, i) => (
                  <div key={`m${i}`} className="flex items-start gap-2 text-xs text-green-700">
                    <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                    <span>{c}</span>
                  </div>
                ))}
                {unmatchedCriteria.map((c, i) => (
                  <div key={`u${i}`} className="flex items-start gap-2 text-xs text-red-600">
                    <XCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                    <span>{c}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Application Steps */}
          {scheme.application_steps.length > 0 && (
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
          {scheme.required_documents.length > 0 && (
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

          {/* Ministry, Source & Official Link */}
          <div className="border-t border-slate-200 pt-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-xs text-slate-500">
                <span className="font-semibold text-slate-600">Ministry:</span> {scheme.ministry}
              </div>
              {scheme.official_url && (
                <a
                  href={scheme.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 transition-colors"
                >
                  Official Portal <ExternalLink className="w-3.5 h-3.5" /> <ArrowRight className="w-3 h-3" />
                </a>
              )}
            </div>

            {/* Verification badge */}
            {scheme.verification_status && scheme.verification_status !== 'unverified' && (
              <div className="flex items-center gap-1.5">
                {scheme.verification_status === 'verified' ? (
                  <span className="flex items-center gap-1 text-[10px] font-semibold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                    <ShieldCheck className="w-3 h-3" />
                    Verified
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[10px] font-semibold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                    <ShieldAlert className="w-3 h-3" />
                    Partially Verified
                  </span>
                )}
                {scheme.last_verified_date && (
                  <span className="text-[10px] text-slate-400">
                    Checked {new Date(scheme.last_verified_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                )}
              </div>
            )}

            {/* Source link */}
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
          </div>
        </div>
      )}
    </div>
  );
}
