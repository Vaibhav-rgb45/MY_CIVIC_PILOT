import { ArrowRight, Heart, Landmark, Sprout, Home, GraduationCap, Briefcase, Compass } from 'lucide-react';
import { useLanguage } from '../lib/language';

interface HeroProps {
  onStart: () => void;
  onBrowse: () => void;
}

const categories = [
  { icon: Heart, key: 'cat.healthcare', color: 'text-red-600 bg-red-50' },
  { icon: Landmark, key: 'cat.finance', color: 'text-blue-600 bg-blue-50' },
  { icon: Sprout, key: 'cat.agriculture', color: 'text-green-600 bg-green-50' },
  { icon: Home, key: 'cat.housing', color: 'text-amber-600 bg-amber-50' },
  { icon: GraduationCap, key: 'cat.education', color: 'text-teal-600 bg-teal-50' },
  { icon: Briefcase, key: 'cat.employment', color: 'text-cyan-600 bg-cyan-50' },
] as const;

const stats = [
  { value: '14', key: 'hero.statSchemes' },
  { value: '8', key: 'hero.statCategories' },
  { value: '100%', key: 'hero.statFree' },
  { value: '< 5 min', key: 'hero.statTime' },
] as const;

const steps = [
  { num: '01', titleKey: 'hero.step1Title', descKey: 'hero.step1Desc' },
  { num: '02', titleKey: 'hero.step2Title', descKey: 'hero.step2Desc' },
  { num: '03', titleKey: 'hero.step3Title', descKey: 'hero.step3Desc' },
] as const;

export default function Hero({ onStart, onBrowse }: HeroProps) {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Content */}
          <div>
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-800 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
              {t('hero.badge')}
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 leading-tight mb-5">
              {t('hero.titleLine1')}<br />
              <span className="text-blue-700">{t('hero.titleLine2')}</span>
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed mb-8 max-w-lg">
              {t('hero.description')}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 mb-10">
              <button
                onClick={onStart}
                className="group flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 shadow-lg shadow-blue-700/20 hover:shadow-blue-700/30 hover:-translate-y-0.5"
              >
                {t('hero.checkEligibility')}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={onBrowse}
                className="group flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-700 font-semibold px-6 py-4 rounded-xl transition-all duration-200 border-2 border-slate-200 hover:border-slate-300"
              >
                <Compass className="w-5 h-5 text-slate-500 group-hover:text-blue-600 transition-colors" />
                {t('hero.browseAll')}
              </button>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500 mb-10">
              <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              {t('hero.note')}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4 border-t border-slate-200 pt-8">
              {stats.map((stat) => (
                <div key={stat.key}>
                  <div className="text-2xl font-bold text-blue-700">{stat.value}</div>
                  <div className="text-xs text-slate-500 mt-0.5 leading-tight">{t(stat.key)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Scheme categories grid */}
          <div className="relative">
            <div className="grid grid-cols-2 gap-4">
              {categories.map(({ icon: Icon, key, color }) => (
                <div
                  key={key}
                  className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="font-semibold text-slate-800 text-sm">{t(key)}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{t('hero.categoryAvailable')}</div>
                </div>
              ))}
            </div>
            {/* Floating badge */}
            <div className="absolute -bottom-4 -right-4 bg-green-700 text-white rounded-2xl px-4 py-3 shadow-lg hidden lg:block">
              <div className="text-lg font-bold">{t('hero.badgeFree')}</div>
              <div className="text-xs text-green-200">{t('hero.badgeFreeSub')}</div>
            </div>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="bg-white border-t border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <h2 className="text-2xl font-bold text-slate-900 text-center mb-10">{t('hero.howTitle')}</h2>
          <div className="grid sm:grid-cols-3 gap-8">
            {steps.map((step) => (
              <div key={step.num} className="flex gap-5">
                <div className="text-5xl font-black text-blue-100 leading-none flex-shrink-0">{step.num}</div>
                <div>
                  <div className="font-semibold text-slate-800 mb-1.5">{t(step.titleKey)}</div>
                  <div className="text-sm text-slate-500 leading-relaxed">{t(step.descKey)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Banner */}
      <div className="bg-blue-700">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-white">
            <div className="text-xl font-bold">{t('hero.ctaTitle')}</div>
            <div className="text-blue-200 text-sm mt-1">{t('hero.ctaSub')}</div>
          </div>
          <button
            onClick={onStart}
            className="group flex items-center gap-2 bg-white text-blue-700 hover:bg-blue-50 font-bold px-6 py-3 rounded-xl transition-all flex-shrink-0"
          >
            {t('hero.ctaButton')}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

    </div>
  );
}
