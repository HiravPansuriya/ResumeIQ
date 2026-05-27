import { useEffect, useRef } from "react";
import { HiXMark } from "react-icons/hi2";

/**
 * Modal — Centered overlay with glassmorphic card, animated entrance.
 *
 * @param {boolean}  isOpen   Controls visibility
 * @param {function} onClose  Called on backdrop / X click or Escape
 * @param {string}   title    Header text
 * @param {"sm"|"md"|"lg"} size
 */

const sizeMap = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
};

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
}) {
  const panelRef = useRef(null);

  /* close on Escape */
  useEffect(() => {
    if (!isOpen) return;
    function handleKey(e) {
      if (e.key === "Escape") onClose?.();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  /* lock body scroll */
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    /* backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4
                 bg-black/60 backdrop-blur-sm
                 animate-[fadeIn_200ms_ease-out]"
      onClick={(e) => {
        /* close when clicking outside the panel */
        if (panelRef.current && !panelRef.current.contains(e.target))
          onClose?.();
      }}
    >
      {/* panel */}
      <div
        ref={panelRef}
        className={[
          "w-full rounded-2xl overflow-hidden",
          "bg-gray-900/80 backdrop-blur-2xl",
          "border border-white/[0.08]",
          "shadow-2xl shadow-black/40",
          "animate-[modalIn_250ms_ease-out]",
          sizeMap[size],
        ].join(" ")}
      >
        {/* header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
          <h3 className="text-lg font-semibold text-gray-100">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10
                       transition-colors cursor-pointer"
          >
            <HiXMark className="h-5 w-5" />
          </button>
        </div>

        {/* body */}
        <div className="px-6 py-5">{children}</div>
      </div>

      {/* keyframe injection (scoped via Tailwind arbitrary) */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.95) translateY(8px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
}
