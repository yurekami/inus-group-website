"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { LAND_MASK, LAND_W, LAND_H } from "../data/land-mask";

export interface GlobeCity {
  id: string;
  label: string;
  lat: number;
  lng: number;
}

// Routes drawn between the cities, by city id.
const ROUTES: [string, string][] = [
  ["seoul", "irvine"],
  ["seoul", "singapore"],
  ["seoul", "raleigh"],
  ["irvine", "raleigh"],
  ["singapore", "irvine"],
];

const DEG = Math.PI / 180;

function toVec3(lat: number, lng: number, radius = 1) {
  const phi = (90 - lat) * DEG;
  const theta = (lng + 180) * DEG;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

// Evenly spaced points on a sphere, kept only where the mask says land.
function landPoints(samples = 26000) {
  const raw = atob(LAND_MASK);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const out: number[] = [];
  for (let i = 0; i < samples; i++) {
    const y = 1 - (i / (samples - 1)) * 2;
    const lat = Math.asin(y) / DEG;
    let lng = ((i * golden) / DEG) % 360;
    if (lng > 180) lng -= 360;
    const row = Math.min(LAND_H - 1, Math.floor(((90 - lat) / 180) * LAND_H));
    const col = Math.min(LAND_W - 1, Math.floor(((lng + 180) / 360) * LAND_W));
    const bit = row * LAND_W + col;
    if ((raw.charCodeAt(bit >> 3) >> (bit & 7)) & 1) out.push(lat, lng);
  }
  return out;
}

// Rotation about Y that brings a longitude to face the camera (+z).
const faceLng = (lng: number) => (-lng - 90) * DEG;

export default function Globe({ cities }: { cities: GlobeCity[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      wrap.classList.add("globe-fallback");
      return;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const pixelRatio = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
    camera.position.set(0, 0, 4.5);

    const tilt = new THREE.Group();
    const spin = new THREE.Group();
    tilt.add(spin);
    scene.add(tilt);
    tilt.rotation.x = 0.36;
    spin.rotation.y = faceLng(150);

    const uniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uScale: { value: 1 },
    };

    // --- Solid core: hides the far side and carries a faint rim of light
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.995, 64, 64),
      new THREE.ShaderMaterial({
        vertexShader: /* glsl */ `
          varying vec3 vNormal;
          varying vec3 vView;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vView = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec3 vNormal;
          varying vec3 vView;
          void main() {
            float rim = pow(1.0 - max(dot(vNormal, vView), 0.0), 3.2);
            vec3 base = vec3(0.004, 0.008, 0.018);
            vec3 glow = vec3(0.10, 0.24, 0.52) * rim;
            gl_FragColor = vec4(base + glow, 1.0);
          }
        `,
      })
    );
    spin.add(core);

    // --- Atmosphere halo
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(1.16, 64, 64),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: /* glsl */ `
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec3 vNormal;
          void main() {
            float i = pow(max(0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 3.0);
            gl_FragColor = vec4(0.22, 0.47, 1.0, 1.0) * i * 0.75;
          }
        `,
      })
    );
    scene.add(halo);

    // --- Land, as dots
    const landDots = landPoints();
    const count = landDots.length / 2;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const v = toVec3(landDots[i * 2], landDots[i * 2 + 1]);
      positions.set([v.x, v.y, v.z], i * 3);
      seeds[i] = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    }
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    dotGeo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    const dots = new THREE.Points(
      dotGeo,
      new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: /* glsl */ `
          attribute float aSeed;
          uniform float uTime;
          uniform float uPixelRatio;
          uniform float uScale;
          varying float vFacing;
          varying float vTwinkle;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vec3 n = normalize(normalMatrix * normalize(position));
            vFacing = dot(n, normalize(-mv.xyz));
            vTwinkle = 0.72 + 0.28 * sin(uTime * 1.3 + aSeed * 40.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = 13.0 * uScale * uPixelRatio / -mv.z;
          }
        `,
        fragmentShader: /* glsl */ `
          varying float vFacing;
          varying float vTwinkle;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float disc = 1.0 - smoothstep(0.32, 0.5, d);
            float edge = smoothstep(0.0, 0.45, vFacing);
            vec3 color = mix(vec3(0.42, 0.62, 1.0), vec3(1.0), edge);
            gl_FragColor = vec4(color, disc * edge * vTwinkle * 0.9);
          }
        `,
      })
    );
    spin.add(dots);

    // --- Cities and the routes between them
    const cityPos = new Map(cities.map((c) => [c.id, toVec3(c.lat, c.lng)]));
    const disposables: { dispose: () => void }[] = [];

    const routeMat = (offset: number, speed: number) =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: uniforms.uTime,
          uOffset: { value: offset },
          uSpeed: { value: speed },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: /* glsl */ `
          varying float vT;
          void main() {
            vT = uv.x;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uOffset;
          uniform float uSpeed;
          varying float vT;
          void main() {
            float head = fract(uTime * uSpeed + uOffset);
            float d = head - vT;
            float trail = d > 0.0 ? exp(-d * 9.0) : 0.0;
            float ends = smoothstep(0.0, 0.04, vT) * smoothstep(1.0, 0.96, vT);
            vec3 color = mix(vec3(0.30, 0.55, 1.0), vec3(1.0), trail);
            gl_FragColor = vec4(color, (0.16 + trail * 0.95) * ends);
          }
        `,
      });

    ROUTES.forEach(([from, to], i) => {
      const a = cityPos.get(from);
      const b = cityPos.get(to);
      if (!a || !b) return;
      const angle = a.angleTo(b);
      const lift = 0.1 + angle * 0.16;
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= 72; s++) {
        const t = s / 72;
        // spherical interpolation, lifted off the surface mid-route
        const p = new THREE.Vector3()
          .copy(a)
          .multiplyScalar(Math.sin((1 - t) * angle) / Math.sin(angle))
          .addScaledVector(b, Math.sin(t * angle) / Math.sin(angle));
        pts.push(p.multiplyScalar(1 + lift * Math.sin(Math.PI * t)));
      }
      const geo = new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(pts),
        96,
        0.0032,
        6,
        false
      );
      const mat = routeMat(i * 0.23, 0.11 + (i % 3) * 0.02);
      spin.add(new THREE.Mesh(geo, mat));
      disposables.push(geo, mat);
    });

    const markerGeo = new THREE.SphereGeometry(0.012, 16, 16);
    const markerMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const ringGeo = new THREE.RingGeometry(0.02, 0.024, 48);
    const rings: THREE.Mesh[] = [];
    cityPos.forEach((p) => {
      const m = new THREE.Mesh(markerGeo, markerMat);
      m.position.copy(p).multiplyScalar(1.002);
      spin.add(m);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x9cc2ff,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(p).multiplyScalar(1.003);
      ring.lookAt(p.clone().multiplyScalar(2));
      spin.add(ring);
      rings.push(ring);
      disposables.push(ringMat);
    });

    // --- Sizing
    let width = 0;
    let height = 0;
    const resize = () => {
      width = wrap.clientWidth;
      height = wrap.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      // keep the whole globe in frame on narrow canvases
      camera.position.z = camera.aspect < 1 ? 4.5 / camera.aspect : 4.5;
      camera.updateProjectionMatrix();
      uniforms.uScale.value = height / 900;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    // --- Pointer parallax
    const target = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 0.3;
      target.y = (e.clientY / window.innerHeight - 0.5) * 0.18;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    // --- Labels follow their city and fade out behind the globe
    const world = new THREE.Vector3();
    const normal = new THREE.Vector3();
    const toCam = new THREE.Vector3();
    const placeLabels = () => {
      cities.forEach((c) => {
        const el = labelRefs.current[c.id];
        const p = cityPos.get(c.id);
        if (!el || !p) return;
        world.copy(p).applyMatrix4(spin.matrixWorld);
        normal.copy(world).normalize();
        toCam.copy(camera.position).sub(world).normalize();
        const facing = normal.dot(toCam);
        world.project(camera);
        const x = (world.x * 0.5 + 0.5) * width;
        const y = (-world.y * 0.5 + 0.5) * height;
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        el.style.opacity = String(
          Math.max(0, Math.min(1, (facing - 0.12) * 5))
        );
      });
    };

    const clock = new THREE.Clock();
    let raf = 0;
    let visible = true;
    const frame = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      uniforms.uTime.value += dt;
      if (!reduceMotion) {
        spin.rotation.y += dt * 0.045;
        tilt.rotation.x += (0.36 + target.y - tilt.rotation.x) * 0.04;
        tilt.rotation.y += (target.x - tilt.rotation.y) * 0.04;
        const pulse = (uniforms.uTime.value * 0.5) % 1;
        rings.forEach((r, i) => {
          const p = (pulse + i * 0.25) % 1;
          r.scale.setScalar(1 + p * 2.6);
          (r.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - p);
        });
      }
      scene.updateMatrixWorld();
      placeLabels();
      renderer.render(scene, camera);
      if (!reduceMotion && visible) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([entry]) => {
      const now = entry.isIntersecting;
      if (now && !visible && !reduceMotion) {
        visible = true;
        clock.getDelta();
        raf = requestAnimationFrame(frame);
      }
      visible = now;
    });
    io.observe(wrap);

    if (reduceMotion) {
      uniforms.uTime.value = 2.4;
      const still = new ResizeObserver(() => frame());
      still.observe(wrap);
      disposables.push({ dispose: () => still.disconnect() });
    }
    frame();
    wrap.classList.add("globe-ready");

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      disposables.forEach((d) => d.dispose());
      [core, halo].forEach((m) => {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      });
      dotGeo.dispose();
      (dots.material as THREE.Material).dispose();
      markerGeo.dispose();
      markerMat.dispose();
      ringGeo.dispose();
      renderer.dispose();
    };
    // City coordinates are fixed; labels re-render through React.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={wrapRef} className="globe" aria-hidden="true">
      <canvas ref={canvasRef} className="globe-canvas" />
      {cities.map((c) => (
        <span
          key={c.id}
          ref={(el) => {
            labelRefs.current[c.id] = el;
          }}
          className="globe-label"
        >
          {c.label}
        </span>
      ))}
    </div>
  );
}
