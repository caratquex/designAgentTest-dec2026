import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';

interface RevealProps {
  children: ReactNode;
  variant?: 'rise' | 'curtain';
  delayMs?: number;
  className?: string;
}

export function Reveal({
  children,
  variant = 'rise',
  delayMs = 0,
  className = '',
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState<'pending' | 'visible'>(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return 'visible';
    }
    return 'pending';
  });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      setState('visible');
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      setState('visible');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setState('visible');
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.04 }
    );

    observer.observe(el);

    const onReduceChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setState('visible');
        observer.disconnect();
      }
    };
    mediaQuery.addEventListener('change', onReduceChange);

    return () => {
      observer.disconnect();
      mediaQuery.removeEventListener('change', onReduceChange);
    };
  }, []);

  const cappedDelay = Math.min(Math.max(0, delayMs), 220);

  return (
    <div
      ref={ref}
      data-reveal={state}
      data-reveal-variant={variant}
      style={{ '--reveal-delay': `${cappedDelay}ms` } as CSSProperties}
      className={className}
    >
      {children}
    </div>
  );
}

interface AccordionPanelProps {
  open: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
}

export function AccordionPanel({
  open,
  id,
  className = '',
  children,
}: AccordionPanelProps) {
  return (
    <div
      id={id}
      data-open={open ? 'true' : 'false'}
      aria-hidden={!open}
      className={`brik-accordion-grid ${className}`}
    >
      <div className="overflow-hidden">{children}</div>
    </div>
  );
}
