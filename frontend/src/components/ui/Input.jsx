import { forwardRef, useId } from "react";

/**
 * Input — Styled dark input with label, icon, and validation error support.
 *
 * @param {string}      label       Optional label text
 * @param {string}      error       Error message (triggers red state)
 * @param {ReactNode}   icon        Leading icon element
 * @param {string}      className   Extra wrapper classes
 */
const Input = forwardRef(function Input(
  {
    label,
    error,
    icon,
    type = "text",
    placeholder,
    value,
    onChange,
    className = "",
    ...rest
  },
  ref,
) {
  const id = useId();

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="text-sm font-medium text-gray-400 select-none"
        >
          {label}
        </label>
      )}

      <div className="relative">
        {/* icon */}
        {icon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none z-10 w-5 h-5 flex items-center justify-center">
            {icon}
          </span>
        )}

        <input
          ref={ref}
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={[
            "w-full rounded-xl py-2.5 text-sm text-gray-200 placeholder-gray-600",
            "bg-white/4 border outline-none",
            "transition-all duration-200",
            /* focus glow */
            "focus:ring-2 focus:ring-cyan-400/30 focus:border-cyan-400/50",
            /* conditional icon padding */
            icon ? "pl-11 pr-4" : "px-4",
            /* error vs default border */
            error
              ? "border-red-500/60 focus:ring-red-400/30 focus:border-red-400/50"
              : "border-white/8 hover:border-white/15",
          ]
            .filter(Boolean)
            .join(" ")}
          {...rest}
        />
      </div>

      {error && <p className="text-xs text-red-400 mt-0.5">{error}</p>}
    </div>
  );
});

export default Input;
