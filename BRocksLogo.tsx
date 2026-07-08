import React from 'react';

export interface BRocksLogoProps {
  className?: string;
  iconOnly?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl' | number;
  textColor?: string;
}

export default function BRocksLogo({
  className = '',
  iconOnly = false,
  size = 'md',
  textColor = 'text-[#2B2422]',
}: BRocksLogoProps) {
  let iconSize = 40;
  let textSize = 28;
  let gap = 8;

  if (typeof size === 'number') {
    iconSize = size;
    textSize = size * 0.72;
    gap = size * 0.16;
  } else {
    switch (size) {
      case 'sm':
        iconSize = 30;
        textSize = 20;
        gap = 6;
        break;

      case 'lg':
        iconSize = 72;
        textSize = 50;
        gap = 12;
        break;

      case 'xl':
        iconSize = 105;
        textSize = 72;
        gap = 16;
        break;

      case 'md':
      default:
        iconSize = 48;
        textSize = 34;
        gap = 8;
        break;
    }
  }

  const LogoSymbol = () => (
    <svg
      width={iconSize}
      height={iconSize}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-label="B Rocks logo symbol"
    >
      <defs>
        <linearGradient
          id="brocks-orange"
          x1="0"
          y1="0"
          x2="120"
          y2="120"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FF7900" />
          <stop offset="55%" stopColor="#F56A00" />
          <stop offset="100%" stopColor="#E95D00" />
        </linearGradient>

        <linearGradient
          id="brocks-yellow"
          x1="35"
          y1="5"
          x2="80"
          y2="110"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFF200" />
          <stop offset="45%" stopColor="#FFD900" />
          <stop offset="100%" stopColor="#FFB900" />
        </linearGradient>

        <linearGradient
          id="brocks-ribbon-orange"
          x1="45"
          y1="0"
          x2="95"
          y2="110"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FF9A00" />
          <stop offset="100%" stopColor="#E85B00" />
        </linearGradient>
      </defs>

      {/* Orange square background from original B Rocks symbol */}
      <path
        d="
          M8 10
          H63
          C78 10 91 15 100 25
          C108 34 112 45 112 57
          C112 70 107 81 97 89
          C88 98 75 103 60 103
          H8
          Z
        "
        fill="url(#brocks-orange)"
      />

      {/* Yellow upper ribbon */}
      <path
        d="
          M69 10
          C55 10 44 14 36 23
          C29 31 26 40 29 49
          C32 58 40 65 50 72
          L61 80
          C53 87 47 94 45 103
          H61
          C64 96 70 89 77 82
          C85 74 90 65 90 56
          C90 46 84 37 75 30
          C70 26 66 22 66 18
          C66 15 67 12 69 10
          Z
        "
        fill="url(#brocks-yellow)"
      />

      {/* Orange front ribbon creating intertwined B/S shape */}
      <path
        d="
          M70 10
          C85 10 96 16 101 27
          C107 39 104 51 95 60
          C89 66 81 70 73 72
          C67 74 63 77 61 80
          C56 76 50 72 45 68
          C54 61 62 56 69 52
          C77 48 82 42 82 35
          C82 27 77 20 70 17
          C67 15 67 12 70 10
          Z
        "
        fill="url(#brocks-ribbon-orange)"
      />

      {/* Lower yellow curve */}
      <path
        d="
          M45 103
          C47 93 53 85 61 80
          C66 85 71 91 75 97
          C77 100 78 102 79 103
          H61
          C57 99 53 96 50 94
          C48 97 46 100 45 103
          Z
        "
        fill="#FFC400"
      />
    </svg>
  );

  if (iconOnly) {
    return (
      <span
        className={`inline-flex items-center justify-center ${className}`}
      >
        <LogoSymbol />
      </span>
    );
  }

  return (
    <div
      id="b-rocks-logo-container"
      className={`inline-flex items-center select-none ${className}`}
      style={{
        gap: `${gap}px`,
      }}
    >
      <LogoSymbol />

      <div
        className="relative inline-flex items-center"
        style={{
          height: `${iconSize}px`,
        }}
      >
        {/* ROCKS */}
        <span
          className={`${textColor} uppercase whitespace-nowrap`}
          style={{
            fontFamily:
              '"Times New Roman", "Baskerville", "Libre Baskerville", Georgia, serif',
            fontSize: `${textSize}px`,
            fontWeight: 400,
            letterSpacing: '0.02em',
            lineHeight: 1,
            transform: 'scaleX(0.93)',
            transformOrigin: 'left center',
          }}
        >
          ROCKS
        </span>

        {/* Long underline */}
        <span
          aria-hidden="true"
          className="absolute bg-[#2B2422] dark:bg-white"
          style={{
            left: 0,
            right: 0,
            bottom: `${iconSize * 0.13}px`,
            height: Math.max(1, iconSize * 0.025),
          }}
        />

        {/* Diagonal slash after S */}
        <span
          aria-hidden="true"
          className="absolute bg-[#2B2422] dark:bg-white"
          style={{
            width: Math.max(1, iconSize * 0.025),
            height: `${iconSize * 0.75}px`,
            right: `${iconSize * 0.03}px`,
            bottom: `${iconSize * 0.12}px`,
            transform: 'rotate(47deg)',
            transformOrigin: 'bottom center',
          }}
        />
      </div>
    </div>
  );
}