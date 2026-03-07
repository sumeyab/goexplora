import Link from 'next/link';

import { cn } from '@kit/ui/utils';

function LogoImage({
  className,
  width = 105,
}: {
  className?: string;
  width?: number;
}) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className="text-xl md:text-2xl font-bold tracking-tighter text-foreground">
        EXPLORA
      </span>
      {/* Optional: Add a small decorative element like a dot or sparkle */}
      <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-primary mt-1"></div>
    </div>
  );
}

export function AppLogo({
  href,
  label,
  className,
}: {
  href?: string | null;
  className?: string;
  label?: string;
}) {
  if (href === null) {
    return <LogoImage className={className} />;
  }

  return (
    <Link aria-label={label ?? 'Home Page'} href={href ?? '/'}>
      <LogoImage className={className} />
    </Link>
  );
}
