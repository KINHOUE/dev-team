import { cx } from '@dev-team/design-system';
import { Icon } from './Icon';

interface RatingProps {
  value: number;
  max?: number;
  className?: string;
  size?: 'sm' | 'md';
}

/** Note en étoiles (5 étoiles dont N pleines) avec libellé accessible. */
export function Rating({ value, max = 5, className, size = 'sm' }: RatingProps) {
  const stars = Array.from({ length: max }, (_, index) => index + 1);
  return (
    <span
      role="img"
      aria-label={`Note : ${value} sur ${max}`}
      className={cx('inline-flex items-center gap-0.5', className)}
    >
      {stars.map((star) => (
        <Icon
          key={star}
          name="star"
          filled
          className={cx(
            size === 'sm' ? 'h-4 w-4' : 'h-5 w-5',
            star <= value ? 'text-accent' : 'text-border-strong opacity-30',
          )}
        />
      ))}
    </span>
  );
}
