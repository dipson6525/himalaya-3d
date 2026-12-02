/**
 * trailPick.ts — did a click on the globe hit a given entity (the trail)?
 * Owner: Dipson Gurung. Related FR: FR4, issue #22.
 *
 * Cesium's drillPick returns everything under the click, from the top down. Looking at all of it
 * matters: the yellow stage highlight, a stop marker or a label may lie over the trail, and a
 * plain pick() would only see that. Cesium puts the Entity of a picked object in its `id`; other
 * objects have something else there, or nothing, so each step is checked.
 */

/** True if one of the picked objects belongs to the entity with the id `entityId`. */
export function hitsEntity(picks: readonly unknown[], entityId: string): boolean {
  for (const pick of picks) {
    if (typeof pick !== 'object' || pick === null || !('id' in pick)) continue;
    const entity = pick.id;
    if (typeof entity !== 'object' || entity === null || !('id' in entity)) continue;
    if (entity.id === entityId) return true;
  }
  return false;
}
