import { forwardRef } from "react";

/**
 * Button — Reusable button with variant, size, loading, and icon support.
 *
 * @param {"primary"|"secondary"|"danger"|"ghost"} variant
 * @param {"sm"|"md"|"lg"} size
 * @param {boolean}  isLoading   Shows spinner and disables interaction
 * @param {boolean}  disabled
 * @param {ReactNode} icon       Optional leading icon element
 * @param {string}   className   Extra classes merged at the end
 */

const variants = {
  primary: [
    "bg-gradient-to-r from-blue-600 to-cyan-500 text-white",
    "shadow-lg shadow-blue-500/25",
    "hover:shadow-blue-500/40 hover:brightness-110",
    "active:brightness-95",
  ].join(" "),

  secondary: [
    "bg-transparent text-gray-300 border border-white/10",
    "hover:bg-white/5 hover:border-white/20",
    "active:bg-white/10",
  ].join(" "),

  danger: [
    "bg-red-600/90 text-white",
    "shadow-lg shadow-red-500/20",
    "hover:bg-red-600 hover:shadow-red-500/35",
    "active:brightness-90",
  ].join(" "),

  ghost: [
    "bg-transparent text-gray-400",
    "hover:text-white hover:bg-white/5",
    "active:bg-white/10",
  ].join(" "),
};

const sizes = {
  sm: "px-3 py-1.5 text-xs gap-1.5 rounded-lg",
  md: "px-5 py-2.5 text-sm gap-2 rounded-xl",
  lg: "px-7 py-3.5 text-base gap-2.5 rounded-xl",
};

/* Tiny SVG spinner — keeps the bundle light */
function Spinner({ className = "h-4 w-4" }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}

const Button = forwardRef(function Button(
  {
    children,
    variant = "primary",
    size = "md",
    isLoading = false,
    disabled = false,
    className = "",
    icon,
    onClick,
    type = "button",
    ...rest
  },
  ref,
) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className={[
        /* base */
        "inline-flex items-center justify-center font-medium",
        "transition-all duration-200 ease-out cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900",
        /* variant + size */
        variants[variant],
        sizes[size],
        /* disabled */
        isDisabled && "opacity-50 pointer-events-none",
        /* consumer overrides */
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {isLoading ? (
        <Spinner className={size === "lg" ? "h-5 w-5" : "h-4 w-4"} />
      ) : (
        icon && <span className="shrink-0">{icon}</span>
      )}
      {children}
    </button>
  );
});

export default Button;
