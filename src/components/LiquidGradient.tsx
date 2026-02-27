"use client";

import { useRef, useEffect, useState } from "react";
import * as THREE from "three";

// ── GLSL Shaders ──────────────────────────────────────────────────────────────
const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    vUv = uv;
  }
`;

const FRAGMENT_SHADER = `
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform vec3 uColor3;
  uniform vec3 uColor4;
  uniform vec3 uColor5;
  uniform vec3 uColor6;
  uniform float uSpeed;
  uniform float uIntensity;
  uniform sampler2D uTouchTexture;
  uniform float uGrainIntensity;
  uniform vec3 uDarkNavy;
  uniform float uGradientSize;
  uniform float uGradientCount;
  uniform float uColor1Weight;
  uniform float uColor2Weight;

  varying vec2 vUv;
  #define PI 3.14159265359

  float grain(vec2 uv, float time) {
    vec2 g = uv * uResolution * 0.5;
    return fract(sin(dot(g + time, vec2(12.9898, 78.233))) * 43758.5453) * 2.0 - 1.0;
  }

  vec3 getGradientColor(vec2 uv, float time) {
    float r = uGradientSize;
    vec2 c1  = vec2(0.5 + sin(time*uSpeed*0.40)*0.40, 0.5 + cos(time*uSpeed*0.50)*0.40);
    vec2 c2  = vec2(0.5 + cos(time*uSpeed*0.60)*0.50, 0.5 + sin(time*uSpeed*0.45)*0.50);
    vec2 c3  = vec2(0.5 + sin(time*uSpeed*0.35)*0.45, 0.5 + cos(time*uSpeed*0.55)*0.45);
    vec2 c4  = vec2(0.5 + cos(time*uSpeed*0.50)*0.40, 0.5 + sin(time*uSpeed*0.40)*0.40);
    vec2 c5  = vec2(0.5 + sin(time*uSpeed*0.70)*0.35, 0.5 + cos(time*uSpeed*0.60)*0.35);
    vec2 c6  = vec2(0.5 + cos(time*uSpeed*0.45)*0.50, 0.5 + sin(time*uSpeed*0.65)*0.50);
    vec2 c7  = vec2(0.5 + sin(time*uSpeed*0.55)*0.38, 0.5 + cos(time*uSpeed*0.48)*0.42);
    vec2 c8  = vec2(0.5 + cos(time*uSpeed*0.65)*0.36, 0.5 + sin(time*uSpeed*0.52)*0.44);
    vec2 c9  = vec2(0.5 + sin(time*uSpeed*0.42)*0.41, 0.5 + cos(time*uSpeed*0.58)*0.39);
    vec2 c10 = vec2(0.5 + cos(time*uSpeed*0.48)*0.37, 0.5 + sin(time*uSpeed*0.62)*0.43);
    vec2 c11 = vec2(0.5 + sin(time*uSpeed*0.68)*0.33, 0.5 + cos(time*uSpeed*0.44)*0.46);
    vec2 c12 = vec2(0.5 + cos(time*uSpeed*0.38)*0.39, 0.5 + sin(time*uSpeed*0.56)*0.41);

    float i1  = 1.0 - smoothstep(0.0, r, length(uv - c1));
    float i2  = 1.0 - smoothstep(0.0, r, length(uv - c2));
    float i3  = 1.0 - smoothstep(0.0, r, length(uv - c3));
    float i4  = 1.0 - smoothstep(0.0, r, length(uv - c4));
    float i5  = 1.0 - smoothstep(0.0, r, length(uv - c5));
    float i6  = 1.0 - smoothstep(0.0, r, length(uv - c6));
    float i7  = 1.0 - smoothstep(0.0, r, length(uv - c7));
    float i8  = 1.0 - smoothstep(0.0, r, length(uv - c8));
    float i9  = 1.0 - smoothstep(0.0, r, length(uv - c9));
    float i10 = 1.0 - smoothstep(0.0, r, length(uv - c10));
    float i11 = 1.0 - smoothstep(0.0, r, length(uv - c11));
    float i12 = 1.0 - smoothstep(0.0, r, length(uv - c12));

    vec2 rv1 = uv - 0.5;
    float a1 = time * uSpeed * 0.15;
    rv1 = vec2(rv1.x*cos(a1) - rv1.y*sin(a1), rv1.x*sin(a1) + rv1.y*cos(a1)) + 0.5;

    vec2 rv2 = uv - 0.5;
    float a2 = -time * uSpeed * 0.12;
    rv2 = vec2(rv2.x*cos(a2) - rv2.y*sin(a2), rv2.x*sin(a2) + rv2.y*cos(a2)) + 0.5;

    float ri1 = 1.0 - smoothstep(0.0, 0.8, length(rv1 - 0.5));
    float ri2 = 1.0 - smoothstep(0.0, 0.8, length(rv2 - 0.5));

    vec3 col = vec3(0.0);
    col += uColor1 * i1  * (0.55 + 0.45*sin(time*uSpeed*1.0)) * uColor1Weight;
    col += uColor2 * i2  * (0.55 + 0.45*cos(time*uSpeed*1.2)) * uColor2Weight;
    col += uColor3 * i3  * (0.55 + 0.45*sin(time*uSpeed*0.8)) * uColor1Weight;
    col += uColor4 * i4  * (0.55 + 0.45*cos(time*uSpeed*1.3)) * uColor2Weight;
    col += uColor5 * i5  * (0.55 + 0.45*sin(time*uSpeed*1.1)) * uColor1Weight;
    col += uColor6 * i6  * (0.55 + 0.45*cos(time*uSpeed*0.9)) * uColor2Weight;

    if (uGradientCount > 6.0) {
      col += uColor1 * i7  * (0.55 + 0.45*sin(time*uSpeed*1.4)) * uColor1Weight;
      col += uColor2 * i8  * (0.55 + 0.45*cos(time*uSpeed*1.5)) * uColor2Weight;
      col += uColor3 * i9  * (0.55 + 0.45*sin(time*uSpeed*1.6)) * uColor1Weight;
      col += uColor4 * i10 * (0.55 + 0.45*cos(time*uSpeed*1.7)) * uColor2Weight;
    }
    if (uGradientCount > 10.0) {
      col += uColor5 * i11 * (0.55 + 0.45*sin(time*uSpeed*1.8)) * uColor1Weight;
      col += uColor6 * i12 * (0.55 + 0.45*cos(time*uSpeed*1.9)) * uColor2Weight;
    }

    col += mix(uColor1, uColor3, ri1) * 0.45 * uColor1Weight;
    col += mix(uColor2, uColor4, ri2) * 0.40 * uColor2Weight;

    col = clamp(col, 0.0, 1.0) * uIntensity;
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(lum), col, 1.35);
    col = pow(col, vec3(0.92));

    float b1 = length(col);
    col = mix(uDarkNavy, col, max(b1 * 1.2, 0.15));

    float bmax = length(col);
    if (bmax > 1.0) col *= 1.0 / bmax;
    return col;
  }

  void main() {
    vec2 uv = vUv;

    vec4 tt = texture2D(uTouchTexture, uv);
    float vx = -(tt.r * 2.0 - 1.0);
    float vy = -(tt.g * 2.0 - 1.0);
    float ti = tt.b;
    uv.x += vx * 0.8 * ti;
    uv.y += vy * 0.8 * ti;

    float dist = length(uv - 0.5);
    uv += vec2(
      sin(dist * 20.0 - uTime * 3.0) * 0.04 * ti +
      sin(dist * 15.0 - uTime * 2.0) * 0.03 * ti
    );

    vec3 col = getGradientColor(uv, uTime);
    col += grain(uv, uTime) * uGrainIntensity;

    float ts = uTime * 0.5;
    col.r += sin(ts) * 0.02;
    col.g += cos(ts * 1.4) * 0.02;
    col.b += sin(ts * 1.2) * 0.02;

    float b2 = length(col);
    col = mix(uDarkNavy, col, max(b2 * 1.2, 0.15));
    col = clamp(col, 0.0, 1.0);
    float bmax2 = length(col);
    if (bmax2 > 1.0) col *= 1.0 / bmax2;

    gl_FragColor = vec4(col, 1.0);
  }
`;

// ── TouchTexture ──────────────────────────────────────────────────────────────
interface TrailPoint {
  x: number; y: number; age: number; force: number; vx: number; vy: number;
}

class TouchTexture {
  private size = 64;
  private maxAge = 64;
  private radius: number;
  private speed: number;
  private trail: TrailPoint[] = [];
  private last: { x: number; y: number } | null = null;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  texture: THREE.Texture;

  constructor() {
    this.radius = 0.25 * this.size;
    this.speed = 1 / this.maxAge;
    this.canvas = document.createElement("canvas");
    this.canvas.width = this.canvas.height = this.size;
    this.ctx = this.canvas.getContext("2d")!;
    this.ctx.fillStyle = "black";
    this.ctx.fillRect(0, 0, this.size, this.size);
    this.texture = new THREE.Texture(this.canvas);
  }

  addTouch(pt: { x: number; y: number }) {
    let force = 0, vx = 0, vy = 0;
    const last = this.last;
    if (last) {
      const dx = pt.x - last.x, dy = pt.y - last.y;
      if (dx === 0 && dy === 0) return;
      const d = Math.sqrt(dx * dx + dy * dy);
      vx = dx / d; vy = dy / d;
      force = Math.min((dx * dx + dy * dy) * 20000, 2.0);
    }
    this.last = { x: pt.x, y: pt.y };
    this.trail.push({ x: pt.x, y: pt.y, age: 0, force, vx, vy });
  }

  update() {
    this.ctx.fillStyle = "black";
    this.ctx.fillRect(0, 0, this.size, this.size);
    for (let i = this.trail.length - 1; i >= 0; i--) {
      const p = this.trail[i];
      const f = p.force * this.speed * (1 - p.age / this.maxAge);
      p.x += p.vx * f; p.y += p.vy * f; p.age++;
      if (p.age > this.maxAge) { this.trail.splice(i, 1); continue; }
      const pos = { x: p.x * this.size, y: (1 - p.y) * this.size };
      let intensity = p.age < this.maxAge * 0.3
        ? Math.sin((p.age / (this.maxAge * 0.3)) * (Math.PI / 2))
        : -(1 - (p.age - this.maxAge * 0.3) / (this.maxAge * 0.7)) * ((1 - (p.age - this.maxAge * 0.3) / (this.maxAge * 0.7)) - 2);
      intensity *= p.force;
      const color = `${((p.vx + 1) / 2) * 255},${((p.vy + 1) / 2) * 255},${intensity * 255}`;
      const offset = this.size * 5;
      this.ctx.shadowOffsetX = offset; this.ctx.shadowOffsetY = offset;
      this.ctx.shadowBlur = this.radius; this.ctx.shadowColor = `rgba(${color},${0.2 * intensity})`;
      this.ctx.beginPath(); this.ctx.fillStyle = "rgba(255,0,0,1)";
      this.ctx.arc(pos.x - offset, pos.y - offset, this.radius, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.texture.needsUpdate = true;
  }

  dispose() { this.texture.dispose(); }
}

// ── GradientBackground ────────────────────────────────────────────────────────
interface SceneManagerLike {
  scene: THREE.Scene;
  getViewSize: () => { width: number; height: number };
}

class GradientBackground {
  private sm: SceneManagerLike;
  private mesh: THREE.Mesh | null = null;
  uniforms: { [key: string]: THREE.IUniform };

  constructor(sm: SceneManagerLike) {
    this.sm = sm;
    this.uniforms = {
      uTime:          { value: 0 },
      uResolution:    { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uColor1:        { value: new THREE.Vector3(0.945, 0.353, 0.133) },
      uColor2:        { value: new THREE.Vector3(0.039, 0.055, 0.153) },
      uColor3:        { value: new THREE.Vector3(0.945, 0.353, 0.133) },
      uColor4:        { value: new THREE.Vector3(0.039, 0.055, 0.153) },
      uColor5:        { value: new THREE.Vector3(0.945, 0.353, 0.133) },
      uColor6:        { value: new THREE.Vector3(0.039, 0.055, 0.153) },
      uSpeed:         { value: 1.2 },
      uIntensity:     { value: 1.8 },
      uTouchTexture:  { value: null },
      uGrainIntensity:{ value: 0.08 },
      uDarkNavy:      { value: new THREE.Vector3(0.039, 0.055, 0.153) },
      uGradientSize:  { value: 1.0 },
      uGradientCount: { value: 6.0 },
      uColor1Weight:  { value: 1.0 },
      uColor2Weight:  { value: 1.0 },
    };
  }

  init() {
    const vs = this.sm.getViewSize();
    const geo = new THREE.PlaneGeometry(vs.width, vs.height, 1, 1);
    const mat = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.sm.scene.add(this.mesh);
  }

  update(delta: number) {
    (this.uniforms.uTime.value as number) += delta;
  }

  onResize(w: number, h: number) {
    const vs = this.sm.getViewSize();
    if (this.mesh) {
      this.mesh.geometry.dispose();
      this.mesh.geometry = new THREE.PlaneGeometry(vs.width, vs.height, 1, 1);
    }
    (this.uniforms.uResolution.value as THREE.Vector2).set(w, h);
  }

  dispose() {
    if (this.mesh) {
      this.mesh.geometry.dispose();
      (this.mesh.material as THREE.Material).dispose();
    }
  }
}

// ── Color Schemes ─────────────────────────────────────────────────────────────
type V3 = [number, number, number];
interface ColorScheme {
  colors: [V3, V3, V3, V3, V3, V3];
  bg: number;
  darkNavy: V3;
  gradientSize: number;
  gradientCount: number;
  speed: number;
  w1: number;
  w2: number;
}

const SCHEMES: Record<number, ColorScheme> = {
  1: {
    colors: [[0.945,0.353,0.133],[0.039,0.055,0.153],[0.945,0.353,0.133],[0.039,0.055,0.153],[0.945,0.353,0.133],[0.039,0.055,0.153]],
    bg: 0x0a0e27, darkNavy: [0.039,0.055,0.153],
    gradientSize: 0.45, gradientCount: 12, speed: 1.5, w1: 0.5, w2: 1.8,
  },
  2: {
    colors: [[1.0,0.424,0.314],[0.251,0.878,0.816],[1.0,0.424,0.314],[0.251,0.878,0.816],[1.0,0.424,0.314],[0.251,0.878,0.816]],
    bg: 0x0a0e27, darkNavy: [0.039,0.055,0.153],
    gradientSize: 1.0, gradientCount: 6, speed: 1.2, w1: 1.0, w2: 1.0,
  },
  3: {
    colors: [[0.945,0.353,0.133],[0.039,0.055,0.153],[0.251,0.878,0.816],[0.945,0.353,0.133],[0.039,0.055,0.153],[0.251,0.878,0.816]],
    bg: 0x0a0e27, darkNavy: [0.039,0.055,0.153],
    gradientSize: 0.45, gradientCount: 12, speed: 1.5, w1: 0.5, w2: 1.8,
  },
  4: {
    colors: [[0.949,0.4,0.2],[0.176,0.42,0.427],[0.82,0.686,0.612],[0.949,0.4,0.2],[0.176,0.42,0.427],[0.82,0.686,0.612]],
    bg: 0xffffff, darkNavy: [0,0,0],
    gradientSize: 1.0, gradientCount: 6, speed: 1.2, w1: 1.0, w2: 1.0,
  },
  5: {
    colors: [[0.945,0.353,0.133],[0.0,0.259,0.22],[0.945,0.353,0.133],[0,0,0],[0.945,0.353,0.133],[0,0,0]],
    bg: 0x0a0e27, darkNavy: [0.039,0.055,0.153],
    gradientSize: 0.45, gradientCount: 12, speed: 1.5, w1: 0.5, w2: 1.8,
  },
};

// ── GradientApp (Three.js engine) ─────────────────────────────────────────────
class GradientApp implements SceneManagerLike {
  scene: THREE.Scene;
  private renderer: THREE.WebGLRenderer;
  private camera: THREE.PerspectiveCamera;
  private clock: THREE.Clock;
  private touchTexture: TouchTexture;
  private background: GradientBackground;
  private animating = true;
  private container: HTMLElement;
  private boundResize: () => void;
  private boundMouseMove: (e: MouseEvent) => void;
  private boundTouchMove: (e: TouchEvent) => void;

  constructor(container: HTMLElement) {
    this.container = container;
    const w = container.offsetWidth, h = container.offsetHeight;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", alpha: false, stencil: false, depth: false });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 10000);
    this.camera.position.z = 50;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0e27);

    this.clock = new THREE.Clock();
    this.touchTexture = new TouchTexture();
    this.background = new GradientBackground(this);
    this.background.uniforms.uTouchTexture.value = this.touchTexture.texture;
    this.background.init();
    this.setColorScheme(1);

    this.boundResize = this.onResize.bind(this);
    this.boundMouseMove = this.onMouseMove.bind(this);
    this.boundTouchMove = this.onTouchMove.bind(this);
    window.addEventListener("resize", this.boundResize);
    container.addEventListener("mousemove", this.boundMouseMove);
    container.addEventListener("touchmove", this.boundTouchMove, { passive: true });

    this.tick();
  }

  getViewSize() {
    const h = Math.abs(this.camera.position.z * Math.tan((this.camera.fov * Math.PI) / 180 / 2) * 2);
    return { width: h * this.camera.aspect, height: h };
  }

  private onMouseMove(e: MouseEvent) {
    const r = this.container.getBoundingClientRect();
    this.touchTexture.addTouch({ x: (e.clientX - r.left) / r.width, y: 1 - (e.clientY - r.top) / r.height });
  }

  private onTouchMove(e: TouchEvent) {
    const t = e.touches[0];
    const r = this.container.getBoundingClientRect();
    this.touchTexture.addTouch({ x: (t.clientX - r.left) / r.width, y: 1 - (t.clientY - r.top) / r.height });
  }

  private onResize() {
    const w = this.container.offsetWidth, h = this.container.offsetHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.background.onResize(w, h);
  }

  private tick() {
    if (!this.animating) return;
    const delta = Math.min(this.clock.getDelta(), 0.1);
    this.touchTexture.update();
    this.background.update(delta);
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(() => this.tick());
  }

  setColorScheme(id: number) {
    const s = SCHEMES[id];
    if (!s) return;
    const u = this.background.uniforms;
    const keys = ["uColor1","uColor2","uColor3","uColor4","uColor5","uColor6"] as const;
    keys.forEach((k, i) => (u[k].value as THREE.Vector3).set(...s.colors[i]));
    this.scene.background = new THREE.Color(s.bg);
    (u.uDarkNavy.value as THREE.Vector3).set(...s.darkNavy);
    u.uGradientSize.value  = s.gradientSize;
    u.uGradientCount.value = s.gradientCount;
    u.uSpeed.value         = s.speed;
    u.uColor1Weight.value  = s.w1;
    u.uColor2Weight.value  = s.w2;
  }

  dispose() {
    this.animating = false;
    window.removeEventListener("resize", this.boundResize);
    this.container.removeEventListener("mousemove", this.boundMouseMove);
    this.container.removeEventListener("touchmove", this.boundTouchMove);
    this.background.dispose();
    this.touchTexture.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

// ── React Component ───────────────────────────────────────────────────────────
export default function LiquidGradient() {
  const containerRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<GradientApp | null>(null);
  const [activeScheme, setActiveScheme] = useState(1);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const app = new GradientApp(el);
    appRef.current = app;
    return () => { app.dispose(); appRef.current = null; };
  }, []);

  const handleScheme = (id: number) => {
    setActiveScheme(id);
    appRef.current?.setColorScheme(id);
  };

  return (
    <section className="relative h-screen overflow-hidden">
      {/* Three.js canvas target */}
      <div ref={containerRef} className="absolute inset-0" />

      {/* Title */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-10">
        <h2
          style={{
            fontFamily: '"Syne", "Inter", sans-serif',
            fontSize: "clamp(3.5rem, 9vw, 9rem)",
            fontWeight: 700,
            letterSpacing: "-0.02em",
            lineHeight: 1,
            color: "white",
            whiteSpace: "nowrap",
          }}
        >
          Liquid Gradient
        </h2>
      </div>

      {/* Scheme buttons – top-right */}
      <div className="absolute top-8 right-8 z-20 flex gap-3">
        {([1, 2, 3, 4, 5] as const).map((id) => (
          <button
            key={id}
            onClick={() => handleScheme(id)}
            className="transition-all duration-300"
            style={{
              height: 48,
              padding: "0 1.25rem",
              background: activeScheme === id ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.10)",
              border: `1px solid ${activeScheme === id ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.3)"}`,
              borderRadius: 24,
              color: "white",
              fontFamily: '"Syne", "Inter", sans-serif',
              fontSize: "0.75rem",
              fontWeight: 500,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              cursor: "pointer",
              backdropFilter: "blur(10px)",
            }}
          >
            {id}
          </button>
        ))}
      </div>

      {/* Footer link */}
      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 text-center"
        style={{
          fontFamily: '"Syne", "Inter", sans-serif',
          fontSize: "clamp(0.875rem, 1.5vw, 1.125rem)",
          fontWeight: 500,
          letterSpacing: "0.05em",
          textTransform: "uppercase",
        }}
      >
        <a
          href="https://madebybeings.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-white opacity-70 hover:opacity-100 transition-opacity duration-300"
        >
          Made By Beings
        </a>
      </div>
    </section>
  );
}
