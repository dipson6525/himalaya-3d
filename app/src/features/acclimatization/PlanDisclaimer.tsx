/**
 * PlanDisclaimer.tsx — the "not medical advice" banner at the top of the Plan tab.
 * Owner: Unique Ghimire. Related: NFR6, FR5, issue #24, docs/ui-design.md (Plan tab).
 *
 * It is the Plan tab's `banner` (SidePanel.tsx): above the part that scrolls, so it never scrolls
 * away and never covers a control. It is shown even when no trek is loaded. The same text is also
 * in the page footer on every screen.
 */
import { t, type Language } from '../../i18n';

/** The banner: a bold title and the full disclaimer text. */
export function PlanDisclaimer({ language }: { language: Language }) {
  return (
    <div className="plan-disclaimer" data-testid="plan-disclaimer">
      <strong>{t('plan.disclaimerTitle', language)}</strong>
      <p>{t('disclaimer.medical', language)}</p>
    </div>
  );
}
