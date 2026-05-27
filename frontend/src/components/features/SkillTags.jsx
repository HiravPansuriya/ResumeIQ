/**
 * SkillTags — Renders extracted skills as colored tag pills.
 *
 * @param {string[]}  skills    Array of skill names
 * @param {"technical"|"soft"|"missing"} type   Determines colour scheme
 * @param {string}    className Extra wrapper classes
 */

const styles = {
  technical:
    "bg-cyan-500/15 text-cyan-300 border border-cyan-500/25",
  soft:
    "bg-purple-500/15 text-purple-300 border border-purple-500/25",
  missing:
    "bg-transparent text-red-400 border border-dashed border-red-500/40",
};

export default function SkillTags({
  skills = [],
  type = "technical",
  className = "",
}) {
  if (!skills.length) return null;

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {skills.map((skill) => (
        <span
          key={skill}
          className={[
            "inline-flex items-center px-3 py-1 rounded-full text-xs font-medium",
            "select-none whitespace-nowrap transition-transform duration-200",
            "hover:scale-105",
            styles[type] ?? styles.technical,
          ].join(" ")}
        >
          {type === "missing" && (
            <span className="mr-1 text-red-500 text-[10px] leading-none">✕</span>
          )}
          {skill}
        </span>
      ))}
    </div>
  );
}
