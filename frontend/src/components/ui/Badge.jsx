/**
 * Badge — Small pill tag with color variants.
 *
 * @param {"blue"|"green"|"amber"|"red"|"purple"|"gray"} variant
 * @param {string} className
 */

const colors = {
  blue:   "bg-blue-500/15 text-blue-400 border-blue-500/20",
  green:  "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  amber:  "bg-amber-500/15 text-amber-400 border-amber-500/20",
  red:    "bg-red-500/15 text-red-400 border-red-500/20",
  purple: "bg-purple-500/15 text-purple-400 border-purple-500/20",
  gray:   "bg-gray-500/15 text-gray-400 border-gray-500/20",
};

export default function Badge({
  children,
  variant = "gray",
  className = "",
}) {
  return (
    <span
      className={[
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        "select-none whitespace-nowrap",
        colors[variant] ?? colors.gray,
        className,
      ].join(" ")}
    >
      {children}
    </span>
  );
}
