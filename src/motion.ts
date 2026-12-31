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

let justReviewed = '';

const settle = { ease: 'power3.out', clearProps: 'all' } as const;

export function useViewTransition(main: RefObject<HTMLElement | null>, screen: string) {
  const previous = useRef(screen);
  useLayoutEffect(() => {
    const changed = previous.current !== screen;
    previous.current = screen;
    if (!changed || !main.current) return;
    const panels = main.current.querySelectorAll('.detail-column, .lane, .release-list');
    if (!panels.length) return;
    return animate(() => {
      gsap.from(panels, { y: 10, opacity: 0, duration: 0.22, stagger: 0.02, ...settle });
    });
  }, [main, screen]);
}

interface Spot { x: number; y: number }

// Resting places relative to the container, so scrolling between changes is harmless.
function measure(container: HTMLElement, selector: string) {
  const origin = container.getBoundingClientRect();
  const spots = new Map<string, Spot>();
  container.querySelectorAll<HTMLElement>(selector).forEach(node => {
    const rect = node.getBoundingClientRect();
    spots.set(node.dataset.key!, { x: rect.left - origin.left, y: rect.top - origin.top });
  });
  return spots;
}

function glide(container: HTMLElement, selector: string, before: Map<string, Spot>, after: Map<string, Spot>) {
  container.querySelectorAll<HTMLElement>(selector).forEach(node => {
    const from = before.get(node.dataset.key!);
    const to = after.get(node.dataset.key!)!;
    if (!from) {
      gsap.from(node, { opacity: 0, scale: 0.96, duration: 0.24, ...settle });
    } else if (from.x !== to.x || from.y !== to.y) {
      gsap.from(node, { x: from.x - to.x, y: from.y - to.y, duration: 0.32, ...settle });
    }
  });
}

/** Releases glide to their new place after a filter or sort. Typing in search stays immediate. */
export function useQueueMotion(order: string, view: string, search: string) {
  const queue = useRef<HTMLElement>(null);
  const last = useRef<{ view: string; search: string; width: number; spots: Map<string, Spot> }>(undefined);

  useLayoutEffect(() => {
    const list = queue.current?.querySelector<HTMLElement>('.board, .release-list');
    const before = last.current;
    const selector = '.release-card, .release-row';
    const spots = list ? measure(list, selector) : new Map<string, Spot>();
    const width = list?.clientWidth ?? before?.width ?? 0;
    last.current = { view, search, width, spots };
    if (!list || !before || before.view !== view || before.search !== search || before.width !== width) return;
    return animate(() => glide(list, selector, before.spots, spots));
  }, [order, view, search]);

  // Point out where the release just reviewed has gone, once, on the way back.
  useLayoutEffect(() => {
    const id = justReviewed;
    justReviewed = '';
    const card = id && queue.current?.querySelector<HTMLElement>(`[data-key="${id}"]`);
    if (!card) return;
    return animate(() => {
      const color = getComputedStyle(card).getPropertyValue('--status-color') || 'currentColor';
      gsap.fromTo(card, { outline: `2px solid ${color}`, outlineOffset: 0 },
        { outlineColor: 'transparent', outlineOffset: 5, duration: 0.9, delay: 0.25, ease: 'power2.out', clearProps: 'all' });
      gsap.from(card, { scale: 1.03, duration: 0.45, delay: 0.1, ease: 'back.out(2)', clearProps: 'scale,transform' });
    });
  }, []);

  return queue;
}

export function markReviewed(id: string) {
  justReviewed = id;
}

/** A new tab grows in and the rest slide over to make or close the gap. */
export function useTabMotion(tabs: string[]) {
  const strip = useRef<HTMLUListElement>(null);
  const last = useRef<Map<string, Spot>>(undefined);
  const key = tabs.join();
  useLayoutEffect(() => {
    if (!strip.current) return;
    const before = last.current;
    const list = strip.current;
    const spots = last.current = measure(list, '.tab');
    if (before) return animate(() => glide(list, '.tab', before, spots));
  }, [key]);
  return strip;
}

/** The selected face slides between options instead of jumping. */
export function useThumbMotion(value: string) {
  const group = useRef<HTMLDivElement>(null);
  const last = useRef<{ left: number; width: number }>(undefined);
  useLayoutEffect(() => {
    const thumb = group.current?.querySelector<HTMLElement>('.thumb');
    const button = thumb?.parentElement;
    if (!thumb || !button) {
      last.current = undefined;
      return;
    }
    const before = last.current;
    last.current = { left: button.offsetLeft, width: button.offsetWidth };
    if (!before || before.left === button.offsetLeft) return;
    return animate(() => {
      gsap.from(thumb, { x: before.left - button.offsetLeft, width: before.width, duration: 0.28, ...settle });
    });
  }, [value]);
  return group;
}

/** Confirms a decision: the check pops, then the new status and history entry settle in. */
export function useDecisionMotion(form: RefObject<HTMLElement | null>, count: number) {
  useLayoutEffect(() => {
    const detail = form.current?.closest('.detail');
    if (!count || !detail) return;
    return animate(() => {
      const part = (selector: string) => detail.querySelectorAll(selector);
      gsap.timeline({ defaults: { clearProps: 'all' } })
        .from(part('.review-form .notice'), { opacity: 0, y: 6, duration: 0.2, ease: 'power2.out' })
        .from(part('.review-form .notice span svg'), { scale: 0, rotation: -30, duration: 0.45, ease: 'back.out(2.4)' }, 0.05)
        .from(part('.detail-state .status'), { scale: 0.85, duration: 0.4, ease: 'back.out(2.4)' }, 0.05)
        .from(part('.history li:last-child'), { opacity: 0, y: 8, duration: 0.28, ease: 'power3.out' }, 0.05)
        .from(part('.review-form .notice a svg'), { x: -6, duration: 0.3, ease: 'power3.out' }, 0.25);
    });
  }, [form, count]);
}

/** Rolls a changed number in from the direction it moved. */
export function useCountMotion(value: number) {
  const node = useRef<HTMLSpanElement>(null);
  const previous = useRef(value);
  useLayoutEffect(() => {
    const rise = value - previous.current;
    previous.current = value;
    if (!rise) return;
    return animate(() => {
      gsap.from(node.current, { y: rise > 0 ? 9 : -9, opacity: 0, duration: 0.32, ease: 'back.out(1.8)', clearProps: 'all' });
    });
  }, [value]);
  return node;
}
