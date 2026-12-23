export default function Logo({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="rc-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#00c6ff" />
          <stop offset="1" stopColor="#1b6bff" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="#0a1428" />
      {/* speed lines */}
      <rect x="6" y="24" width="14" height="4" rx="2" fill="url(#rc-g)" opacity="0.55" />
      <rect x="4" y="31" width="12" height="4" rx="2" fill="url(#rc-g)" opacity="0.4" />
      <rect x="8" y="38" width="10" height="4" rx="2" fill="url(#rc-g)" opacity="0.25" />
      {/* R upper: arrow-like bowl */}
      <path
        d="M24 14h18a11 11 0 0 1 8 18.5l-9 9.5h-10l9-9.5A5 5 0 0 0 36 24H24z"
        fill="url(#rc-g)"
      />
      {/* R leg */}
      <path d="M24 30h11l-10 21H14z" fill="url(#rc-g)" />
      {/* code marks */}
      <text x="10" y="33" fontFamily="Consolas, monospace" fontSize="15" fontWeight="bold" fill="#ffffff">&lt;&lt;</text>
      <text x="40" y="26" fontFamily="Consolas, monospace" fontSize="13" fontWeight="bold" fill="#ffffff">&gt;</text>
    </svg>
  )
}
