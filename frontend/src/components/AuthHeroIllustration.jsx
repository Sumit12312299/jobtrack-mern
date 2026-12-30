const AuthHeroIllustration = () => {
  return (
    <div className="relative w-full max-w-md xl:max-w-lg animate-fade-up" style={{ animationDelay: '180ms' }}>
      <svg
        viewBox="0 0 460 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto max-h-[210px] drop-shadow-2xl"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="jtCardBg" x1="0" y1="0" x2="460" y2="220" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(255,255,255,0.2)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.08)" />
          </linearGradient>
          <linearGradient id="jtTrend" x1="255" y1="150" x2="415" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
          <linearGradient id="jtBar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a5b4fc" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#818cf8" stopOpacity="0.45" />
          </linearGradient>
        </defs>

        {/* Subtle orbital rings */}
        <circle cx="410" cy="40" r="88" stroke="rgba(255,255,255,0.12)" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="40" cy="195" r="70" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />

        {/* Main glass dashboard card */}
        <rect
          x="18"
          y="22"
          width="424"
          height="176"
          rx="20"
          fill="url(#jtCardBg)"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1.2"
        />

        {/* Window header dots */}
        <circle cx="42" cy="44" r="4" fill="#fb7185" fillOpacity="0.85" />
        <circle cx="56" cy="44" r="4" fill="#fbbf24" fillOpacity="0.85" />
        <circle cx="70" cy="44" r="4" fill="#34d399" fillOpacity="0.85" />
        <rect x="88" y="39" width="84" height="10" rx="5" fill="rgba(255,255,255,0.25)" />
        <rect x="366" y="38" width="54" height="12" rx="6" fill="rgba(52,211,153,0.3)" />
        <circle cx="378" cy="44" r="3" fill="#34d399" />

        {/* Divider */}
        <line x1="18" y1="62" x2="442" y2="62" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />

        {/* Left side: Mini pipeline rows */}
        <g>
          {/* Row 1: Applied */}
          <rect x="36" y="78" width="194" height="30" rx="9" fill="rgba(255,255,255,0.12)" />
          <rect x="46" y="87" width="12" height="12" rx="4" fill="#60a5fa" />
          <rect x="66" y="86" width="72" height="6" rx="3" fill="rgba(255,255,255,0.85)" />
          <rect x="66" y="96" width="46" height="4" rx="2" fill="rgba(255,255,255,0.45)" />
          <rect x="176" y="86" width="44" height="14" rx="7" fill="rgba(96,165,250,0.3)" />

          {/* Row 2: Interview */}
          <rect x="36" y="116" width="194" height="30" rx="9" fill="rgba(255,255,255,0.12)" />
          <rect x="46" y="125" width="12" height="12" rx="4" fill="#fbbf24" />
          <rect x="66" y="124" width="84" height="6" rx="3" fill="rgba(255,255,255,0.85)" />
          <rect x="66" y="134" width="54" height="4" rx="2" fill="rgba(255,255,255,0.45)" />
          <rect x="172" y="124" width="48" height="14" rx="7" fill="rgba(251,191,36,0.32)" />

          {/* Row 3: Selected */}
          <rect x="36" y="154" width="194" height="30" rx="9" fill="rgba(255,255,255,0.16)" stroke="rgba(52,211,153,0.45)" strokeWidth="1" />
          <rect x="46" y="163" width="12" height="12" rx="4" fill="#34d399" />
          <rect x="66" y="162" width="66" height="6" rx="3" fill="rgba(255,255,255,0.9)" />
          <rect x="66" y="172" width="48" height="4" rx="2" fill="rgba(255,255,255,0.5)" />
          <rect x="176" y="162" width="44" height="14" rx="7" fill="rgba(52,211,153,0.35)" />
        </g>

        {/* Right side: Mini analytics chart */}
        <rect x="246" y="78" width="176" height="106" rx="12" fill="rgba(255,255,255,0.09)" />
        <rect x="262" y="92" width="62" height="6" rx="3" fill="rgba(255,255,255,0.7)" />

        {/* Bars */}
        <rect x="264" y="144" width="18" height="26" rx="4" fill="url(#jtBar)" />
        <rect x="292" y="130" width="18" height="40" rx="4" fill="url(#jtBar)" />
        <rect x="320" y="138" width="18" height="32" rx="4" fill="url(#jtBar)" />
        <rect x="348" y="116" width="18" height="54" rx="4" fill="url(#jtBar)" />
        <rect x="376" y="106" width="18" height="64" rx="4" fill="url(#jtBar)" />

        {/* Rising trend line */}
        <path
          d="M273 140 L301 124 L329 131 L357 110 L385 98"
          stroke="url(#jtTrend)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="385" cy="98" r="4.5" fill="#34d399" stroke="white" strokeWidth="1.5" />

        {/* Floating Offer Checkmark Badge */}
        <g transform="translate(416, 12)">
          <circle cx="14" cy="14" r="14" fill="#10b981" stroke="rgba(255,255,255,0.6)" strokeWidth="2" />
          <path d="M8.5 14.5 L12.2 18.2 L19.5 10.5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  );
};

export default AuthHeroIllustration;

