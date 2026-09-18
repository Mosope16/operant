export function OperantLogo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        {/* Gradients */}
        <linearGradient id="op-logo-top-l" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="45%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>

        <linearGradient id="op-logo-vert-l" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="65%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>

        <linearGradient id="op-logo-vert-r" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="65%" stopColor="#059669" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>

        <linearGradient id="op-logo-bot-r" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>

        <linearGradient id="op-logo-top-r" x1="100%" y1="0%" x2="20%" y2="100%">
          <stop offset="0%" stopColor="#047857" />
          <stop offset="50%" stopColor="#065F46" />
          <stop offset="100%" stopColor="#022C22" />
        </linearGradient>

        <linearGradient id="op-logo-bot-l" x1="0%" y1="20%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#065F46" />
          <stop offset="100%" stopColor="#022C22" />
        </linearGradient>

        <radialGradient id="op-logo-ambient" cx="50%" cy="50%" r="45%">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.3" />
          <stop offset="60%" stopColor="#059669" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ambient Energy Glow behind opening */}
      <circle cx="50" cy="50" r="32" fill="url(#op-logo-ambient)" />

      {/* Faceted Hexagonal Ring */}
      <g style={{ filter: "drop-shadow(0px 2px 4px rgba(16, 185, 129, 0.35))" }}>
        {/* Top-Left Face */}
        <polygon
          points="50,6 12,28 34,40.5 50,31"
          fill="url(#op-logo-top-l)"
          stroke="#6EE7B7"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
        {/* Left Vertical Face */}
        <polygon
          points="12,28 12,72 34,59.5 34,40.5"
          fill="url(#op-logo-vert-l)"
          stroke="#34D399"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
        {/* Bottom-Left Face */}
        <polygon
          points="12,72 50,94 50,69 34,59.5"
          fill="url(#op-logo-bot-l)"
          stroke="#10B981"
          strokeOpacity="0.4"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
        {/* Bottom-Right Face */}
        <polygon
          points="50,94 88,72 66,59.5 50,69"
          fill="url(#op-logo-bot-r)"
          stroke="#059669"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
        {/* Right Vertical Face */}
        <polygon
          points="88,72 88,28 66,40.5 66,59.5"
          fill="url(#op-logo-vert-r)"
          stroke="#10B981"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
        {/* Top-Right Face */}
        <polygon
          points="88,28 50,6 50,31 66,40.5"
          fill="url(#op-logo-top-r)"
          stroke="#10B981"
          strokeOpacity="0.3"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />

        {/* Specular Highlight Lines */}
        <line x1="50" y1="6" x2="12" y2="28" stroke="#D1FAE5" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="50" y1="31" x2="34" y2="40.5" stroke="#A7F3D0" strokeOpacity="0.85" strokeWidth="1" strokeLinecap="round" />
        <line x1="50" y1="6" x2="50" y2="31" stroke="#FFFFFF" strokeOpacity="0.75" strokeWidth="0.8" strokeLinecap="round" />
        <line x1="50" y1="94" x2="88" y2="72" stroke="#34D399" strokeOpacity="0.5" strokeWidth="0.75" strokeLinecap="round" />
      </g>
    </svg>
  );
}
