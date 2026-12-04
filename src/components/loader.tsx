const BAR_OPACITY = [1, 1, 0.82, 0.72, 0.6, 0.52, 0.42, 0.32, 0.22, 0.14];

export function Loader({size = 44, label}: {size?: number; label?: string}) {
  return (
    <span
      className="loader-ring"
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg className="loader-spin" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
        {Array.from({length: BAR_OPACITY.length}, (_, index) => (
          <rect
            key={index}
            x="36"
            y="11.25"
            width="28"
            height="5.5"
            rx="2.75"
            fill="currentColor"
            opacity={BAR_OPACITY[(10 - index) % 10]}
            transform={`rotate(${index * 36} 50 50) rotate(-20 50 14)`}
          />
        ))}
      </svg>
    </span>
  );
}
