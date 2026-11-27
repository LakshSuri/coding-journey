import { useEffect, useRef, useState } from "react";
import { makePainter } from "./knot";
import { canvasPainter } from "./software";

const knots = [
  [2, 3],
  [2, 5],
  [3, 4],
] as const;

export default function Surface() {
  const stage = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLCanvasElement>(null);
  const fallback = useRef<HTMLCanvasElement>(null);
  const setShape = useRef<((index: number) => void) | null>(null);
  const [selection, select] = useState(0);
  const [available, setAvailable] = useState(true);
  useEffect(() => {
    const el = stage.current!,
      canvas = main.current!,
      backup = fallback.current!;
    let painter = makePainter(canvas, backup);
    if (!painter) {
      setAvailable(false);
      return;
    }
    let index = 0,
      yaw = 0.43,
      pitch = 0.92,
      targetYaw = yaw,
      targetPitch = pitch;
    let drag: {
      id: number;
      x: number;
      y: number;
      yaw: number;
      pitch: number;
    } | null = null;
    let frame = 0,
      visible = true,
      pageOffset = 0;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function draw() {
      frame = 0;
      if (!visible) return;
      const blend = motion.matches ? 1 : 0.29;
      yaw += (targetYaw - yaw) * blend;
      pitch += (targetPitch - pitch) * blend;
      painter?.draw(yaw + pageOffset, pitch + pageOffset * 0.16);
      if (Math.abs(targetYaw - yaw) + Math.abs(targetPitch - pitch) > 0.0006)
        schedule();
    }
    function schedule() {
      if (!frame && visible) frame = requestAnimationFrame(draw);
    }
    const change = (i: number) => {
      index = i;
      painter?.setShape(knots[i][0], knots[i][1]);
      schedule();
    };
    setShape.current = change;
    function onScroll() {
      pageOffset = motion.matches
        ? 0
        : Math.min(
            0.94,
            Math.max(0, -el.getBoundingClientRect().top / innerHeight + 0.12),
          ) * 0.84;
      schedule();
    }
    function resize() {
      const box = el.getBoundingClientRect(),
        ratio = Math.min(window.devicePixelRatio || 1, 2);
      for (const layer of [canvas, backup]) {
        layer.width = Math.max(1, Math.round(box.width * ratio));
        layer.height = Math.max(1, Math.round(box.height * ratio));
      }
      schedule();
    }
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        yaw: targetYaw,
        pitch: targetPitch,
      };
      el.setPointerCapture(e.pointerId);
    }
    function move(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return;
      targetYaw = drag.yaw + (e.clientX - drag.x) * 0.009;
      targetPitch = Math.max(
        -1.45,
        Math.min(1.45, drag.pitch + (e.clientY - drag.y) * 0.007),
      );
      schedule();
    }
    function up(e: PointerEvent) {
      if (drag?.id === e.pointerId) drag = null;
    }
    function key(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") targetYaw -= 0.18;
      else if (e.key === "ArrowRight") targetYaw += 0.18;
      else if (e.key === "ArrowUp")
        targetPitch = Math.min(1.45, targetPitch + 0.13);
      else if (e.key === "ArrowDown")
        targetPitch = Math.max(-1.45, targetPitch - 0.13);
      else if (e.key === "Home") {
        targetYaw = 0.43;
        targetPitch = 0.92;
      } else return;
      e.preventDefault();
      schedule();
    }
    function lost(e: Event) {
      e.preventDefault();
      canvas.hidden = true;
      backup.hidden = false;
      painter?.dispose();
      painter = canvasPainter(backup);
      change(index);
    }
    const size = new ResizeObserver(resize);
    size.observe(el);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) onScroll();
    });
    visibility.observe(el);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("lostpointercapture", up);
    el.addEventListener("keydown", key);
    canvas.addEventListener("webglcontextlost", lost);
    window.addEventListener("scroll", onScroll, { passive: true });
    motion.addEventListener("change", onScroll);
    change(0);
    resize();
    return () => {
      setShape.current = null;
      size.disconnect();
      visibility.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("lostpointercapture", up);
      el.removeEventListener("keydown", key);
      window.removeEventListener("scroll", onScroll);
      motion.removeEventListener("change", onScroll);
      canvas.removeEventListener("webglcontextlost", lost);
      cancelAnimationFrame(frame);
      painter?.dispose();
    };
  }, []);
  const [p, q] = knots[selection];
  return (
    <figure className="specimen">
      <div className="specimen-top">
        <span className="registration" aria-hidden="true">
          +
        </span>
        <span>Parametric study</span>
        <span className="registration" aria-hidden="true">
          +
        </span>
      </div>
      <div
        className="surface-space"
        ref={stage}
        role="group"
        tabIndex={0}
        aria-label={`Interactive torus knot, ${p} and ${q} windings. Use arrow keys to rotate or Home to reset.`}
      >
        <canvas ref={main} aria-hidden="true" />
        <canvas ref={fallback} hidden aria-hidden="true" />
        {!available && (
          <span className="surface-alt">
            A closed curve with {p} turns around a torus and {q} turns through
            its center.
          </span>
        )}
      </div>
      <figcaption>
        <div>
          <span className="micro">Torus knot</span>
          <strong>
            T({p}, {q})
          </strong>
        </div>
        <div className="shape-picker" role="group" aria-label="Knot windings">
          {knots.map(([a, b], i) => (
            <button
              key={i}
              aria-pressed={i === selection}
              aria-label={`Show knot ${a}, ${b}`}
              onClick={() => {
                select(i);
                setShape.current?.(i);
              }}
            >
              {a}:{b}
            </button>
          ))}
        </div>
      </figcaption>
      <div className="drag-hint">
        <span className="drag-glyph" aria-hidden="true">
          ⤧
        </span>{" "}
        Drag to rotate
        <span className="keyboard-hint"> · Arrow keys when focused</span>
      </div>
    </figure>
  );
}
