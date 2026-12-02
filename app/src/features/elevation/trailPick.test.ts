/**
 * trailPick.test.ts — finding the trail among everything under a click (#22).
 * Owner: Dipson Gurung. The picked objects are plain stand-ins for Cesium's.
 */
import { describe, expect, it } from 'vitest';
import { hitsEntity } from './trailPick';

const trail = { id: { id: 'trail-test' } }; // what Cesium returns for the trail entity

describe('hitsEntity', () => {
  it('finds the trail under other things (stage highlight without an id, a stop marker)', () => {
    const picks = [{ primitive: {} }, { id: { id: 'stop-test-a' } }, trail];
    expect(hitsEntity(picks, 'trail-test')).toBe(true);
  });

  it('is false when the trail is not there, or another trek is', () => {
    expect(hitsEntity([], 'trail-test')).toBe(false);
    expect(hitsEntity([{ id: { id: 'stop-test-a' } }], 'trail-test')).toBe(false);
    expect(hitsEntity([{ id: { id: 'trail-other' } }], 'trail-test')).toBe(false);
  });

  it('copes with objects that are not entities', () => {
    expect(hitsEntity([null, undefined, 'x', {}, { id: 7 }, { id: null }], 'trail-test')).toBe(
      false,
    );
  });
});
