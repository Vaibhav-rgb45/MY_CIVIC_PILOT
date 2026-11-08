export interface SchemeCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon_name: string;
  color: string;
}

export interface ApplicationStep {
  step: number;
  title: string;
  description: string;
}

export interface EligibilityCriteria {
  age_min?: number;
  age_max?: number;
  gender?: string;
  gender_of_beneficiary?: string;
  annual_income_max?: number;
  annual_income_groups?: Record<string, number>;
  occupation?: string[];
  location?: string[];
  housing_status?: string;
  caste_eligibility?: string[];
  caste?: string[];
  socioeconomic_categories?: string[];
  secc_listed?: boolean;
  citizenship?: string;
  bank_account?: boolean;
  bank_account_required?: boolean;
  aadhaar_linked?: boolean;
  first_child?: boolean;
  pregnancy_status?: string[];
  age_of_girl_max?: number;
  land_holding_min?: number;
  crop_cultivating?: boolean;
  first_time_buyer?: boolean;
  existing_bank_account?: boolean;
  business_type?: string[];
  investment_min?: number;
  investment_max?: number;
  willingness_for_manual_work?: boolean;
  excluded?: string[];
  excluded_income_tax_payers?: boolean;
  excluded_categories?: string[];
}

export interface Scheme {
  id: string;
  category_id: string;
  name: string;
  short_name: string;
  description: string;
  ministry: string;
  eligibility_criteria: EligibilityCriteria;
  benefits: string;
  benefit_amount: string;
  application_steps: ApplicationStep[];
  required_documents: string[];
  official_url: string;
  scheme_type: 'central' | 'state';
  is_active: boolean;
  tags: string[];
  source_url: string | null;
  source_date: string | null;
  last_verified_date: string | null;
  verification_status: 'verified' | 'partially_verified' | 'unverified' | null;
  category?: SchemeCategory;
}

export interface UserProfile {
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  state: string;
  occupation: 'farmer' | 'self-employed' | 'salaried-private' | 'salaried-government' | 'daily-wage' | 'unemployed' | 'student' | 'homemaker' | 'retired';
  annualIncome: number;
  familySize: number;
  location: 'rural' | 'urban';
  housingStatus: 'pucca' | 'kutcha' | 'no-house';
  casteCategory: 'general' | 'OBC' | 'SC' | 'ST';
  hasDisability: boolean;
  isPregnant: boolean;
  isLactatingMother: boolean;
  hasGirlChild: boolean;
  girlChildAge: number;
  hasFarmLand: boolean;
  landAreaAcres: number;
  hasBankAccount: boolean;
  hasBusiness: boolean;
  isIncomeTaxPayer: boolean;
  seccListed: boolean;
}

export interface EligibilityResult {
  scheme: Scheme;
  isEligible: boolean;
  score: number;
  matchedCriteria: string[];
  unmatchedCriteria: string[];
}

export type FormStep = 1 | 2 | 3 | 4 | 5;

export type AppView = 'home' | 'form' | 'results' | 'browse' | 'login' | 'register' | 'forgot' | 'dashboard' | 'privacy';

export interface UserProfileRecord {
  id: string;
  display_name: string;
  preferred_state: string | null;
  preferred_language: string;
  created_at: string;
  updated_at: string;
}

export interface SavedSchemeRecord {
  id: string;
  user_id: string;
  scheme_id: string;
  created_at: string;
}
