"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Input } from "@/components/ui/input";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import {
  Clock3,
  Crosshair,
  ExternalLink,
  LocateFixed,
  MapPin,
  Navigation,
  Search,
  UserRound,
} from "lucide-react";
import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  formatMapTimestamp,
  mapsSearchUrl,
  staffHasAssignedCoords,
  staffHasCurrentCoords,
  type MapStaffLocation,
} from "@/lib/maps/staff-locations";

export type StaffLocationMapInnerProps = {
  staff: readonly MapStaffLocation[];
  title?: string;
  subtitle?: string;
  height?: number;
  showManager?: boolean;
  emptyMessage?: string;
  className?: string;
  onSelectStaff?: (staff: MapStaffLocation) => void;
};

type LayerGroups = {
  links: L.LayerGroup;
  assigned: L.LayerGroup;
  current: L.LayerGroup;
};

type ListFilter = "all" | "current" | "unplotted";

const ASSIGNED_ICON = L.divIcon({
  className: "btl-map-pin",
  html: '<svg class="btl-pin-assigned-svg" width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M16 2C8.82 2 3 7.82 3 15c0 8.7 11.05 21.35 12.13 22.55a1.15 1.15 0 0 0 1.74 0C17.95 36.35 29 23.7 29 15 29 7.82 23.18 2 16 2Z" fill="#2f5d57" stroke="#ffffff" stroke-width="2.5"/><circle cx="16" cy="15" r="5" fill="#ffffff"/></svg>',
  iconSize: [32, 40],
  iconAnchor: [16, 38],
  popupAnchor: [0, -34],
  tooltipAnchor: [0, -38],
});

const CURRENT_ICON = L.divIcon({
  className: "btl-map-pin",
  html: '<div class="btl-pin-current"><span class="btl-pin-current-pulse"></span><span class="btl-pin-current-dot"></span></div>',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  popupAnchor: [0, -16],
  tooltipAnchor: [0, -16],
});

function makeEl<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function distanceText(meters: number): string {
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} km`;
  return `${Math.round(meters)} m`;
}

function distanceBetween(item: MapStaffLocation): number | null {
  if (
    item.assignedLat == null ||
    item.assignedLng == null ||
    item.currentLat == null ||
    item.currentLng == null
  ) {
    return null;
  }
  return L.latLng(item.assignedLat, item.assignedLng).distanceTo(
    L.latLng(item.currentLat, item.currentLng),
  );
}

function buildPopupContent(
  item: MapStaffLocation,
  kind: "assigned" | "current",
  showManager: boolean,
): HTMLElement {
  const lat = kind === "assigned" ? item.assignedLat : item.currentLat;
  const lng = kind === "assigned" ? item.assignedLng : item.currentLng;
  const root = makeEl("div", "btl-map-popup");

  const eyebrow = makeEl(
    "span",
    "btl-map-popup-kind",
    kind === "assigned" ? "Assigned location" : "Current location",
  );
  eyebrow.dataset.kind = kind;
  root.appendChild(eyebrow);

  root.appendChild(makeEl("h4", "btl-map-popup-name", item.staffName || "Staff member"));

  const meta = [item.staffJobTitle, item.staffCode].filter(Boolean);
  if (meta.length) root.appendChild(makeEl("p", "btl-map-popup-meta", meta.join(" · ")));

  const chips = makeEl("div", "btl-map-popup-chips");
  if (item.status) {
    const chip = makeEl("span", "btl-map-chip", item.status.replace(/_/g, " "));
    chip.dataset.status = item.status;
    chips.appendChild(chip);
  }
  if (item.staffPhone) chips.appendChild(makeEl("span", "btl-map-chip", item.staffPhone));
  if (chips.childElementCount) root.appendChild(chips);

  if (showManager && item.managerName) {
    root.appendChild(makeEl("p", "btl-map-popup-meta", `Manager: ${item.managerName}`));
  }

  const label = kind === "assigned" ? item.assignedLocation : item.currentLocation;
  if (label) root.appendChild(makeEl("p", "btl-map-popup-label", label));

  if (lat != null && lng != null) {
    root.appendChild(
      makeEl("p", "btl-map-popup-coords", `${lat.toFixed(5)}, ${lng.toFixed(5)}`),
    );
  }

  if (kind === "current") {
    root.appendChild(
      makeEl(
        "p",
        "btl-map-popup-time",
        item.locationUpdatedAt
          ? `Updated ${formatMapTimestamp(item.locationUpdatedAt)}`
          : "Update time not recorded",
      ),
    );
  }

  const meters = distanceBetween(item);
  if (meters != null) {
    if (meters >= 20) {
      root.appendChild(
        makeEl("p", "btl-map-popup-distance", `${distanceText(meters)} from assigned location`),
      );
    } else if (kind === "current") {
      root.appendChild(makeEl("p", "btl-map-popup-distance", "At the assigned location"));
    }
  }

  if (lat != null && lng != null) {
    const link = makeEl("a", "btl-map-popup-link", "Open in Google Maps");
    link.href = mapsSearchUrl(lat, lng);
    link.target = "_blank";
    link.rel = "noreferrer";
    root.appendChild(link);
  }

  return root;
}

function buildTooltipContent(
  item: MapStaffLocation,
  kind: "assigned" | "current",
): HTMLElement {
  const root = makeEl("div", "btl-map-tooltip");
  root.appendChild(makeEl("strong", undefined, item.staffName || "Staff member"));
  root.appendChild(
    makeEl("span", undefined, kind === "assigned" ? "Assigned location" : "Current location"),
  );
  return root;
}

function assignedLocationText(item: MapStaffLocation): string {
  if (item.assignedLocation) return item.assignedLocation;
  if (staffHasAssignedCoords(item)) {
    return `${(item.assignedLat as number).toFixed(4)}, ${(item.assignedLng as number).toFixed(4)}`;
  }
  return "Not set";
}

function currentLocationText(item: MapStaffLocation): string {
  if (item.currentLocation) return item.currentLocation;
  if (staffHasCurrentCoords(item)) {
    return `${(item.currentLat as number).toFixed(4)}, ${(item.currentLng as number).toFixed(4)}`;
  }
  return "Not recorded yet";
}

function layerToggleClass(active: boolean): string {
  return `inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
    active
      ? "border-[#b9cfc9] bg-[#edf4f2] text-[#23413d]"
      : "border-[#e2dcd4] bg-white text-[#8b9895] hover:text-[#5f6d6a]"
  }`;
}

export default function StaffLocationMapInner({
  staff,
  title = "Staff location map",
  subtitle = "Track where every staff member is deployed and their latest recorded current location.",
  height = 560,
  showManager = false,
  emptyMessage = "No staff are available to show on the map yet.",
  className = "",
  onSelectStaff,
}: StaffLocationMapInnerProps) {
  const [showAssigned, setShowAssigned] = useState(true);
  const [showCurrent, setShowCurrent] = useState(true);
  const [query, setQuery] = useState("");
  const [listFilter, setListFilter] = useState<ListFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layersRef = useRef<LayerGroups | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const lastFitKeyRef = useRef<string | null>(null);
  const pendingFocusIdRef = useRef<string | null>(null);
  const onSelectRef = useRef(onSelectStaff);

  useEffect(() => {
    onSelectRef.current = onSelectStaff;
  }, [onSelectStaff]);

  // Initialise Leaflet once on the client.
  useEffect(() => {
    const container = mapElRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: DEFAULT_MAP_CENTER,
      zoom: DEFAULT_MAP_ZOOM,
      zoomControl: true,
      scrollWheelZoom: false,
      worldCopyJump: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map);

    layersRef.current = {
      links: L.layerGroup().addTo(map),
      assigned: L.layerGroup().addTo(map),
      current: L.layerGroup().addTo(map),
    };
    mapRef.current = map;

    const invalidate = () => {
      if (mapRef.current) mapRef.current.invalidateSize();
    };
    const frame = window.requestAnimationFrame(invalidate);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(invalidate) : null;
    observer?.observe(container);
    const markers = markersRef.current;

    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      map.remove();
      mapRef.current = null;
      layersRef.current = null;
      markers.clear();
      lastFitKeyRef.current = null;
    };
  }, []);

  const focusStaffOnMap = useCallback((item: MapStaffLocation) => {
    const map = mapRef.current;
    if (!map) return;

    const currentMarker = markersRef.current.get(`${item.id}:current`);
    const assignedMarker = markersRef.current.get(`${item.id}:assigned`);
    const hasCurrent = Boolean(currentMarker && staffHasCurrentCoords(item));
    const hasAssigned = Boolean(assignedMarker && staffHasAssignedCoords(item));
    if (!hasCurrent && !hasAssigned) return;

    map.invalidateSize();

    if (
      hasAssigned &&
      hasCurrent &&
      item.assignedLat != null &&
      item.assignedLng != null &&
      item.currentLat != null &&
      item.currentLng != null
    ) {
      const assignedPoint = L.latLng(item.assignedLat, item.assignedLng);
      const currentPoint = L.latLng(item.currentLat, item.currentLng);
      if (assignedPoint.distanceTo(currentPoint) > 20) {
        map.fitBounds(L.latLngBounds([assignedPoint, currentPoint]), {
          padding: [48, 48],
          maxZoom: 15,
          animate: true,
        });
      } else {
        map.setView(currentPoint, 15, { animate: true });
      }
    } else if (hasCurrent && item.currentLat != null && item.currentLng != null) {
      map.setView([item.currentLat, item.currentLng], 15, { animate: true });
    } else if (hasAssigned && item.assignedLat != null && item.assignedLng != null) {
      map.setView([item.assignedLat, item.assignedLng], 15, { animate: true });
    }

    (hasCurrent ? currentMarker : assignedMarker)?.openPopup();
  }, []);

  // Draw staff markers, connecting lines and fit the view when the data changes.
  useEffect(() => {
    const map = mapRef.current;
    const layers = layersRef.current;
    if (!map || !layers) return;

    layers.assigned.clearLayers();
    layers.current.clearLayers();
    layers.links.clearLayers();
    markersRef.current.clear();

    const boundsPoints: L.LatLngExpression[] = [];

    for (const item of staff) {
      const hasAssigned = staffHasAssignedCoords(item);
      const hasCurrent = staffHasCurrentCoords(item);
      const assignedPoint = hasAssigned
        ? L.latLng(item.assignedLat as number, item.assignedLng as number)
        : null;
      const currentPoint = hasCurrent
        ? L.latLng(item.currentLat as number, item.currentLng as number)
        : null;

      if (
        assignedPoint &&
        currentPoint &&
        assignedPoint.distanceTo(currentPoint) > 20 &&
        (showAssigned || showCurrent)
      ) {
        L.polyline([assignedPoint, currentPoint], {
          color: "#8b7f6e",
          weight: 2,
          opacity: 0.6,
          dashArray: "6 8",
          interactive: false,
        }).addTo(layers.links);
      }

      if (showAssigned && assignedPoint) {
        const marker = L.marker(assignedPoint, {
          icon: ASSIGNED_ICON,
          title: `${item.staffName} — assigned location`,
          alt: `${item.staffName} assigned location`,
          keyboard: true,
        });
        marker.bindPopup(buildPopupContent(item, "assigned", showManager), {
          maxWidth: 300,
          minWidth: 220,
          autoPanPadding: [24, 24],
        });
        marker.bindTooltip(buildTooltipContent(item, "assigned"), {
          direction: "top",
          offset: [0, -38],
          opacity: 1,
        });
        marker.on("click", () => {
          setSelectedId(item.id);
          onSelectRef.current?.(item);
        });
        marker.addTo(layers.assigned);
        markersRef.current.set(`${item.id}:assigned`, marker);
        boundsPoints.push(assignedPoint);
      }

      if (showCurrent && currentPoint) {
        const marker = L.marker(currentPoint, {
          icon: CURRENT_ICON,
          zIndexOffset: 500,
          title: `${item.staffName} — current location`,
          alt: `${item.staffName} current location`,
          keyboard: true,
        });
        marker.bindPopup(buildPopupContent(item, "current", showManager), {
          maxWidth: 300,
          minWidth: 220,
          autoPanPadding: [24, 24],
        });
        marker.bindTooltip(buildTooltipContent(item, "current"), {
          direction: "top",
          offset: [0, -16],
          opacity: 1,
        });
        marker.on("click", () => {
          setSelectedId(item.id);
          onSelectRef.current?.(item);
        });
        marker.addTo(layers.current);
        markersRef.current.set(`${item.id}:current`, marker);
        boundsPoints.push(currentPoint);
      }
    }

    // Only auto-fit when the plotted staff/layer set changes, not on every
    // coordinate refresh, so the map does not jump while someone is viewing it.
    const signature = `${showAssigned ? "a" : ""}${showCurrent ? "c" : ""}|A:${staff
      .filter((item) => staffHasAssignedCoords(item))
      .map((item) => item.id)
      .join(",")}|C:${staff
      .filter((item) => staffHasCurrentCoords(item))
      .map((item) => item.id)
      .join(",")}`;

    if (boundsPoints.length === 0) {
      lastFitKeyRef.current = signature;
    } else if (lastFitKeyRef.current !== signature) {
      lastFitKeyRef.current = signature;
      if (!pendingFocusIdRef.current) {
        map.invalidateSize();
        if (boundsPoints.length === 1) {
          map.setView(boundsPoints[0], 14, { animate: false });
        } else {
          map.fitBounds(L.latLngBounds(boundsPoints), {
            padding: [36, 36],
            maxZoom: 14,
            animate: false,
          });
        }
      }
    }

    const pendingId = pendingFocusIdRef.current;
    if (pendingId) {
      pendingFocusIdRef.current = null;
      const target = staff.find((item) => item.id === pendingId);
      if (target) focusStaffOnMap(target);
    }
  }, [staff, showAssigned, showCurrent, showManager, focusStaffOnMap]);

  const sortedStaff = useMemo(
    () => [...staff].sort((a, b) => a.staffName.localeCompare(b.staffName)),
    [staff],
  );

  const counts = useMemo(
    () => ({
      assigned: staff.filter(staffHasAssignedCoords).length,
      current: staff.filter(staffHasCurrentCoords).length,
      tracked: staff.filter(
        (item) => staffHasAssignedCoords(item) || staffHasCurrentCoords(item),
      ).length,
      unplotted: staff.filter(
        (item) => !staffHasAssignedCoords(item) && !staffHasCurrentCoords(item),
      ).length,
    }),
    [staff],
  );

  const filteredStaff = useMemo(() => {
    const term = query.trim().toLowerCase();
    return sortedStaff.filter((item) => {
      const mapped = staffHasAssignedCoords(item) || staffHasCurrentCoords(item);
      if (listFilter === "current" && !staffHasCurrentCoords(item)) return false;
      if (listFilter === "unplotted" && mapped) return false;
      if (!term) return true;
      return [
        item.staffName,
        item.staffJobTitle,
        item.staffCode,
        item.assignedLocation,
        item.currentLocation,
        item.managerName,
        item.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [sortedStaff, listFilter, query]);

  const fitAll = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const points: L.LatLngExpression[] = [];
    for (const item of staff) {
      if (showAssigned && staffHasAssignedCoords(item)) {
        points.push([item.assignedLat as number, item.assignedLng as number]);
      }
      if (showCurrent && staffHasCurrentCoords(item)) {
        points.push([item.currentLat as number, item.currentLng as number]);
      }
    }
    if (points.length === 0) return;
    map.invalidateSize();
    if (points.length === 1) {
      map.setView(points[0], 14, { animate: true });
    } else {
      map.fitBounds(L.latLngBounds(points), {
        padding: [36, 36],
        maxZoom: 14,
        animate: true,
      });
    }
    setSelectedId(null);
  }, [staff, showAssigned, showCurrent]);

  const focusStaff = useCallback(
    (item: MapStaffLocation) => {
      const hasAssigned = staffHasAssignedCoords(item);
      const hasCurrent = staffHasCurrentCoords(item);
      if (!hasAssigned && !hasCurrent) return;

      setSelectedId(item.id);
      onSelectRef.current?.(item);

      let needsLayer = false;
      if (hasCurrent && !showCurrent) {
        setShowCurrent(true);
        needsLayer = true;
      }
      if (hasAssigned && !showAssigned) {
        setShowAssigned(true);
        needsLayer = true;
      }
      if (needsLayer) {
        pendingFocusIdRef.current = item.id;
        return;
      }
      focusStaffOnMap(item);
    },
    [focusStaffOnMap, showAssigned, showCurrent],
  );

  return (
    <section
      className={`btl-map-shell ${className}`}
      style={{ "--btl-map-h": `${height}px` } as React.CSSProperties}
    >
      <div className="overflow-hidden rounded-2xl border border-[#e6e0d8] bg-white">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#eee8e0] px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-display text-2xl text-[#243332]">{title}</h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-[#6a7a77]">{subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={showAssigned}
              onClick={() => setShowAssigned((value) => !value)}
              className={layerToggleClass(showAssigned)}
              title="Show or hide assigned (deployed) locations"
            >
              <span className="btl-legend-pin" aria-hidden="true" />
              Assigned
              <span className="rounded-full bg-white/80 px-1.5 text-[10px] font-bold text-[#2f5d57]">
                {counts.assigned}
              </span>
            </button>
            <button
              type="button"
              aria-pressed={showCurrent}
              onClick={() => setShowCurrent((value) => !value)}
              className={layerToggleClass(showCurrent)}
              title="Show or hide current locations recorded by managers"
            >
              <span className="btl-legend-current" aria-hidden="true" />
              Current
              <span className="rounded-full bg-white/80 px-1.5 text-[10px] font-bold text-[#b45309]">
                {counts.current}
              </span>
            </button>
            <button
              type="button"
              onClick={fitAll}
              disabled={counts.tracked === 0}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#d9d3ca] bg-white px-3 py-1.5 text-xs font-semibold text-[#31403e] transition-colors hover:border-[#b9cfc9] hover:bg-[#f3f7f5] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Crosshair className="h-3.5 w-3.5" /> Fit all
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_330px]">
          <div className="relative h-[440px] w-full lg:h-[var(--btl-map-h,560px)]">
            <div
              ref={mapElRef}
              className="h-full w-full"
              role="application"
              aria-label="Map showing assigned and current staff locations"
            />

            {staff.length === 0 && (
              <div className="pointer-events-none absolute inset-0 z-[600] flex items-center justify-center bg-[#f8f6f2]/90 p-6">
                <div className="max-w-sm text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#e7efed] text-[#2f5d57]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <p className="mt-3 text-sm leading-6 text-[#5f6d6a]">{emptyMessage}</p>
                </div>
              </div>
            )}

            {staff.length > 0 && counts.tracked === 0 && (
              <div className="pointer-events-none absolute inset-x-4 bottom-4 z-[600] rounded-xl border border-[#ecd9bd] bg-[#fdf8f0]/95 px-4 py-3 text-xs leading-6 text-[#7a5a28] shadow-sm">
                None of these staff have map coordinates yet. Record a location with GPS or
                latitude/longitude on the staff record — a text location label alone cannot be placed
                on the map.
              </div>
            )}
          </div>

          <aside className="flex flex-col border-t border-[#eee8e0] lg:h-[var(--btl-map-h,560px)] lg:border-l lg:border-t-0">
            <div className="space-y-3 border-b border-[#eee8e0] p-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8b9895]" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search staff, location or manager"
                  aria-label="Search staff on the map"
                  className="h-10 pl-9"
                />
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Filter staff list"
                  value={listFilter}
                  onChange={(event) => setListFilter(event.target.value as ListFilter)}
                  className="h-9 w-full rounded-lg border border-[#d9d3ca] bg-white px-2.5 text-sm text-[#2f3a38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fc0b8]"
                >
                  <option value="all">All staff ({staff.length})</option>
                  <option value="current">With current location ({counts.current})</option>
                  <option value="unplotted">No coordinates ({counts.unplotted})</option>
                </select>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#7a8683]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="btl-legend-pin" aria-hidden="true" /> Assigned / deployed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="btl-legend-current" aria-hidden="true" /> Current location
                </span>
              </div>
            </div>

            <div className="max-h-[430px] min-h-0 flex-1 overflow-y-auto p-3 lg:max-h-none">
              {filteredStaff.length === 0 ? (
                <div className="px-3 py-10 text-center text-sm leading-6 text-[#7a8683]">
                  {staff.length === 0
                    ? "Staff will appear here once they are assigned."
                    : "No staff match this search or filter."}
                </div>
              ) : (
                <ul className="space-y-2">
                  {filteredStaff.map((item) => {
                    const hasAssigned = staffHasAssignedCoords(item);
                    const hasCurrent = staffHasCurrentCoords(item);
                    const mapped = hasAssigned || hasCurrent;
                    const active = selectedId === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => focusStaff(item)}
                          disabled={!mapped}
                          aria-pressed={active}
                          className={`w-full rounded-xl border p-3 text-left transition ${
                            active
                              ? "border-[#9fc0b8] bg-[#f2f8f6] shadow-sm"
                              : mapped
                                ? "border-[#eee8e0] bg-white hover:border-[#c9d8d4] hover:bg-[#fafcfb]"
                                : "cursor-default border-[#f0ece6] bg-[#fbfaf8] opacity-85"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[#243332]">
                                {item.staffName}
                              </p>
                              <p className="mt-0.5 truncate text-[11px] text-[#7a8683]">
                                {[item.staffJobTitle, item.staffCode].filter(Boolean).join(" · ") ||
                                  "Staff member"}
                              </p>
                            </div>
                            {!mapped && (
                              <span className="flex-none rounded-full bg-[#f1eeea] px-2 py-0.5 text-[10px] font-semibold text-[#7a8683]">
                                No coords
                              </span>
                            )}
                          </div>

                          {showManager && item.managerName && (
                            <p className="mt-1.5 inline-flex items-center gap-1 truncate text-[11px] text-[#7a8683]">
                              <UserRound className="h-3 w-3" /> {item.managerName}
                            </p>
                          )}

                          <div className="mt-2.5 space-y-1.5 text-[11px] leading-5">
                            <p className="flex items-start gap-1.5 text-[#5f6d6a]">
                              <span className="mt-1.5 h-2 w-2 flex-none rounded-full bg-[#2f5d57]" />
                              <span className="min-w-0">
                                <span className="font-medium text-[#31403e]">Assigned:</span>{" "}
                                {assignedLocationText(item)}
                              </span>
                            </p>
                            <p className="flex items-start gap-1.5 text-[#5f6d6a]">
                              <span className="mt-1.5 h-2 w-2 flex-none rounded-full bg-[#d97706]" />
                              <span className="min-w-0">
                                <span className="font-medium text-[#31403e]">Current:</span>{" "}
                                {currentLocationText(item)}
                                {hasCurrent && item.locationUpdatedAt && (
                                  <span className="block text-[10px] text-[#8b9895]">
                                    {formatMapTimestamp(item.locationUpdatedAt)}
                                  </span>
                                )}
                              </span>
                            </p>
                          </div>

                          <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            <StatusPill value={item.status || "active"} />
                            {hasCurrent && item.locationUpdatedAt && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-[#8b9895]">
                                <Clock3 className="h-3 w-3" /> Updated
                              </span>
                            )}
                            {mapped && (
                              <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-[#2f5d57]">
                                <LocateFixed className="h-3 w-3" /> Locate
                              </span>
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[#eee8e0] px-4 py-2.5 text-[11px] text-[#7a8683]">
              <span className="inline-flex items-center gap-1.5">
                <Navigation className="h-3 w-3 text-[#2f5d57]" />
                {counts.tracked} of {staff.length} staff mapped
              </span>
              {staff.length > 0 && (
                <a
                  href="https://www.openstreetmap.org/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#2f5d57] hover:underline"
                >
                  OpenStreetMap <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
