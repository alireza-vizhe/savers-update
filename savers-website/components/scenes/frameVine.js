import { clamp01 } from "./sceneUtils";

export function buildFrameVine(THREE, { lowPower } = {}) {
  const group = new THREE.Group();
  const segmentCount = lowPower ? 14 : 22;
  const frameCount = lowPower ? 4 : 6;
  const width = 3.2;

  const curvePoints = [];
  for (let i = 0; i <= segmentCount; i++) {
    const t = i / segmentCount;
    const x = (t - 0.5) * width;
    const y = Math.sin(t * Math.PI * 2.4) * 0.22 - 0.2;
    const z = Math.cos(t * Math.PI * 1.6) * 0.18;
    curvePoints.push(new THREE.Vector3(x, y, z));
  }
  const curve = new THREE.CatmullRomCurve3(curvePoints);

  const vineMat = new THREE.MeshStandardMaterial({ color: "#3e6b4f", roughness: 0.7 });
  const segs = [];
  for (let i = 0; i < segmentCount; i++) {
    const p0 = curve.getPoint(i / segmentCount);
    const p1 = curve.getPoint((i + 1) / segmentCount);
    const dirVec = new THREE.Vector3().subVectors(p1, p0);
    const len = dirVec.length() || 0.001;
    const geo = new THREE.CylinderGeometry(0.028, 0.032, len, 6, 1);
    geo.translate(0, len / 2, 0);
    const mesh = new THREE.Mesh(geo, vineMat);
    mesh.position.copy(p0);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirVec.clone().normalize());
    mesh.scale.set(1, 0.001, 1);
    group.add(mesh);
    segs.push({ mesh, growth: 0, geo });
  }

  const frameGeo = new THREE.BoxGeometry(0.34, 0.24, 0.02);
  const playShape = new THREE.Shape();
  playShape.moveTo(-0.03, -0.045);
  playShape.lineTo(-0.03, 0.045);
  playShape.lineTo(0.045, 0);
  playShape.closePath();
  const playGeo = new THREE.ShapeGeometry(playShape);
  const playMat = new THREE.MeshBasicMaterial({ color: "#e8b84b" });

  const frames = [];
  const frameMats = [];
  for (let i = 0; i < frameCount; i++) {
    const t = (i + 0.5) / frameCount;
    const pos = curve.getPoint(t);
    const baseY = pos.y + 0.36;
    const holder = new THREE.Group();
    holder.position.set(pos.x, baseY, pos.z);

    const mat = new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? "#1c3f28" : "#14311f",
      emissive: "#e8b84b",
      emissiveIntensity: 0.08,
      roughness: 0.5,
    });
    const card = new THREE.Mesh(frameGeo, mat);
    holder.add(card);

    const play = new THREE.Mesh(playGeo, playMat);
    play.position.z = 0.02;
    holder.add(play);

    holder.scale.setScalar(0.001);
    group.add(holder);
    frameMats.push(mat);
    frames.push({ holder, t, baseY, phase: Math.random() * Math.PI * 2 });
  }

  function update(progress, time, mouse) {
    const revealIndex = progress * segs.length * 1.1;
    segs.forEach((s, i) => {
      const target = clamp01(revealIndex - i);
      s.growth += (target - s.growth) * 0.2;
      s.mesh.scale.set(1, Math.max(0.001, s.growth), 1);
    });

    frames.forEach((f) => {
      const local = clamp01((progress - f.t * 0.85) / 0.25);
      f.holder.scale.setScalar(Math.max(0.001, local));
      const bob = Math.sin(time * 1.6 + f.phase) * 0.02 * local;
      f.holder.position.y = f.baseY + bob;
      f.holder.rotation.y = Math.sin(time * 0.5 + f.phase) * 0.15 * local;
    });

    group.rotation.y = Math.sin(time * 0.07) * 0.1 + mouse.x * 0.12;
    group.position.y = 0.05 + mouse.y * -0.03;
  }

  function dispose() {
    segs.forEach((s) => s.geo.dispose());
    vineMat.dispose();
    frameGeo.dispose();
    playGeo.dispose();
    playMat.dispose();
    frameMats.forEach((m) => m.dispose());
  }

  return { group, update, dispose };
}
