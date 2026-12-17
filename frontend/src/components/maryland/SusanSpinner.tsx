import React from 'react';
import { BlackEyedSusan } from './Symbols';

/** Loading indicator: a slowly turning Black-eyed Susan. Static under reduced motion. */
export default function SusanSpinner({
  size = 32,
  label = 'Loading',
  className = '',
}: {
  size?: number;
  label?: string;
  className?: string;
}) {
  return (
    <span role="status" className={`inline-flex items-center justify-center ${className}`}>
      <BlackEyedSusan width={size} height={size} className="animate-susan-spin" />
      <span className="sr-only">{label}</span>
    </span>
  );
}
