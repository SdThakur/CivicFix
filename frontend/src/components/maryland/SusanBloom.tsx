import React from 'react';
import { BlackEyedSusan } from './Symbols';

/**
 * Success flourish: a Black-eyed Susan that blooms in, ringed by smaller blossoms.
 * Purely decorative; pair it with a visible text message.
 */
export default function SusanBloom({ size = 96, className = '' }: { size?: number; className?: string }) {
  const satellites = [0, 72, 144, 216, 288];
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size * 1.6, height: size * 1.6 }} aria-hidden="true">
      {satellites.map((deg, i) => (
        <span
          key={deg}
          className="absolute animate-susan-satellite"
          style={{
            transform: `rotate(${deg}deg) translateY(-${size * 0.68}px) rotate(-${deg}deg)`,
            animationDelay: `${120 + i * 60}ms`,
          }}
        >
          <BlackEyedSusan width={size * 0.28} height={size * 0.28} petals={11} />
        </span>
      ))}
      <BlackEyedSusan width={size} height={size} className="animate-susan-bloom" />
    </div>
  );
}
