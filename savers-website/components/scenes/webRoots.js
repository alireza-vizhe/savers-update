import { buildBranches, meshBranches, clamp01 } from "./sceneUtils";

export function buildWebRoots(THREE, { lowPower } = {}) {
  const group = new THREE.Group();
  const maxDepth = lowPower ? 3 : 4;

  const branches = buildBranches(THREE, {
    origin: new THREE.Vector3(0, 0.95, 0),
    dir0: new THREE.Vector3(0, -1, 0),
    bias: new THREE.Vector3(0, -1, 0),
    biasStrength: 0.16,
    length0: 1.05,
    radius0: 0.085,
    maxDepth,
    spreadBase: 0.5,
    spreadGrowth: 0.07,
  });

  const barkColor = new THREE.Color("#4a3323");
  const mossColor = new THREE.Color("#3e6b4f");
  const matCache = new Map();
  function materialForDepth(depth, max) {
    if (matCache.has(depth)) return matCache.get(depth);
    const t = depth / Math.max(1, max);
    const mat = new THREE.MeshStandardMaterial({
      color: barkColor.clone().lerp(mossColor, t),
      roughness: 0.85,
      metalness: 0.08,
    });
    matCache.set(depth, mat);
    return mat;
  }

  const branchMeshes = meshBranches(THREE, branches, materialForDepth, maxDepth);
  branchMeshes.forEach((b) => group.add(b.mesh));

  const collarGeo = new THREE.TorusGeometry(0.32, 0.035, 10, 28);
  const collarMat = new THREE.MeshStandardMaterial({
    color: "#e8b84b",
    emissive: "#e8b84b",
    emissiveIntensity: 0.6,
    roughness: 0.4,
  });
  const collar = new THREE.Mesh(collarGeo, collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.97;
  group.add(collar);

  const nodeGeo = new THREE.OctahedronGeometry(0.05, 0);
  const nodeMat = new THREE.MeshStandardMaterial({
    color: "#e8b84b",
    emissive: "#e8b84b",
    emissiveIntensity: 1.2,
    roughness: 0.35,
  });
  const deepEnds = branches.filter((b) => b.depth >= maxDepth - 1);
  const nodes = deepEnds.map((b) => {
    const mesh = new THREE.Mesh(nodeGeo, nodeMat);
    mesh.position.copy(b.end);
    mesh.scale.setScalar(0.001);
    group.add(mesh);
    return { mesh, phase: Math.random() * Math.PI * 2 };
  });

  const gridGeo = new THREE.PlaneGeometry(2.6, 2.6, 8, 8);
  const gridMat = new THREE.MeshBasicMaterial({
    color: "#3e6b4f",
    wireframe: true,
    transparent: true,
    opacity: 0.1,
  });
  const grid = new THREE.Mesh(gridGeo, gridMat);
  grid.rotation.x = -Math.PI / 2;
  grid.position.y = -1.55;
  group.add(grid);

  group.position.y = 0.25;

  function update(progress, time, mouse) {
    const revealIndex = progress * branchMeshes.length * 1.1;
    branchMeshes.forEach((b, i) => {
      const target = clamp01(revealIndex - i);
      b.growth += (target - b.growth) * 0.18;
      const g = Math.max(0.001, b.growth);
      b.mesh.scale.set(0.4 + g * 0.6, g, 0.4 + g * 0.6);
    });

    const nodeReveal = clamp01((progress - 0.55) / 0.4);
    nodes.forEach((n) => {
      const pulse = 1 + Math.sin(time * 2.4 + n.phase) * 0.15;
      n.mesh.scale.setScalar(nodeReveal * 0.9 * pulse);
    });

    collar.rotation.z = time * 0.15;
    collarMat.emissiveIntensity = 0.5 + Math.sin(time * 1.6) * 0.2;
    grid.material.opacity = 0.06 + nodeReveal * 0.14;

    group.rotation.y = Math.sin(time * 0.08) * 0.12 + mouse.x * 0.15;
    group.rotation.x = mouse.y * 0.05;
  }

  function dispose() {
    branchMeshes.forEach((b) => b.mesh.geometry.dispose());
    matCache.forEach((m) => m.dispose());
    nodeGeo.dispose();
    nodeMat.dispose();
    collarGeo.dispose();
    collarMat.dispose();
    gridGeo.dispose();
    gridMat.dispose();
  }

  return { group, update, dispose };
}
