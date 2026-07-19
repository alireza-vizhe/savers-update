import { clamp01 } from "./sceneUtils";

export function buildAppBloom(THREE, { lowPower } = {}) {
  const group = new THREE.Group();
  const petalCount = lowPower ? 6 : 8;

  const stemSegments = 5;
  const stemHeight = 1.7;
  const stemMat = new THREE.MeshStandardMaterial({ color: "#3e6b4f", roughness: 0.75 });
  const stemGroup = new THREE.Group();
  const segMeshes = [];
  for (let i = 0; i < stemSegments; i++) {
    const segLen = stemHeight / stemSegments;
    const geo = new THREE.CylinderGeometry(0.05 - i * 0.005, 0.06 - i * 0.005, segLen, 8, 1);
    geo.translate(0, segLen / 2, 0);
    const mesh = new THREE.Mesh(geo, stemMat);
    mesh.position.y = -0.6 + i * segLen;
    mesh.scale.set(1, 0.001, 1);
    stemGroup.add(mesh);
    segMeshes.push({ mesh, growth: 0 });
  }
  group.add(stemGroup);

  const budY = -0.6 + stemHeight;
  const pivot = new THREE.Group();
  pivot.position.y = budY;
  group.add(pivot);

  const petalColors = ["#e8b84b", "#f2d48a", "#6b9a7c"];
  const petals = [];
  for (let i = 0; i < petalCount; i++) {
    const angle = (i / petalCount) * Math.PI * 2;
    const holder = new THREE.Group();
    holder.rotation.y = angle;
    const petalGeo = new THREE.BoxGeometry(0.32, 0.02, 0.44);
    petalGeo.translate(0, 0, 0.24);
    const mat = new THREE.MeshStandardMaterial({
      color: petalColors[i % petalColors.length],
      emissive: petalColors[i % petalColors.length],
      emissiveIntensity: 0.22,
      roughness: 0.45,
    });
    const mesh = new THREE.Mesh(petalGeo, mat);
    holder.add(mesh);
    pivot.add(holder);
    petals.push({ holder, mesh, mat, phase: Math.random() * Math.PI * 2 });
  }

  const coreGeo = new THREE.IcosahedronGeometry(0.14, 1);
  const coreMat = new THREE.MeshStandardMaterial({
    color: "#f2d48a",
    emissive: "#e8b84b",
    emissiveIntensity: 0.8,
    roughness: 0.3,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.scale.setScalar(0.001);
  pivot.add(core);

  group.position.y = 0.05;

  function update(progress, time, mouse) {
    const stemProgress = clamp01(progress / 0.5);
    const stemIndex = stemProgress * segMeshes.length * 1.1;
    segMeshes.forEach((s, i) => {
      const target = clamp01(stemIndex - i);
      s.growth += (target - s.growth) * 0.2;
      s.mesh.scale.set(1, Math.max(0.001, s.growth), 1);
    });

    const bloom = clamp01((progress - 0.35) / 0.65);
    core.scale.setScalar(0.001 + bloom * 0.9);
    petals.forEach((p, i) => {
      const stagger = clamp01(bloom * petalCount * 1.15 - i);
      p.holder.rotation.x = (-Math.PI / 2) * (1 - stagger);
      p.mesh.scale.setScalar(0.001 + stagger);
      p.holder.rotation.z = Math.sin(time * 1.4 + p.phase) * 0.05 * stagger;
    });

    pivot.rotation.y = time * 0.12 + mouse.x * 0.2;
    group.rotation.x = mouse.y * 0.04;
  }

  function dispose() {
    segMeshes.forEach((s) => s.mesh.geometry.dispose());
    stemMat.dispose();
    petals.forEach((p) => {
      p.mesh.geometry.dispose();
      p.mat.dispose();
    });
    coreGeo.dispose();
    coreMat.dispose();
  }

  return { group, update, dispose };
}
