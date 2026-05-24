"use client";

import { useEffect, useState } from "react";

type Particle = {
  id: number;
  left: number;
  size: number;
  color: string;
  duration: number;
  delay: number;
};

const COLORS = ["#b8934e", "#b8934e", "#40916c", "#e8d8a8", "#b8934e", "#40916c"];

function generateParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    size: 2 + Math.random() * 4,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    duration: 6 + Math.random() * 12,
    delay: Math.random() * 8,
  }));
}

export default function FloatingParticles({ count = 20 }: { count?: number }) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [reducedMotion, setReducedMotion] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    if (!mq.matches) setParticles(generateParticles(count));
    const handler = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (!e.matches) setParticles(generateParticles(count));
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [count]);

  if (reducedMotion) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden>
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.left}%`,
            bottom: "-4px",
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            boxShadow: `0 0 ${p.size * 4}px ${p.color}`,
            animation: `particle-float ${p.duration}s ease-in ${p.delay}s infinite both`,
          }}
        />
      ))}
      <style>{`
        @keyframes particle-float {
          0%   { transform: translateY(0) scale(0.8); opacity: 0; }
          8%   { opacity: 0.5; }
          25%  { opacity: 0.3; }
          60%  { opacity: 0.08; }
          100% { transform: translateY(-105vh) scale(0.15); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
