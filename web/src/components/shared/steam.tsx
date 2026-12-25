export function Steam({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 90 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      className={`steam pointer-events-none ${className}`}
      aria-hidden
    >
      <path d="M20 118C2 92 38 76 20 48S26 14 20 2" />
      <path d="M46 118C28 92 64 76 46 48S52 14 46 2" />
      <path d="M72 118C54 92 90 76 72 48S78 14 72 2" />
    </svg>
  );
}
