import React from 'react';

interface ShapeSvgProps {
  shapeId: string;
  color: string;
  size?: number;
  className?: string;
}

export const ShapeSvg: React.FC<ShapeSvgProps> = ({shapeId, color, size = 72, className = ''}) => {
  const stroke = 'rgba(31, 45, 61, 0.22)';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
    >
      {shapeId === 'circle' && (
        <circle cx="50" cy="50" r="40" fill={color} stroke={stroke} strokeWidth="4" />
      )}
      {shapeId === 'square' && (
        <rect x="14" y="14" width="72" height="72" rx="10" fill={color} stroke={stroke} strokeWidth="4" />
      )}
      {shapeId === 'triangle' && (
        <polygon points="50,12 90,84 10,84" fill={color} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
      )}
      {shapeId === 'rectangle' && (
        <rect x="8" y="24" width="84" height="52" rx="8" fill={color} stroke={stroke} strokeWidth="4" />
      )}
      {shapeId === 'star' && (
        <polygon
          points="50,8 62,36 92,38 69,58 76,88 50,72 24,88 31,58 8,38 38,36"
          fill={color}
          stroke={stroke}
          strokeWidth="4"
          strokeLinejoin="round"
        />
      )}
      {shapeId === 'heart' && (
        <path
          d="M50 86 C50 86 12 62 12 35 C12 20 24 12 36 12 C44 12 48 18 50 22 C52 18 56 12 64 12 C76 12 88 20 88 35 C88 62 50 86 50 86 Z"
          fill={color}
          stroke={stroke}
          strokeWidth="4"
          strokeLinejoin="round"
        />
      )}
      {shapeId === 'oval' && (
        <ellipse cx="50" cy="50" rx="42" ry="28" fill={color} stroke={stroke} strokeWidth="4" />
      )}
      {shapeId === 'diamond' && (
        <polygon points="50,8 88,50 50,92 12,50" fill={color} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
      )}
    </svg>
  );
};

interface AnalogClockSvgProps {
  hour: number;
  minute: number;
  size?: number;
}

export const AnalogClockSvg: React.FC<AnalogClockSvgProps> = ({hour, minute, size = 210}) => {
  const minuteAngle = minute * 6;
  const hourAngle = ((hour % 12) + minute / 60) * 30;
  const numbers = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  return (
    <svg width={size} height={size} viewBox="0 0 220 220" role="img" aria-label={`Jam ${hour} lebih ${minute} menit`}>
      {/* Outer colorful rim */}
      <circle cx="110" cy="110" r="102" fill="#0EA5E9" />
      <circle cx="110" cy="110" r="91" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="4" />

      {/* Tick marks */}
      {Array.from({length: 60}, (_, i) => {
        const isHour = i % 5 === 0;
        const rad = ((i * 6 - 90) * Math.PI) / 180;
        const r1 = isHour ? 79 : 84;
        const r2 = 88;
        return (
          <line
            key={i}
            x1={110 + r1 * Math.cos(rad)}
            y1={110 + r1 * Math.sin(rad)}
            x2={110 + r2 * Math.cos(rad)}
            y2={110 + r2 * Math.sin(rad)}
            stroke={isHour ? '#0284C7' : '#CBD5E1'}
            strokeWidth={isHour ? 3.5 : 1.5}
            strokeLinecap="round"
          />
        );
      })}

      {/* Clock numbers */}
      {numbers.map((num, idx) => {
        const rad = ((idx * 30 - 90) * Math.PI) / 180;
        const r = 65;
        return (
          <text
            key={num}
            x={110 + r * Math.cos(rad)}
            y={110 + r * Math.sin(rad)}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="16"
            fontWeight="700"
            fill="#1F2D3D"
            className="font-display tabular-nums"
          >
            {num}
          </text>
        );
      })}

      {/* Hour hand (short, coral) */}
      <line
        x1="110"
        y1="110"
        x2="110"
        y2="62"
        stroke="#F43F5E"
        strokeWidth="8"
        strokeLinecap="round"
        transform={`rotate(${hourAngle} 110 110)`}
      />

      {/* Minute hand (long, sky blue) */}
      <line
        x1="110"
        y1="110"
        x2="110"
        y2="38"
        stroke="#0284C7"
        strokeWidth="5.5"
        strokeLinecap="round"
        transform={`rotate(${minuteAngle} 110 110)`}
      />

      {/* Center cap */}
      <circle cx="110" cy="110" r="8" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2.5" />
    </svg>
  );
};
