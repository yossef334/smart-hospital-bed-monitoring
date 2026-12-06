interface BrandIconProps {
  className?: string;
  iconClassName?: string;
}

export function BrandIcon({
  className = 'w-7 h-7 sm:w-8 sm:h-8 rounded-lg',
  iconClassName = 'w-4 h-4 sm:w-[18px] sm:h-[18px]',
}: BrandIconProps) {
  return (
    <div
      className={`bg-gradient-to-br from-[#0D9488] to-[#10B981] text-white flex items-center justify-center shrink-0 shadow-xs ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={iconClassName}
      >
        {/* Headboard & headboard leg */}
        <path
          d="M3 6.5V17.5"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* Footboard & footboard leg */}
        <path
          d="M21 11.5V17.5"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* Bed frame bar */}
        <path
          d="M3 14.5H21"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* Pillow */}
        <rect x="5.2" y="9.8" width="4" height="2.9" rx="1.2" fill="currentColor" />
        {/* Raised mattress / blanket contour */}
        <path
          d="M10.4 14.5V10.6C10.4 10.16 10.76 9.8 11.2 9.8H18.4C19.84 9.8 21 10.96 21 12.4V14.5H10.4Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}
