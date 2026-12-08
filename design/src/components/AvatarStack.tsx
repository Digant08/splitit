import type { MemberProfile } from '../data/mockData';

interface AvatarBadgeProps {
  initials: string;
  name: string;
  hue?: MemberProfile['avatarHue'];
  size?: 'sm' | 'md' | 'lg';
}

const HUE_STYLES: Record<MemberProfile['avatarHue'], { bg: string; fg: string }> = {
  mint: { bg: 'var(--positive-soft-bg)', fg: 'var(--positive-soft-fg)' },
  sky: { bg: 'var(--sky-soft-bg)', fg: 'var(--sky-soft-fg)' },
  amber: { bg: 'var(--amber-soft-bg)', fg: 'var(--amber-soft-fg)' },
  violet: { bg: 'var(--violet-soft-bg)', fg: 'var(--violet-soft-fg)' },
  coral: { bg: 'var(--negative-soft-bg)', fg: 'var(--negative-soft-fg)' },
};

const SIZE_CLASSES: Record<NonNullable<AvatarBadgeProps['size']>, string> = {
  sm: 'h-7 w-7 text-[11px]',
  md: 'h-9 w-9 text-xs',
  lg: 'h-11 w-11 text-sm',
};

export function AvatarBadge({
  initials,
  name,
  hue = 'sky',
  size = 'md',
}: AvatarBadgeProps) {
  const colors = HUE_STYLES[hue];
  return (
    <span
      title={name}
      aria-label={name}
      style={{ backgroundColor: colors.bg, color: colors.fg }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] font-display font-bold tracking-tight ${SIZE_CLASSES[size]}`}
    >
      {initials}
    </span>
  );
}

interface AvatarStackProps {
  initialsList: string[];
}

const STACK_HUES: MemberProfile['avatarHue'][] = [
  'mint',
  'sky',
  'violet',
  'amber',
  'coral',
];

export function AvatarStack({ initialsList }: AvatarStackProps) {
  return (
    <div className="flex items-center -space-x-2" aria-label="Group members">
      {initialsList.slice(0, 4).map((initials, index) => {
        const hue = STACK_HUES[index % STACK_HUES.length] ?? 'sky';
        const colors = HUE_STYLES[hue];
        return (
          <span
            key={`${initials}-${index}`}
            style={{ backgroundColor: colors.bg, color: colors.fg }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[var(--bg-surface)] font-display text-[11px] font-bold tracking-tight"
          >
            {initials}
          </span>
        );
      })}
      {initialsList.length > 4 && (
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[var(--bg-surface)] bg-[var(--bg-raised)] font-display text-[11px] font-bold text-[var(--text-primary)]">
          +{initialsList.length - 4}
        </span>
      )}
    </div>
  );
}
