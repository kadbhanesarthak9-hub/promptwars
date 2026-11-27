import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export default function AnimatedCounter({ value = 0, suffix = '', duration = 1.1 }) {
  const numericTarget = Number(value) || 0;
  const prefersReduced = usePrefersReducedMotion();
  const [displayValue, setDisplayValue] = useState(prefersReduced ? numericTarget : 0);
  const elRef = useRef(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (prefersReduced) {
      setDisplayValue(numericTarget);
      return undefined;
    }

    const node = elRef.current;
    if (!node) return undefined;

    const runCountAnimation = () => {
      const proxy = { val: hasAnimatedRef.current ? displayValue : 0 };
      hasAnimatedRef.current = true;
      gsap.to(proxy, {
        val: numericTarget,
        duration,
        ease: 'power3.out',
        onUpdate: () => {
          setDisplayValue(Math.round(proxy.val));
        },
      });
    };

    if (typeof IntersectionObserver === 'undefined') {
      runCountAnimation();
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            runCountAnimation();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [numericTarget, prefersReduced, duration]);

  return (
    <span ref={elRef} className="tabular-nums">
      {displayValue}
      {suffix}
    </span>
  );
}
