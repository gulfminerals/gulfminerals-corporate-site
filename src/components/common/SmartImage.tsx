import { useEffect, useState } from 'react';
import {
  Anchor,
  Box,
  Boxes,
  Compass,
  Droplets,
  Factory,
  FlaskConical,
  Layers,
  Mountain,
  Plane,
  ShieldCheck,
  Truck,
} from 'lucide-react';

export type VisualTone = 'gold' | 'navy' | 'charcoal' | 'steel' | 'slate' | 'rust' | 'copper';
export type VisualIconKey =
  | 'layers'
  | 'mountain'
  | 'droplets'
  | 'flask'
  | 'box'
  | 'boxes'
  | 'compass'
  | 'truck'
  | 'plane'
  | 'ship'
  | 'factory'
  | 'inspect';

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  tone?: VisualTone;
  icon?: VisualIconKey;
  label?: string;
  loading?: 'eager' | 'lazy';
  width?: number;
  height?: number;
}

const toneClasses: Record<VisualTone, { bg: string; stroke: string; text: string; accent: string }> = {
  gold: {
    bg: 'bg-[#0B1220]',
    stroke: 'text-[#E0AE48]',
    text: 'text-white',
    accent: '#E0AE48',
  },
  navy: {
    bg: 'bg-[#0F172A]',
    stroke: 'text-[#E0AE48]',
    text: 'text-white',
    accent: '#3B82F6',
  },
  charcoal: {
    bg: 'bg-[#111827]',
    stroke: 'text-[#E0AE48]',
    text: 'text-white',
    accent: '#94A3B8',
  },
  steel: {
    bg: 'bg-[#0D1A2D]',
    stroke: 'text-[#E0AE48]',
    text: 'text-white',
    accent: '#60A5FA',
  },
  slate: {
    bg: 'bg-[#141D2E]',
    stroke: 'text-[#E0AE48]',
    text: 'text-white',
    accent: '#E0AE48',
  },
  rust: {
    bg: 'bg-[#1B1715]',
    stroke: 'text-[#E0AE48]',
    text: 'text-white',
    accent: '#D97706',
  },
  copper: {
    bg: 'bg-[#16171F]',
    stroke: 'text-[#E0AE48]',
    text: 'text-white',
    accent: '#E0AE48',
  },
};

function renderIcon(icon: VisualIconKey, className: string) {
  switch (icon) {
    case 'mountain':
      return <Mountain className={className} strokeWidth={1.5} />;
    case 'droplets':
      return <Droplets className={className} strokeWidth={1.5} />;
    case 'flask':
      return <FlaskConical className={className} strokeWidth={1.5} />;
    case 'box':
      return <Box className={className} strokeWidth={1.5} />;
    case 'boxes':
      return <Boxes className={className} strokeWidth={1.5} />;
    case 'compass':
      return <Compass className={className} strokeWidth={1.5} />;
    case 'truck':
      return <Truck className={className} strokeWidth={1.5} />;
    case 'plane':
      return <Plane className={className} strokeWidth={1.5} />;
    case 'ship':
      return <Anchor className={className} strokeWidth={1.5} />;
    case 'factory':
      return <Factory className={className} strokeWidth={1.5} />;
    case 'inspect':
      return <ShieldCheck className={className} strokeWidth={1.5} />;
    default:
      return <Layers className={className} strokeWidth={1.5} />;
  }
}

export function SmartImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  tone = 'navy',
  icon = 'layers',
  label,
  loading = 'lazy',
  width,
  height,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  const style = toneClasses[tone];

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative overflow-hidden flex flex-col items-center justify-center p-6 ${style.bg} ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(ellipse 75% 65% at 80% 15%, ${style.accent}33, transparent 60%), radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)`,
            backgroundSize: '100% 100%, 20px 20px',
          }}
        />
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
          viewBox="0 0 400 300"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <path
            d="M-30 235 C90 120, 220 270, 430 105"
            stroke={style.accent}
            strokeOpacity="0.55"
            strokeWidth="1.25"
          />
          <circle
            cx="320"
            cy="72"
            r="88"
            stroke={style.accent}
            strokeOpacity="0.24"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <circle
            cx="320"
            cy="72"
            r="58"
            stroke="#FFFFFF"
            strokeOpacity="0.14"
            strokeWidth="1"
          />
        </svg>

        <div className="relative z-10 flex flex-col items-center text-center gap-3 max-w-[260px]">
          <div className={`w-12 h-12 rounded-xl border border-white/15 bg-white/10 backdrop-blur-sm flex items-center justify-center ${style.stroke}`}>
            {renderIcon(icon, 'w-6 h-6')}
          </div>
          {label && (
            <span className={`font-display text-sm font-semibold tracking-tight ${style.text}`}>
              {label}
            </span>
          )}
          <span className="text-xs text-slate-300 leading-snug">{alt}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#E5E9F0] ${className}`}>
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding={loading === 'eager' ? 'sync' : 'async'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
