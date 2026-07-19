export function easeOutCubic(x) {
  return 1 - Math.pow(1 - x, 3);
}

export function clamp01(x) {
  return Math.min(1, Math.max(0, x));
}

export function createRig(THREE, mount, { fogColor = 0x0b1f17, fogDensity = 0.06 } = {}) {
  const width = mount.clientWidth || 1;
  const height = mount.clientHeight || 1;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(fogColor, fogDensity);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
  camera.position.set(0, 0.5, 4.3);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  if ("outputColorSpace" in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
  mount.appendChild(renderer.domElement);

  const hemi = new THREE.HemisphereLight(0x2e5a3c, 0x07130d, 1.0);
  scene.add(hemi);

  const key = new THREE.PointLight(0xf2d48a, 3, 22, 2);
  key.position.set(2.2, 3.2, 3);
  scene.add(key);

  const fill = new THREE.PointLight(0x3e6b4f, 1.1, 18, 2);
  fill.position.set(-3, 1, -2);
  scene.add(fill);

  const ambient = new THREE.AmbientLight(0x14311f, 0.55);
  scene.add(ambient);

  return { scene, camera, renderer };
}

// Generic branch generator reused by the "web roots" (downward) and
// "canopy reach" (upward) scenes. Returns a flat list of straight
// segments {start, end, radius, depth} that a caller turns into meshes.
export function buildBranches(
  THREE,
  {
    origin,
    dir0,
    bias,
    biasStrength = 0.12,
    length0 = 1.2,
    radius0 = 0.09,
    maxDepth = 4,
    lengthFalloff = 0.72,
    radiusFalloff = 0.66,
    spreadBase = 0.45,
    spreadGrowth = 0.06,
    childMin = 2,
    childMax = 3,
    extraChildChance = 0.4,
  }
) {
  const branches = [];
  const queue = [{ start: origin.clone(), dir: dir0.clone(), length: length0, radius: radius0, depth: 0 }];

  while (queue.length) {
    const node = queue.shift();
    const end = node.start.clone().addScaledVector(node.dir, node.length);
    branches.push({ start: node.start, end, radius: node.radius, depth: node.depth });

    if (node.depth >= maxDepth) continue;

    let numChildren = childMin;
    if (node.depth <= 1 && Math.random() < extraChildChance) numChildren = childMax;
    const spread = spreadBase + node.depth * spreadGrowth;

    for (let i = 0; i < numChildren; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * spread;
      const local = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.cos(phi),
        Math.sin(phi) * Math.sin(theta)
      );
      const up = node.dir.clone().normalize();
      const arbitrary = Math.abs(up.y) < 0.99 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
      const tangent = new THREE.Vector3().crossVectors(arbitrary, up).normalize();
      const bitangent = new THREE.Vector3().crossVectors(up, tangent).normalize();
      const childDir = new THREE.Vector3()
        .addScaledVector(tangent, local.x)
        .addScaledVector(up, local.y)
        .addScaledVector(bitangent, local.z)
        .normalize();
      childDir.lerp(bias, biasStrength).normalize();

      queue.push({
        start: end.clone(),
        dir: childDir,
        length: node.length * lengthFalloff,
        radius: node.radius * radiusFalloff,
        depth: node.depth + 1,
      });
    }
  }

  return branches;
}

export function meshBranches(THREE, branches, materialForDepth, maxDepth) {
  return branches.map((b) => {
    const dirVec = new THREE.Vector3().subVectors(b.end, b.start);
    const length = dirVec.length() || 0.001;
    const geometry = new THREE.CylinderGeometry(b.radius * 0.72, b.radius, length, 6, 1);
    geometry.translate(0, length / 2, 0);
    const mesh = new THREE.Mesh(geometry, materialForDepth(b.depth, maxDepth));
    mesh.position.copy(b.start);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirVec.clone().normalize());
    mesh.scale.set(0.4, 0.001, 0.4);
    return { mesh, depth: b.depth, growth: 0, end: b.end };
  });
}
