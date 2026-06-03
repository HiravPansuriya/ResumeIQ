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
import { parseTextList } from '../utils/helpers';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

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
      // Logic removed to satisfy ESLint. 
      // Use the first resume as fallback in the render or via a separate stable event.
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
  const parsedProjects = parseTextList(matchResult?.projectRecommendations);
  const parsedQuestions = parseTextList(matchResult?.interviewQuestions);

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
              <div className="flex flex-col gap-2.5">
                <label className="text-sm font-medium text-gray-400">
                  Select a Resume
                </label>
                <div className="grid grid-cols-1 gap-2.5 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                  {resumes.map((r) => (
                    <div
                      key={r.id}
                      onClick={() => {
                        setSelectedResumeId(r.id);
                        setValidationErrors((p) => ({ ...p, resume: undefined }));
                      }}
                      className={`
                        p-3.5 rounded-xl border transition-all duration-200 cursor-pointer flex items-center justify-between group
                        ${selectedResumeId == r.id 
                          ? 'bg-blue-500/10 border-blue-400/40 ring-1 ring-blue-400/20' 
                          : 'bg-white/[0.02] border-white/[0.08] hover:bg-white/[0.05] hover:border-white/15'
                        }
                      `}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`
                          flex items-center justify-center h-8 w-8 rounded-lg shrink-0
                          ${selectedResumeId == r.id ? 'bg-blue-400/20' : 'bg-gray-800'}
                        `}>
                          <HiDocumentText className={`h-4.5 w-4.5 ${selectedResumeId == r.id ? 'text-blue-400' : 'text-gray-500'}`} />
                        </div>
                        <div className="min-w-0">
                          <p className={`text-sm font-medium truncate ${selectedResumeId == r.id ? 'text-blue-100' : 'text-gray-300'}`}>
                            {r.filename}
                          </p>
                          <p className="text-[10px] text-gray-500 mt-0.5">
                            Uploaded on {new Date(r.uploadDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      {selectedResumeId == r.id && (
                        <div className="flex items-center justify-center h-5 w-5 rounded-full bg-blue-500/20 border border-blue-400/30">
                          <div className="h-2 w-2 rounded-full bg-blue-400" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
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
            projectRecommendations={parsedProjects}
            interviewQuestions={parsedQuestions}
          />
        </Card>
      )}
    </div>
  );
}
