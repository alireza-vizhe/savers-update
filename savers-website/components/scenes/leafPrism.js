import { clamp01 } from "./sceneUtils";

export function buildLeafPrism(THREE, { lowPower } = {}) {
  const group = new THREE.Group();
  const shardCount = lowPower ? 90 : 170;
  const height = 1.9;
  const maxWidth = 0.85;

  function widthAt(t) {
    return maxWidth * Math.pow(Math.sin(Math.PI * t), 0.65);
  }

  const geo = new THREE.TetrahedronGeometry(0.045, 0);
  const baseColor = new THREE.Color("#93a898");
  const midColor = new THREE.Color("#6b9a7c");
  const tipColor = new THREE.Color("#e8b84b");

  const shards = [];
  for (let i = 0; i < shardCount; i++) {
    const t = Math.random();
    const w = widthAt(t) * (Math.random() * 2 - 1);
    const target = new THREE.Vector3(w, t * height - height / 2, (Math.random() - 0.5) * 0.06);
    const start = new THREE.Vector3(
      (Math.random() - 0.5) * 3.2,
      (Math.random() - 0.5) * 2.6,
      (Math.random() - 0.5) * 2.2
    );

    const color =
      t < 0.5
        ? baseColor.clone().lerp(midColor, t * 2)
        : midColor.clone().lerp(tipColor, (t - 0.5) * 2);

    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.25,
      roughness: 0.5,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(start);
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    group.add(mesh);
    shards.push({ mesh, mat, start, target, spin: (Math.random() - 0.5) * 1.4, order: Math.random() });
  }

  const ribGeo = new THREE.CylinderGeometry(0.012, 0.02, height, 6, 1);
  ribGeo.translate(0, height / 2, 0);
  const ribMat = new THREE.MeshStandardMaterial({ color: "#4a3323", roughness: 0.7 });
  const rib = new THREE.Mesh(ribGeo, ribMat);
  rib.position.y = -height / 2;
  rib.scale.y = 0.001;
  group.add(rib);

  function update(progress, time, mouse) {
    const stagger = 1.25;
    shards.forEach((s) => {
      const local = clamp01(progress * stagger - s.order * (stagger - 1));
      s.mesh.position.lerpVectors(s.start, s.target, local);
      s.mesh.rotation.x += s.spin * 0.01 * (1 - local);
      s.mesh.rotation.y += s.spin * 0.008 * (1 - local);
      s.mat.emissiveIntensity = 0.15 + local * 0.35 + Math.sin(time * 2 + s.order * 6) * 0.05 * local;
    });

    rib.scale.y = Math.max(0.001, clamp01((progress - 0.5) * 2));

    group.rotation.y = Math.sin(time * 0.09) * 0.15 + mouse.x * 0.2;
    group.rotation.x = mouse.y * 0.06;
  }

  function dispose() {
    geo.dispose();
    shards.forEach((s) => s.mat.dispose());
    ribGeo.dispose();
    ribMat.dispose();
  }

  return { group, update, dispose };
}
