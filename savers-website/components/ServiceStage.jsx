"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import Reveal from "./Reveal";
import { createRig, easeOutCubic, clamp01 } from "./scenes/sceneUtils";
import { buildWebRoots } from "./scenes/webRoots";
import { buildAppBloom } from "./scenes/appBloom";
import { buildLensBloom } from "./scenes/lensBloom";
import { buildLeafPrism } from "./scenes/leafPrism";
import { buildFrameVine } from "./scenes/frameVine";
import { buildCanopyReach } from "./scenes/canopyReach";

const BUILDERS = {
  "web-roots": buildWebRoots,
  "app-bloom": buildAppBloom,
  "lens-bloom": buildLensBloom,
  "leaf-prism": buildLeafPrism,
  "frame-vine": buildFrameVine,
  "canopy-reach": buildCanopyReach,
};

export default function ServiceStage({
  id,
  eyebrow,
  title,
  description,
  bullets = [],
  variant,
  reverse = false,
}) {
  const wrapRef = useRef(null);
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    const wrap = wrapRef.current;
    const build = BUILDERS[variant];
    if (!mount || !wrap || !build) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCompact = window.matchMedia("(max-width: 860px)").matches;

    let width = mount.clientWidth;
    let height = mount.clientHeight;

    const { scene, camera, renderer } = createRig(THREE, mount);
    const stage = build(THREE, { lowPower: isCompact });
    scene.add(stage.group);

    let targetProgress = 0;
    let currentProgress = 0;
    let mouseX = 0;
    let mouseY = 0;
    let rafId = null;
    const clock = new THREE.Clock();

    function computeProgress() {
      const rect = wrap.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      if (total <= 0) return 0;
      const scrolled = -rect.top;
      return clamp01(scrolled / total);
    }

    function onScroll() {
      targetProgress = computeProgress();
    }
    function onMouseMove(e) {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    }
    function onResize() {
      width = mount.clientWidth;
      height = mount.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }
    window.addEventListener("resize", onResize);

    function renderOnce(p) {
      stage.update(easeOutCubic(clamp01(p)), clock.getElapsedTime(), { x: mouseX, y: mouseY });
      renderer.render(scene, camera);
    }

    let io = null;

    if (prefersReduced) {
      renderOnce(1);
    } else if (isCompact) {
      // Mobile: skip the scroll-linked pin (disabled via CSS too) and
      // play a one-time grow-in the first time the stage is visible,
      // then keep a gentle idle animation.
      window.addEventListener("mousemove", onMouseMove);
      let started = false;
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !started) {
              started = true;
              const start = performance.now();
              const duration = 1400;
              function grow(now) {
                const t = clamp01((now - start) / duration);
                renderOnce(t);
                if (t < 1) {
                  rafId = requestAnimationFrame(grow);
                } else {
                  idle();
                }
              }
              function idle() {
                rafId = requestAnimationFrame(idle);
                renderOnce(1);
              }
              rafId = requestAnimationFrame(grow);
            }
          });
        },
        { threshold: 0.15 }
      );
      io.observe(wrap);
    } else {
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("mousemove", onMouseMove);
      onScroll();

      function loop() {
        rafId = requestAnimationFrame(loop);
        currentProgress += (targetProgress - currentProgress) * 0.09;
        renderOnce(currentProgress);
      }

      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !rafId) {
              loop();
            } else if (!entry.isIntersecting && rafId) {
              cancelAnimationFrame(rafId);
              rafId = null;
            }
          });
        },
        { threshold: 0 }
      );
      io.observe(wrap);
    }

    return () => {
      if (io) io.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      stage.dispose?.();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  return (
    <div id={id} className={`service-stage ${reverse ? "is-reverse" : ""}`} ref={wrapRef}>
      <div className="service-sticky">
        <div className="service-grid container-savers">
          <Reveal className="service-panel">
            <span className="service-index">{eyebrow}</span>
            <h3 className="service-title">{title}</h3>
            <p className="service-text">{description}</p>
            {bullets.length > 0 && (
              <ul className="service-bullets">
                {bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </Reveal>

          <div className="service-visual">
            <div className="service-canvas" ref={mountRef} />
          </div>
        </div>
      </div>
    </div>
  );
}
