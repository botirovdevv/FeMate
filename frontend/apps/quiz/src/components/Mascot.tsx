import { GROUPS, type Personality } from '@/quiz/personalities';
import { Icon } from './icons';

// A soft "3D" badge: group-coloured squircle with a highlight, a drop shadow and a coin orbiting it.
export function Mascot({ p, size = 160, float = true }: { p: Personality; size?: number; float?: boolean }) {
  const g = GROUPS[p.group];
  return (
    <div className={`relative ${float ? 'mascot-float' : ''}`} style={{ width: size, height: size }}>
      <div
        className="absolute inset-0 rounded-[30%]"
        style={{
          background: `radial-gradient(120% 120% at 30% 20%, ${g.soft} 0%, ${g.color} 55%, color-mix(in srgb, ${g.color} 70%, #101828) 100%)`,
          boxShadow: `0 ${size * 0.12}px ${size * 0.25}px -${size * 0.08}px color-mix(in srgb, ${g.color} 60%, transparent), inset 0 -${size * 0.05}px ${size * 0.1}px rgb(0 0 0 / 0.18), inset 0 ${size * 0.04}px ${size * 0.06}px rgb(255 255 255 / 0.5)`,
        }}
      />
      <div className="absolute rounded-full bg-white/45 blur-[2px]" style={{ left: '18%', top: '10%', width: '38%', height: '16%', transform: 'rotate(-12deg)' }} />
      <div className="absolute inset-0 grid place-items-center text-white drop-shadow-[0_3px_6px_rgba(16,24,40,0.35)]">
        <Icon name={p.icon} size={size * 0.48} strokeWidth={1.8} />
      </div>
      <div
        className="mascot-coin absolute grid place-items-center rounded-full font-display font-extrabold text-[#7a5a00]"
        style={{
          width: size * 0.26,
          height: size * 0.26,
          right: -size * 0.06,
          top: -size * 0.04,
          fontSize: size * 0.12,
          background: 'radial-gradient(circle at 35% 30%, #fff3c4, #FFD166 55%, #e0a100)',
          boxShadow: '0 6px 14px -4px rgb(224 161 0 / 0.6), inset 0 -2px 3px rgb(0 0 0 / 0.15)',
        }}
      >
        F
      </div>
    </div>
  );
}
