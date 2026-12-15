export default function Spinner({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={`h-7 w-7 motion-safe:animate-spin text-plum ${className}`} fill="none" role="img" aria-label="Awaiting review">
      <circle cx="12" cy="12" r="9.5" stroke="#DDD5F2" strokeWidth="2.5" />
      <path d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}