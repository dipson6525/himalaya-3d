/**
 * itinerary.test.ts — editing an itinerary, and the warnings that follow from it (FR6, #24).
 * Owner: Unique Ghimire. All stops and altitudes here are made up for the tests.
 */
import { describe, expect, it } from 'vitest';
import {
  addDayAfter,
  changeStop,
  flagsByDay,
  itineraryFromStops,
  moveDay,
  removeDay,
  type Itinerary,
} from './itinerary';

/**
 * A made-up high trek. Nights: 2,800 · 3,200 · 3,800 · 4,200 · 4,600 m.
 * - Night 3: 3,800 − 3,200 = 600 m > 500 m → "too fast".
 * - Nights 2, 3, 4, 5 all sleep higher above 3,000 m: 4 in a row > 3 → "rest day needed" on night 5.
 */
const STOPS = [
  { id: 'a', day: 1, altitude_m: 2800 },
  { id: 'b', day: 2, altitude_m: 3200 },
  { id: 'c', day: 3, altitude_m: 3800 },
  { id: 'd', day: 4, altitude_m: 4200 },
  { id: 'e', day: 5, altitude_m: 4600 },
];
const PLAN = itineraryFromStops(STOPS);
const ids = (days: Itinerary) => days.map((day) => day.stopId).join('');

describe('itineraryFromStops', () => {
  it('gives one day per night; a gap in the days is a rest day', () => {
    expect(ids(PLAN)).toBe('abcde');
    const withRest = [STOPS[0], { ...STOPS[1], day: 2 }, { ...STOPS[2], day: 4 }];
    expect(ids(itineraryFromStops(withRest))).toBe('abbc'); // day 3 is a rest day at b
  });
});

describe('editing', () => {
  it('addDayAfter adds a rest day at the same stop, with a key of its own', () => {
    const edited = addDayAfter(PLAN, 3);
    expect(ids(edited)).toBe('abcdde');
    expect(new Set(edited.map((day) => day.key)).size).toBe(6);
  });

  it('removeDay removes that day, but never the last one left', () => {
    expect(ids(removeDay(PLAN, 1))).toBe('acde');
    const one = itineraryFromStops([STOPS[0]]);
    expect(removeDay(one, 0)).toBe(one);
  });

  it('moveDay swaps with the neighbour and keeps each key with its day; ends do nothing', () => {
    const moved = moveDay(PLAN, 2, -1);
    expect(ids(moved)).toBe('acbde');
    expect(moved[1].key).toBe(PLAN[2].key);
    expect(moveDay(PLAN, 0, -1)).toBe(PLAN);
    expect(moveDay(PLAN, 4, 1)).toBe(PLAN);
  });

  it('changeStop changes only that day', () => {
    expect(ids(changeStop(PLAN, 2, 'b'))).toBe('abbde');
  });

  it('an edit never changes the list it was given', () => {
    addDayAfter(PLAN, 0);
    removeDay(PLAN, 0);
    moveDay(PLAN, 0, 1);
    changeStop(PLAN, 0, 'e');
    expect(ids(PLAN)).toBe('abcde');
  });

  it('an edit of a day that does not exist changes nothing', () => {
    expect(addDayAfter(PLAN, 99)).toBe(PLAN);
    expect(removeDay(PLAN, 99)).toBe(PLAN);
    expect(moveDay(PLAN, 99, 1)).toBe(PLAN);
  });
});

describe('flagsByDay', () => {
  it('puts each warning on the day it is about', () => {
    expect(flagsByDay(PLAN, STOPS)).toEqual([
      [],
      [],
      [{ night: 3, rule: 'too-fast', gainM: 600 }],
      [],
      [{ night: 5, rule: 'rest-day-needed', nightsGaining: 4 }],
    ]);
  });

  it('a rest day at d clears "rest day needed"; "too fast" on day 3 stays', () => {
    const flags = flagsByDay(addDayAfter(PLAN, 3), STOPS);
    expect(flags.map((list) => list.map((f) => f.rule))).toEqual([
      [],
      [],
      ['too-fast'],
      [],
      [],
      [],
    ]);
  });

  it('changing a sleeping stop moves the warning: sleeping at b on day 3 makes day 4 too fast', () => {
    // 3,200 → 4,200 m is +1,000 m on day 4; day 3 (3,200 again) is now a rest day.
    const flags = flagsByDay(changeStop(PLAN, 2, 'b'), STOPS);
    expect(flags[2]).toEqual([]);
    expect(flags[3]).toEqual([{ night: 4, rule: 'too-fast', gainM: 1000 }]);
  });

  it('the first night is never checked, however high (the Plan tab says so in words)', () => {
    expect(flagsByDay([{ key: 0, stopId: 'e' }], STOPS)).toEqual([[]]); // one night at 4,600 m
    const eFirst = moveDay(moveDay(moveDay(moveDay(PLAN, 4, -1), 3, -1), 2, -1), 1, -1);
    expect(eFirst[0].stopId).toBe('e');
    expect(flagsByDay(eFirst, STOPS)[0]).toEqual([]);
  });

  it('refuses a day at a stop the trek does not have', () => {
    expect(() => flagsByDay([{ key: 0, stopId: 'nowhere' }], STOPS)).toThrow(RangeError);
  });
});
