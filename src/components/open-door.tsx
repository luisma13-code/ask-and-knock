/** The open-door logo mark. Same drawing as src/app/icon.svg (the favicon); change both together. */
export function DoorMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden focusable="false">
      <rect width="64" height="64" rx="15" fill="#23356b" />
      <path d="M17 51H47L54 59H17Z" fill="#9c8150" />
      <path d="M17 51V27a15 15 0 0 1 30 0V51Z" fill="#ffcf70" />
      <path d="M17 51V27C17 18 24 15.5 32 18V46Z" fill="#6480cc" />
      <circle cx="28" cy="33.5" r="2" fill="#ffefc4" />
    </svg>
  );
}

/**
 * The large doorway on the home page. Decorative. Colors come from the theme,
 * so it is a sunlit door in light mode and a lamplit one at night.
 */
export function OpenDoor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 440" className={className} aria-hidden focusable="false">
      <defs>
        <linearGradient id="door-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--door-light-top)" />
          <stop offset="1" stopColor="var(--door-light)" />
        </linearGradient>
        <linearGradient id="door-spill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--door-light)" stopOpacity=".75" />
          <stop offset="1" stopColor="var(--door-light)" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="door-glow">
          <stop offset="0" stopColor="var(--door-light)" stopOpacity=".5" />
          <stop offset="1" stopColor="var(--door-light)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="205" cy="200" rx="195" ry="200" fill="url(#door-glow)" />

      {/* Stone surround, then the light inside */}
      <path d="M88 362V158a112 112 0 0 1 224 0V362Z" fill="var(--door-frame)" />
      <path d="M108 362V158a92 92 0 0 1 184 0V362Z" fill="url(#door-light)" />

      {/* Light on the steps */}
      <rect x="70" y="362" width="260" height="20" rx="4" fill="var(--door-step)" />
      <rect x="48" y="382" width="304" height="22" rx="4" fill="var(--door-step)" opacity=".75" />
      <path d="M108 362H292L372 440H118Z" fill="url(#door-spill)" />

      {/* The door, swung open on its left hinge */}
      <path d="M108 362V158C108 104 148 82 198 96V332Z" fill="var(--door-leaf)" />
      <path d="M124 246V164C124 128 148 112 183 118V234Z" fill="var(--door-panel)" />
      <path d="M124 264L183 250V318L124 338Z" fill="var(--door-panel)" />
      <path d="M198 96V332" stroke="var(--door-light-top)" strokeWidth="3" />
      <circle cx="189" cy="242" r="6" fill="var(--door-light-top)" />
      {/* Hanging knocker */}
      <circle cx="154" cy="186" r="11" fill="none" stroke="var(--door-light)" strokeWidth="4" />
      <circle cx="154" cy="174" r="4.5" fill="var(--door-light)" />
    </svg>
  );
}
