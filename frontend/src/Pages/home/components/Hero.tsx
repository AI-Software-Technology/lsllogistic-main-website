import { useEffect, useRef, useState } from "react";

const HERO_VIDEO_DESKTOP = "/videos/lsl-hero-logistics.mp4";
const HERO_VIDEO_MOBILE = "/videos/lsl-hero-logistics-mobile.mp4";
const HERO_POSTER = "/videos/lsl-hero-poster.jpg";

interface HeroScene {
  id: string;
  title: string;
  description: string;
}

const HERO_SCENES: readonly HeroScene[] = [
  {
    id: "ocean-freight",
    title: "Ocean Freight Forwarding",
    description:
      "Reliable global ocean shipping solutions connecting businesses to international markets.",
  },
  {
    id: "air-freight",
    title: "Air Freight Forwarding",
    description:
      "Fast, secure and efficient air cargo transportation for time-sensitive shipments.",
  },
  {
    id: "road-freight",
    title: "Road Freight",
    description:
      "Seamless road transportation with dependable delivery across domestic and international routes.",
  },
  {
    id: "rail-freight",
    title: "Rail Freight",
    description:
      "Cost-effective and efficient rail cargo solutions for large-scale transportation.",
  },
  {
    id: "warehousing-cold-chain",
    title: "Warehousing & Cold Chain Logistics",
    description:
      "Smart storage, inventory handling and temperature-controlled cargo management.",
  },
  {
    id: "complete-logistics",
    title: "Complete Logistics Solutions",
    description:
      "Professional customs clearance, courier and door-to-door delivery services.",
  },
];

/**
 * Exact transition midpoints measured from frontend/public/videos/lsl-hero-logistics.mp4 (20.40s, 30fps):
 *   Ocean -> Air:        2.60s - 3.40s (trigger 2.90s)
 *   Air -> Road:         6.00s - 6.80s (trigger 6.30s)
 *   Road -> Rail:        9.40s - 10.20s (trigger 9.70s)
 *   Rail -> Warehousing: 12.80s - 13.60s (trigger 13.10s)
 *   Warehousing -> Last: 16.20s - 17.00s (trigger 16.50s)
 *   Last -> Ocean loop:  19.60s - 20.40s (trigger 19.90s, wrapping seamlessly into 0.00s)
 */
function getSceneIndexForTime(currentTime: number): number {
  const t = Number.isFinite(currentTime) && currentTime >= 0 ? currentTime : 0;
  if (t >= 19.9 || t < 2.9) return 0;
  if (t < 6.3) return 1;
  if (t < 9.7) return 2;
  if (t < 13.1) return 3;
  if (t < 16.5) return 4;
  return 5;
}

export default function Hero() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [videoSrc, setVideoSrc] = useState<string>(() => {
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches) {
      return HERO_VIDEO_MOBILE;
    }
    return HERO_VIDEO_DESKTOP;
  });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    return false;
  });
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateMedia = () => {
      setVideoSrc(mobileQuery.matches ? HERO_VIDEO_MOBILE : HERO_VIDEO_DESKTOP);
      setPrefersReducedMotion(motionQuery.matches);
    };

    updateMedia();
    mobileQuery.addEventListener("change", updateMedia);
    motionQuery.addEventListener("change", updateMedia);

    return () => {
      mobileQuery.removeEventListener("change", updateMedia);
      motionQuery.removeEventListener("change", updateMedia);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion || videoFailed) {
      setActiveSceneIndex(0);
      return;
    }

    video.defaultMuted = true;
    video.muted = true;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Autoplay was blocked by the browser; the poster/fallback image remains visible.
      });
    }

    let rafId = 0;

    const syncSceneToVideo = () => {
      const nextIndex = getSceneIndexForTime(video.currentTime);
      setActiveSceneIndex((prev) => (prev === nextIndex ? prev : nextIndex));
    };

    const tick = () => {
      syncSceneToVideo();
      rafId = window.requestAnimationFrame(tick);
    };

    video.addEventListener("timeupdate", syncSceneToVideo);
    video.addEventListener("seeked", syncSceneToVideo);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      video.removeEventListener("timeupdate", syncSceneToVideo);
      video.removeEventListener("seeked", syncSceneToVideo);
    };
  }, [videoSrc, prefersReducedMotion, videoFailed]);

  const showVideo = !prefersReducedMotion && !videoFailed;

  return (
    <section
      aria-label="LSL Logistics Network freight and supply chain services showcase"
      className="relative flex min-h-[480px] w-full items-center overflow-hidden bg-primary-950 sm:min-h-[560px] md:min-h-[700px]"
    >
      <img
        src={HERO_POSTER}
        alt="LSL Logistics Network global container port with cargo ships and cranes"
        width={1920}
        height={1080}
        fetchPriority="high"
        decoding="async"
        aria-hidden={showVideo}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />

      {showVideo && (
        <video
          ref={videoRef}
          key={videoSrc}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          src={videoSrc}
          poster={HERO_POSTER}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          disablePictureInPicture
          onError={() => setVideoFailed(true)}
        />
      )}

      {/* Subtle directional left-side gradient scrim for clean typography contrast while keeping the video bright and visible */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-primary-950/80 via-primary-950/45 to-primary-950/15 sm:from-primary-950/75 sm:via-primary-950/35 sm:to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary-950/50 via-transparent to-primary-950/25 sm:from-primary-950/45 sm:to-primary-950/20"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-12 pt-24 !text-[#FFFFFF] sm:pb-16 sm:pt-28 md:px-6 md:pb-20 md:pt-32">
        <h1 className="sr-only">
          LSL Logistics Network — Freight Forwarding and Integrated Supply Chain Services
        </h1>

        <div className="max-w-xl lg:max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="h-[2px] w-8 shrink-0 bg-[#5EEAD4]" aria-hidden="true" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] !text-[#5EEAD4] sm:text-xs sm:tracking-[0.24em]">
              LOGISTICS SERVICES
            </p>
          </div>

          <div className="mt-4 grid md:mt-5">
            {HERO_SCENES.map((scene, index) => {
              const isActive = index === activeSceneIndex;
              return (
                <div
                  key={scene.id}
                  aria-hidden={!isActive}
                  className={`col-start-1 row-start-1 min-w-0 ${
                    isActive ? "pointer-events-auto" : "pointer-events-none"
                  }`}
                >
                  <h2
                    className={`break-words font-heading text-[1.75rem] font-bold leading-[1.15] tracking-tight !text-[#FFFFFF] drop-shadow-[0_2px_18px_rgba(4,12,30,0.55)] transition-all motion-reduce:transform-none motion-reduce:transition-none sm:text-4xl sm:leading-[1.1] md:text-5xl lg:text-[3.4rem] ${
                      isActive
                        ? "translate-y-0 opacity-100 duration-700 ease-out"
                        : "-translate-y-1.5 opacity-0 duration-500 ease-in"
                    }`}
                  >
                    {scene.title}
                  </h2>

                  <div
                    aria-hidden="true"
                    className={`mt-4 h-[2px] w-14 bg-[#5EEAD4] transition-all motion-reduce:transform-none motion-reduce:transition-none md:mt-5 ${
                      isActive
                        ? "scale-x-100 opacity-100 delay-100 duration-700 ease-out origin-left"
                        : "scale-x-0 opacity-0 duration-500 ease-in origin-left"
                    }`}
                  />

                  <p
                    className={`mt-4 max-w-lg text-sm font-normal leading-relaxed !text-[#FFFFFF] drop-shadow-[0_1px_12px_rgba(4,12,30,0.6)] transition-all motion-reduce:transform-none motion-reduce:transition-none sm:text-base md:mt-5 md:text-lg md:leading-relaxed ${
                      isActive
                        ? "translate-y-0 opacity-100 delay-150 duration-700 ease-out"
                        : "translate-y-3 opacity-0 duration-500 ease-in"
                    }`}
                  >
                    {scene.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}