/**
 * ItineraryPanel.tsx — the editable day-by-day plan in the Plan tab, with the acclimatization
 * warnings next to the days they are about.
 * Owner: Unique Ghimire. Related FR: FR5, FR6, issue #24. Design: docs/ui-design.md (Plan tab).
 *
 * - The plan is this component's own state. App gives it a `key` (the trek's id), so choosing
 *   another trek starts that trek's plan afresh.
 * - Every edit is a pure function in itinerary.ts. The warnings are worked out from the plan on
 *   every render (flagsByDay), never stored, so they update at once and cannot be out of date.
 * - Keyboard: a button that cannot be used now (e.g. "up" on the first day) is aria-disabled, not
 *   disabled, because a disabled button loses the keyboard focus. After moving or removing a day
 *   the focus is put back on the matching button, because the row it was on has moved or gone.
 * - A warning is marked with the word "Warning", not only with a colour, and is tied to its day's
 *   drop-down with aria-describedby.
 *
 * GENERAL GUIDANCE, NOT MEDICAL ADVICE: "no warnings" never says that a plan is safe.
 */
import { useEffect, useRef, useState } from 'react';
import { t, type Language } from '../../i18n';
import { flagText, RULE_VALUES } from '../acclimatization/flagText';
import { splitRoute } from '../routes/loadRoutes';
import type { RouteFile } from '../routes/types';
import {
  addDayAfter,
  changeStop,
  flagsByDay,
  itineraryFromStops,
  moveDay,
  removeDay,
  type Itinerary,
} from './itinerary';

/** The buttons of one day. */
type Control = 'up' | 'down' | 'rest' | 'remove';

/** The HTML id of one button of one day, used to put the focus back on it. */
const controlId = (key: number, control: Control) => `plan-${key}-${control}`;

interface ItineraryPanelProps {
  route: RouteFile;
  language: Language;
}

/** The editable plan of `route`, with its warnings. */
export function ItineraryPanel({ route, language }: ItineraryPanelProps) {
  const stops = splitRoute(route).stops.map((stop) => stop.properties);
  const [days, setDays] = useState<Itinerary>(() => itineraryFromStops(stops));
  // The button to focus after the next render (set by move and remove).
  const focusNext = useRef<string | null>(null);

  // No dependency list on purpose: this runs after EVERY render, because the row to focus exists
  // only after the render that follows a move or a removal. Otherwise it does nothing.
  useEffect(() => {
    if (!focusNext.current) return;
    document.getElementById(focusNext.current)?.focus();
    focusNext.current = null;
  });

  const flags = flagsByDay(days, stops);
  const warningCount = flags.flat().length;
  // Naming the days matters: when a warning only moves to another day the count stays the same,
  // and a screen reader announces the status line only if its text changes.
  const warnedDays = flags
    .map((list, index) => (list.length > 0 ? index + 1 : 0))
    .filter((day) => day > 0)
    .join(', ');

  /** Move day `index` up or down; the focus stays on the same button of the same day. */
  function move(index: number, step: -1 | 1) {
    const moved = moveDay(days, index, step);
    if (moved === days) return; // already at the top or bottom
    focusNext.current = controlId(days[index].key, step === -1 ? 'up' : 'down');
    setDays(moved);
  }

  /** Remove day `index`; the focus goes to the "remove" button of the day that takes its place. */
  function remove(index: number) {
    const left = removeDay(days, index);
    if (left === days) return; // the last day stays
    focusNext.current = controlId(left[Math.min(index, left.length - 1)].key, 'remove');
    setDays(left);
  }

  return (
    <div className="itinerary">
      <h2 className="panel-heading">{t('plan.heading', language)}</h2>
      <p className="hint">{t('plan.intro', language)}</p>
      <p
        role="status"
        className="plan-summary"
        data-testid="plan-summary"
        data-warnings={warningCount}
      >
        {warningCount === 0
          ? t('plan.noWarnings', language)
          : t('plan.warningCount', language, { count: warningCount, days: warnedDays })}
      </p>

      <ol className="day-list" data-testid="day-list">
        {days.map((day, index) => {
          const number = index + 1;
          const warningId = `plan-${day.key}-warnings`;
          const hasWarnings = flags[index].length > 0;
          const first = index === 0;
          const last = index === days.length - 1;
          return (
            <li key={day.key} className="day-row" data-flagged={hasWarnings}>
              <label className="field">
                <span>{t('plan.sleepAt', language, { day: number })}</span>
                <select
                  value={day.stopId}
                  aria-describedby={hasWarnings ? warningId : undefined}
                  onChange={(event) => setDays(changeStop(days, index, event.target.value))}
                >
                  {stops.map((stop) => (
                    <option key={stop.id} value={stop.id}>
                      {t('plan.stopOption', language, {
                        name: language === 'ne' ? stop.name_ne : stop.name_en,
                        altitude: stop.altitude_m.toLocaleString('en'),
                      })}
                    </option>
                  ))}
                </select>
              </label>

              {hasWarnings && (
                <ul id={warningId} className="flag-list">
                  {flags[index].map((flag) => (
                    <li key={flag.rule}>
                      <strong>{t('plan.warning', language)}</strong> {flagText(flag, language)}
                    </li>
                  ))}
                </ul>
              )}

              <div className="day-buttons">
                <button
                  type="button"
                  id={controlId(day.key, 'up')}
                  aria-label={t('plan.moveUp', language, { day: number })}
                  aria-disabled={first}
                  onClick={() => move(index, -1)}
                >
                  {t('plan.up', language)}
                </button>
                <button
                  type="button"
                  id={controlId(day.key, 'down')}
                  aria-label={t('plan.moveDown', language, { day: number })}
                  aria-disabled={last}
                  onClick={() => move(index, 1)}
                >
                  {t('plan.down', language)}
                </button>
                <button
                  type="button"
                  id={controlId(day.key, 'rest')}
                  aria-label={t('plan.addRest', language, { day: number })}
                  onClick={() => setDays(addDayAfter(days, index))}
                >
                  {t('plan.rest', language)}
                </button>
                <button
                  type="button"
                  id={controlId(day.key, 'remove')}
                  aria-label={t('plan.removeDay', language, { day: number })}
                  aria-disabled={days.length === 1}
                  onClick={() => remove(index)}
                >
                  {t('plan.remove', language)}
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="plan-actions">
        <button type="button" onClick={() => setDays(addDayAfter(days, days.length - 1))}>
          {t('plan.addDay', language)}
        </button>
        <button type="button" onClick={() => setDays(itineraryFromStops(stops))}>
          {t('plan.reset', language)}
        </button>
      </div>

      <p className="plan-rules">{t('plan.rules', language, RULE_VALUES)}</p>
    </div>
  );
}
