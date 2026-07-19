import { buildBranches, meshBranches, clamp01 } from "./sceneUtils";

export function buildCanopyReach(THREE, { lowPower } = {}) {
  const group = new THREE.Group();
  const maxDepth = lowPower ? 3 : 4;

  const branches = buildBranches(THREE, {
    origin: new THREE.Vector3(0, -0.9, 0),
    dir0: new THREE.Vector3(0, 1, 0),
    bias: new THREE.Vector3(0, 1, 0),
    biasStrength: 0.1,
    length0: 0.95,
    radius0: 0.075,
    maxDepth,
    spreadBase: 0.62,
    spreadGrowth: 0.09,
    lengthFalloff: 0.74,
  });

  const barkColor = new THREE.Color("#4a3323");
  const mossColor = new THREE.Color("#6b9a7c");
  const matCache = new Map();
  function materialForDepth(depth, max) {
    if (matCache.has(depth)) return matCache.get(depth);
    const t = depth / Math.max(1, max);
    const mat = new THREE.MeshStandardMaterial({
      color: barkColor.clone().lerp(mossColor, t),
      roughness: 0.82,
      metalness: 0.05,
    });
    matCache.set(depth, mat);
    return mat;
  }

  const branchMeshes = meshBranches(THREE, branches, materialForDepth, maxDepth);
  branchMeshes.forEach((b) => group.add(b.mesh));

  const tipEnds = branches.filter((b) => b.depth === maxDepth);
  const seedGeo = new THREE.IcosahedronGeometry(0.045, 0);
  const seedMat = new THREE.MeshStandardMaterial({
    color: "#e8b84b",
    emissive: "#e8b84b",
    emissiveIntensity: 1,
    roughness: 0.3,
  });
  const seeds = tipEnds.map((b) => {
    const mesh = new THREE.Mesh(seedGeo, seedMat);
    mesh.position.copy(b.end);
    mesh.scale.setScalar(0.001);
    group.add(mesh);
    return {
      mesh,
      base: b.end.clone(),
      driftDir: new THREE.Vector3(Math.random() - 0.5, 0.6 + Math.random() * 0.6, Math.random() - 0.5).normalize(),
      speed: 0.12 + Math.random() * 0.16,
      offset: Math.random() * 10,
    };
  });

  const ringGeo = new THREE.RingGeometry(0.5, 0.52, 32);
  const rings = [];
  const ringCount = 3;
  for (let i = 0; i < ringCount; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: "#e8b84b", transparent: true, opacity: 0, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(ringGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 1.1;
    group.add(mesh);
    rings.push({ mesh, mat, delay: i / ringCount });
  }

  group.position.y = 0.4;

  function update(progress, time, mouse) {
    const revealIndex = progress * branchMeshes.length * 1.1;
    branchMeshes.forEach((b, i) => {
      const target = clamp01(revealIndex - i);
      b.growth += (target - b.growth) * 0.18;
      const g = Math.max(0.001, b.growth);
      b.mesh.scale.set(0.4 + g * 0.6, g, 0.4 + g * 0.6);
    });

    const seedReveal = clamp01((progress - 0.55) / 0.3);
    const drifting = progress > 0.98;
    seeds.forEach((s) => {
      const drift = drifting ? (time * s.speed + s.offset) % 4 : 0;
      s.mesh.position.copy(s.base).addScaledVector(s.driftDir, drift);
      const fade = drifting ? Math.max(0, 1 - drift / 4) : 1;
      s.mesh.scale.setScalar(seedReveal * 0.9 * fade);
    });

    const active = progress > 0.6;
    rings.forEach((r) => {
      const t = ((progress - 0.6) * 1.4 + r.delay) % 1;
      r.mesh.scale.setScalar(active ? 0.3 + t * 2.2 : 0.001);
      r.mat.opacity = active ? Math.max(0, 0.5 - t * 0.5) : 0;
    });

    group.rotation.y = Math.sin(time * 0.08) * 0.1 + mouse.x * 0.15;
  }

  function dispose() {
    branchMeshes.forEach((b) => b.mesh.geometry.dispose());
    matCache.forEach((m) => m.dispose());
    seedGeo.dispose();
    seedMat.dispose();
    ringGeo.dispose();
    rings.forEach((r) => r.mat.dispose());
  }

  return { group, update, dispose };
}
