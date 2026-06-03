import ATSScoreGauge from "../charts/ATSScoreGauge";
import SkillTags from "./SkillTags";
import { HiLightBulb } from "react-icons/hi2";

/**
 * JobMatchResult — Composite panel showing match score, skill lists, and suggestions.
 *
 * @param {number}   matchScore      0–100
 * @param {string[]} matchedSkills   Skills found in both resume & job
 * @param {string[]} missingSkills   Skills in job but not resume
 * @param {string[]} suggestions     Improvement tips
 */
export default function JobMatchResult({
  matchScore = 0,
  matchedSkills = [],
  missingSkills = [],
  suggestions = [],
  projectRecommendations = [],
  interviewQuestions = [],
}) {
  return (
    <div className="flex flex-col gap-6">
      {/* ── Score gauge ────────────────────────────────────── */}
      <div className="flex justify-center">
        <ATSScoreGauge score={matchScore} size={180} label="Job Match" />
      </div>

      {/* ── Matched skills ─────────────────────────────────── */}
      {matchedSkills.length > 0 && (
        <Section title="Matched Skills">
          <SkillTags skills={matchedSkills} type="technical" />
        </Section>
      )}

      {/* ── Missing skills ─────────────────────────────────── */}
      {missingSkills.length > 0 && (
        <Section title="Missing Skills">
          <SkillTags skills={missingSkills} type="missing" />
        </Section>
      )}

      {/* ── Suggestions ────────────────────────────────────── */}
      {suggestions.length > 0 && (
        <Section title="Improvement Suggestions">
          <ul className="flex flex-col gap-2">
            {suggestions.map((tip, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 text-sm text-gray-300"
              >
                <HiLightBulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* ── Project Recommendations ────────────────────────────── */}
      {projectRecommendations.length > 0 && (
        <Section title="Project Recommendations">
          <ul className="flex flex-col gap-2">
            {projectRecommendations.map((proj, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 text-sm text-gray-300"
              >
                <HiLightBulb className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                <span>{proj}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* ── Interview Questions ────────────────────────────────── */}
      {interviewQuestions.length > 0 && (
        <Section title="Interview Questions">
          <ul className="flex flex-col gap-2">
            {interviewQuestions.map((q, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 text-sm text-gray-300"
              >
                <span className="font-bold text-indigo-400">Q:</span>
                <span>{q}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}

/* small helper for section headings */
function Section({ title, children }) {
  return (
    <div className="flex flex-col gap-2.5">
      <h4 className="text-sm font-semibold text-gray-400">{title}</h4>
      {children}
    </div>
  );
}
