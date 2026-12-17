export default function Eyebrow({
  label,
  className = "",
  textColor = "currentColor",
}: {
  label: string;
  className?: string;
  textColor?: string;
}) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        aria-hidden="true"
        className="w-[3px] h-[16px] bg-[var(--accent-lime,#d9ff1c)] inline-block shrink-0"
      />
      <span
        style={{ color: textColor }}
        className="font-display text-[16px] font-normal leading-[1.1em] uppercase tracking-normal"
      >
        {label}
      </span>
    </div>
  );
}
