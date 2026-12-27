import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Reveals [data-reveal] children with a soft, staggered rise as the section
 * scrolls into view. Overshooting "back.out(1.4)" + blur-fade keeps the
 * motion smooth and lively without being distracting.
 */
export function useGsapReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion) return; // leave content fully visible

    const targets = el.querySelectorAll('[data-reveal]');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { y: 48, opacity: 0, filter: 'blur(6px)' },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 1,
          stagger: 0.1,
          ease: 'back.out(1.35)',
          scrollTrigger: { trigger: el, start: 'top 80%', once: true },
          clearProps: 'filter', // avoid lingering blur compositing after reveal
        }
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return ref;
}
