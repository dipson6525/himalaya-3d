/**
 * itinerary.ts — editing a day-by-day itinerary, as pure functions (no React).
 * Owner: Unique Ghimire. Related FR: FR6 (editable itinerary), issue #24.
 *
 * An itinerary is a list of days; each day says at which stop the trekker sleeps that night.
 * Every edit returns a NEW list and leaves the old one as it was, so React sees the change and
 * "Reset" can go back. The acclimatization warnings are NOT part of the itinerary: they are worked
 * out from it with checkItinerary() every time, so they can never be out of date.
 *
 * GENERAL GUIDANCE, NOT MEDICAL ADVICE (see lib/acclim/checker.ts).
 */
import {
  checkItinerary,
  nightsFromStops,
  type AcclimatizationFlag,
  type StopForNights,
} from '../../lib/acclim/checker';

/** One day: where the trekker sleeps that night. */
export interface ItineraryDay {
  /** A number that stays with this day when it is moved (React needs it to follow the row). */
  key: number;
  stopId: string;
}

export type Itinerary = readonly ItineraryDay[];

/** A key no day in the list uses yet. */
function nextKey(days: Itinerary): number {
  return Math.max(-1, ...days.map((day) => day.key)) + 1;
}

/** The trek's own plan: one day per night (rest days included), from its stops. */
export function itineraryFromStops(stops: readonly StopForNights[]): Itinerary {
  return nightsFromStops(stops).map((night, index) => ({ key: index, stopId: night.stopId }));
}

/** Add a day after day `index`, sleeping at the same stop (a rest day there). */
export function addDayAfter(days: Itinerary, index: number): Itinerary {
  const day = days[index];
  if (!day) return days;
  const restDay = { key: nextKey(days), stopId: day.stopId };
  return [...days.slice(0, index + 1), restDay, ...days.slice(index + 1)];
}

/** Remove day `index`. The last remaining day stays: an itinerary has at least one day. */
export function removeDay(days: Itinerary, index: number): Itinerary {
  if (days.length <= 1 || !days[index]) return days;
  return days.filter((_, i) => i !== index);
}

/** Swap day `index` with the one before (−1) or after (+1) it; nothing happens at the ends. */
export function moveDay(days: Itinerary, index: number, step: -1 | 1): Itinerary {
  const target = index + step;
  if (!days[index] || !days[target]) return days;
  const moved = [...days];
  moved[index] = days[target];
  moved[target] = days[index];
  return moved;
}

/** Sleep at another stop on day `index`. */
export function changeStop(days: Itinerary, index: number, stopId: string): Itinerary {
  return days.map((day, i) => (i === index ? { ...day, stopId } : day));
}

/**
 * The warnings for an itinerary, one list per day (flags[0] belongs to day 1).
 * Throws a RangeError if a day names a stop the trek does not have.
 */
export function flagsByDay(
  days: Itinerary,
  stops: readonly { id: string; altitude_m: number }[],
): AcclimatizationFlag[][] {
  const altitudes = days.map((day) => {
    const stop = stops.find((s) => s.id === day.stopId);
    if (!stop) throw new RangeError(`the trek has no stop "${day.stopId}"`);
    return stop.altitude_m;
  });
  const byDay: AcclimatizationFlag[][] = days.map(() => []);
  for (const flag of checkItinerary(altitudes)) byDay[flag.night - 1].push(flag);
  return byDay;
}
