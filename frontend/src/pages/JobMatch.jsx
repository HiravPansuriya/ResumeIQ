import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  HiBriefcase,
  HiDocumentText,
  HiArrowUpTray,
  HiSparkles,
  HiExclamationTriangle,
} from 'react-icons/hi2';

import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Loader from '../components/ui/Loader';
import JobMatchResult from '../components/features/JobMatchResult';

import { fetchResumeHistory } from '../store/resumeSlice';
import { matchJob, clearMatchResult, clearError } from '../store/analysisSlice';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function parseTextList(text) {
  if (!text) return [];
  return text
    .split(/[,\n.]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

// ---------------------------------------------------------------------------
// JobMatch Page
// ---------------------------------------------------------------------------
export default function JobMatch() {
  const dispatch = useDispatch();

  const { resumes, isLoading: resumesLoading } = useSelector((s) => s.resume);
  const {
    matchResult,
    isLoading: matchLoading,
    error: matchError,
  } = useSelector((s) => s.analysis);

  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  // Fetch resume list on mount
  useEffect(() => {
    dispatch(fetchResumeHistory());

    return () => {
      dispatch(clearMatchResult());
      dispatch(clearError());
    };
  }, [dispatch]);

  // Auto-select first resume when list loads
  useEffect(() => {
    if (resumes?.length && !selectedResumeId) {
      setSelectedResumeId(resumes[0].id);
    }
  }, [resumes, selectedResumeId]);

  // Validation
  const validate = useCallback(() => {
    const errors = {};
    if (!selectedResumeId) errors.resume = 'Please select a resume';
    if (!jobDescription.trim())
      errors.jobDescription = 'Job description is required';
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [selectedResumeId, jobDescription]);

  // Submit
  const handleSubmit = useCallback(() => {
    if (!validate()) return;

    dispatch(
      matchJob({
        resumeId: selectedResumeId,
        jobTitle: jobTitle.trim(),
        jobDescription: jobDescription.trim(),
      }),
    );
  }, [dispatch, validate, selectedResumeId, jobTitle, jobDescription]);

  // Parsed results
  const parsedMissing = parseTextList(matchResult?.missingSkills);
  const parsedSuggestions = parseTextList(matchResult?.suggestions);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      {/* ── Header ─────────────────────────────────────────────── */}
      <div>
        <h1 className="text-3xl font-bold text-gray-100">
          <span className="gradient-text">Job Match Analysis</span>
        </h1>
        <p className="mt-2 text-gray-400">
          Compare your resume against a job description to see how well you match.
        </p>
      </div>

      {/* ── Form — two-column ──────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Resume Selector */}
        <Card gradient className="animate-slideUp">
          <h3 className="text-base font-semibold text-gray-200 mb-4 flex items-center gap-2">
            <HiDocumentText className="h-5 w-5 text-blue-400" />
            Select Resume
          </h3>

          {resumesLoading ? (
            <div className="flex justify-center py-6">
              <Loader />
            </div>
          ) : resumes?.length ? (
            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="resume-select"
                  className="text-sm font-medium text-gray-400"
                >
                  Your Resumes
                </label>
                <select
                  id="resume-select"
                  value={selectedResumeId}
                  onChange={(e) => {
                    setSelectedResumeId(e.target.value);
                    setValidationErrors((p) => ({ ...p, resume: undefined }));
                  }}
                  className="w-full rounded-xl px-4 py-2.5 text-sm text-gray-200
                             bg-white/[0.04] border border-white/[0.08]
                             hover:border-white/15 focus:ring-2 focus:ring-cyan-400/30
                             focus:border-cyan-400/50 transition-all duration-200 cursor-pointer"
                >
                  <option value="" disabled>
                    — Choose a resume —
                  </option>
                  {resumes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.filename}
                    </option>
                  ))}
                </select>
                {validationErrors.resume && (
                  <p className="text-xs text-red-400">{validationErrors.resume}</p>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1 border-t border-white/[0.06]" />
                <span className="text-xs text-gray-500">or</span>
                <div className="flex-1 border-t border-white/[0.06]" />
              </div>

              <Link to="/upload">
                <Button
                  variant="secondary"
                  className="w-full"
                  icon={<HiArrowUpTray className="h-4 w-4" />}
                >
                  Upload New Resume
                </Button>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 py-6">
              <HiDocumentText className="h-10 w-10 text-gray-600" />
              <p className="text-sm text-gray-400">No resumes found.</p>
              <Link to="/upload">
                <Button icon={<HiArrowUpTray className="h-4 w-4" />}>
                  Upload Resume
                </Button>
              </Link>
            </div>
          )}
        </Card>

        {/* Right: Job Description */}
        <Card gradient className="animate-slideUp" style={{ animationDelay: '80ms' }}>
          <h3 className="text-base font-semibold text-gray-200 mb-4 flex items-center gap-2">
            <HiBriefcase className="h-5 w-5 text-purple-400" />
            Job Details
          </h3>

          <div className="space-y-4">
            <Input
              label="Job Title (optional)"
              placeholder="e.g. Senior Frontend Developer"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-400">
                Job Description
              </label>
              <textarea
                rows={10}
                placeholder="Paste the full job description here…"
                value={jobDescription}
                onChange={(e) => {
                  setJobDescription(e.target.value);
                  setValidationErrors((p) => ({
                    ...p,
                    jobDescription: undefined,
                  }));
                }}
                className={[
                  'w-full rounded-xl px-4 py-3 text-sm text-gray-200 placeholder-gray-600',
                  'bg-white/[0.04] border outline-none resize-none',
                  'transition-all duration-200',
                  'focus:ring-2 focus:ring-cyan-400/30 focus:border-cyan-400/50',
                  validationErrors.jobDescription
                    ? 'border-red-500/60'
                    : 'border-white/[0.08] hover:border-white/15',
                ].join(' ')}
              />
              {validationErrors.jobDescription && (
                <p className="text-xs text-red-400">
                  {validationErrors.jobDescription}
                </p>
              )}
            </div>

            <Button
              onClick={handleSubmit}
              isLoading={matchLoading}
              disabled={matchLoading}
              className="w-full"
              size="lg"
              icon={<HiSparkles className="h-5 w-5" />}
            >
              Analyze Match
            </Button>

            {matchError && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                <HiExclamationTriangle className="h-5 w-5 text-red-400 shrink-0" />
                <p className="text-sm text-red-400">{matchError}</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* ── Results ────────────────────────────────────────────── */}
      {matchResult && (
        <Card gradient className="animate-slideUp">
          <h3 className="text-lg font-semibold text-gray-200 mb-6 text-center">
            Match Results
          </h3>
          <JobMatchResult
            matchScore={matchResult.matchScore ?? matchResult.atsScore ?? 0}
            matchedSkills={[]}
            missingSkills={parsedMissing}
            suggestions={parsedSuggestions}
          />
        </Card>
      )}
    </div>
  );
}
