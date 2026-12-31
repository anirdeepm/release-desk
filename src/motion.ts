import { gsap } from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Revert interrupted transitions on unmount or a change in motion preference.
function animate(run: () => void) {
  if (reducedMotion.matches) return;
  const context = gsap.context(run);
  function cleanup() {
    reducedMotion.removeEventListener('change', cleanup);
    context.revert();
  }
  reducedMotion.addEventListener('change', cleanup);
  return cleanup;
}

export function useViewTransition(main: RefObject<HTMLElement | null>, screen: string) {
  const previous = useRef(screen);
  useLayoutEffect(() => {
    const changed = previous.current !== screen;
    previous.current = screen;
    if (!changed || !main.current || document.activeElement?.matches('input[type="search"]')) return;
    const panels = main.current.querySelectorAll('.detail-column, .board, .release-list');
    if (!panels.length) return;
    return animate(() => {
      gsap.from(panels, {
        y: 5, opacity: 0.72, duration: 0.16, stagger: 0.025,
        ease: 'power2.out', clearProps: 'transform,opacity',
      });
    });
  }, [main, screen]);
}

// Save positions only for explicit sorts. Filtering and typing remain immediate.
export function useSortTransition(sort: string, view: string, filters: object) {
  const queue = useRef<HTMLElement>(null);
  const positions = useRef(new Map<HTMLElement, DOMRect>());

  function capturePositions() {
    if (reducedMotion.matches) return;
    queue.current?.querySelectorAll<HTMLElement>('.release-card, .release-row').forEach(node => {
      positions.current.set(node, node.getBoundingClientRect());
    });
  }

  useLayoutEffect(() => {
    const before = positions.current;
    if (!before.size) return;
    positions.current = new Map();
    return animate(() => {
      const moves = Array.from(before, ([node, rect]) => {
        const next = node.getBoundingClientRect();
        return { node, x: rect.left - next.left, y: rect.top - next.top };
      });
      for (const { node, x, y } of moves) {
        if (!x && !y) continue;
        // Avoid sweeping a row through the full viewport on a long list.
        const from = Math.hypot(x, y) > 350 ? { opacity: 0.6, y: Math.sign(y) * 8 } : { x, y };
        gsap.from(node, { ...from, duration: 0.21, ease: 'power2.out', clearProps: 'transform,opacity' });
      }
    });
  }, [sort, view, filters]);

  return { queue, capturePositions };
}
