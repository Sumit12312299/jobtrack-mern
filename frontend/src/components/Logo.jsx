const Logo = ({ size = 40, className = '' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 64 64"
    width={size}
    height={size}
    fill="none"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="jtNavLogoGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1d74f5" />
        <stop offset="100%" stopColor="#0b4cc7" />
      </linearGradient>
      <linearGradient id="jtNavCheckGrad" x1="36" y1="34" x2="54" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#34d399" />
        <stop offset="100%" stopColor="#10b981" />
      </linearGradient>
    </defs>

    <rect width="64" height="64" rx="16" fill="url(#jtNavLogoGrad)" />

    <path
      d="M24 22v-3a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3"
      stroke="#ffffff"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    <rect
      x="13"
      y="22"
      width="38"
      height="26"
      rx="6"
      fill="#ffffff"
      fillOpacity="0.96"
    />

    <path
      d="M13 32h38"
      stroke="#0b63e5"
      strokeWidth="2.2"
      strokeOpacity="0.3"
    />
    <rect x="28" y="29" width="8" height="6" rx="2" fill="#0b63e5" />

    <circle cx="46" cy="44" r="11" fill="url(#jtNavCheckGrad)" stroke="#0e5bd8" strokeWidth="2.4" />
    <path
      d="M41.3 44.2l3.1 3.1 6.3-6.5"
      stroke="#ffffff"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default Logo;
