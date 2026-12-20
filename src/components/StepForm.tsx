import { useState } from 'react';
import { ArrowRight, ArrowLeft, CheckCircle, User, Banknote, Home, Users, Star, Mic } from 'lucide-react';
import type { UserProfile, FormStep } from '../types';
import { useLanguage } from '../lib/language';
import type { TranslationKey } from '../lib/i18n/dictionaries';
import { useSpeechRecognition, extractSpokenNumber } from '../lib/useSpeechRecognition';

interface StepFormProps {
  onSubmit: (profile: UserProfile) => void;
}

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal', 'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Chandigarh', 'Puducherry',
];

const defaultProfile: UserProfile = {
  name: '',
  age: 30,
  gender: 'male',
  state: 'Maharashtra',
  occupation: 'farmer',
  annualIncome: 120000,
  familySize: 4,
  location: 'rural',
  housingStatus: 'kutcha',
  casteCategory: 'general',
  hasDisability: false,
  isPregnant: false,
  isLactatingMother: false,
  hasGirlChild: false,
  girlChildAge: 5,
  hasFarmLand: true,
  landAreaAcres: 2,
  hasBankAccount: true,
  hasBusiness: false,
  isIncomeTaxPayer: false,
  seccListed: false,
};

const steps = [
  { number: 1 as FormStep, labelKey: 'form.stepPersonal' as TranslationKey, icon: User },
  { number: 2 as FormStep, labelKey: 'form.stepLivelihood' as TranslationKey, icon: Banknote },
  { number: 3 as FormStep, labelKey: 'form.stepHousing' as TranslationKey, icon: Home },
  { number: 4 as FormStep, labelKey: 'form.stepSocial' as TranslationKey, icon: Users },
  { number: 5 as FormStep, labelKey: 'form.stepSpecial' as TranslationKey, icon: Star },
];

interface FieldProps {
  label: string;
  hint?: string;
  children: React.ReactNode;
}

function Field({ label, hint, children }: FieldProps) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label>
      {hint && <p className="text-xs text-slate-400 mb-2">{hint}</p>}
      {children}
    </div>
  );
}

interface ToggleProps {
  value: boolean;
  onChange: (v: boolean) => void;
  label: string;
}

function Toggle({ value, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={`relative inline-flex items-center gap-3 w-full px-4 py-3 rounded-xl border-2 transition-all text-left ${
        value
          ? 'border-blue-500 bg-blue-50 text-blue-800'
          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
      }`}
    >
      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
        value ? 'border-blue-500 bg-blue-500' : 'border-slate-300'
      }`}>
        {value && <div className="w-2 h-2 rounded-full bg-white"></div>}
      </div>
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}

interface VoiceFieldProps {
  onTranscript: (text: string) => void;
  labelMic: string;
  labelStop: string;
}

function VoiceField({ onTranscript, labelMic, labelStop }: VoiceFieldProps) {
  const { language } = useLanguage();
  const { listening, supported, start } = useSpeechRecognition(language, onTranscript);
  if (!supported) return null;
  return (
    <button
      type="button"
      onClick={start}
      title={listening ? labelStop : labelMic}
      aria-label={listening ? labelStop : labelMic}
      className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-all ${
        listening
          ? 'bg-red-100 text-red-600 animate-pulse ring-2 ring-red-300'
          : 'bg-slate-100 text-slate-500 hover:bg-blue-50 hover:text-blue-600'
      }`}
    >
      <Mic className="w-4 h-4" />
    </button>
  );
}

export default function StepForm({ onSubmit }: StepFormProps) {
  const { t } = useLanguage();
  const [step, setStep] = useState<FormStep>(1);
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);

  const update = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    setProfile((p) => ({ ...p, [key]: value }));
  };

  const inputClass = "w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 bg-white focus:outline-none focus:border-blue-500 transition-colors";
  const selectClass = "w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 bg-white focus:outline-none focus:border-blue-500 transition-colors appearance-none cursor-pointer";

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-5">
            <Field label={t('form.fullName')}>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => update('name', e.target.value)}
                  placeholder={t('form.namePlaceholder')}
                  className={inputClass}
                />
                <VoiceField
                  onTranscript={(text) => update('name', text)}
                  labelMic={t('form.voiceInput')}
                  labelStop={t('form.voiceListening')}
                />
              </div>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label={t('form.age')}>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={profile.age}
                    onChange={(e) => update('age', parseInt(e.target.value) || 0)}
                    min={10}
                    max={100}
                    className={inputClass}
                  />
                  <VoiceField
                    onTranscript={(text) => {
                      const n = extractSpokenNumber(text);
                      if (n !== null) update('age', n);
                    }}
                    labelMic={t('form.voiceInput')}
                    labelStop={t('form.voiceListening')}
                  />
                </div>
              </Field>
              <Field label={t('form.gender')}>
                <select value={profile.gender} onChange={(e) => update('gender', e.target.value as UserProfile['gender'])} className={selectClass}>
                  <option value="male">{t('form.male')}</option>
                  <option value="female">{t('form.female')}</option>
                  <option value="other">{t('form.other')}</option>
                </select>
              </Field>
            </div>
            <Field label={t('form.state')}>
              <select value={profile.state} onChange={(e) => update('state', e.target.value)} className={selectClass}>
                {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
          </div>
        );

      case 2:
        return (
          <div className="space-y-5">
            <Field label={t('form.occupation')}>
              <select value={profile.occupation} onChange={(e) => update('occupation', e.target.value as UserProfile['occupation'])} className={selectClass}>
                <option value="farmer">{t('form.occFarmer')}</option>
                <option value="daily-wage">{t('form.occDailyWage')}</option>
                <option value="self-employed">{t('form.occSelfEmployed')}</option>
                <option value="salaried-private">{t('form.occSalariedPrivate')}</option>
                <option value="salaried-government">{t('form.occSalariedGovt')}</option>
                <option value="unemployed">{t('form.occUnemployed')}</option>
                <option value="student">{t('form.occStudent')}</option>
                <option value="homemaker">{t('form.occHomemaker')}</option>
                <option value="retired">{t('form.occRetired')}</option>
              </select>
            </Field>
            <Field label={t('form.income')}>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={profile.annualIncome}
                  onChange={(e) => update('annualIncome', parseInt(e.target.value) || 0)}
                  min={0}
                  step={10000}
                  className={inputClass}
                />
                <VoiceField
                  onTranscript={(text) => {
                    const n = extractSpokenNumber(text);
                    if (n !== null) update('annualIncome', Math.round(n));
                  }}
                  labelMic={t('form.voiceInput')}
                  labelStop={t('form.voiceListening')}
                />
              </div>
            </Field>
            <Field label={t('form.hasBusiness')}>
              <Toggle value={profile.hasBusiness} onChange={(v) => update('hasBusiness', v)} label={t('form.yesBusiness')} />
            </Field>
            <Field label={t('form.taxPayer')}>
              <Toggle value={profile.isIncomeTaxPayer} onChange={(v) => update('isIncomeTaxPayer', v)} label={t('form.yesTax')} />
            </Field>
          </div>
        );

      case 3:
        return (
          <div className="space-y-5">
            <Field label={t('form.area')}>
              <div className="grid grid-cols-2 gap-3">
                {(['rural', 'urban'] as const).map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => update('location', loc)}
                    className={`px-4 py-4 rounded-xl border-2 text-sm font-semibold transition-all capitalize ${
                      profile.location === loc
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {loc === 'rural' ? t('form.rural') : t('form.urban')}
                  </button>
                ))}
              </div>
            </Field>
            <Field label={t('form.housingStatus')}>
              <div className="space-y-2">
                {[
                  { value: 'pucca', label: t('form.pucca') },
                  { value: 'kutcha', label: t('form.kutcha') },
                  { value: 'no-house', label: t('form.noHouse') },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => update('housingStatus', opt.value as UserProfile['housingStatus'])}
                    className={`w-full px-4 py-3 rounded-xl border-2 text-left text-sm font-semibold transition-all ${
                      profile.housingStatus === opt.value
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </Field>
            <Field label={t('form.familyMembers')}>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={profile.familySize}
                  onChange={(e) => update('familySize', parseInt(e.target.value) || 1)}
                  min={1}
                  max={20}
                  className={inputClass}
                />
                <VoiceField
                  onTranscript={(text) => {
                    const n = extractSpokenNumber(text);
                    if (n !== null) update('familySize', Math.round(n));
                  }}
                  labelMic={t('form.voiceInput')}
                  labelStop={t('form.voiceListening')}
                />
              </div>
            </Field>
          </div>
        );

      case 4:
        return (
          <div className="space-y-5">
            <Field label={t('form.casteCategory')}>
              <div className="grid grid-cols-2 gap-3">
                {(['general', 'OBC', 'SC', 'ST'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => update('casteCategory', cat)}
                    className={`px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                      profile.casteCategory === cat
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </Field>
            <Field label={t('form.hasBank')}>
              <Toggle value={profile.hasBankAccount} onChange={(v) => update('hasBankAccount', v)} label={t('form.yesBank')} />
            </Field>
            <Field label={t('form.hasDisability')}>
              <Toggle value={profile.hasDisability} onChange={(v) => update('hasDisability', v)} label={t('form.yesDisability')} />
            </Field>
            <Field label={t('form.secc')}>
              <Toggle value={profile.seccListed} onChange={(v) => update('seccListed', v)} label={t('form.yesSecc')} />
            </Field>
          </div>
        );

      case 5:
        return (
          <div className="space-y-5">
            {profile.gender === 'female' && (
              <>
                <Field label={t('form.maternity')}>
                  <div className="space-y-2">
                    <Toggle value={profile.isPregnant} onChange={(v) => { update('isPregnant', v); if (v) update('isLactatingMother', false); }} label={t('form.pregnant')} />
                    <Toggle value={profile.isLactatingMother} onChange={(v) => { update('isLactatingMother', v); if (v) update('isPregnant', false); }} label={t('form.lactating')} />
                  </div>
                </Field>
              </>
            )}
            <Field label={t('form.girlChild')}>
              <Toggle value={profile.hasGirlChild} onChange={(v) => update('hasGirlChild', v)} label={t('form.yesGirlChild')} />
              {profile.hasGirlChild && (
                <div className="mt-3">
                  <label className="text-xs font-semibold text-slate-600 block mb-1.5">{t('form.girlChildAge')}</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={profile.girlChildAge}
                      onChange={(e) => update('girlChildAge', parseInt(e.target.value) || 0)}
                      min={0}
                      max={10}
                      className={inputClass}
                    />
                    <VoiceField
                      onTranscript={(text) => {
                        const n = extractSpokenNumber(text);
                        if (n !== null) update('girlChildAge', Math.round(n));
                      }}
                      labelMic={t('form.voiceInput')}
                      labelStop={t('form.voiceListening')}
                    />
                  </div>
                </div>
              )}
            </Field>
            <Field label={t('form.farmLand')}>
              <Toggle value={profile.hasFarmLand} onChange={(v) => update('hasFarmLand', v)} label={t('form.yesFarm')} />
              {profile.hasFarmLand && (
                <div className="mt-3">
                  <label className="text-xs font-semibold text-slate-600 block mb-1.5">{t('form.landArea')}</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={profile.landAreaAcres}
                      onChange={(e) => update('landAreaAcres', parseFloat(e.target.value) || 0)}
                      min={0}
                      step={0.5}
                      className={inputClass}
                    />
                    <VoiceField
                      onTranscript={(text) => {
                        const n = extractSpokenNumber(text);
                        if (n !== null) update('landAreaAcres', n);
                      }}
                      labelMic={t('form.voiceInput')}
                      labelStop={t('form.voiceListening')}
                    />
                  </div>
                </div>
              )}
            </Field>
          </div>
        );

      default:
        return null;
    }
  };

  const canProceed = () => {
    if (step === 1) return profile.name.trim().length > 0;
    return true;
  };

  const progressPercent = ((step - 1) / (steps.length - 1)) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 pt-24 pb-12 px-4">
      <div className="max-w-lg mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-slate-600">{t('form.step', { step, total: steps.length })}</span>
            <span className="text-sm text-slate-400">{t('form.percentComplete', { percent: Math.round(progressPercent) })}</span>
          </div>
          <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-500"
              style={{ width: `${((step) / steps.length) * 100}%` }}
            />
          </div>
          <div className="flex justify-between mt-3">
            {steps.map(({ number, labelKey, icon: Icon }) => (
              <div key={number} className={`flex flex-col items-center gap-1 ${number <= step ? 'opacity-100' : 'opacity-40'}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                  number < step ? 'bg-blue-600' : number === step ? 'bg-blue-600 ring-4 ring-blue-200' : 'bg-slate-200'
                }`}>
                  {number < step
                    ? <CheckCircle className="w-4 h-4 text-white" />
                    : <Icon className={`w-3.5 h-3.5 ${number === step ? 'text-white' : 'text-slate-400'}`} />
                  }
                </div>
                <span className={`text-[10px] font-medium hidden sm:block ${number === step ? 'text-blue-700' : 'text-slate-400'}`}>{t(labelKey)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-700 to-blue-600 px-6 py-5">
            <h2 className="text-white font-bold text-xl">
              {[t('form.personalTitle'), t('form.livelihoodTitle'), t('form.housingTitle'), t('form.socialTitle'), t('form.specialTitle')][step - 1]}
            </h2>
            <p className="text-blue-200 text-sm mt-1">
              {[
                t('form.personalSub'),
                t('form.livelihoodSub'),
                t('form.housingSub'),
                t('form.socialSub'),
                t('form.specialSub'),
              ][step - 1]}
            </p>
          </div>

          <div className="p-6">
            {renderStep()}
          </div>

          <div className="px-6 pb-6 flex items-center justify-between">
            <button
              onClick={() => setStep((s) => (s - 1) as FormStep)}
              disabled={step === 1}
              className="flex items-center gap-2 text-slate-500 hover:text-slate-800 disabled:opacity-30 disabled:cursor-not-allowed font-medium text-sm transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              {t('form.previous')}
            </button>

            {step < steps.length ? (
              <button
                onClick={() => setStep((s) => (s + 1) as FormStep)}
                disabled={!canProceed()}
                className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold px-6 py-3 rounded-xl transition-all"
              >
                {t('form.nextStep')}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => onSubmit(profile)}
                className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-green-700/20"
              >
                <CheckCircle className="w-4 h-4" />
                {t('form.checkEligibility')}
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-5">
          {t('form.localNote')}
        </p>
      </div>
    </div>
  );
}
