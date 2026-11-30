import React from 'react';

interface TravectoLogoProps {
  className?: string;
  size?: number;
}

export const TravectoLogo: React.FC<TravectoLogoProps> = ({
  className = 'h-8 w-8',
  size = 32,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-label="Travecto Logo"
    >
      <defs>
        <linearGradient id="travectoGradient" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#004AC6" />
        </linearGradient>
        <linearGradient id="routeGradient" x1="8" y1="24" x2="24" y2="8" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6CF8BB" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
      </defs>

      {/* Modern Squircle Background */}
      <rect width="32" height="32" rx="9" fill="url(#travectoGradient)" />

      {/* Route Path: Dynamic curved itinerary vector */}
      <path
        d="M8 23C8 17.5 12 14.5 16 14.5C20 14.5 24 11.5 24 9"
        stroke="url(#routeGradient)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Departure Waypoint Node (Start) */}
      <circle cx="8" cy="23" r="2.5" fill="#FFFFFF" />
      <circle cx="8" cy="23" r="1.2" fill="#004AC6" />

      {/* Multimodal Hub Node (Middle) */}
      <circle cx="16" cy="14.5" r="2" fill="#6CF8BB" />

      {/* Destination Arrow / Star Node (Target) */}
      <circle cx="24" cy="9" r="3" fill="#FFFFFF" />
      <circle cx="24" cy="9" r="1.5" fill="#2563EB" />
    </svg>
  );
};
