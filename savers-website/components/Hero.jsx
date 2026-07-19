"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

function easeOutCubic(x) {
  return 1 - Math.pow(1 - x, 3);
}

function randomBranchDir(parentDir, spread) {
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.random() * spread;
  const local = new THREE.Vector3(
    Math.sin(phi) * Math.cos(theta),
    Math.cos(phi),
    Math.sin(phi) * Math.sin(theta)
  );
  const up = parentDir.clone().normalize();
  const arbitrary =
    Math.abs(up.y) < 0.99 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const tangent = new THREE.Vector3().crossVectors(arbitrary, up).normalize();
  const bitangent = new THREE.Vector3().crossVectors(up, tangent).normalize();
  const result = new THREE.Vector3()
    .addScaledVector(tangent, local.x)
    .addScaledVector(up, local.y)
    .addScaledVector(bitangent, local.z)
    .normalize();
  result.lerp(new THREE.Vector3(0, 1, 0), 0.12).normalize();
  return result;
}

function buildTree(maxDepth = 5) {
  const branches = [];
  const leaves = [];
  const queue = [
    {
      start: new THREE.Vector3(0, -0.4, 0),
      dir: new THREE.Vector3(0, 1, 0),
      length: 1.55,
      radius: 0.13,
      depth: 0,
    },
  ];

  while (queue.length) {
    const node = queue.shift();
    const end = node.start.clone().addScaledVector(node.dir, node.length);
    const branchIndex = branches.length;
    branches.push({
      start: node.start,
      end,
      radius: node.radius,
      depth: node.depth,
    });

    if (node.depth >= maxDepth) {
      leaves.push({ position: end, branchIndex });
      continue;
    }

    let numChildren = 2;
    if (node.depth <= 1 && Math.random() < 0.4) numChildren = 3;
    const spread = 0.4 + node.depth * 0.06;

    for (let i = 0; i < numChildren; i++) {
      const childDir = randomBranchDir(node.dir, spread);
      queue.push({
        start: end.clone(),
        dir: childDir,
        length: node.length * 0.72,
        radius: node.radius * 0.66,
        depth: node.depth + 1,
      });
    }

    if (node.depth >= 3 && Math.random() < 0.45) {
      leaves.push({ position: end, branchIndex });
    }
  }

  return { branches, leaves };
}

export default function Hero() {
  const wrapRef = useRef(null);
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    const wrap = wrapRef.current;
    if (!mount || !wrap) return;

    let width = mount.clientWidth;
    let height = mount.clientHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b1f17, 0.05);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.8, 4.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    if ("outputColorSpace" in renderer) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }
    mount.appendChild(renderer.domElement);

    // ---------- Lighting ----------
    const hemi = new THREE.HemisphereLight(0x2e5a3c, 0x07130d, 1.0);
    scene.add(hemi);

    const sun = new THREE.PointLight(0xf2d48a, 3.2, 22, 2);
    sun.position.set(2.2, 5.5, 3);
    scene.add(sun);

    const fill = new THREE.PointLight(0x3e6b4f, 1.2, 18, 2);
    fill.position.set(-3, 1.5, -2);
    scene.add(fill);

    const ambient = new THREE.AmbientLight(0x14311f, 0.5);
    scene.add(ambient);

    // ---------- Tree ----------
    const treeGroup = new THREE.Group();
    scene.add(treeGroup);

    const { branches, leaves } = buildTree(5);
    const maxDepth = branches.reduce((m, b) => Math.max(m, b.depth), 0);
    const materialCache = new Map();
    const barkColor = new THREE.Color("#4a3323");
    const mossColor = new THREE.Color("#3e6b4f");

    function materialForDepth(depth) {
      const key = depth;
      if (materialCache.has(key)) return materialCache.get(key);
      const t = depth / Math.max(1, maxDepth);
      const color = barkColor.clone().lerp(mossColor, t);
      const mat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.85,
        metalness: 0.05,
      });
      materialCache.set(key, mat);
      return mat;
    }

    const branchMeshes = branches.map((b) => {
      const dirVec = new THREE.Vector3().subVectors(b.end, b.start);
      const length = dirVec.length();
      const geometry = new THREE.CylinderGeometry(
        b.radius * 0.72,
        b.radius,
        length,
        6,
        1
      );
      geometry.translate(0, length / 2, 0);
      const mesh = new THREE.Mesh(geometry, materialForDepth(b.depth));
      mesh.position.copy(b.start);
      mesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        dirVec.clone().normalize()
      );
      mesh.scale.set(0.4, 0.001, 0.4);
      treeGroup.add(mesh);
      return { mesh, depth: b.depth, growth: 0 };
    });

    const leafGeometry = new THREE.IcosahedronGeometry(0.15, 0);
    const leafMaterial = new THREE.MeshStandardMaterial({
      color: "#e8b84b",
      emissive: "#e8b84b",
      emissiveIntensity: 1.1,
      roughness: 0.4,
    });
    const leafMeshes = leaves.map((l) => {
      const mesh = new THREE.Mesh(leafGeometry, leafMaterial);
      mesh.position.copy(l.position);
      mesh.scale.setScalar(0.001);
      treeGroup.add(mesh);
      return { mesh, branchIndex: l.branchIndex, phase: Math.random() * Math.PI * 2 };
    });

    // ---------- Fireflies ----------
    const particleCount = 220;
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const r = 1.2 + Math.random() * 3.2;
      const theta = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = Math.random() * 6 - 1;
      positions[i * 3 + 2] = Math.sin(theta) * r * 0.6 - 1;
      speeds[i] = 0.15 + Math.random() * 0.25;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.045,
      color: 0xe8b84b,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // ---------- Ground disc ----------
    const groundGeo = new THREE.CircleGeometry(3.4, 48);
    const groundMat = new THREE.MeshStandardMaterial({
      color: "#0f2618",
      roughness: 1,
      transparent: true,
      opacity: 0.6,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.42;
    scene.add(ground);

    // ---------- Scroll / interaction state ----------
    let targetProgress = 0;
    let currentProgress = 0;
    let mouseX = 0;
    let mouseY = 0;

    function computeProgress() {
      const rect = wrap.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      if (total <= 0) return 0;
      const scrolled = -rect.top;
      return Math.min(1, Math.max(0, scrolled / total));
    }

    function onScroll() {
      targetProgress = computeProgress();
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    function onMouseMove(e) {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    }
    window.addEventListener("mousemove", onMouseMove);

    function onResize() {
      width = mount.clientWidth;
      height = mount.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }
    window.addEventListener("resize", onResize);

    // ---------- Animation loop ----------
    const clock = new THREE.Clock();
    let rafId;

    function animate() {
      rafId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const time = clock.getElapsedTime();

      currentProgress += (targetProgress - currentProgress) * 0.08;
      const eased = easeOutCubic(currentProgress);
      const revealIndex = eased * branchMeshes.length * 1.08;

      for (let i = 0; i < branchMeshes.length; i++) {
        const b = branchMeshes[i];
        const targetGrowth = Math.min(1, Math.max(0, revealIndex - i));
        b.growth += (targetGrowth - b.growth) * 0.18;
        const g = Math.max(0.001, b.growth);
        b.mesh.scale.set(0.35 + g * 0.65, g, 0.35 + g * 0.65);
      }

      for (let i = 0; i < leafMeshes.length; i++) {
        const l = leafMeshes[i];
        const parentGrowth = branchMeshes[l.branchIndex]
          ? branchMeshes[l.branchIndex].growth
          : 0;
        const pulse = parentGrowth > 0.85 ? 1 + Math.sin(time * 2 + l.phase) * 0.12 : 1;
        const s = Math.max(0.001, parentGrowth) * pulse;
        l.mesh.scale.setScalar(s * 0.9);
      }

      // fireflies drift upward and wrap
      const posAttr = particleGeo.attributes.position;
      for (let i = 0; i < particleCount; i++) {
        let y = posAttr.array[i * 3 + 1];
        y += speeds[i] * delta;
        if (y > 5.2) y = -1.2;
        posAttr.array[i * 3 + 1] = y;
      }
      posAttr.needsUpdate = true;
      particles.rotation.y = time * 0.02;

      treeGroup.rotation.y = Math.sin(time * 0.06) * 0.06 + mouseX * 0.1;

      camera.position.y = 0.5 + eased * 3.6 + mouseY * 0.05;
      camera.position.z = 4.4 - eased * 1.3;
      camera.position.x = mouseX * 0.25;
      camera.lookAt(0, 0.6 + eased * 2.6, 0);

      sun.position.x = 2.2 + Math.sin(time * 0.15) * 0.4;

      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      branchMeshes.forEach((b) => b.mesh.geometry.dispose());
      leafGeometry.dispose();
      leafMaterial.dispose();
      materialCache.forEach((m) => m.dispose());
      particleGeo.dispose();
      particleMat.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section id="home" className="hero-pin-wrap" ref={wrapRef}>
      <div className="hero-sticky">
        <div className="hero-canvas" ref={mountRef} />
        <div className="hero-overlay">
          <div className="container-savers">
            <span className="eyebrow">استودیوی دیجیتال Savers</span>
            <h1 className="hero-title">
              ایده‌ی شما را <em className="accent">مثل یک درخت</em>
              <br />
              از دل طبیعت می‌رویانیم
            </h1>
            <p className="hero-sub">
              وب‌سایت، اپلیکیشن، فیلم‌برداری، ادیت تصویر و ویدیو، سئو و دیجیتال
              مارکتینگ؛ هر شاخه یک خدمت، همه از یک ریشه‌ی مشترک: رشد کسب‌وکار شما.
            </p>
            <div className="hero-cta-row">
              <a href="#contact" className="btn-sprout">
                شروع همکاری
              </a>
              <a href="#services" className="btn-ghost">
                مشاهده خدمات
              </a>
            </div>
          </div>
        </div>
        <div className="hero-scroll-hint">
          <span>اسکرول کنید</span>
          <div className="scroll-stick" />
        </div>
      </div>
    </section>
  );
}
