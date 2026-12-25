export function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <span className={`grid leading-none text-brand ${className}`}>
      <span className="text-[0.32em] font-semibold tracking-[0.2em]">
        WARUNG KOPI
      </span>
      <span className="font-script">Swasana</span>
    </span>
  );
}
