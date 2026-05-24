export default function MountainDivider({
  variant = "near",
  className = "",
}: {
  variant?: "near" | "far" | "both";
  className?: string;
}) {
  return (
    <div className={`pointer-events-none overflow-hidden ${className}`} aria-hidden>
      <svg
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        className="h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Far mountains — lighter, more distant */}
        {(variant === "far" || variant === "both") && (
          <path
            d="M0 120 Q120 50 280 95 Q380 120 480 70 Q560 30 660 85 Q740 120 850 65 Q950 10 1080 75 Q1180 110 1280 55 Q1360 20 1440 70 L1440 200 L0 200Z"
            fill="#0f141f"
            opacity="0.6"
          />
        )}

        {/* Near mountains — darker, more defined */}
        {(variant === "near" || variant === "both") && (
          <path
            d="M0 160 Q80 100 200 130 Q320 70 440 120 Q540 90 640 140 Q720 100 830 120 Q930 60 1060 110 Q1160 140 1260 90 Q1360 50 1440 110 L1440 200 L0 200Z"
            fill="#0a0d14"
            opacity="0.9"
          />
        )}

        {/* Mist layer between mountains */}
        {(variant === "both") && (
          <path
            d="M0 140 Q200 125 400 135 Q600 120 800 130 Q1000 118 1200 128 Q1320 122 1440 130 L1440 200 L0 200Z"
            fill="url(#mountain-mist)"
            opacity="0.4"
          />
        )}

        {/* Subtle gold tint on peaks */}
        <defs>
          <linearGradient id="mountain-mist" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b8934e" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#0a0d14" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#06060d" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
