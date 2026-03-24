
import React from 'react';

interface LogoProps {
  className?: string;
  color?: string;
}

export default function Logo({ className = "w-full h-full", color = "#dc2626" }: LogoProps) {
  return (
    <svg viewBox="0 0 120 40" className={className} xmlns="http://www.w3.org/2000/svg">
      {/* Professional Geometric NXT Logo */}
      <g fill={color}>
        {/* N - Modern slanted style */}
        <path d="M10 10 H18 L32 25 V10 H40 V30 H32 L18 15 V30 H10 V10 Z" />
        {/* X - Dynamic crossing strokes */}
        <path d="M45 10 H53 L62 20 L71 10 H79 L66 25 L79 40 H71 L62 30 L53 40 H45 L58 25 L45 10 Z" />
        {/* T - Clean balanced T */}
        <path d="M84 10 H110 V17 H101 V30 H93 V17 H84 V10 Z" />
      </g>
      {/* Modern Accent - Gradient-like opacity bars */}
      <rect x="10" y="34" width="30" height="2" fill={color} opacity="0.4" rx="1" />
      <rect x="45" y="34" width="34" height="2" fill={color} opacity="0.2" rx="1" />
      <rect x="84" y="34" width="26" height="2" fill={color} opacity="0.4" rx="1" />
    </svg>
  );
}
