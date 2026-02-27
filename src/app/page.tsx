"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useEffect, useState } from "react";
import Lenis from "lenis";
import LiquidGradient from "@/components/LiquidGradient";
import CarScene from "@/components/CarScene";
import Carousel3D from "@/components/Carousel3D";

gsap.registerPlugin(ScrollTrigger);

const MAIN_TEXT = "SERGEY STYLE";

const BENTO = [
  {
    id: 1,
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&q=80",
    alt: "Mountain peaks",
    className: "col-span-1 row-span-2",
  },
  {
    id: 2,
    src: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=700&q=80",
    alt: "City skyline",
    className: "col-span-1 row-span-1",
  },
  {
    id: 3,
    src: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=700&q=80",
    alt: "Sunrise valley",
    className: "col-span-1 row-span-1",
  },
  {
    id: 4,
    src: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=900&q=80",
    alt: "Aerial landscape",
    className: "col-span-2 row-span-1",
  },
];

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const lettersRef = useRef<HTMLSpanElement[]>([]);
  const cursorRef = useRef<HTMLDivElement>(null);
  const [isOverText, setIsOverText] = useState(false);
  const [hasPointer, setHasPointer] = useState(false);

  const morphRef = useRef<HTMLDivElement>(null);
  const heroBoxRef = useRef<HTMLDivElement>(null);
  const bentoGridRef = useRef<HTMLDivElement>(null);
  const bentoImgRefs = useRef<HTMLDivElement[]>([]);

  // Smooth reveal stagger
  useEffect(() => {
    const letters = lettersRef.current.filter(Boolean);
    if (!letters.length) return;
    gsap.fromTo(
      letters,
      { opacity: 0, y: 80 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.05 }
    );
  }, []);

  // Custom cursor only on pointer devices
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    setHasPointer(fine);
    if (fine) document.body.classList.add("custom-cursor");
    return () => document.body.classList.remove("custom-cursor");
  }, []);

  // Custom cursor movement
  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor || !hasPointer) return;

    gsap.set(cursor, { xPercent: -50, yPercent: -50 });
    const xTo = gsap.quickTo(cursor, "x", { duration: 0.3, ease: "power2.out" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.3, ease: "power2.out" });

    const handleMouseMove = (e: MouseEvent) => { xTo(e.clientX); yTo(e.clientY); };
    const handleMouseEnter = () => setIsOverText(true);
    const handleMouseLeave = () => setIsOverText(false);

    window.addEventListener("mousemove", handleMouseMove);
    const textEl = containerRef.current;
    textEl?.addEventListener("mouseenter", handleMouseEnter);
    textEl?.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      textEl?.removeEventListener("mouseenter", handleMouseEnter);
      textEl?.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [hasPointer]);

  // Cursor scale on hover
  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;
    gsap.to(cursor, {
      width: isOverText ? 100 : 10,
      height: isOverText ? 100 : 10,
      duration: 0.4,
      ease: "power2.out",
    });
  }, [isOverText]);

  // Lenis smooth scroll + GSAP ticker
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.lagSmoothing(0);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  // Bento scroll morphing + image parallax
  useEffect(() => {
    const ctx = gsap.context(() => {
      const items = Array.from(bentoGridRef.current?.children ?? []) as HTMLElement[];

      // Set initial states
      gsap.set(items, { opacity: 0, y: 50 });
      gsap.set(heroBoxRef.current, {
        clipPath: "inset(0% 0% 0% 0% round 0px)",
      });

      // QuickSetters for high-performance parallax
      const imgSetters = bentoImgRefs.current.map((img) =>
        img ? gsap.quickSetter(img, "y", "px") : null
      );

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: morphRef.current,
          start: "top top",
          end: "+=300%",
          pin: true,
          scrub: 1.5,
          onUpdate: (self) => {
            // Shift each image at a different speed inside its overflow-hidden frame
            imgSetters.forEach((set, i) => {
              if (!set) return;
              const speed = (i + 1) * 20;
              set(-(self.progress * speed));
            });
          },
        },
      });

      tl
        // Phase 1 – hero compresses to left card
        .to(heroBoxRef.current, {
          clipPath: "inset(16px 68% 16px 16px round 16px)",
          duration: 1,
          ease: "power2.inOut",
        })
        // Phase 2 – bento items cascade in (overlaps slightly)
        .to(
          items,
          {
            opacity: 1,
            y: 0,
            stagger: 0.12,
            duration: 0.55,
            ease: "power3.out",
          },
          0.25
        );
    });

    return () => ctx.revert();
  }, []);

  return (
    <>
      <main className="flex flex-col">
        {/* ── Section 1: SERGEY STYLE ── */}
        <section className="h-screen flex items-center justify-center bg-black relative">
          <h1
            ref={containerRef}
            className="text-white text-[12vw] leading-none cursor-none select-none"
            style={{ fontFamily: '"Inter", sans-serif', letterSpacing: "-0.2em" }}
          >
            {MAIN_TEXT.split("").map((char, i) => (
              <span
                key={i}
                ref={(el) => { if (el) lettersRef.current[i] = el; }}
                className="inline-block"
              >
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
          </h1>
        </section>

        {/* ── Section 2: Pinned morph → Bento ── */}
        <div ref={morphRef} className="relative h-screen overflow-hidden bg-black">

          {/* Bento grid sits in the right 68% of the viewport */}
          <div
            ref={bentoGridRef}
            className="absolute top-4 right-4 bottom-4 grid gap-3"
            style={{
              left: "calc(32% + 4px)",
              gridTemplateColumns: "repeat(2, 1fr)",
              gridTemplateRows: "repeat(3, 1fr)",
            }}
          >
            {BENTO.map((item, i) => (
              <div
                key={item.id}
                className={`relative overflow-hidden rounded-2xl bg-zinc-900 ${item.className}`}
              >
                {/* Inner wrapper scaled up so parallax shift stays within bounds */}
                <div
                  ref={(el) => { if (el) bentoImgRefs.current[i] = el; }}
                  className="absolute inset-0"
                  style={{ transform: "scale(1.25)", transformOrigin: "center", willChange: "transform" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt={item.alt}
                    className="w-full h-full object-cover"
                    draggable={false}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Hero overlay – starts full-screen, morphs to left card via clipPath */}
          <div
            ref={heroBoxRef}
            className="absolute inset-0 bg-black z-10 flex flex-col items-center justify-center gap-4"
            style={{ clipPath: "inset(0% 0% 0% 0% round 0px)" }}
          >
            <span
              className="text-zinc-600 text-[0.65rem] tracking-[0.45em] uppercase"
              style={{ fontFamily: '"Inter", sans-serif' }}
            >
              Selected Work
            </span>
            <h2
              className="text-white leading-none"
              style={{
                fontFamily: '"Inter", sans-serif',
                fontSize: "clamp(4rem, 11vw, 13rem)",
                letterSpacing: "-0.06em",
              }}
            >
              WORK
            </h2>
          </div>
        </div>

        {/* ── Section 3: Liquid Gradient (Three.js WebGL) ── */}
        <LiquidGradient />

        {/* ── Section 4: Car Scene (Three.js) ── */}
        <CarScene />

        {/* ── Section 5: 3D CSS Carousel ── */}
        <Carousel3D />

        {/* ── Section 6: Footer ── */}
        <section className="h-32 flex items-center justify-center bg-black border-t border-zinc-900">
          <p
            className="text-zinc-700 text-[0.65rem] tracking-[0.4em] uppercase"
            style={{ fontFamily: '"Inter", sans-serif' }}
          >
            © 2025 Sergey Style
          </p>
        </section>
      </main>

      {hasPointer && (
        <div
          ref={cursorRef}
          className="fixed top-0 left-0 w-[10px] h-[10px] rounded-full bg-white pointer-events-none z-50"
          style={{ mixBlendMode: isOverText ? "difference" : "normal" }}
          aria-hidden
        />
      )}
    </>
  );
}
