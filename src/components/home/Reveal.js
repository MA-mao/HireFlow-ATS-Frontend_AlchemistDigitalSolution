"use client";

import { useEffect, useRef, useState } from "react";

// Fades a block in the first time it scrolls into view.
export default function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (node.getBoundingClientRect().top < window.innerHeight) return undefined;
    setHidden(true);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setHidden(false);
        observer.disconnect();
      }
    }, { threshold: 0.15 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${hidden ? "reveal-hidden" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}
