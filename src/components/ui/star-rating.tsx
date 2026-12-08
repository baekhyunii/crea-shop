import * as React from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  rating: number;
  reviewCount?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  interactive?: boolean;
  onRate?: (rating: number) => void;
}

const sizeMap = {
  sm: 'h-3 w-3',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
};

const textSizeMap = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

export function StarRating({
  rating,
  reviewCount,
  size = 'md',
  className,
  interactive = false,
  onRate,
}: StarRatingProps) {
  const [hovered, setHovered] = React.useState(0);
  const iconSize = sizeMap[size];
  const textSize = textSizeMap[size];

  return (
    <div className={cn('flex items-center gap-1', className)}>
      <div className="flex items-center">
        {Array.from({ length: 5 }).map((_, i) => {
          const filled = interactive ? (hovered || rating) >= i + 1 : rating >= i + 1;
          const halfFilled = !filled && rating > i && rating < i + 1;
          return (
            <span
              key={i}
              className={cn(interactive && 'cursor-pointer transition-transform hover:scale-110')}
              onMouseEnter={() => interactive && setHovered(i + 1)}
              onMouseLeave={() => interactive && setHovered(0)}
              onClick={() => interactive && onRate?.(i + 1)}
            >
              <Star
                className={cn(
                  iconSize,
                  'transition-colors',
                  filled
                    ? 'fill-amber-400 text-amber-400'
                    : halfFilled
                    ? 'fill-amber-200 text-amber-400'
                    : 'fill-muted text-muted-foreground'
                )}
              />
            </span>
          );
        })}
      </div>
      {reviewCount != null && reviewCount > 0 && (
        <span className={cn(textSize, 'text-muted-foreground')}>({reviewCount})</span>
      )}
    </div>
  );
}
