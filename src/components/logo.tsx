export function OperantLogo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="op-grad-light" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
        <linearGradient id="op-grad-med" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id="op-grad-dark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#065F46" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>
      </defs>
      
      {/* Top-Left Face (Light) */}
      <polygon
        points="50,5 11,27.5 33,40 50,30"
        fill="url(#op-grad-light)"
      />
      {/* Left-Vertical Face (Medium) */}
      <polygon
        points="11,27.5 11,72.5 33,60 33,40"
        fill="url(#op-grad-med)"
      />
      {/* Bottom-Left Face (Dark/Shadow) */}
      <polygon
        points="11,72.5 50,95 50,70 33,60"
        fill="url(#op-grad-dark)"
      />
      {/* Bottom-Right Face (Medium) */}
      <polygon
        points="50,95 89,72.5 67,60 50,70"
        fill="url(#op-grad-med)"
      />
      {/* Right-Vertical Face (Light) */}
      <polygon
        points="89,72.5 89,27.5 67,40 67,60"
        fill="url(#op-grad-light)"
      />
      {/* Top-Right Face (Dark/Shadow) */}
      <polygon
        points="89,27.5 50,5 50,30 67,40"
        fill="url(#op-grad-dark)"
      />
    </svg>
  );
}
