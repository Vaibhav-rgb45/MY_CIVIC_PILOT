import type { Scheme, UserProfile, EligibilityResult } from '../types';

function formatIncome(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return '₹0';
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function checkEligibility(scheme: Scheme, profile: UserProfile): EligibilityResult {
  const criteria = scheme.eligibility_criteria || {};
  const matched: string[] = [];
  const unmatched: string[] = [];

  try {
    // Age checks
    if (criteria.age_min !== undefined && criteria.age_min !== null) {
      if (profile.age >= criteria.age_min) {
        matched.push(`Age ${profile.age} meets minimum requirement of ${criteria.age_min}`);
      } else {
        unmatched.push(`Minimum age required: ${criteria.age_min} (you are ${profile.age})`);
      }
    }

    if (criteria.age_max !== undefined && criteria.age_max !== null) {
      if (profile.age <= criteria.age_max) {
        matched.push(`Age ${profile.age} within maximum limit of ${criteria.age_max}`);
      } else {
        unmatched.push(`Maximum age allowed: ${criteria.age_max} (you are ${profile.age})`);
      }
    }

    // Gender check
    if (criteria.gender && typeof criteria.gender === 'string') {
      if (profile.gender === criteria.gender) {
        matched.push(`Gender requirement satisfied`);
      } else {
        unmatched.push(`This scheme is for ${criteria.gender} applicants only`);
      }
    }

    // Girl child check
    if (criteria.gender_of_beneficiary === 'female') {
      if (profile.hasGirlChild) {
        if (criteria.age_of_girl_max !== undefined && profile.girlChildAge <= criteria.age_of_girl_max) {
          matched.push(`Girl child age (${profile.girlChildAge}) within required limit`);
        } else if (criteria.age_of_girl_max === undefined) {
          matched.push('Girl child exists as required');
        } else {
          unmatched.push(`Girl child must be under ${criteria.age_of_girl_max} years old`);
        }
      } else {
        unmatched.push('This scheme requires a girl child');
      }
    }

    // Income check
    if (criteria.annual_income_max && typeof criteria.annual_income_max === 'number') {
      if (profile.annualIncome <= criteria.annual_income_max) {
        matched.push(`Annual income ${formatIncome(profile.annualIncome)} within limit of ${formatIncome(criteria.annual_income_max)}`);
      } else {
        unmatched.push(`Annual income limit is ${formatIncome(criteria.annual_income_max)} (yours: ${formatIncome(profile.annualIncome)})`);
      }
    }

    // Income groups (EWS, LIG, MIG)
    if (criteria.annual_income_groups && typeof criteria.annual_income_groups === 'object') {
      const groups = criteria.annual_income_groups;
      const qualifyingGroup = Object.entries(groups).find(([, limit]) => {
        if (typeof limit === 'number') return profile.annualIncome <= limit;
        return false;
      });

      if (qualifyingGroup) {
        const [category, limit] = qualifyingGroup;
        matched.push(`Qualifies under ${category} category (income ≤ ${formatIncome(limit as number)})`);
      } else {
        const limits = Object.values(groups).filter(v => typeof v === 'number') as number[];
        if (limits.length > 0) {
          const maxLimit = Math.max(...limits);
          unmatched.push(`Income exceeds ceiling of ${formatIncome(maxLimit)}`);
        }
      }
    }

    // Occupation check
    if (Array.isArray(criteria.occupation) && criteria.occupation.length > 0) {
      const occupationMatch = criteria.occupation.some((occ: string) => {
        if (occ === 'farmer') return profile.occupation === 'farmer';
        if (['micro', 'small', 'cottage', 'non-farm'].includes(occ)) {
          return profile.hasBusiness || profile.occupation === 'self-employed';
        }
        return profile.occupation === occ;
      });

      if (occupationMatch) {
        matched.push(`Occupation (${profile.occupation}) qualifies`);
      } else {
        unmatched.push(`This scheme is for: ${criteria.occupation.join(', ')}`);
      }
    }

    // Location check
    if (Array.isArray(criteria.location) && criteria.location.length > 0) {
      if (criteria.location.includes(profile.location)) {
        matched.push(`${profile.location === 'rural' ? 'Rural' : 'Urban'} residency confirmed`);
      } else {
        unmatched.push(`This scheme is for ${criteria.location.join('/')} areas only`);
      }
    }

    // Housing status check
    if (criteria.housing_status) {
      if (criteria.housing_status === 'no pucca house' && profile.housingStatus !== 'pucca') {
        matched.push('You do not own a pucca house - eligible');
      } else if (criteria.housing_status === 'no pucca house' && profile.housingStatus === 'pucca') {
        unmatched.push('You already own a pucca house - not eligible');
      } else if (criteria.housing_status === 'houseless or kutcha house') {
        if (['kutcha', 'no-house'].includes(profile.housingStatus)) {
          matched.push('Housing status qualifies');
        } else {
          unmatched.push('Scheme is for households without a pucca house');
        }
      }
    }

    // Caste check
    if (Array.isArray(criteria.caste_eligibility) && criteria.caste_eligibility.length > 0) {
      if (criteria.caste_eligibility.includes(profile.casteCategory)) {
        matched.push(`Caste category (${profile.casteCategory}) is eligible`);
      } else {
        unmatched.push(`Required caste: ${criteria.caste_eligibility.join(' or ')}`);
      }
    }

    if (Array.isArray(criteria.caste) && criteria.caste.length > 0) {
      if (criteria.caste.includes(profile.casteCategory)) {
        matched.push('SC/ST category verified');
      } else {
        unmatched.push('This is for SC/ST students only');
      }
    }

    // Bank account check
    if (criteria.bank_account === true || criteria.bank_account_required === true) {
      if (profile.hasBankAccount) {
        matched.push('Bank account requirement satisfied');
      } else {
        unmatched.push('A bank account is required');
      }
    }

    // Existing bank account check (PMJDY - no existing account)
    if (criteria.existing_bank_account === false) {
      if (!profile.hasBankAccount) {
        matched.push('No existing bank account - eligible for account opening scheme');
      } else {
        unmatched.push('You already have a bank account');
      }
    }

    // First time home buyer
    if (criteria.first_time_buyer === true) {
      if (profile.housingStatus !== 'pucca') {
        matched.push('First-time home buyer requirement satisfied');
      } else {
        unmatched.push('Must not already own a pucca house');
      }
    }

    // SECC listed
    if (criteria.secc_listed === true) {
      if (profile.seccListed) {
        matched.push('Listed in SECC-2011 database');
      } else {
        unmatched.push('Must be listed in SECC-2011 (check with Gram Panchayat)');
      }
    }

    // Pregnancy status
    if (Array.isArray(criteria.pregnancy_status) && criteria.pregnancy_status.length > 0) {
      const isPregnantOrLactating = profile.isPregnant || profile.isLactatingMother;
      if (isPregnantOrLactating) {
        matched.push('Pregnant/lactating mother status confirmed');
      } else {
        unmatched.push('This scheme is for pregnant women or lactating mothers');
      }
    }

    // First child
    if (criteria.first_child === true) {
      if (profile.isPregnant || profile.isLactatingMother) {
        matched.push('Maternity benefit for first child');
      } else {
        unmatched.push('This scheme is for the first live birth only');
      }
    }

    // Land holding check
    if (criteria.land_holding_min && typeof criteria.land_holding_min === 'number') {
      if (profile.hasFarmLand && profile.landAreaAcres >= criteria.land_holding_min) {
        matched.push(`Own farmland (${profile.landAreaAcres} acres) - eligible`);
      } else {
        unmatched.push('You must own/cultivate agricultural land');
      }
    }

    if (criteria.crop_cultivating === true) {
      if (profile.hasFarmLand) {
        matched.push('Agricultural land ownership confirmed');
      } else {
        unmatched.push('You must be cultivating crops');
      }
    }

    // Tax payer exclusion
    if (criteria.excluded_income_tax_payers === true) {
      if (!profile.isIncomeTaxPayer) {
        matched.push('Not an income tax payer - not excluded');
      } else {
        unmatched.push('Income tax payers are excluded');
      }
    }

    // Government employee exclusion (criteria.excluded)
    if (criteria.excluded && Array.isArray(criteria.excluded)) {
      const isGovEmployee = profile.occupation === 'salaried-government';
      if (criteria.excluded.some(e => typeof e === 'string' && e.toLowerCase().includes('government'))) {
        if (!isGovEmployee) {
          matched.push('Not a government employee - not excluded');
        } else {
          unmatched.push('Government employees are excluded');
        }
      }
    }

    // Excluded categories (criteria.excluded_categories)
    // Used by PM-KISAN, PMAY-Gramin etc. to exclude income tax payers,
    // government employees, elected representatives, professionals, etc.
    if (Array.isArray(criteria.excluded_categories) && criteria.excluded_categories.length > 0) {
      const cats = criteria.excluded_categories.map((c) =>
        typeof c === 'string' ? c.toLowerCase() : ''
      );
      const isGovEmployee = profile.occupation === 'salaried-government';

      if (cats.some((c) => c.includes('income tax'))) {
        if (!profile.isIncomeTaxPayer) {
          matched.push('Not an income tax payer - not excluded');
        } else {
          unmatched.push('Income tax payers are excluded from this scheme');
        }
      }
      if (cats.some((c) => c.includes('government employee'))) {
        if (!isGovEmployee) {
          matched.push('Not a government employee - not excluded');
        } else {
          unmatched.push('Government employees are excluded from this scheme');
        }
      }
      if (cats.some((c) => c.includes('elected representative'))) {
        matched.push('Not an elected representative - not excluded');
      }
      if (cats.some((c) => c.includes('professional'))) {
        matched.push('Professionals check passed - not excluded');
      }
    }

    // Willingness for manual work (MGNREGS)
    if (criteria.willingness_for_manual_work === true) {
      matched.push('Manual work eligibility confirmed');
    }

  } catch (err) {
    console.error('Error in eligibility check:', err);
  }

  const isEligible = unmatched.length === 0 && matched.length > 0;
  const score = matched.length / Math.max(matched.length + unmatched.length, 1) * 100;

  return {
    scheme,
    isEligible,
    score: Math.round(score),
    matchedCriteria: matched,
    unmatchedCriteria: unmatched,
  };
}

export function runAllEligibilityChecks(schemes: Scheme[], profile: UserProfile): EligibilityResult[] {
  try {
    return schemes
      .map((scheme) => checkEligibility(scheme, profile))
      .sort((a, b) => {
        if (a.isEligible && !b.isEligible) return -1;
        if (!a.isEligible && b.isEligible) return 1;
        return b.score - a.score;
      });
  } catch (err) {
    console.error('Error running eligibility checks:', err);
    return [];
  }
}
