import { useState } from 'react';
import { ArrowRight, ArrowLeft, CheckCircle, User, Banknote, Home, Users, Star } from 'lucide-react';
import type { UserProfile, FormStep } from '../types';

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
  { number: 1 as FormStep, label: 'Personal', icon: User },
  { number: 2 as FormStep, label: 'Livelihood', icon: Banknote },
  { number: 3 as FormStep, label: 'Housing', icon: Home },
  { number: 4 as FormStep, label: 'Social', icon: Users },
  { number: 5 as FormStep, label: 'Special', icon: Star },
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

export default function StepForm({ onSubmit }: StepFormProps) {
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
            <Field label="Full Name">
              <input
                type="text"
                value={profile.name}
                onChange={(e) => update('name', e.target.value)}
                placeholder="e.g. Ramesh Kumar"
                className={inputClass}
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Age">
                <input
                  type="number"
                  value={profile.age}
                  onChange={(e) => update('age', parseInt(e.target.value) || 0)}
                  min={10}
                  max={100}
                  className={inputClass}
                />
              </Field>
              <Field label="Gender">
                <select value={profile.gender} onChange={(e) => update('gender', e.target.value as UserProfile['gender'])} className={selectClass}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </Field>
            </div>
            <Field label="State of Residence">
              <select value={profile.state} onChange={(e) => update('state', e.target.value)} className={selectClass}>
                {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
          </div>
        );

      case 2:
        return (
          <div className="space-y-5">
            <Field label="Primary Occupation">
              <select value={profile.occupation} onChange={(e) => update('occupation', e.target.value as UserProfile['occupation'])} className={selectClass}>
                <option value="farmer">Farmer</option>
                <option value="daily-wage">Daily Wage Labourer</option>
                <option value="self-employed">Self-Employed</option>
                <option value="salaried-private">Private Sector Employee</option>
                <option value="salaried-government">Government Employee</option>
                <option value="unemployed">Unemployed</option>
                <option value="student">Student</option>
                <option value="homemaker">Homemaker</option>
                <option value="retired">Retired</option>
              </select>
            </Field>
            <Field label="Annual Household Income (₹)">
              <input
                type="number"
                value={profile.annualIncome}
                onChange={(e) => update('annualIncome', parseInt(e.target.value) || 0)}
                min={0}
                step={10000}
                className={inputClass}
              />
            </Field>
            <Field label="Do you own a business?">
              <Toggle value={profile.hasBusiness} onChange={(v) => update('hasBusiness', v)} label="Yes, I run a small business" />
            </Field>
            <Field label="Are you an income tax payer?">
              <Toggle value={profile.isIncomeTaxPayer} onChange={(v) => update('isIncomeTaxPayer', v)} label="Yes, I file income tax returns" />
            </Field>
          </div>
        );

      case 3:
        return (
          <div className="space-y-5">
            <Field label="Area of Residence">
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
                    {loc === 'rural' ? 'Rural' : 'Urban'}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Current Housing Status">
              <div className="space-y-2">
                {[
                  { value: 'pucca', label: 'Pucca house' },
                  { value: 'kutcha', label: 'Kutcha house' },
                  { value: 'no-house', label: 'No house' },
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
            <Field label="Family Members">
              <input
                type="number"
                value={profile.familySize}
                onChange={(e) => update('familySize', parseInt(e.target.value) || 1)}
                min={1}
                max={20}
                className={inputClass}
              />
            </Field>
          </div>
        );

      case 4:
        return (
          <div className="space-y-5">
            <Field label="Caste Category">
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
            <Field label="Do you have a bank account?">
              <Toggle value={profile.hasBankAccount} onChange={(v) => update('hasBankAccount', v)} label="Yes, I have a bank account" />
            </Field>
            <Field label="Do you have a disability?">
              <Toggle value={profile.hasDisability} onChange={(v) => update('hasDisability', v)} label="Yes, I have a documented disability" />
            </Field>
            <Field label="SECC-2011 Listed?">
              <Toggle value={profile.seccListed} onChange={(v) => update('seccListed', v)} label="Yes, my household is in SECC-2011" />
            </Field>
          </div>
        );

      case 5:
        return (
          <div className="space-y-5">
            {profile.gender === 'female' && (
              <>
                <Field label="Maternity Status">
                  <div className="space-y-2">
                    <Toggle value={profile.isPregnant} onChange={(v) => { update('isPregnant', v); if (v) update('isLactatingMother', false); }} label="I am currently pregnant" />
                    <Toggle value={profile.isLactatingMother} onChange={(v) => { update('isLactatingMother', v); if (v) update('isPregnant', false); }} label="I am a lactating mother" />
                  </div>
                </Field>
              </>
            )}
            <Field label="Do you have a girl child below 10?">
              <Toggle value={profile.hasGirlChild} onChange={(v) => update('hasGirlChild', v)} label="Yes, I have a daughter under 10" />
              {profile.hasGirlChild && (
                <div className="mt-3">
                  <label className="text-xs font-semibold text-slate-600 block mb-1.5">Girl child age (years)</label>
                  <input
                    type="number"
                    value={profile.girlChildAge}
                    onChange={(e) => update('girlChildAge', parseInt(e.target.value) || 0)}
                    min={0}
                    max={10}
                    className={inputClass}
                  />
                </div>
              )}
            </Field>
            <Field label="Do you own farm land?">
              <Toggle value={profile.hasFarmLand} onChange={(v) => update('hasFarmLand', v)} label="Yes, I own or cultivate farm land" />
              {profile.hasFarmLand && (
                <div className="mt-3">
                  <label className="text-xs font-semibold text-slate-600 block mb-1.5">Land area (acres)</label>
                  <input
                    type="number"
                    value={profile.landAreaAcres}
                    onChange={(e) => update('landAreaAcres', parseFloat(e.target.value) || 0)}
                    min={0}
                    step={0.5}
                    className={inputClass}
                  />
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
            <span className="text-sm font-semibold text-slate-600">Step {step} of {steps.length}</span>
            <span className="text-sm text-slate-400">{Math.round(progressPercent)}% complete</span>
          </div>
          <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-500"
              style={{ width: `${((step) / steps.length) * 100}%` }}
            />
          </div>
          <div className="flex justify-between mt-3">
            {steps.map(({ number, label, icon: Icon }) => (
              <div key={number} className={`flex flex-col items-center gap-1 ${number <= step ? 'opacity-100' : 'opacity-40'}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                  number < step ? 'bg-blue-600' : number === step ? 'bg-blue-600 ring-4 ring-blue-200' : 'bg-slate-200'
                }`}>
                  {number < step
                    ? <CheckCircle className="w-4 h-4 text-white" />
                    : <Icon className={`w-3.5 h-3.5 ${number === step ? 'text-white' : 'text-slate-400'}`} />
                  }
                </div>
                <span className={`text-[10px] font-medium hidden sm:block ${number === step ? 'text-blue-700' : 'text-slate-400'}`}>{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-700 to-blue-600 px-6 py-5">
            <h2 className="text-white font-bold text-xl">
              {['Personal Details', 'Livelihood & Income', 'Housing & Location', 'Social Profile', 'Special Conditions'][step - 1]}
            </h2>
            <p className="text-blue-200 text-sm mt-1">
              {[
                'Tell us about yourself',
                'Your work and financial situation',
                'Where and how you live',
                'Your social background',
                'Any additional conditions',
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
              Previous
            </button>

            {step < steps.length ? (
              <button
                onClick={() => setStep((s) => (s + 1) as FormStep)}
                disabled={!canProceed()}
                className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold px-6 py-3 rounded-xl transition-all"
              >
                Next Step
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => onSubmit(profile)}
                className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-green-700/20"
              >
                <CheckCircle className="w-4 h-4" />
                Check Eligibility
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-5">
          Your data is processed locally and not stored.
        </p>
      </div>
    </div>
  );
}
