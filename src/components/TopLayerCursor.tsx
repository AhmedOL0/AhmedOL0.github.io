import { useEffect, useRef } from 'react';

const RING = 36;
const FOLLOW = 0.32;
const GROW = 2.1;
const IDLE_MS = 800;

export default function TopLayerCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer:fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    let mx = -100, my = -100, rx = -100, ry = -100, dx = -100, dy = -100;
    let size = RING;
    let grown = false;
    let raf = 0;
    let lastMove = 0;

    const frame = () => {
      rx += (mx - rx) * FOLLOW;
      ry += (my - ry) * FOLLOW;
      dx += (mx - dx) * 0.65;
      dy += (my - dy) * 0.65;
      const off = size / 2;
      ring.style.transform = `translate(${(rx - off).toFixed(1)}px,${(ry - off).toFixed(1)}px)`;
      dot.style.transform = `translate(${(dx - 3).toFixed(1)}px,${(dy - 3).toFixed(1)}px)`;
      if (performance.now() - lastMove < IDLE_MS) raf = requestAnimationFrame(frame);
      else raf = 0;
    };

    function wake() {
      lastMove = performance.now();
      if (!raf) raf = requestAnimationFrame(frame);
    }

    const onMove = (event: MouseEvent) => {
      wake();
      mx = event.clientX;
      my = event.clientY;
      const target = event.target as Element | null;
      const interactive = !!target?.closest?.('a,button,summary,[role="button"]');
      if (interactive !== grown) {
        grown = interactive;
        size = grown ? RING * GROW : RING;
        ring.style.width = `${size}px`;
        ring.style.height = `${size}px`;
      }
      ring.style.opacity = '1';
      dot.style.opacity = '1';
    };

    const onLeave = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      ring.style.opacity = '0';
      dot.style.opacity = '0';
    };

    document.addEventListener('mousemove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    wake();

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('mousemove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="dialog-cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="dialog-cursor-dot" aria-hidden="true" />
    </>
  );
}
