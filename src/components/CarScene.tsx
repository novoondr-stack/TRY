"use client";

import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// ── Three.js engine ────────────────────────────────────────────────────────────
class CarApp {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private animating = true;
  private boundResize: () => void;

  constructor(
    container: HTMLElement,
    onProgress: (pct: number) => void,
    onLoaded: () => void,
    onError: () => void
  ) {
    this.container = container;
    const w = container.offsetWidth;
    const h = container.offsetHeight;

    // ── Renderer ──────────────────────────────────────────────────────────────
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    // Ensure canvas always fills the container
    const cvs = this.renderer.domElement;
    cvs.style.position = "absolute";
    cvs.style.inset = "0";
    cvs.style.width = "100%";
    cvs.style.height = "100%";
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    container.appendChild(this.renderer.domElement);

    // ── Scene ─────────────────────────────────────────────────────────────────
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000000);
    this.scene.fog = new THREE.FogExp2(0x000000, 0.028);

    // PBR environment (reflections only — background stays black)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // ── Camera ────────────────────────────────────────────────────────────────
    this.camera = new THREE.PerspectiveCamera(45, w / h, 0.01, 500);
    this.camera.position.set(7, 3.5, 11);

    // ── Controls ──────────────────────────────────────────────────────────────
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 2.5;
    this.controls.maxDistance = 28;
    this.controls.maxPolarAngle = Math.PI * 0.48;
    this.controls.target.set(0, 0.8, 0);
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.55;
    this.controls.update();

    // ── Lights ────────────────────────────────────────────────────────────────
    // Key light — hard white from above-right
    const key = new THREE.DirectionalLight(0xffffff, 3.5);
    key.position.set(8, 18, 8);
    key.castShadow = true;
    key.shadow.bias = -0.005;
    key.shadow.mapSize.setScalar(2048);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 60;
    const sc = key.shadow.camera as THREE.OrthographicCamera;
    sc.left = sc.bottom = -14;
    sc.right = sc.top = 14;
    this.scene.add(key);

    // Fill — cool blue from left-back
    const fill = new THREE.DirectionalLight(0x4488ff, 1.8);
    fill.position.set(-12, 6, -12);
    this.scene.add(fill);

    // Rim — warm amber from behind
    const rim = new THREE.DirectionalLight(0xff8833, 2.2);
    rim.position.set(0, 5, -16);
    this.scene.add(rim);

    // Hemisphere (sky/ground bounce)
    this.scene.add(new THREE.HemisphereLight(0x334466, 0x111111, 0.8));

    // ── Floor ─────────────────────────────────────────────────────────────────
    const floorGeo = new THREE.CircleGeometry(16, 80).rotateX(-Math.PI * 0.5);

    const floor = new THREE.Mesh(
      floorGeo,
      new THREE.MeshStandardMaterial({ color: 0x080808, metalness: 0.6, roughness: 0.45 })
    );
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Soft shadow catcher on top of floor
    const shadowCatcher = new THREE.Mesh(
      new THREE.CircleGeometry(16, 80).rotateX(-Math.PI * 0.5),
      new THREE.ShadowMaterial({ opacity: 0.4 })
    );
    shadowCatcher.position.y = 0.01;
    shadowCatcher.receiveShadow = true;
    this.scene.add(shadowCatcher);

    // Subtle grid
    const grid = new THREE.GridHelper(32, 32, 0x1c1c1c, 0x161616);
    (grid.material as THREE.Material).opacity = 0.55;
    (grid.material as THREE.Material).transparent = true;
    grid.position.y = 0.015;
    this.scene.add(grid);

    // ── Load car ──────────────────────────────────────────────────────────────
    const loader = new GLTFLoader();
    loader.load(
      "https://cdn.jsdelivr.net/npm/three@0.183.1/examples/models/gltf/ferrari.glb",
      (gltf) => {
        const car = gltf.scene;
        car.position.y = 0;

        car.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh)) return;
          obj.castShadow = true;
          obj.receiveShadow = true;
          if (obj.material instanceof THREE.MeshStandardMaterial) {
            obj.material.envMapIntensity = 2.2;
          }
        });

        // Auto-fit camera
        const box = new THREE.Box3().setFromObject(car);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);

        this.controls.target.copy(center);
        this.camera.position.set(
          center.x + maxDim * 1.75,
          center.y + maxDim * 0.55,
          center.z + maxDim * 1.75
        );
        this.controls.update();
        this.scene.add(car);
        onLoaded();
      },
      (xhr) => {
        if (xhr.total > 0) onProgress(Math.round((xhr.loaded / xhr.total) * 100));
      },
      () => onError()
    );

    // ── Resize ────────────────────────────────────────────────────────────────
    this.boundResize = () => {
      const nw = container.offsetWidth;
      const nh = container.offsetHeight;
      this.camera.aspect = nw / nh;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", this.boundResize);

    // ── Animate ───────────────────────────────────────────────────────────────
    const tick = () => {
      if (!this.animating) return;
      requestAnimationFrame(tick);
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    };
    tick();
  }

  dispose() {
    this.animating = false;
    window.removeEventListener("resize", this.boundResize);
    this.controls.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

// ── React component ────────────────────────────────────────────────────────────
type LoadState = "loading" | "loaded" | "error";

export default function CarScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const app = new CarApp(
      el,
      (pct) => setProgress(pct),
      () => setLoadState("loaded"),
      () => setLoadState("error")
    );

    return () => app.dispose();
  }, []);

  return (
    <section className="relative h-screen overflow-hidden bg-black isolate" style={{ zIndex: 1 }}>
      {/* Three.js canvas */}
      <div ref={containerRef} className="absolute inset-0" />

      {/* Loading overlay */}
      {loadState === "loading" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none">
          <div className="relative w-52 h-px bg-zinc-800 overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 bg-zinc-400 transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p
            className="mt-5 text-zinc-600 text-[0.6rem] tracking-[0.45em] uppercase"
            style={{ fontFamily: '"Inter", sans-serif' }}
          >
            {progress > 0 ? `${progress} %` : "Loading"}
          </p>
        </div>
      )}

      {/* Error state */}
      {loadState === "error" && (
        <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
          <p
            className="text-zinc-700 text-sm tracking-widest uppercase"
            style={{ fontFamily: '"Inter", sans-serif' }}
          >
            Model unavailable
          </p>
        </div>
      )}

      {/* UI when loaded */}
      {loadState === "loaded" && (
        <>
          <div className="absolute top-8 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
            <p
              className="text-white/15 text-[0.6rem] tracking-[0.5em] uppercase"
              style={{ fontFamily: '"Inter", sans-serif' }}
            >
              Ferrari · Three.js
            </p>
          </div>
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
            <p
              className="text-white/20 text-[0.6rem] tracking-[0.4em] uppercase text-center"
              style={{ fontFamily: '"Inter", sans-serif' }}
            >
              Drag · Scroll · Shift+drag pan
            </p>
          </div>
        </>
      )}
    </section>
  );
}
