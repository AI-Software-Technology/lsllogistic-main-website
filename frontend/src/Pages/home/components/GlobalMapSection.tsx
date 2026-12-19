import { useEffect, useRef, useState } from "react";
import ScrollReveal from "@/Components/ScrollReveal";
import SectionHeading from "@/Components/SectionHeading";
import {
  DESTINATION_HUBS,
  FLIGHT_ROUTES,
  GRATICULE_PATHS,
  MAP_HEIGHT,
  MAP_WIDTH,
  ORIGIN_HUB,
  TRADE_HUBS,
  WORLD_COUNTRY_PATHS,
  buildQuadraticSubpath,
  sampleQuadraticBezier,
  type TradeHub,
} from "./worldMapGeometry";

/**
 * Smooth takeoff -> steady cruise -> smooth landing curve for each flight segment.
 */
function easeFlightProgress(rawT: number): number {
  return rawT < 0.5
    ? 2 * rawT * rawT
    : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
}

export default function GlobalMapSection() {
  const [selectedHubId, setSelectedHubId] = useState<string | null>(null);
  const [hoveredHubId, setHoveredHubId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  const activeHubId = hoveredHubId ?? selectedHubId;
  const activeRouteId = activeHubId && activeHubId !== ORIGIN_HUB.id ? activeHubId : null;
  const activeHub: TradeHub =
    (activeHubId ? TRADE_HUBS.find((h) => h.id === activeHubId) : null) ?? ORIGIN_HUB;

  // Imperative SVG element refs so the 60fps flight loop never causes React re-renders.
  const planeRefs = useRef<Record<string, SVGGElement | null>>({});
  const trailRefs = useRef<Record<string, SVGPathElement | null>>({});
  const rippleRefs = useRef<Record<string, SVGCircleElement | null>>({});
  const originWave1Ref = useRef<SVGCircleElement | null>(null);
  const originWave2Ref = useRef<SVGCircleElement | null>(null);

  const activeRouteRef = useRef<string | null>(activeRouteId);
  useEffect(() => {
    activeRouteRef.current = activeRouteId;
  }, [activeRouteId]);

  useEffect(() => {
    let frameId = 0;
    let startTime: number | null = null;

    const renderFrame = (elapsedSec: number) => {
      const focusedId = activeRouteRef.current;

      // Subtle concentric dispatch pulse radiating from India HQ
      if (originWave1Ref.current) {
        const p1 = (elapsedSec * 0.34) % 1;
        originWave1Ref.current.setAttribute("r", (8 + p1 * 34).toFixed(1));
        originWave1Ref.current.setAttribute("opacity", ((1 - p1) * 0.55).toFixed(3));
      }
      if (originWave2Ref.current) {
        const p2 = ((elapsedSec * 0.34) + 0.5) % 1;
        originWave2Ref.current.setAttribute("r", (8 + p2 * 34).toFixed(1));
        originWave2Ref.current.setAttribute("opacity", ((1 - p2) * 0.45).toFixed(3));
      }

      for (let i = 0; i < FLIGHT_ROUTES.length; i++) {
        const route = FLIGHT_ROUTES[i];
        const rawT = ((elapsedSec / route.durationSec) + route.phaseOffset) % 1;
        const t = easeFlightProgress(rawT);

        const isDimmed = focusedId !== null && focusedId !== route.id;
        const isSpotlight = focusedId === route.id;

        // Plane position, tangent rotation, takeoff/landing scale & fade
        const planeEl = planeRefs.current[route.id];
        if (planeEl) {
          const { x, y, angleDeg } = sampleQuadraticBezier(route, t);
          const edgeFade =
            rawT < 0.06
              ? rawT / 0.06
              : rawT > 0.92
                ? Math.max(0, (1 - rawT) / 0.08)
                : 1;
          const baseScale = isSpotlight ? 1.2 : 0.98;
          const cruiseScale = baseScale * (0.68 + 0.32 * Math.sin(t * Math.PI));
          const finalOpacity = edgeFade * (isDimmed ? 0.28 : 1);

          planeEl.setAttribute(
            "transform",
            `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${angleDeg.toFixed(1)}) scale(${cruiseScale.toFixed(3)})`
          );
          planeEl.setAttribute("opacity", finalOpacity.toFixed(3));
        }

        // Dynamic glowing jet contrail trailing smoothly behind the aircraft
        const trailEl = trailRefs.current[route.id];
        if (trailEl) {
          const tailSpan = isSpotlight ? 0.32 : 0.24;
          const tStart = Math.max(0, t - tailSpan);
          if (t > 0.02 && rawT < 0.96) {
            trailEl.setAttribute("d", buildQuadraticSubpath(route, tStart, t));
            const trailFade = rawT > 0.86 ? Math.max(0, (0.96 - rawT) / 0.1) : 1;
            const trailOpacity = trailFade * (isDimmed ? 0.18 : isSpotlight ? 0.95 : 0.75);
            trailEl.setAttribute("opacity", trailOpacity.toFixed(3));
          } else {
            trailEl.setAttribute("opacity", "0");
          }
        }

        // Arrival ripple wave expanding gently on destination touchdown
        const rippleEl = rippleRefs.current[route.id];
        if (rippleEl) {
          if (rawT >= 0.84) {
            const rp = Math.min(1, (rawT - 0.84) / 0.16);
            rippleEl.setAttribute("r", (5 + rp * 19).toFixed(1));
            const rpOpacity = (1 - rp) * (isDimmed ? 0.25 : 0.85);
            rippleEl.setAttribute("opacity", rpOpacity.toFixed(3));
          } else {
            rippleEl.setAttribute("opacity", "0");
          }
        }
      }
    };

    if (!isPlaying) {
      // Static balanced mid-flight snapshot when paused or prefers-reduced-motion is active.
      renderFrame(2.4);
      return;
    }

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsedSec = (now - startTime) / 1000;
      renderFrame(elapsedSec);
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPlaying]);

  const handleSelectHub = (hubId: string) => {
    setSelectedHubId((prev) => (prev === hubId ? null : hubId));
  };

  return (
    <section
      aria-labelledby="global-network-heading"
      className="bg-background-100 py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <ScrollReveal>
          <SectionHeading
            eyebrow="Global Reach"
            title="Connecting Markets. Delivering Globally."
            subtitle="International air and ocean freight corridors operating from India to key global trade markets."
          />
        </ScrollReveal>

        <ScrollReveal>
          <div className="relative mt-10 overflow-hidden rounded-xl border border-background-200 bg-[#051022] shadow-card md:mt-12">
            {/* Unobstructed Corridor Info & Controls Header Bar */}
            <div className="flex flex-col gap-3 border-b border-white/10 bg-[#040d1d] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-wide text-[#5EEAD4]">
                  {activeRouteId ? "Outbound Trade Corridor" : "India to International Markets"}
                </p>
                <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <p
                    id="global-network-heading"
                    className="text-sm font-semibold text-white sm:text-base"
                  >
                    {activeRouteId
                      ? `India → ${activeHub.name}`
                      : "India Origin Hub · 7 Global Destinations"}
                  </p>
                  <span className="hidden text-slate-600 md:inline" aria-hidden="true">
                    ·
                  </span>
                  <p className="text-xs leading-relaxed text-slate-300">
                    {activeRouteId
                      ? `${activeHub.gateway} · ${activeHub.corridorSummary}`
                      : "Scheduled air cargo, ocean freight & customs-cleared delivery from India worldwide."}
                  </p>
                </div>
              </div>

              {/* Interactive Playback & Reset Controls */}
              <div className="flex shrink-0 items-center gap-2">
                {selectedHubId && (
                  <button
                    type="button"
                    onClick={() => setSelectedHubId(null)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#5EEAD4]/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4]"
                  >
                    <i className="ri-global-line text-[#5EEAD4]" aria-hidden />
                    All Routes
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  aria-label={isPlaying ? "Pause flight animation" : "Play flight animation"}
                  aria-pressed={!isPlaying}
                  className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#5EEAD4]/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4]"
                >
                  <i
                    className={
                      isPlaying
                        ? "ri-pause-mini-fill text-[#5EEAD4]"
                        : "ri-play-mini-fill text-[#5EEAD4]"
                    }
                    aria-hidden
                  />
                  {isPlaying ? "Pause" : "Play"}
                </button>
              </div>
            </div>

            {/* Animated Trade Corridor Map Stage */}
            <div className="relative w-full overflow-hidden bg-[radial-gradient(ellipse_at_48%_56%,#0d2647_0%,#06142a_55%,#030a17_100%)]">

              {/* Geographically Accurate Animated SVG Flight Map */}
              <div className="relative aspect-[16/10] w-full sm:aspect-[16/9] md:aspect-[1200/560]">
                <svg
                  viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
                  preserveAspectRatio="xMidYMid meet"
                  role="img"
                  aria-label="Animated logistics map showing cargo flights operating from India to UAE, Saudi Arabia, Qatar, Japan, Iraq, Russia and Israel"
                  className="h-full w-full select-none"
                >
                  <defs>
                    {/* Crisp dotted-continent texture matching corporate dark atlas style */}
                    <pattern
                      id="lsl-land-dots"
                      width="6"
                      height="6"
                      patternUnits="userSpaceOnUse"
                    >
                      <rect width="6" height="6" fill="#0c203e" />
                      <circle cx="2" cy="2" r="1.1" fill="#3a6094" fillOpacity="0.62" />
                    </pattern>

                    {/* Highlighted dot texture for destination trade markets */}
                    <pattern
                      id="lsl-dest-dots"
                      width="6"
                      height="6"
                      patternUnits="userSpaceOnUse"
                    >
                      <rect width="6" height="6" fill="#0d354a" />
                      <circle cx="2" cy="2" r="1.2" fill="#2dd4bf" fillOpacity="0.58" />
                    </pattern>

                    {/* Illuminated gradient for India origin hub */}
                    <linearGradient id="lsl-india-fill" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.55" />
                      <stop offset="100%" stopColor="#0d9488" stopOpacity="0.32" />
                    </linearGradient>

                    {/* Soft radial atmosphere glowing behind India */}
                    <radialGradient
                      id="lsl-india-aura"
                      cx={ORIGIN_HUB.x / MAP_WIDTH}
                      cy={ORIGIN_HUB.y / MAP_HEIGHT}
                      r="0.28"
                    >
                      <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.24" />
                      <stop offset="50%" stopColor="#0f766e" stopOpacity="0.08" />
                      <stop offset="100%" stopColor="#051022" stopOpacity="0" />
                    </radialGradient>

                    {/* Subtle glow filter for flying cargo planes and luminous contrails */}
                    <filter id="lsl-plane-glow" x="-60%" y="-60%" width="220%" height="220%">
                      <feGaussianBlur stdDeviation="2.4" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>

                    <filter id="lsl-trail-glow" x="-25%" y="-25%" width="150%" height="150%">
                      <feGaussianBlur stdDeviation="2.8" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Soft ocean ambient glow centered on India */}
                  <rect
                    x="0"
                    y="0"
                    width={MAP_WIDTH}
                    height={MAP_HEIGHT}
                    fill="url(#lsl-india-aura)"
                  />

                  {/* Subtle aviation latitude/longitude grid */}
                  <g aria-hidden="true">
                    {GRATICULE_PATHS.map((d, idx) => (
                      <path
                        key={idx}
                        d={d}
                        fill="none"
                        stroke="#7aa2d4"
                        strokeOpacity="0.07"
                        strokeWidth="1"
                      />
                    ))}
                  </g>

                  {/* Geographically Accurate World Countries */}
                  <g>
                    {WORLD_COUNTRY_PATHS.map((country) => {
                      const isOrigin = country.role === "origin";
                      const isDestination = country.role === "destination";
                      const isFocused = country.hubId && activeHubId === country.hubId;

                      let fill = "url(#lsl-land-dots)";
                      let stroke = "#4f7bb5";
                      let strokeOpacity = 0.22;
                      let strokeWidth = 0.65;

                      if (isOrigin) {
                        fill = "url(#lsl-india-fill)";
                        stroke = "#5eead4";
                        strokeOpacity = 0.92;
                        strokeWidth = 1.35;
                      } else if (isDestination) {
                        fill = isFocused ? "#14b8a6" : "url(#lsl-dest-dots)";
                        stroke = isFocused ? "#99f6e4" : "#2dd4bf";
                        strokeOpacity = isFocused ? 0.95 : 0.62;
                        strokeWidth = isFocused ? 1.35 : 0.95;
                      }

                      return (
                        <path
                          key={country.id}
                          d={country.d}
                          fill={fill}
                          fillOpacity={isDestination && isFocused ? 0.38 : 1}
                          stroke={stroke}
                          strokeOpacity={strokeOpacity}
                          strokeWidth={strokeWidth}
                          strokeLinejoin="round"
                          className={
                            country.hubId
                              ? "cursor-pointer transition-all duration-200"
                              : "pointer-events-none"
                          }
                          onMouseEnter={
                            country.hubId ? () => setHoveredHubId(country.hubId!) : undefined
                          }
                          onMouseLeave={
                            country.hubId ? () => setHoveredHubId(null) : undefined
                          }
                          onClick={
                            country.hubId ? () => handleSelectHub(country.hubId!) : undefined
                          }
                        />
                      );
                    })}
                  </g>

                  {/* Outbound Curved Flight Corridors (India -> International Destinations) */}
                  <g aria-hidden="true">
                    {FLIGHT_ROUTES.map((route) => {
                      const isSpotlight = activeRouteId === route.id;
                      const isDimmed = activeRouteId !== null && !isSpotlight;

                      return (
                        <g key={route.id}>
                          {/* Soft wide corridor aura when spotlighted */}
                          <path
                            d={route.pathD}
                            fill="none"
                            stroke="#2dd4bf"
                            strokeWidth={isSpotlight ? 5 : 2.5}
                            strokeOpacity={isSpotlight ? 0.22 : isDimmed ? 0.03 : 0.08}
                            className="transition-opacity duration-200"
                          />
                          {/* Animated dashed directional track flowing India -> Destination */}
                          <path
                            d={route.pathD}
                            fill="none"
                            stroke={isSpotlight ? "#99f6e4" : "#5eead4"}
                            strokeWidth={isSpotlight ? 1.85 : 1.15}
                            strokeOpacity={isSpotlight ? 0.9 : isDimmed ? 0.14 : 0.44}
                            strokeDasharray="5 6"
                            className={isPlaying ? "lsl-flight-dash" : undefined}
                          />
                          {/* Dynamic glowing contrail beam trailing directly behind the moving plane */}
                          <path
                            ref={(el) => {
                              trailRefs.current[route.id] = el;
                            }}
                            d=""
                            fill="none"
                            stroke="#99f6e4"
                            strokeWidth={isSpotlight ? 2.6 : 2.0}
                            strokeLinecap="round"
                            filter="url(#lsl-trail-glow)"
                            opacity="0"
                          />
                        </g>
                      );
                    })}
                  </g>

                  {/* Radar Dispatch Waves (India) & Touchdown Ripples (Destinations) */}
                  <g aria-hidden="true">
                    <circle
                      ref={originWave1Ref}
                      cx={ORIGIN_HUB.x}
                      cy={ORIGIN_HUB.y}
                      r="10"
                      fill="none"
                      stroke="#5eead4"
                      strokeWidth="1.5"
                      opacity="0"
                    />
                    <circle
                      ref={originWave2Ref}
                      cx={ORIGIN_HUB.x}
                      cy={ORIGIN_HUB.y}
                      r="10"
                      fill="none"
                      stroke="#2dd4bf"
                      strokeWidth="1.2"
                      opacity="0"
                    />
                    {FLIGHT_ROUTES.map((route) => (
                      <circle
                        key={`ripple-${route.id}`}
                        ref={(el) => {
                          rippleRefs.current[route.id] = el;
                        }}
                        cx={route.x1}
                        cy={route.y1}
                        r="6"
                        fill="none"
                        stroke="#5eead4"
                        strokeWidth="1.4"
                        opacity="0"
                      />
                    ))}
                  </g>

                  {/* Animated Cargo Airplanes Flying Point-to-Point from India */}
                  <g aria-hidden="true">
                    {FLIGHT_ROUTES.map((route) => (
                      <g
                        key={`plane-${route.id}`}
                        ref={(el) => {
                          planeRefs.current[route.id] = el;
                        }}
                        opacity="0"
                        filter="url(#lsl-plane-glow)"
                      >
                        {/* Crisp cargo jet silhouette pointing along +X (0 deg) */}
                        <path
                          d="M 10.5 0 C 9.2 -0.9 7.2 -1.2 4.4 -1.2 L -1.8 -8.2 L -4.1 -8.2 L -1.2 -1.2 L -6.8 -1.0 L -9.0 -3.6 L -10.5 -3.6 L -9.3 0 L -10.5 3.6 L -9.0 3.6 L -6.8 1.0 L -1.2 1.2 L -4.1 8.2 L -1.8 8.2 L 4.4 1.2 C 7.2 1.2 9.2 0.9 10.5 0 Z"
                          fill="#ffffff"
                          stroke="#2dd4bf"
                          strokeWidth="0.45"
                        />
                      </g>
                    ))}
                  </g>

                  {/* Hub Markers & High-Contrast Labels */}
                  <g>
                    {DESTINATION_HUBS.map((hub) => {
                      const isFocused = activeHubId === hub.id;
                      const isDimmed = activeRouteId !== null && !isFocused;

                      return (
                        <g
                          key={hub.id}
                          role="button"
                          tabIndex={0}
                          aria-label={`Inspect India to ${hub.name} corridor`}
                          aria-pressed={selectedHubId === hub.id}
                          className="cursor-pointer focus:outline-none"
                          onMouseEnter={() => setHoveredHubId(hub.id)}
                          onMouseLeave={() => setHoveredHubId(null)}
                          onClick={() => handleSelectHub(hub.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleSelectHub(hub.id);
                            }
                          }}
                        >
                          {/* Generous invisible hit area for easy touch/click */}
                          <circle cx={hub.x} cy={hub.y} r="18" fill="transparent" />

                          {/* Outer glow ring */}
                          <circle
                            cx={hub.x}
                            cy={hub.y}
                            r={isFocused ? 8.5 : 6}
                            fill="#14b8a6"
                            fillOpacity={isFocused ? 0.35 : isDimmed ? 0.12 : 0.24}
                            className="transition-all duration-200"
                          />
                          {/* Crisp destination core node */}
                          <circle
                            cx={hub.x}
                            cy={hub.y}
                            r={isFocused ? 4.4 : 3.4}
                            fill={isFocused ? "#ffffff" : "#5eead4"}
                            stroke="#041022"
                            strokeWidth="1.2"
                            opacity={isDimmed ? 0.55 : 1}
                            className="transition-all duration-200"
                          />
                          {/* Crisp non-overlapping location label */}
                          <text
                            x={hub.x + hub.labelDx}
                            y={hub.y + hub.labelDy}
                            textAnchor={hub.labelAnchor}
                            fill={isFocused ? "#ffffff" : "#e2e8f0"}
                            fillOpacity={isDimmed ? 0.45 : 0.96}
                            fontSize={isFocused ? "13.5" : "12.2"}
                            fontWeight={isFocused ? "700" : "600"}
                            style={{
                              paintOrder: "stroke",
                              stroke: "#041022",
                              strokeWidth: "4px",
                              strokeLinejoin: "round",
                            }}
                            className="pointer-events-none transition-all duration-200"
                          >
                            {hub.name}
                          </text>
                        </g>
                      );
                    })}

                    {/* India Origin Hub Beacon (Rendered last on top) */}
                    <g
                      role="button"
                      tabIndex={0}
                      aria-label="India origin hub — show all outbound corridors"
                      className="cursor-pointer focus:outline-none"
                      onMouseEnter={() => setHoveredHubId(ORIGIN_HUB.id)}
                      onMouseLeave={() => setHoveredHubId(null)}
                      onClick={() => setSelectedHubId(null)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedHubId(null);
                        }
                      }}
                    >
                      <circle cx={ORIGIN_HUB.x} cy={ORIGIN_HUB.y} r="22" fill="transparent" />
                      <circle
                        cx={ORIGIN_HUB.x}
                        cy={ORIGIN_HUB.y}
                        r="11"
                        fill="#2dd4bf"
                        fillOpacity="0.28"
                      />
                      <circle
                        cx={ORIGIN_HUB.x}
                        cy={ORIGIN_HUB.y}
                        r="6.2"
                        fill="#2dd4bf"
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <text
                        x={ORIGIN_HUB.x + ORIGIN_HUB.labelDx}
                        y={ORIGIN_HUB.y + ORIGIN_HUB.labelDy}
                        textAnchor={ORIGIN_HUB.labelAnchor}
                        fill="#ffffff"
                        fontSize="14.5"
                        fontWeight="800"
                        style={{
                          paintOrder: "stroke",
                          stroke: "#041022",
                          strokeWidth: "4.5px",
                          strokeLinejoin: "round",
                        }}
                        className="pointer-events-none"
                      >
                        India
                      </text>
                      <text
                        x={ORIGIN_HUB.x + ORIGIN_HUB.labelDx}
                        y={ORIGIN_HUB.y + ORIGIN_HUB.labelDy + 14}
                        textAnchor={ORIGIN_HUB.labelAnchor}
                        fill="#5eead4"
                        fontSize="10.5"
                        fontWeight="600"
                        style={{
                          paintOrder: "stroke",
                          stroke: "#041022",
                          strokeWidth: "3.5px",
                          strokeLinejoin: "round",
                        }}
                        className="pointer-events-none"
                      >
                        Origin Hub
                      </text>
                    </g>
                  </g>
                </svg>
              </div>
            </div>

            {/* Interactive 8-Location Corridor Bar */}
            <div className="grid grid-cols-2 gap-2 border-t border-background-200 bg-background-50 p-3 sm:grid-cols-4 sm:gap-3 sm:p-5">
              {TRADE_HUBS.map((hub) => {
                const isSelected =
                  (hub.isOrigin && selectedHubId === null) || selectedHubId === hub.id;
                const isHovered = hoveredHubId === hub.id;
                const isActive = isSelected || isHovered;

                return (
                  <button
                    key={hub.id}
                    type="button"
                    onMouseEnter={() => setHoveredHubId(hub.id)}
                    onMouseLeave={() => setHoveredHubId(null)}
                    onClick={() =>
                      hub.isOrigin ? setSelectedHubId(null) : handleSelectHub(hub.id)
                    }
                    aria-pressed={!hub.isOrigin && selectedHubId === hub.id}
                    className={`group flex min-h-[48px] items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-600 ${
                      isActive
                        ? "border-accent-500/40 bg-accent-50/70 text-foreground-950"
                        : "border-transparent bg-transparent text-foreground-700 hover:border-background-200 hover:bg-background-100"
                    }`}
                  >
                    <i
                      className={`${
                        hub.isOrigin
                          ? "ri-flight-takeoff-line text-accent-600"
                          : "ri-map-pin-2-line text-accent-600"
                      } shrink-0 text-base transition-transform duration-150 group-hover:scale-110`}
                      aria-hidden
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-foreground-900">
                        {hub.name}
                      </span>
                      <span className="block truncate text-[11px] text-foreground-500">
                        {hub.primaryCity}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}