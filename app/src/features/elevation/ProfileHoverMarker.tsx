/**
 * ProfileHoverMarker.tsx — links the globe to the elevation profile (FR4, issue #22):
 * - chart → map: a marker on the trail at the distance the user points at on the chart;
 * - map → chart: clicking the trail on the globe sets that distance, so the chart marks it.
 * Owner: Dipson Gurung. The distance is shared through ProfileHoverContext.
 *
 * - The marker is one entity in its own data source. When the distance changes only its position
 *   is updated, nothing is rebuilt. It is a pointer, not something to select or follow: a click or
 *   double-click that lands on it is undone (otherwise Cesium would open an empty info box, or
 *   attach the camera to it).
 * - The place for a distance: the trail's cumulative-distance table and binary search (#18).
 * - The place for a click: see trailPick.ts (a 9 × 9 px box, since a 4 px line is hard to hit);
 *   the globe under the click gives [lon, lat]; the nearest point of the trail gives the distance
 *   (nearestPointOnLine, #49).
 * - It also renders one empty element that carries the marker's real state (read back from the
 *   Cesium entity) for the e2e tests, because they cannot look inside the globe's canvas.
 */
import {
  Cartesian3,
  Cartographic,
  Color,
  ConstantPositionProperty,
  CustomDataSource,
  Entity,
  HeightReference,
  ScreenSpaceEventHandler,
  ScreenSpaceEventType,
  type Cartesian2,
  type Viewer,
} from 'cesium';
import { useEffect, useMemo, useRef } from 'react';
import { useViewer } from '../../engine/ViewerContext';
import {
  cumulativeDistancesM,
  locateDistance,
  pointOnSegment,
  type LonLat,
} from '../../lib/geo/distance';
import { nearestPointOnLine } from '../../lib/geo/stages';
import { splitRoute } from '../routes/loadRoutes';
import type { RouteFile } from '../routes/types';
import { useProfileHover } from './profileHover';
import { hitsEntity } from './trailPick';

/** Size of the box around a click in which the trail counts as hit, in pixels. */
const PICK_BOX_PX = 9;
/** How many objects on top of each other to look through under a click. */
const PICK_DEPTH = 5;

/** Radians → degrees. */
const toDegrees = (radians: number) => (radians * 180) / Math.PI;

/** [lon, lat] in degrees of a Cesium position. */
function lonLatOf(position: Cartesian3): LonLat {
  const place = Cartographic.fromCartesian(position);
  return [toDegrees(place.longitude), toDegrees(place.latitude)];
}

/** The ground under a screen position as [lon, lat], or null if there is no globe there. */
function groundUnder(viewer: Viewer, position: Cartesian2): LonLat | null {
  const ray = viewer.camera.getPickRay(position);
  if (!ray) return null;
  const ground = viewer.scene.globe.pick(ray, viewer.scene);
  return ground ? lonLatOf(ground) : null;
}

interface ProfileHoverMarkerProps {
  route: RouteFile | null;
}

/** The hover marker on the globe, and clicks on the trail. */
export function ProfileHoverMarker({ route }: ProfileHoverMarkerProps) {
  const viewer = useViewer();
  const { highlightM, setHighlightM } = useProfileHover();
  const marker = useRef<Entity | null>(null);
  const testState = useRef<HTMLSpanElement>(null);

  // The trail and its distance table, once per route.
  const trail = useMemo(() => {
    if (!route) return null;
    const line = splitRoute(route).route;
    const points = line.geometry.coordinates;
    return { id: line.properties.id, points, cumulative: cumulativeDistancesM(points) };
  }, [route]);

  // 1. Create the marker (hidden) and listen for clicks on the trail, once per route.
  useEffect(() => {
    if (!viewer || !trail) return;
    const dataSource = new CustomDataSource('profile-hover');
    const entity = dataSource.entities.add({
      show: false,
      point: {
        pixelSize: 12,
        color: Color.WHITE,
        outlineColor: Color.fromCssColorString('#ff6b35'),
        outlineWidth: 3,
        heightReference: HeightReference.CLAMP_TO_GROUND,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      },
    });
    marker.current = entity;
    let removed = false;
    void viewer.dataSources.add(dataSource).then(() => {
      if (removed && !viewer.isDestroyed()) viewer.dataSources.remove(dataSource);
    });

    // The marker must not be selected (info box) or followed by the camera (double-click).
    const stopSelecting = viewer.selectedEntityChanged.addEventListener((selected?: Entity) => {
      if (selected === entity) viewer.selectedEntity = undefined;
    });
    const stopFollowing = viewer.trackedEntityChanged.addEventListener((tracked?: Entity) => {
      if (tracked === entity) viewer.trackedEntity = undefined;
    });

    const clicks = new ScreenSpaceEventHandler(viewer.scene.canvas);
    clicks.setInputAction((click: { position: Cartesian2 }) => {
      const picks = viewer.scene.drillPick(click.position, PICK_DEPTH, PICK_BOX_PX, PICK_BOX_PX);
      if (!hitsEntity(picks, `trail-${trail.id}`)) return;
      const place = groundUnder(viewer, click.position);
      if (!place) return;
      setHighlightM(nearestPointOnLine(trail.points, place, trail.cumulative).distanceM);
    }, ScreenSpaceEventType.LEFT_CLICK);

    return () => {
      removed = true;
      clicks.destroy();
      stopSelecting();
      stopFollowing();
      marker.current = null;
      if (!viewer.isDestroyed()) {
        viewer.dataSources.remove(dataSource);
        viewer.scene.requestRender();
      }
      setHighlightM(null); // a new trek starts with nothing highlighted
    };
  }, [viewer, trail, setHighlightM]);

  // 2. Move (or hide) the marker when the highlighted distance changes.
  useEffect(() => {
    const entity = marker.current;
    if (!viewer || viewer.isDestroyed() || !trail || !entity) return;
    if (highlightM !== null) {
      const [lon, lat] = pointOnSegment(trail.points, locateDistance(trail.cumulative, highlightM));
      entity.position = new ConstantPositionProperty(Cartesian3.fromDegrees(lon, lat));
    }
    entity.show = highlightM !== null;
    viewer.scene.requestRender(); // request-render mode: show the change

    // For the e2e tests: what the Cesium entity really says, not what React asked for.
    const span = testState.current;
    const position = entity.position?.getValue(viewer.clock.currentTime);
    if (!span) return;
    span.dataset.shown = String(entity.show);
    span.dataset.place = position
      ? lonLatOf(position)
          .map((x) => x.toFixed(4))
          .join(',')
      : '';
    span.dataset.distance = highlightM === null ? '' : String(Math.round(highlightM));
  }, [viewer, trail, highlightM]);

  return <span ref={testState} hidden data-testid="hover-marker" data-shown="false" />;
}
