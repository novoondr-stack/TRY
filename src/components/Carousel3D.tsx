"use client";

import { useRef, useEffect, useCallback } from "react";

const IMAGES = [
  "https://images.pexels.com/photos/206395/pexels-photo-206395.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500",
  "https://images.pexels.com/photos/1391498/pexels-photo-1391498.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500",
  "https://images.pexels.com/photos/1382731/pexels-photo-1382731.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500",
  "https://images.pexels.com/photos/1758144/pexels-photo-1758144.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500",
  "https://images.pexels.com/photos/1382734/pexels-photo-1382734.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500",
  "https://images.pexels.com/photos/1462636/pexels-photo-1462636.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500",
  "https://images.pexels.com/photos/139829/pexels-photo-139829.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500",
];

const IMG_W = 120;
const IMG_H = 170;
const INIT_RADIUS = 240;
const ROTATE_SPEED = -60; // seconds per 360°, negative = counter-clockwise

export default function Carousel3D() {
  const sectionRef  = useRef<HTMLElement>(null);
  const dragRef     = useRef<HTMLDivElement>(null);
  const spinRef     = useRef<HTMLDivElement>(null);
  const imgRefs     = useRef<(HTMLImageElement | null)[]>(Array(IMAGES.length).fill(null));
  const timerRef    = useRef<ReturnType<typeof setInterval> | null>(null);
  const radiusRef   = useRef(INIT_RADIUS);
  const stateRef    = useRef({ sX: 0, sY: 0, desX: 0, desY: 0, tX: 0, tY: 10 });

  // ── Position images in 3-D circle ──────────────────────────────────────────
  const init = useCallback((delay?: number) => {
    const imgs = imgRefs.current;
    const count = imgs.filter(Boolean).length;
    const r = radiusRef.current;
    imgs.forEach((img, i) => {
      if (!img) return;
      img.style.transform  = `rotateY(${i * (360 / count)}deg) translateZ(${r}px)`;
      // Fast transition for zoom, slow stagger for intro
      img.style.transition = delay === 0 ? "transform 0.4s ease-out" : "transform 1s";
      img.style.transitionDelay =
        delay !== undefined ? `${delay}s` : `${(count - i) / 4}s`;
    });
  }, []);

  // ── Apply drag rotation to outer wrapper ───────────────────────────────────
  const applyTransform = useCallback(() => {
    const s = stateRef.current;
    s.tY = Math.max(0, Math.min(180, s.tY));
    if (dragRef.current) {
      dragRef.current.style.transform =
        `rotateX(${-s.tY}deg) rotateY(${s.tX}deg)`;
    }
  }, []);

  const playSpin = useCallback((run: boolean) => {
    if (spinRef.current)
      spinRef.current.style.animationPlayState = run ? "running" : "paused";
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const spin    = spinRef.current;
    if (!section || !spin) return;

    // Start auto-rotation
    const anim = ROTATE_SPEED > 0 ? "c3d-spin" : "c3d-spinRevert";
    spin.style.animation = `${anim} ${Math.abs(ROTATE_SPEED)}s infinite linear`;

    // Staggered intro
    const t0 = setTimeout(() => init(), 1000);

    // ── Pointer drag ──────────────────────────────────────────────────────────
    const onDown = (e: PointerEvent) => {
      if (timerRef.current) clearInterval(timerRef.current);
      const s = stateRef.current;
      s.sX = e.clientX;
      s.sY = e.clientY;

      const onMove = (ev: PointerEvent) => {
        const dx = ev.clientX - s.sX;
        const dy = ev.clientY - s.sY;
        s.desX = dx; s.desY = dy;
        s.tX += dx * 0.1;
        s.tY += dy * 0.1;
        applyTransform();
        s.sX = ev.clientX;
        s.sY = ev.clientY;
      };

      const onUp = () => {
        timerRef.current = setInterval(() => {
          s.desX *= 0.95;
          s.desY *= 0.95;
          s.tX += s.desX * 0.1;
          s.tY += s.desY * 0.1;
          applyTransform();
          playSpin(false);
          if (Math.abs(s.desX) < 0.5 && Math.abs(s.desY) < 0.5) {
            clearInterval(timerRef.current!);
            playSpin(true);
          }
        }, 17);
        section.removeEventListener("pointermove", onMove);
        section.removeEventListener("pointerup",   onUp);
      };

      section.addEventListener("pointermove", onMove);
      section.addEventListener("pointerup",   onUp);
    };

    // ── Scroll-wheel zoom ─────────────────────────────────────────────────────
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();   // stop page from scrolling
      e.stopPropagation();  // stop Lenis from intercepting
      const d = e.deltaY > 0 ? -14 : 14;
      radiusRef.current = Math.max(80, Math.min(450, radiusRef.current + d));
      init(0); // immediate — no delay, fast transition
    };

    section.addEventListener("pointerdown", onDown);
    // non-passive so stopPropagation works; also stops Lenis smooth scroll here
    section.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      clearTimeout(t0);
      if (timerRef.current) clearInterval(timerRef.current);
      section.removeEventListener("pointerdown", onDown);
      section.removeEventListener("wheel",       onWheel, { passive: false } as EventListenerOptions);
    };
  }, [init, applyTransform, playSpin]);

  return (
    <section
      ref={sectionRef}
      className="relative h-screen overflow-hidden bg-[#111] flex touch-none select-none"
      style={{ perspective: "1000px", transformStyle: "preserve-3d", zIndex: 1 }}
    >
      {/* ── Keyframes + image styles ─────────────────────────────────────────── */}
      <style>{`
        @keyframes c3d-spin       { from{transform:rotateY(0deg)}   to{transform:rotateY(360deg)}  }
        @keyframes c3d-spinRevert { from{transform:rotateY(360deg)} to{transform:rotateY(0deg)}    }
        .c3d-img {
          position: absolute; left: 0; top: 0;
          width: 100%; height: 100%;
          object-fit: cover;
          transform-style: preserve-3d;
          box-shadow: 0 0 8px #fff;
          -webkit-box-reflect: below 10px linear-gradient(transparent, transparent, #0005);
          cursor: grab;
          user-select: none;
          -webkit-user-drag: none;
        }
        .c3d-img:hover {
          box-shadow: 0 0 15px #fffd;
          -webkit-box-reflect: below 10px linear-gradient(transparent, transparent, #0007);
        }
        .c3d-img:active { cursor: grabbing; }
      `}</style>

      {/* ── Drag wrapper ─────────────────────────────────────────────────────── */}
      <div
        ref={dragRef}
        style={{
          position:       "relative",
          display:        "flex",
          margin:         "auto",
          transformStyle: "preserve-3d",
        }}
      >
        {/* ── Spin container ─────────────────────────────────────────────────── */}
        <div
          ref={spinRef}
          style={{
            position:       "relative",
            display:        "flex",
            margin:         "auto",
            transformStyle: "preserve-3d",
            width:  IMG_W,
            height: IMG_H,
          }}
        >
          {IMAGES.map((src, i) => (
            <img
              key={i}
              ref={(el) => { imgRefs.current[i] = el; }}
              src={src}
              alt={`slide-${i + 1}`}
              className="c3d-img"
              draggable={false}
            />
          ))}

          {/* Ground label */}
          <p
            style={{
              fontFamily:    "Serif",
              position:      "absolute",
              top:           "100%",
              left:          "50%",
              transform:     "translate(-50%, -50%) rotateX(90deg)",
              color:         "#fff",
              whiteSpace:    "nowrap",
              fontSize:      "0.95rem",
              letterSpacing: "0.12em",
              opacity:       0.75,
            }}
          >
            3D Carousel
          </p>
        </div>

        {/* ── Ground glow ────────────────────────────────────────────────────── */}
        <div
          style={{
            width:         INIT_RADIUS * 3,
            height:        INIT_RADIUS * 3,
            position:      "absolute",
            top:           "100%",
            left:          "50%",
            transform:     "translate(-50%, -50%) rotateX(90deg)",
            background:    "radial-gradient(farthest-side at center, rgba(200,200,200,0.18), transparent)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* ── Hint ─────────────────────────────────────────────────────────────── */}
      <p
        className="absolute bottom-8 left-1/2 -translate-x-1/2 pointer-events-none"
        style={{
          fontFamily:    '"Inter", sans-serif',
          fontSize:      "0.6rem",
          letterSpacing: "0.45em",
          textTransform: "uppercase",
          color:         "rgba(255,255,255,0.2)",
        }}
      >
        Drag · Scroll to zoom
      </p>
    </section>
  );
}
