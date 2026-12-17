'use client';

import React, { useEffect, useState } from 'react';
import { MarylandFlag } from '@/components/maryland/Heraldry';

interface GradientBackdropProps {
  showWatermark?: boolean;
}

export default function GradientBackdrop({ showWatermark = true }: GradientBackdropProps) {
  const [isPaused, setIsPaused] = useState(false);

  // Pause ambient background animation when the document is hidden to conserve GPU/battery
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsPaused(document.hidden);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const animationStyle = isPaused ? { animationPlayState: 'paused' } : undefined;

  return (
    <div className="md-mesh-backdrop" aria-hidden="true">
      {/* 1. Red warmth at the top-right edge (Chesapeake sunrise) */}
      <div 
        className="md-mesh-backdrop-red-top animate-mesh-drift" 
        style={{ animationDuration: '72s', ...animationStyle }} 
      />

      {/* 2. Gold sunrise core (top-right) */}
      <div 
        className="md-mesh-backdrop-gold-top animate-mesh-drift" 
        style={{ animationDuration: '84s', animationDirection: 'alternate-reverse', ...animationStyle }} 
      />

      {/* 3. Chesapeake Bay haze (bottom-left) */}
      <div 
        className="md-mesh-backdrop-bottom animate-mesh-drift" 
        style={{ animationDuration: '92s', ...animationStyle }} 
      />

      {/* 4. Maryland flag heraldry, fading out from the top-left canton */}
      {showWatermark && <MarylandFlag className="md-flag-watermark" />}
    </div>
  );
}
