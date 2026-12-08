/**
 * flagText.test.ts — warnings in plain words, with the checker's own numbers (FR5, FR6, #24).
 * Owner: Unique Ghimire.
 */
import { describe, expect, it } from 'vitest';
import { flagText } from './flagText';

describe('flagText', () => {
  it('too fast: says how much higher, and what the guidance is', () => {
    expect(flagText({ night: 3, rule: 'too-fast', gainM: 600 }, 'en')).toBe(
      'Sleeps 600 m higher than the night before. Above 3,000 m, the guidance is at most 500 m higher per night.',
    );
  });

  it('rest day needed: says how many nights in a row, and what the check asks for', () => {
    expect(flagText({ night: 5, rule: 'rest-day-needed', nightsGaining: 4 }, 'en')).toBe(
      '4 nights in a row sleeping higher than the night before, above 3,000 m. This check asks for a rest day after 3 such nights.',
    );
  });

  it('fills every placeholder in Nepali too', () => {
    const texts = [
      flagText({ night: 3, rule: 'too-fast', gainM: 1000 }, 'ne'),
      flagText({ night: 5, rule: 'rest-day-needed', nightsGaining: 4 }, 'ne'),
    ];
    for (const text of texts) expect(text).not.toMatch(/[{}]/);
    expect(texts[0]).toContain('1,000');
  });
});
