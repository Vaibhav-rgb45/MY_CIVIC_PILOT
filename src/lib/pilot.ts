import type { Scheme } from '../types';
import type { LanguageCode } from './i18n/languages';

export interface PilotAnswer {
  lines: string[];
  scheme?: Scheme;
  showFormButton?: boolean;
  showSchemePicker?: boolean;
}

type Intent = 'apply' | 'documents' | 'who' | 'check' | 'greeting' | 'unknown';

const INTENT_KEYWORDS: Record<LanguageCode, Partial<Record<Intent, string[]>>> | Record<string, Partial<Record<Intent, string[]>>> = {
  en: {
    apply: ['apply', 'application', 'how to get', 'process', 'procedure'],
    documents: ['document', 'docs', 'paperwork', 'papers', 'certificate'],
    who: ['who can', 'who is eligible', 'who qualifies', 'am i eligible', 'criteria'],
    check: ['check eligibility', 'check my eligibility', 'eligible for'],
    greeting: ['hi', 'hello', 'hey', 'namaste', 'help'],
  },
  hi: {
    apply: ['kaise', 'kese', 'apply', 'आवेदन', 'कैसे'],
    documents: ['document', 'kagzat', 'दस्तावेज़', 'कागज', 'कागजात'],
    who: ['kaun', 'कौन', 'पात्र'],
    check: ['जांच', 'check', 'पात्रता'],
    greeting: ['namaste', 'नमस्ते', 'हैलो', 'मदद'],
  },
  mr: {
    apply: ['kase', 'apply', 'अर्ज', 'कसे'],
    documents: ['documents', 'कागदपत्रे', 'कागद'],
    who: ['कोण', 'पात्र'],
    check: ['तपासा', 'पात्रता', 'check'],
    greeting: ['नमस्कार', 'नमस्ते', 'मदत'],
  },
  ur: {
    apply: ['apply', 'درخواست', 'کیسے'],
    documents: ['دستاویز', 'کاغذات'],
    who: ['کون', 'اہل'],
    check: ['اہلیت', 'جانچ', 'check'],
    greeting: ['سلام', 'ہیلو', 'مدد'],
  },
};

function detectIntent(text: string, language: LanguageCode): Intent {
  const lower = text.toLowerCase();
  const keywords = INTENT_KEYWORDS[language] ?? INTENT_KEYWORDS.en;
  for (const intent of ['documents', 'apply', 'who', 'check', 'greeting'] as Intent[]) {
    if (keywords[intent]?.some((k) => lower.includes(k))) return intent;
  }
  return 'unknown';
}

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\u0900-\u097F\u0600-\u06FF]/g, '');
}

export function findScheme(schemes: Scheme[], text: string): Scheme | undefined {
  const needle = normalize(text);
  if (!needle) return undefined;
  return schemes.find((s) =>
    normalize(s.short_name).length > 2 && needle.includes(normalize(s.short_name))
  ) ?? schemes.find((s) => needle.includes(normalize(s.name)))
    ?? schemes.find((s) => s.tags.some((tag) => tag.length > 3 && needle.includes(normalize(tag))));
}

const rupee = (n: number) => `₹${n.toLocaleString('en-IN')}`;

function summarizeCriteria(scheme: Scheme): string[] {
  const c = scheme.eligibility_criteria || {};
  const lines: string[] = [];
  if (c.age_min !== undefined || c.age_max !== undefined) {
    lines.push(`Age: ${c.age_min ?? 0} to ${c.age_max ?? 'any'} years`);
  }
  if (c.gender === 'female' || c.gender_of_beneficiary === 'female') lines.push('Gender: women only');
  if (c.annual_income_max) lines.push(`Annual income limit: ${rupee(c.annual_income_max)}`);
  if (c.occupation?.length) lines.push(`Occupation: ${c.occupation.join(', ')}`);
  if (c.location?.length) lines.push(`Area: ${c.location.join(' or ')} areas`);
  if (c.caste_eligibility?.length) lines.push(`Caste category: ${c.caste_eligibility.join(' or ')}`);
  if (c.caste?.length) lines.push(`Caste category: ${c.caste.join(' or ')}`);
  if (c.housing_status) lines.push(`Housing: ${c.housing_status}`);
  if (c.bank_account_required) lines.push('Bank account required');
  if (c.secc_listed) lines.push('Household must be listed in SECC-2011');
  if (c.land_holding_min) lines.push(`Must own/cultivate farmland (at least ${c.land_holding_min} acres)`);
  if (c.pregnancy_status?.length) lines.push('For pregnant women or lactating mothers');
  if (c.excluded_income_tax_payers) lines.push('Income tax payers are not eligible');
  if (c.citizenship) lines.push(`Citizenship: ${c.citizenship}`);
  if (lines.length === 0) lines.push(scheme.description);
  return lines;
}

export const PILOT_PICK_EXAMPLES = 3;

export function pilotPickSchemeNames(schemes: Scheme[]): string {
  return schemes.slice(0, PILOT_PICK_EXAMPLES).map((s) => s.short_name).join(', ');
}

export function getPilotAnswer(schemes: Scheme[], text: string, language: LanguageCode): PilotAnswer {
  const scheme = findScheme(schemes, text);
  const intent = detectIntent(text, language);

  if (intent === 'greeting' && !scheme) {
    return { lines: [], showSchemePicker: true };
  }

  if (intent === 'check') {
    return { lines: [], showFormButton: true };
  }

  if (!scheme) {
    return { lines: [], showSchemePicker: true };
  }

  switch (intent) {
    case 'apply':
      return {
        lines: (scheme.application_steps ?? []).map(
          (s) => `${s.step}. ${s.title}${s.description ? ` — ${s.description}` : ''}`
        ),
        scheme,
      };
    case 'documents':
      return { lines: (scheme.required_documents ?? []).map((d) => `• ${d}`), scheme };
    case 'who':
      return { lines: summarizeCriteria(scheme), scheme };
    case 'unknown':
    default:
      return {
        lines: [
          scheme.description,
          scheme.benefits ? `${scheme.benefits}${scheme.benefit_amount ? ` (${scheme.benefit_amount})` : ''}` : '',
        ].filter(Boolean),
        scheme,
        showFormButton: true,
      };
  }
}
