import { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  HiArrowUpTray,
  HiSparkles,
  HiCheckCircle,
  HiArrowPath,
  HiDocumentText,
  HiLightBulb,
  HiExclamationTriangle,
} from 'react-icons/hi2';

import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import FileUpload from '../components/features/FileUpload';
import ATSScoreGauge from '../components/charts/ATSScoreGauge';
import ScoreBreakdown from '../components/features/ScoreBreakdown';
import SkillTags from '../components/features/SkillTags';

import { uploadResume, clearCurrentResume, setUploadProgress } from '../store/resumeSlice';
import { clearAnalysis } from '../store/analysisSlice';
import api from '../api/axios';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Parse comma / newline / period-separated text into a trimmed array. */
function parseTextList(text) {
  if (!text) return [];
  return text
    .split(/[,\n.]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Generate a simulated score breakdown from a single ATS score. */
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
// Upload Page
// ---------------------------------------------------------------------------
export default function Upload() {
  const dispatch = useDispatch();

  const { currentResume, uploadProgress, isLoading: isUploading, error: uploadError } =
    useSelector((s) => s.resume);

  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState(null);

  // ── Handle file selection & upload ─────────────────────────────
  const handleFileSelect = useCallback(
    (file) => {
      if (!file) return;
      // Reset any previous state
      setAnalysisResult(null);
      setAnalyzeError(null);
      dispatch(uploadResume(file));
    },
    [dispatch],
  );

  // ── Trigger analysis using correct endpoint (resumeId in PATH) ─
  const handleAnalyze = useCallback(async () => {
    if (!currentResume?.id) return;

    setIsAnalyzing(true);
    setAnalyzeError(null);

    try {
      // The Redux thunk sends resumeId in body, but the backend expects it in the path.
      // So we call the API directly with the correct endpoint.
      const { data } = await api.post(`/api/analyze/${currentResume.id}`);
      setAnalysisResult(data);
    } catch (err) {
      setAnalyzeError(
        err.response?.data?.message || 'Analysis failed. Please try again.',
      );
    } finally {
      setIsAnalyzing(false);
    }
  }, [currentResume]);

  // ── Reset to upload another ────────────────────────────────────
  const handleReset = useCallback(() => {
    dispatch(clearCurrentResume());
    dispatch(clearAnalysis());
    dispatch(setUploadProgress(0));
    setAnalysisResult(null);
    setAnalyzeError(null);
  }, [dispatch]);

  // Parsed fields from analysis result
  const missingSkills = parseTextList(analysisResult?.missingSkills);
  const suggestions = parseTextList(analysisResult?.suggestions);
  const breakdown = analysisResult ? simulateBreakdown(analysisResult.atsScore) : {};

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-100">
          <span className="gradient-text">Upload Resume</span>
        </h1>
        <p className="mt-2 text-gray-400">
          Upload your resume in PDF or DOCX format for AI-powered analysis
        </p>
      </div>

      {/* ── Upload Area ────────────────────────────────────────── */}
      {!currentResume && (
        <Card gradient className="animate-slideUp">
          <FileUpload
            onFileSelect={handleFileSelect}
            isUploading={isUploading}
            uploadProgress={uploadProgress}
          />

          {uploadError && (
            <div className="mt-4 flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
              <HiExclamationTriangle className="h-5 w-5 text-red-400 shrink-0" />
              <p className="text-sm text-red-400">{uploadError}</p>
            </div>
          )}
        </Card>
      )}

      {/* ── Upload Success ─────────────────────────────────────── */}
      {currentResume && !analysisResult && (
        <Card gradient className="animate-slideUp">
          <div className="flex flex-col items-center gap-5 py-4">
            <div className="flex items-center justify-center h-16 w-16 rounded-2xl bg-emerald-500/15">
              <HiCheckCircle className="h-10 w-10 text-emerald-400" />
            </div>

            <div className="text-center">
              <p className="text-lg font-semibold text-gray-100">
                Upload Successful!
              </p>
              <div className="flex items-center justify-center gap-2 mt-2 text-sm text-gray-400">
                <HiDocumentText className="h-4 w-4" />
                <span>{currentResume.filename}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleAnalyze}
                isLoading={isAnalyzing}
                icon={<HiSparkles className="h-4 w-4" />}
                size="lg"
              >
                Analyze Now
              </Button>
              <Button
                variant="secondary"
                onClick={handleReset}
                icon={<HiArrowPath className="h-4 w-4" />}
              >
                Upload Another
              </Button>
            </div>

            {analyzeError && (
              <div className="w-full flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                <HiExclamationTriangle className="h-5 w-5 text-red-400 shrink-0" />
                <p className="text-sm text-red-400">{analyzeError}</p>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* ── Analyzing Loader ───────────────────────────────────── */}
      {isAnalyzing && (
        <Card className="animate-slideUp">
          <div className="flex flex-col items-center gap-4 py-8">
            <Loader size="lg" />
            <div className="text-center">
              <p className="text-sm font-medium text-gray-300">
                Analyzing your resume…
              </p>
              <p className="text-xs text-gray-500 mt-1">
                This may take a few seconds
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* ── Analysis Results ───────────────────────────────────── */}
      {analysisResult && (
        <div className="space-y-6 animate-slideUp">
          {/* ATS Score Gauge */}
          <Card gradient>
            <div className="flex flex-col items-center gap-2 py-4">
              <ATSScoreGauge
                score={analysisResult.atsScore ?? 0}
                size={220}
                label="ATS Compatibility Score"
              />
            </div>
          </Card>

          {/* Score Breakdown */}
          <Card gradient>
            <h3 className="text-base font-semibold text-gray-200 mb-4">
              Score Breakdown
            </h3>
            <ScoreBreakdown breakdown={breakdown} />
          </Card>

          {/* Missing Skills */}
          {missingSkills.length > 0 && (
            <Card gradient>
              <h3 className="text-base font-semibold text-gray-200 mb-4">
                Missing Skills
              </h3>
              <SkillTags skills={missingSkills} type="missing" />
            </Card>
          )}

          {/* Suggestions */}
          {suggestions.length > 0 && (
            <Card gradient>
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

          {/* Extracted Text Preview */}
          {currentResume?.extractedText && (
            <ExtractedTextPreview text={currentResume.extractedText} />
          )}

          {/* Reset */}
          <div className="flex justify-center pt-2">
            <Button
              variant="secondary"
              onClick={handleReset}
              icon={<HiArrowPath className="h-4 w-4" />}
            >
              Upload Another Resume
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Collapsible Extracted Text Preview
// ---------------------------------------------------------------------------
function ExtractedTextPreview({ text }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card>
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        className="w-full flex items-center justify-between text-left cursor-pointer"
      >
        <h3 className="text-base font-semibold text-gray-200">
          Extracted Text
        </h3>
        <span className="text-xs text-gray-500">
          {isOpen ? 'Collapse' : 'Expand'}
        </span>
      </button>

      {isOpen && (
        <pre className="mt-4 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs text-gray-400 whitespace-pre-wrap max-h-80 overflow-y-auto">
          {text}
        </pre>
      )}
    </Card>
  );
}
