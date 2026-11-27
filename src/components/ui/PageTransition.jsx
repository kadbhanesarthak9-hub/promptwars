import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

gsap.registerPlugin(useGSAP);

export default function PageTransition({ routeKey, children, className = '' }) {
  const containerRef = useRef(null);
  const prefersReduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      if (prefersReduced || !containerRef.current) return;

      gsap.fromTo(
        containerRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.42, ease: 'power3.out', clearProps: 'transform' }
      );

      const cards = containerRef.current.querySelectorAll('.spatial-enter');
      if (cards.length) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 14, scale: 0.99 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.44,
            stagger: 0.045,
            ease: 'power2.out',
            clearProps: 'transform',
          }
        );
      }

      const floaters = containerRef.current.querySelectorAll('.gsap-float');
      if (floaters.length) {
        gsap.to(floaters, {
          y: -4,
          duration: 3.6,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          stagger: 0.4,
        });
      }
    },
    { scope: containerRef, dependencies: [routeKey, prefersReduced] }
  );

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
