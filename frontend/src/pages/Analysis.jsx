import { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  HiArrowLeft,
  HiDocumentText,
  HiCalendarDays,
  HiLightBulb,
  HiExclamationTriangle,
  HiChevronDown,
  HiChevronUp,
} from 'react-icons/hi2';

import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import ATSScoreGauge from '../components/charts/ATSScoreGauge';
import ScoreBreakdown from '../components/features/ScoreBreakdown';
import SkillTags from '../components/features/SkillTags';

import { fetchAnalysis, analyzeResume, clearAnalysis } from '../store/analysisSlice';
import { fetchResumeById, clearCurrentResume } from '../store/resumeSlice';
import { formatDate, parseTextList } from '../utils/helpers';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function simulateBreakdown(atsScore) {
  if (atsScore == null) return {};
  const base = Number(atsScore);
  const jitter = (offset) => Math.min(100, Math.max(0, base + offset));
  return {
    Keywords: jitter(5),
    Skills: jitter(-3),
    Experience: jitter(-8),
    Education: jitter(2),
    Formatting: jitter(7),
  };
}

// ---------------------------------------------------------------------------
// Analysis Page
// ---------------------------------------------------------------------------
export default function Analysis() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const isReanalyze = searchParams.get('reanalyze') === 'true';

  const {
    currentAnalysis,
    isLoading: analysisLoading,
    error: analysisError,
  } = useSelector((s) => s.analysis);

  const {
    currentResume,
    isLoading: resumeLoading,
  } = useSelector((s) => s.resume);

  const [textOpen, setTextOpen] = useState(false);

  // Fetch data on mount
  useEffect(() => {
    if (id) {
      if (isReanalyze) {
        dispatch(analyzeResume(id));
      } else {
        dispatch(fetchAnalysis(id));
      }
      dispatch(fetchResumeById(id));
    }

    return () => {
      dispatch(clearAnalysis());
      dispatch(clearCurrentResume());
    };
  }, [id, dispatch, isReanalyze]);

  const isLoading = analysisLoading || resumeLoading;

  // Derived
  const missingSkills = parseTextList(currentAnalysis?.missingSkills);
  const suggestions = parseTextList(currentAnalysis?.suggestions);
  const projectRecommendations = parseTextList(currentAnalysis?.projectRecommendations);
  const interviewQuestions = parseTextList(currentAnalysis?.interviewQuestions);
  const breakdown = currentAnalysis
    ? simulateBreakdown(currentAnalysis.atsScore)
    : {};

  // ── Loading ─────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader size="lg" />
          <p className="text-sm text-gray-400">
            {isReanalyze ? 'Re-analyzing resume…' : 'Loading analysis…'}
          </p>
        </div>
      </div>
    );
  }

  // ── Error ───────────────────────────────────────────────────────
  if (analysisError) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <Card>
          <div className="flex flex-col items-center gap-4 py-8">
            <HiExclamationTriangle className="h-12 w-12 text-red-400" />
            <p className="text-gray-300 font-medium">Failed to load analysis</p>
            <p className="text-sm text-gray-500">{analysisError}</p>
            <Button variant="secondary" onClick={() => navigate(-1)}>
              Go Back
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // ── No data ─────────────────────────────────────────────────────
  if (!currentAnalysis) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <Card>
          <div className="flex flex-col items-center gap-4 py-8">
            <HiDocumentText className="h-12 w-12 text-gray-600" />
            <p className="text-gray-400 font-medium">No analysis found</p>
            <p className="text-sm text-gray-500">
              This resume has not been analyzed yet.
            </p>
            <Button variant="secondary" onClick={() => navigate(-1)}>
              Go Back
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      {/* ── Back + Header ──────────────────────────────────────── */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(-1)}
          icon={<HiArrowLeft className="h-4 w-4" />}
        >
          Back
        </Button>
      </div>

      {/* Resume info */}
      {currentResume && (
        <Card gradient className="animate-slideUp">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-blue-500/10 shrink-0">
              <HiDocumentText className="h-6 w-6 text-blue-400" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-gray-100 truncate">
                {currentResume.filename}
              </h2>
              <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                <HiCalendarDays className="h-3.5 w-3.5" />
                <span>Uploaded {formatDate(currentResume.uploadDate)}</span>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* ── ATS Score Gauge ────────────────────────────────────── */}
      <Card gradient className="animate-slideUp" style={{ animationDelay: '80ms' }}>
        <div className="flex flex-col items-center gap-2 py-6">
          <ATSScoreGauge
            score={currentAnalysis.atsScore ?? 0}
            size={240}
            label="ATS Compatibility Score"
          />
        </div>
      </Card>

      {/* ── Score Breakdown ────────────────────────────────────── */}
      <Card gradient className="animate-slideUp" style={{ animationDelay: '160ms' }}>
        <h3 className="text-base font-semibold text-gray-200 mb-4">
          Score Breakdown
        </h3>
        <ScoreBreakdown breakdown={breakdown} />
      </Card>

      {/* ── Missing Skills ─────────────────────────────────────── */}
      {missingSkills.length > 0 && (
        <Card gradient className="animate-slideUp" style={{ animationDelay: '240ms' }}>
          <h3 className="text-base font-semibold text-gray-200 mb-4">
            Missing Skills
          </h3>
          <SkillTags skills={missingSkills} type="missing" />
        </Card>
      )}

      {/* ── AI Suggestions ─────────────────────────────────────── */}
      {suggestions.length > 0 && (
        <Card gradient className="animate-slideUp" style={{ animationDelay: '320ms' }}>
          <h3 className="text-base font-semibold text-gray-200 mb-4">
            AI Suggestions
          </h3>
          <ul className="space-y-3">
            {suggestions.map((tip, i) => (
              <li
                key={i}
                className="flex items-start gap-3 text-sm text-gray-300"
              >
                <HiLightBulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* ── Project Recommendations ────────────────────────────── */}
      {projectRecommendations.length > 0 && (
        <Card gradient className="animate-slideUp" style={{ animationDelay: '340ms' }}>
          <h3 className="text-base font-semibold text-gray-200 mb-4">
            Project Recommendations
          </h3>
          <ul className="space-y-3">
            {projectRecommendations.map((proj, i) => (
              <li
                key={i}
                className="flex items-start gap-3 text-sm text-gray-300"
              >
                <HiLightBulb className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                <span>{proj}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* ── Interview Questions ────────────────────────────────── */}
      {interviewQuestions.length > 0 && (
        <Card gradient className="animate-slideUp" style={{ animationDelay: '360ms' }}>
          <h3 className="text-base font-semibold text-gray-200 mb-4">
            Interview Questions
          </h3>
          <ul className="space-y-3">
            {interviewQuestions.map((q, i) => (
              <li
                key={i}
                className="flex items-start gap-3 text-sm text-gray-300"
              >
                <span className="font-bold text-indigo-400">Q:</span>
                <span>{q}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* ── Extracted Text Preview ─────────────────────────────── */}
      {currentResume?.extractedText && (
        <Card className="animate-slideUp" style={{ animationDelay: '400ms' }}>
          <button
            type="button"
            onClick={() => setTextOpen((o) => !o)}
            className="w-full flex items-center justify-between text-left cursor-pointer"
          >
            <h3 className="text-base font-semibold text-gray-200">
              Extracted Text
            </h3>
            {textOpen ? (
              <HiChevronUp className="h-5 w-5 text-gray-500" />
            ) : (
              <HiChevronDown className="h-5 w-5 text-gray-500" />
            )}
          </button>

          {textOpen && (
            <pre className="mt-4 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs text-gray-400 whitespace-pre-wrap max-h-80 overflow-y-auto">
              {currentResume.extractedText}
            </pre>
          )}
        </Card>
      )}
    </div>
  );
}
