"use client";

import Image from "next/image";
import { memo, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import { useLenis } from "lenis/react";
import { ChevronLeft, ChevronRight, Clapperboard, Images, Layers, Volume2, VolumeX, X } from "lucide-react";
import { galleryPosts, galleryReels, type GalleryPost, type GalleryReel } from "@/lib/gallery";

type Tab = "reels" | "posts";
type Viewer = { kind: "reel"; index: number } | { kind: "post"; index: number; slide: number } | null;

const ease = [0.16, 1, 0.3, 1] as const;

export default function GallerySection() {
  const [tab, setTab] = useState<Tab>("reels");
  const [viewer, setViewer] = useState<Viewer>(null);
  const lenis = useLenis();
  const openReel = useCallback((index: number) => setViewer({ kind: "reel", index }), []);

  useEffect(() => {
    if (!viewer) return;
    lenis?.stop();
    return () => {
      lenis?.start();
    };
  }, [viewer, lenis]);

  const tabs: { id: Tab; label: string; count: number; icon: typeof Clapperboard }[] = [
    { id: "reels", label: "Reels", count: galleryReels.length, icon: Clapperboard },
    { id: "posts", label: "Posts", count: galleryPosts.length, icon: Images }
  ];

  return (
    <section id="gallery" className="relative overflow-hidden px-5 py-20 sm:px-8 lg:px-12">
      <motion.div
        initial={{ opacity: 0, y: 34 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease }}
        className="mx-auto mb-10 max-w-3xl text-center"
      >
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.35em] text-cyan-200 light:text-blue-700">Gallery</p>
        <h2 className="font-display text-4xl font-bold leading-tight text-balance sm:text-6xl">Reels and posts we&apos;ve made for our clients.</h2>
        <p className="mt-5 text-base leading-8 text-white/62 light:text-slate-700 sm:text-lg">
          Short-form video, campaign creatives and festive content, shot, edited and designed by Vision Organisation.
        </p>
      </motion.div>

      <div className="mb-10 flex justify-center">
        <div role="tablist" aria-label="Gallery type" className="inline-flex rounded-full border border-white/10 bg-white/[.06] p-1 light:border-slate-200 light:bg-white">
          {tabs.map((item) => {
            const selected = tab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={selected}
                aria-controls={`gallery-${item.id}`}
                onClick={() => setTab(item.id)}
                className={`relative inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                  selected ? "text-slate-950 light:text-white" : "text-white/65 hover:text-white light:text-slate-600 light:hover:text-slate-950"
                }`}
              >
                {selected && (
                  <motion.span layoutId="gallery-tab-pill" className="absolute inset-0 rounded-full bg-white light:bg-slate-950" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                )}
                <item.icon className="relative h-4 w-4" />
                <span className="relative">{item.label}</span>
                <span className={`relative rounded-full px-2 py-0.5 text-[11px] ${selected ? "bg-slate-950/10 light:bg-white/15" : "bg-white/10 light:bg-slate-100"}`}>{item.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {tab === "reels" ? (
          <motion.div key="reels" id="gallery-reels" role="tabpanel" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.35, ease }}>
            <ReelsCarousel paused={viewer !== null} onOpen={openReel} />
          </motion.div>
        ) : (
          <motion.div key="posts" id="gallery-posts" role="tabpanel" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.35, ease }}>
            <PostsGrid onOpen={(index) => setViewer({ kind: "post", index, slide: 0 })} />
          </motion.div>
        )}
      </AnimatePresence>

      <GalleryViewer viewer={viewer} setViewer={setViewer} />
    </section>
  );
}

type SliderMetrics = { viewport: number; card: number; gap: number };

// Side reels shrink to this size, so the centre one clearly leads.
const SIDE_SCALE = 0.74;

function useSliderMetrics(ref: React.RefObject<HTMLDivElement | null>) {
  const [metrics, setMetrics] = useState<SliderMetrics>({ viewport: 1200, card: 300, gap: 22 });
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const update = () => {
      const width = node.clientWidth;
      const card = width < 640 ? Math.round(Math.min(width * 0.66, 270)) : width < 1024 ? 280 : 310;
      const gap = width < 640 ? 12 : width < 1024 ? 18 : 24;
      setMetrics({ viewport: width, card, gap });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
  return metrics;
}

// Low-end devices (few cores, little memory, data saver) and reduced-motion users get a lighter slider:
// no 3D tilt, no ambient light, and neighbouring reels are not preloaded.
const noopSubscribe = () => () => undefined;
function useLiteMode() {
  const reducedMotion = useReducedMotion();
  const lowEnd = useSyncExternalStore(
    noopSubscribe,
    () => {
      const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
      return (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4 || Boolean(nav.connection?.saveData);
    },
    () => false
  );
  return lowEnd || Boolean(reducedMotion);
}

const snapSpring = { type: "spring", stiffness: 240, damping: 28, mass: 0.9 } as const;

// Signed distance (in slides) from position p to slide i on a loop of n slides, in [-n/2, n/2).
function loopOffset(i: number, p: number, n: number) {
  return ((((i - p + n / 2) % n) + n) % n) - n / 2;
}

function mod(i: number, n: number) {
  return ((i % n) + n) % n;
}

// Horizontal centre of a slide that sits `offset` slides away, keeping gaps even although side reels are smaller.
function slideX(offset: number, card: number, gap: number) {
  const side = card * SIDE_SCALE;
  const first = card / 2 + gap + side / 2;
  const a = Math.abs(offset);
  const distance = a <= 1 ? a * first : first + (a - 1) * (side + gap);
  return Math.sign(offset) * distance;
}

// The slider opens on the second reel (The Look Book salon), the strongest showcase piece.
const DEFAULT_REEL = 1;

// Movement below this many pixels is a tap, not a drag, so a slightly shaky click still selects a reel.
const DRAG_THRESHOLD = 10;

function ReelsCarousel({ paused, onOpen }: { paused: boolean; onOpen: (index: number) => void }) {
  const count = galleryReels.length;
  // The reel the slider has come to rest on. It only changes when a slide finishes, so videos are never
  // mounted, rewound or started mid-motion, and React does not re-render while reels are moving.
  const [settled, setSettled] = useState(DEFAULT_REEL);
  const [muted, setMuted] = useState(true);
  const [inView, setInView] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const dragged = useRef(false);
  const panStart = useRef(0);
  const metrics = useSliderMetrics(viewportRef);
  const lite = useLiteMode();
  const step = metrics.card * SIDE_SCALE + metrics.gap;
  const cardHeight = Math.round((metrics.card * 16) / 9);

  // Continuous slider position in slides (unbounded); slide i is centred when position = i (mod count).
  const position = useMotionValue(DEFAULT_REEL);

  // The reel the slider is heading to. Gestures count from here, so quick repeated taps and swipes never skip or reverse.
  const targetRef = useRef(DEFAULT_REEL);

  const snapTo = useCallback(
    (target: number) => {
      const next = Math.round(target);
      targetRef.current = next;
      animate(position, next, { ...snapSpring, onComplete: () => setSettled(mod(next, count)) });
    },
    [position, count]
  );
  const go = useCallback((delta: number) => snapTo(targetRef.current + delta), [snapTo]);
  const goTo = useCallback(
    (index: number) => {
      const current = targetRef.current;
      snapTo(current + loopOffset(index, current, count));
    },
    [snapTo, count]
  );

  const onSelect = useCallback(
    (index: number) => {
      if (dragged.current) return;
      if (index === mod(targetRef.current, count)) onOpen(index);
      else goTo(index);
    },
    [count, goTo, onOpen]
  );

  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    } else if (event.key === "Enter") {
      onOpen(mod(targetRef.current, count));
    }
  };

  const nearby = (index: number) => Math.abs(loopOffset(index, settled, count)) <= 1;

  return (
    <div>
      {/* Full-bleed: cancel the section's side padding so the strip runs edge to edge. */}
      <motion.div
        ref={viewportRef}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label="Client reels"
        onKeyDown={onKeyDown}
        onPointerDownCapture={() => {
          dragging.current = false;
          dragged.current = false;
        }}
        onPan={(_, info) => {
          if (!dragging.current) {
            if (Math.abs(info.offset.x) < DRAG_THRESHOLD) return;
            // A real drag starts: take over from any running slide, without a jump.
            dragging.current = true;
            dragged.current = true;
            position.stop();
            panStart.current = position.get() + info.offset.x / step;
          }
          position.set(panStart.current - info.offset.x / step);
        }}
        onPanEnd={(_, info) => {
          // A tap: leave any running slide alone and let the click select the reel.
          if (!dragging.current) return;
          dragging.current = false;
          // Project where a flick would land, then settle on the nearest reel.
          const projected = position.get() - (info.velocity.x * 0.2) / step;
          let target = Math.round(projected);
          const start = targetRef.current;
          if (target === start && Math.abs(info.offset.x) > step * 0.2) {
            target += info.offset.x < 0 ? 1 : -1;
          }
          // One reel per swipe on phones (like a reels feed); a strong flick can travel up to three on desktop.
          const maxJump = metrics.viewport < 640 ? 1 : 3;
          snapTo(Math.max(start - maxJump, Math.min(start + maxJump, target)));
        }}
        style={{ height: cardHeight + 70, touchAction: "pan-y", perspective: lite ? undefined : 1400, overflowX: "clip", overflowY: "visible" }}
        className="relative -mx-5 cursor-grab select-none outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-300/60 sm:-mx-8 lg:-mx-12"
      >
        {/* Ambient light: the centred reel's colours spill softly behind the strip. All stay mounted; hidden ones cost nothing. */}
        {!lite && galleryReels.map((reel, index) => <AmbientGlow key={reel.id} reel={reel} index={index} count={count} position={position} />)}

        {galleryReels.map((reel, index) => (
          <ReelSlide
            key={reel.id}
            reel={reel}
            index={index}
            count={count}
            position={position}
            metrics={metrics}
            height={cardHeight}
            lite={lite}
            isActive={index === settled}
            preload={!lite && nearby(index)}
            playing={index === settled && inView && !paused}
            muted={muted}
            setMuted={setMuted}
            onSelect={onSelect}
          />
        ))}

        {/* Side arrows. Pointer presses stop here so they never start a drag. */}
        {([-1, 1] as const).map((dir) => (
          <button
            key={dir}
            onPointerDownCapture={(event) => event.stopPropagation()}
            onClick={() => go(dir)}
            aria-label={dir < 0 ? "Previous reel" : "Next reel"}
            style={{ top: 40 + cardHeight / 2 }}
            className={`absolute z-[150] grid h-11 w-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-white/15 bg-black/50 text-white transition hover:scale-105 hover:bg-black/70 light:border-slate-200 light:bg-white light:text-slate-800 light:shadow-[0_8px_24px_-8px_rgba(15,23,42,.35)] light:hover:bg-slate-50 sm:h-12 sm:w-12 ${
              dir < 0 ? "left-3 sm:left-6 lg:left-10" : "right-3 sm:right-6 lg:right-10"
            }`}
          >
            {dir < 0 ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          </button>
        ))}

        <ReelDots position={position} count={count} top={40 + cardHeight + 18} onSelect={goTo} />
      </motion.div>
    </div>
  );
}

// Dots follow the live position on their own, so only they re-render while the slider moves.
function ReelDots({ position, count, top, onSelect }: { position: MotionValue<number>; count: number; top: number; onSelect: (index: number) => void }) {
  const [current, setCurrent] = useState(() => mod(Math.round(position.get()), count));
  useMotionValueEvent(position, "change", (value) => {
    const next = mod(Math.round(value), count);
    setCurrent((previous) => (previous === next ? previous : next));
  });
  return (
    <div onPointerDownCapture={(event) => event.stopPropagation()} style={{ top }} className="absolute left-1/2 z-[150] flex -translate-x-1/2 items-center gap-1.5">
      {galleryReels.map((reel, index) => (
        <button
          key={reel.id}
          onClick={() => onSelect(index)}
          aria-label={`Show reel ${index + 1}`}
          aria-current={index === current}
          className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${index === current ? "w-6 bg-cyan-300 light:bg-blue-600" : "w-1.5 bg-white/30 hover:bg-white/60 light:bg-slate-300 light:hover:bg-slate-400"}`}
        />
      ))}
    </div>
  );
}

const glowMask = "radial-gradient(ellipse 48% 46% at 50% 50%, black 20%, transparent 100%)";

const AmbientGlow = memo(function AmbientGlow({ reel, index, count, position }: { reel: GalleryReel; index: number; count: number; position: MotionValue<number> }) {
  // Fully visible when centred, fading out as it slides away, so colours cross-fade while dragging.
  const opacity = useTransform(position, (p) => Math.max(0, 1 - Math.abs(loopOffset(index, p, count))));
  return (
    <motion.div aria-hidden style={{ opacity }} className="pointer-events-none absolute inset-0">
      <Image
        src={reel.poster.replace(".webp", "-glow.webp")}
        alt=""
        fill
        sizes="100vw"
        className="scale-110 object-cover opacity-45 light:opacity-55"
        style={{ maskImage: glowMask, WebkitMaskImage: glowMask }}
      />
    </motion.div>
  );
});

// Memoised: while the slider moves only motion values change, so reels never re-render mid-slide.
const ReelSlide = memo(function ReelSlide({
  reel,
  index,
  count,
  position,
  metrics,
  height,
  lite,
  isActive,
  preload,
  playing,
  muted,
  setMuted,
  onSelect
}: {
  reel: GalleryReel;
  index: number;
  count: number;
  position: MotionValue<number>;
  metrics: SliderMetrics;
  height: number;
  lite: boolean;
  isActive: boolean;
  preload: boolean;
  playing: boolean;
  muted: boolean;
  setMuted: (value: boolean) => void;
  onSelect: (index: number) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const { viewport, card, gap } = metrics;

  // Everything follows the live slider position, so reels respond 1:1 while dragging.
  const offset = useTransform(position, (p) => loopOffset(index, p, count));
  const x = useTransform(offset, (o) => viewport / 2 - card / 2 + slideX(o, card, gap));
  const nearness = useTransform(offset, (o) => Math.min(Math.abs(o), 1));
  const scale = useTransform(nearness, (d) => 1 - d * (1 - SIDE_SCALE));
  const rotateY = useTransform(offset, (o) => (lite ? 0 : -Math.max(-1, Math.min(1, o)) * 16));
  const y = useTransform(nearness, (d) => (lite ? 0 : d * 10));
  const zIndex = useTransform(offset, (o) => 100 - Math.round(Math.abs(o) * 10));
  const dim = useTransform(offset, (o) => {
    const a = Math.min(Math.abs(o), 2);
    return a <= 1 ? a * 0.62 : 0.62 + (a - 1) * 0.22;
  });
  const glow = useTransform(nearness, (d) => Math.max(0, 1 - d * 2.2));

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = muted;
    video.volume = 1;
  }, [muted, isActive]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing) {
      video.play().catch(() => {
        // Autoplay with sound can be blocked; fall back to muted.
        video.muted = true;
        setMuted(true);
        video.play().catch(() => undefined);
      });
    } else {
      video.pause();
    }
  }, [playing, setMuted]);

  // A reel that leaves the centre rewinds, so it starts cleanly from frame one next time.
  useEffect(() => {
    const video = videoRef.current;
    if (video && !isActive && video.currentTime > 0) video.currentTime = 0;
  }, [isActive]);

  // Playback progress line, written straight to the DOM so it never re-renders React.
  const onTimeUpdate = () => {
    const video = videoRef.current;
    const bar = progressRef.current;
    if (video && bar && video.duration) bar.style.transform = `scaleX(${video.currentTime / video.duration})`;
  };

  // Toggle sound inside the click itself: mobile browsers only allow unmuting during a user gesture.
  const toggleSound = (event: React.MouseEvent) => {
    event.stopPropagation();
    const next = !muted;
    const video = videoRef.current;
    if (video) {
      video.muted = next;
      video.volume = 1;
      if (video.paused) video.play().catch(() => undefined);
    }
    setMuted(next);
  };

  const showVideo = ready && isActive;

  return (
    <motion.div className="absolute left-0 top-10 will-change-transform" style={{ width: card, height, x, y, scale, rotateY, zIndex }}>
      {/* Glow sits on its own layer; only its opacity changes. */}
      <motion.div
        aria-hidden
        style={{ opacity: glow }}
        className="pointer-events-none absolute -inset-px rounded-[22px] shadow-[0_0_0_2px_rgba(103,232,249,.95),0_0_40px_2px_rgba(34,211,238,.45),0_30px_80px_-20px_rgba(34,211,238,.55)] light:shadow-[0_0_0_3px_rgba(37,99,235,1),0_0_0_9px_rgba(37,99,235,.14),0_0_60px_6px_rgba(37,99,235,.35),0_40px_80px_-24px_rgba(30,64,175,.6)]"
      />
      <div
        role="button"
        tabIndex={-1}
        onClick={() => onSelect(index)}
        aria-label={isActive ? `Open ${reel.title}` : `Show ${reel.title}`}
        className="relative h-full w-full cursor-pointer overflow-hidden rounded-[22px] bg-slate-900 shadow-[0_24px_50px_-28px_rgba(0,0,0,.85)] light:bg-slate-200 light:shadow-[0_14px_30px_-20px_rgba(15,23,42,.45)]"
      >
        <Image src={reel.poster} alt="" fill sizes="310px" className="pointer-events-none object-cover" draggable={false} />

        {(isActive || preload) && (
          <video
            ref={videoRef}
            src={reel.src}
            poster={reel.poster}
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            controlsList="nodownload noplaybackrate"
            onPlaying={() => setReady(true)}
            onTimeUpdate={onTimeUpdate}
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-500 ease-out ${showVideo ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"}`}
          />
        )}

        {/* Reels away from the centre fade back. */}
        <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-black light:bg-slate-900" />

        {/* Soft sheen across the centred reel. */}
        <div aria-hidden className={`pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[.07] via-transparent to-transparent transition-opacity duration-500 ${isActive ? "opacity-100" : "opacity-0"}`} />

        {isActive && (
          <>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/15">
              <div ref={progressRef} className="h-full origin-left scale-x-0 bg-cyan-300 transition-transform duration-300 ease-linear light:bg-white" />
            </div>
            <button
              onClick={toggleSound}
              onPointerDownCapture={(event) => event.stopPropagation()}
              className="absolute bottom-4 right-3 grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-black/55 text-white transition hover:scale-105 hover:bg-black/75"
              aria-label={muted ? "Turn sound on" : "Mute"}
              aria-pressed={!muted}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
});

function PostsGrid({ onOpen }: { onOpen: (index: number) => void }) {
  return (
    <div className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
      {galleryPosts.map((post, index) => (
        <motion.button
          key={post.id}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.55, ease, delay: (index % 3) * 0.06 }}
          onClick={() => onOpen(index)}
          className="group relative aspect-[4/5] overflow-hidden rounded-[18px] bg-slate-900 text-left shadow-[0_20px_50px_-24px_rgba(0,0,0,.7)] outline-none ring-cyan-300/70 transition duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_2px_rgba(103,232,249,.7),0_26px_60px_-18px_rgba(34,211,238,.35)] focus-visible:ring-2 light:bg-slate-100 light:shadow-[0_14px_36px_-20px_rgba(15,23,42,.35)] light:hover:shadow-[0_0_0_2px_rgba(37,99,235,.8),0_24px_50px_-18px_rgba(37,99,235,.35)]"
          aria-label={`Open post: ${post.title}`}
        >
          <Image src={post.images[0].src} alt={post.title} fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover transition duration-500 group-hover:scale-[1.04]" />
          {post.images.length > 1 && (
            <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white">
              <Layers className="h-3 w-3" /> 1/{post.images.length}
            </span>
          )}
          <div className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pt-12 text-white opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200">{post.client}</p>
            <p className="mt-1 line-clamp-2 font-display text-sm font-semibold leading-snug sm:text-base">{post.title}</p>
          </div>
        </motion.button>
      ))}
    </div>
  );
}

function GalleryViewer({ viewer, setViewer }: { viewer: Viewer; setViewer: (viewer: Viewer) => void }) {
  const close = useCallback(() => setViewer(null), [setViewer]);

  const step = useCallback(
    (delta: number) => {
      if (!viewer) return;
      if (viewer.kind === "reel") {
        const n = galleryReels.length;
        setViewer({ kind: "reel", index: (viewer.index + delta + n) % n });
      } else {
        const n = galleryPosts.length;
        setViewer({ kind: "post", index: (viewer.index + delta + n) % n, slide: 0 });
      }
    },
    [viewer, setViewer]
  );

  const slide = useCallback(
    (delta: number) => {
      if (!viewer || viewer.kind !== "post") return;
      const total = galleryPosts[viewer.index].images.length;
      const next = viewer.slide + delta;
      if (next < 0 || next >= total) step(delta);
      else setViewer({ ...viewer, slide: next });
    },
    [viewer, setViewer, step]
  );

  useEffect(() => {
    if (!viewer) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") (viewer.kind === "post" ? slide : step)(1);
      if (event.key === "ArrowLeft") (viewer.kind === "post" ? slide : step)(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewer, close, step, slide]);

  const item: GalleryReel | GalleryPost | null = viewer ? (viewer.kind === "reel" ? galleryReels[viewer.index] : galleryPosts[viewer.index]) : null;

  return (
    <AnimatePresence>
      {viewer && item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[190] flex items-center justify-center overflow-y-auto overscroll-contain bg-black/90 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
          data-lenis-prevent
          onClick={close}
        >
          <button onClick={close} className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20" aria-label="Close viewer">
            <X className="h-5 w-5" />
          </button>
          <button
            onClick={(event) => {
              event.stopPropagation();
              step(-1);
            }}
            className="absolute left-3 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:grid"
            aria-label={viewer.kind === "reel" ? "Previous reel" : "Previous post"}
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            onClick={(event) => {
              event.stopPropagation();
              step(1);
            }}
            className="absolute right-3 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:grid"
            aria-label={viewer.kind === "reel" ? "Next reel" : "Next post"}
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          <motion.div
            key={`${viewer.kind}-${viewer.index}`}
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.35, ease }}
            onClick={(event) => event.stopPropagation()}
            className="flex w-full max-w-5xl flex-col items-center gap-6 text-white lg:flex-row lg:items-center lg:justify-center lg:gap-10"
          >
            {viewer.kind === "reel" ? (
              <video
                key={(item as GalleryReel).src}
                src={(item as GalleryReel).src}
                poster={(item as GalleryReel).poster}
                controls
                autoPlay
                playsInline
                disablePictureInPicture
                controlsList="nodownload noplaybackrate"
                onContextMenu={(event) => event.preventDefault()}
                onLoadedMetadata={(event) => {
                  event.currentTarget.muted = false;
                  event.currentTarget.volume = 1;
                }}
                className="aspect-[9/16] max-h-[78svh] w-auto max-w-full rounded-[20px] bg-black shadow-[0_0_0_1px_rgba(255,255,255,.08),0_30px_90px_rgba(0,0,0,.6)]"
              />
            ) : (
              <PostSlides post={item as GalleryPost} slideIndex={viewer.slide} onSlide={slide} />
            )}

            <div className="w-full max-w-md text-center lg:max-w-sm lg:text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-200">{item.client}</p>
              <h3 className="mt-2 font-display text-2xl font-bold leading-tight sm:text-3xl">{item.title}</h3>
              {item.caption && <p className="mt-3 text-sm leading-7 text-white/70">{item.caption}</p>}
              <div className="mt-5 flex justify-center gap-3 sm:hidden">
                <button onClick={() => step(-1)} className="grid h-11 w-11 place-items-center rounded-full bg-white/10" aria-label="Previous">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button onClick={() => step(1)} className="grid h-11 w-11 place-items-center rounded-full bg-white/10" aria-label="Next">
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function PostSlides({ post, slideIndex, onSlide }: { post: GalleryPost; slideIndex: number; onSlide: (delta: number) => void }) {
  const image = post.images[slideIndex];
  const multi = post.images.length > 1;
  return (
    <div className="relative w-full max-w-[min(30rem,calc(78svh*0.8))]">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-black shadow-[0_0_0_1px_rgba(255,255,255,.08),0_30px_90px_rgba(0,0,0,.6)]">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div key={image.src} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <Image src={image.src} alt={`${post.title}${multi ? `, slide ${slideIndex + 1}` : ""}`} fill sizes="480px" className="object-contain" priority />
          </motion.div>
        </AnimatePresence>
      </div>
      {multi && (
        <>
          <button onClick={() => onSlide(-1)} className="absolute left-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white transition hover:bg-black/70" aria-label="Previous slide">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button onClick={() => onSlide(1)} className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white transition hover:bg-black/70" aria-label="Next slide">
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {post.images.map((img, index) => (
              <span key={img.src} className={`h-1.5 rounded-full transition-all ${index === slideIndex ? "w-5 bg-white" : "w-1.5 bg-white/45"}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
