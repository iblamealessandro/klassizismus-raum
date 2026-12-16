import { useEffect, useRef } from 'react';

export function PerfHudOverlay() {
  const preRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    let prevFrames = 0;
    let prevShadows = 0;
    let prevTime = performance.now();
    let initialized = false;

    const timer = window.setInterval(() => {
      const el = preRef.current;
      const getMetrics = window.__getMuseumMetrics;
      if (!el || !getMetrics) return;

      const now = performance.now();
      const m = getMetrics();
      if (!initialized) {
        initialized = true;
        prevFrames = m.totalRenderedFrames;
        prevShadows = m.totalShadowBakes;
        prevTime = now;
        el.textContent = JSON.stringify({
          fps: 0,
          shadowPerSec: 0,
          ...m,
        });
        return;
      }

      const elapsedSec = Math.max(0.001, (now - prevTime) / 1000);
      const fps = Number(((m.totalRenderedFrames - prevFrames) / elapsedSec).toFixed(1));
      const shadowPerSec = Number(
        ((m.totalShadowBakes - prevShadows) / elapsedSec).toFixed(1)
      );

      prevFrames = m.totalRenderedFrames;
      prevShadows = m.totalShadowBakes;
      prevTime = now;

      el.textContent = JSON.stringify({
        fps,
        shadowPerSec,
        ...m,
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <pre
      ref={preRef}
      id="perf-hud"
      aria-label="Performance Metriken"
      className="fixed top-16 left-3 z-50 rounded-lg bg-black/85 px-2.5 py-1.5 font-mono text-[11px] text-emerald-300 pointer-events-none select-text max-w-[92vw] whitespace-pre-wrap break-all"
    >
      init
    </pre>
  );
}
