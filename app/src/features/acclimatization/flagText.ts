/**
 * flagText.ts — an acclimatization warning in plain words, in the chosen language.
 * Owner: Unique Ghimire. Related FR: FR5, FR6, issue #24.
 *
 * The NUMBERS in the sentences (3,000 m, 500 m, 3 nights) come from the checker's own constants, so
 * they cannot differ from the rule. The words around them are in en.json / ne.json and must be
 * checked by people against the rule (docs/i18n-review.md).
 * GENERAL GUIDANCE, NOT MEDICAL ADVICE.
 */
import { t, type Language } from '../../i18n';
import {
  ACCLIMATIZATION_THRESHOLD_M,
  MAX_NIGHTS_GAINING_WITHOUT_REST,
  MAX_SLEEP_GAIN_PER_NIGHT_M,
  type AcclimatizationFlag,
} from '../../lib/acclim/checker';

/** "3,000" — whole metres with a thousands separator. */
const metres = (value: number) => Math.round(value).toLocaleString('en');

/** The rule numbers every text may use as {threshold}, {maxGain} and {maxNights}. */
export const RULE_VALUES = {
  threshold: metres(ACCLIMATIZATION_THRESHOLD_M),
  maxGain: metres(MAX_SLEEP_GAIN_PER_NIGHT_M),
  maxNights: MAX_NIGHTS_GAINING_WITHOUT_REST,
};

/** One warning as a sentence that says what is wrong and what the guidance is. */
export function flagText(flag: AcclimatizationFlag, language: Language): string {
  if (flag.rule === 'too-fast') {
    return t('plan.tooFast', language, { ...RULE_VALUES, gain: metres(flag.gainM) });
  }
  return t('plan.restDayNeeded', language, { ...RULE_VALUES, nights: flag.nightsGaining });
}
