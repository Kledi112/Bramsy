type BrandLogoProps = {
  className?: string;
  /** Use on dark surfaces (footer) so the light wordmark shows regardless of theme. */
  onDark?: boolean;
};

/** Theme-ready brand mark. No toggle yet — follows light by default, `.dark` later. */
export function BrandLogo({ className = "h-9", onDark = false }: BrandLogoProps) {
  if (onDark) {
    return (
      <span className={`relative inline-flex items-center ${className}`}>
        <img
          src="/dark-logo.png"
          alt="Bramsy"
          className="h-full w-auto object-contain object-left"
        />
      </span>
    );
  }

  return (
    <span className={`relative inline-flex items-center ${className}`}>
      <img
        src="/white-logo.png"
        alt="Bramsy"
        className="logo-light h-full w-auto object-contain object-left"
      />
      <img
        src="/dark-logo.png"
        alt="Bramsy"
        className="logo-dark h-full w-auto object-contain object-left"
      />
    </span>
  );
}
