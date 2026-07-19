export function buildLensBloom(THREE, { lowPower } = {}) {
  const group = new THREE.Group();
  const bladeCount = lowPower ? 7 : 9;

  const shape = new THREE.Shape();
  shape.moveTo(0, -0.05);
  shape.lineTo(0.62, 0.1);
  shape.lineTo(0.56, -0.22);
  shape.closePath();
  const bladeGeo = new THREE.ShapeGeometry(shape);

  const blades = [];
  const bladeMats = [];
  for (let i = 0; i < bladeCount; i++) {
    const angle = (i / bladeCount) * Math.PI * 2;
    const holder = new THREE.Group();
    holder.rotation.z = angle;
    const mat = new THREE.MeshStandardMaterial({
      color: "#1c3f28",
      emissive: "#3e6b4f",
      emissiveIntensity: 0.25,
      roughness: 0.5,
      metalness: 0.2,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(bladeGeo, mat);
    mesh.position.x = 0.08;
    holder.add(mesh);
    group.add(holder);
    blades.push({ holder, mesh });
    bladeMats.push(mat);
  }

  const lensGeo = new THREE.IcosahedronGeometry(0.34, 2);
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: "#0b1f17",
    emissive: "#e8b84b",
    emissiveIntensity: 0.15,
    roughness: 0.15,
    metalness: 0.3,
    transparent: true,
    opacity: 0.85,
  });
  const lens = new THREE.Mesh(lensGeo, lensMat);
  group.add(lens);

  const rayCount = lowPower ? 5 : 7;
  const rays = [];
  for (let i = 0; i < rayCount; i++) {
    const angle = (i / rayCount) * Math.PI * 2 + 0.3;
    const geo = new THREE.CylinderGeometry(0.006, 0.014, 1.3, 6, 1, true);
    geo.translate(0, 0.65, 0);
    geo.rotateZ(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: "#f2d48a", transparent: true, opacity: 0 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = angle;
    group.add(mesh);
    rays.push({ mesh, mat, geo, phase: Math.random() * Math.PI * 2 });
  }

  const moteCount = lowPower ? 40 : 90;
  const positions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    const r = 0.6 + Math.random() * 1.8;
    const theta = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 1.6;
    positions[i * 3] = Math.cos(theta) * r;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(theta) * r * 0.5;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const moteMat = new THREE.PointsMaterial({
    size: 0.03,
    color: 0xf2d48a,
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  group.add(motes);

  function update(progress, time, mouse) {
    blades.forEach((b) => {
      const openAngle = -0.15 - Math.min(1, progress * 1.15) * 0.95;
      b.mesh.rotation.z = openAngle;
    });

    lens.scale.setScalar(0.6 + progress * 0.5);
    lensMat.emissiveIntensity = 0.1 + progress * 0.5 + Math.sin(time * 1.5) * 0.05;

    rays.forEach((r) => {
      r.mat.opacity = Math.max(0, progress - 0.55) * 0.9 * (0.7 + Math.sin(time * 2 + r.phase) * 0.3);
    });

    motes.rotation.y = time * 0.03;
    group.rotation.y = Math.sin(time * 0.1) * 0.1 + mouse.x * 0.15;
  }

  function dispose() {
    bladeGeo.dispose();
    bladeMats.forEach((m) => m.dispose());
    lensGeo.dispose();
    lensMat.dispose();
    rays.forEach((r) => {
      r.geo.dispose();
      r.mat.dispose();
    });
    moteGeo.dispose();
    moteMat.dispose();
  }

  return { group, update, dispose };
}
