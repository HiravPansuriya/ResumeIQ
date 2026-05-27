/**
 * Card — Glassmorphic container with optional hover and gradient border.
 *
 * @param {boolean} hoverable  Adds lift + glow on hover
 * @param {boolean} gradient   Adds a gradient accent bar on top
 * @param {string}  className  Extra Tailwind classes
 */
export default function Card({
  children,
  className = "",
  hoverable = false,
  gradient = false,
}) {
  return (
    <div
      className={[
        /* glass surface */
        "relative rounded-2xl overflow-hidden",
        "bg-white/[0.04] backdrop-blur-xl",
        "border border-white/[0.06]",
        /* hover elevation */
        hoverable &&
          "transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/30 hover:border-white/10",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* optional gradient top accent */}
      {gradient && (
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500 via-cyan-400 to-purple-500"
        />
      )}

      {/* inner padding kept separate so consumers can override */}
      <div className="p-6">{children}</div>
    </div>
  );
}
