import { useEffect, useState, useMemo, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import {
  HiDocumentText,
  HiMagnifyingGlass,
  HiTrash,
  HiEye,
  HiArrowPath,
  HiArrowUpTray,
  HiClock,
  HiExclamationTriangle,
} from 'react-icons/hi2';

import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Loader from '../components/ui/Loader';

import { fetchResumeHistory, deleteResume } from '../store/resumeSlice';
import { formatDate } from '../utils/helpers';
import api from '../api/axios';

const PAGE_SIZE = 8;

// ---------------------------------------------------------------------------
// History Page
// ---------------------------------------------------------------------------
export default function History() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { resumes, isLoading, error } = useSelector((s) => s.resume);

  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch on mount
  useEffect(() => {
    dispatch(fetchResumeHistory());
  }, [dispatch]);

  // Filtered list
  const filtered = useMemo(() => {
    if (!resumes) return [];
    if (!search.trim()) return resumes;
    const q = search.toLowerCase();
    return resumes.filter((r) =>
      r.filename?.toLowerCase().includes(q),
    );
  }, [resumes, search]);

  const visible = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount],
  );

  const hasMore = visibleCount < filtered.length;

  // Delete handler
  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await dispatch(deleteResume(deleteTarget.id)).unwrap();
    } catch {
      // error handled by redux
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  }, [dispatch, deleteTarget]);

  // Re-analyze handler
  const handleReanalyze = useCallback(
    async (resumeId) => {
      try {
        await api.post(`/api/analyze/${resumeId}`);
        navigate(`/analysis/${resumeId}`);
      } catch {
        // silently fail, user can try from the analysis page
      }
    },
    [navigate],
  );

  // ── Loading ─────────────────────────────────────────────────────
  if (isLoading && !resumes?.length) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader size="lg" />
          <p className="text-sm text-gray-400">Loading resumes…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-100">
            <span className="gradient-text">Resume History</span>
          </h1>
          <p className="mt-1 text-gray-400">
            {filtered.length} resume{filtered.length !== 1 ? 's' : ''} found
          </p>
        </div>

        <Link to="/upload">
          <Button icon={<HiArrowUpTray className="h-4 w-4" />}>
            Upload New
          </Button>
        </Link>
      </div>

      {/* ── Search ─────────────────────────────────────────────── */}
      <Input
        placeholder="Search by filename…"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setVisibleCount(PAGE_SIZE);
        }}
        icon={<HiMagnifyingGlass className="h-4 w-4" />}
      />

      {/* ── Error ──────────────────────────────────────────────── */}
      {error && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
          <HiExclamationTriangle className="h-5 w-5 text-red-400 shrink-0" />
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {/* ── Empty State ────────────────────────────────────────── */}
      {!isLoading && filtered.length === 0 && (
        <Card>
          <div className="flex flex-col items-center gap-4 py-12">
            <HiDocumentText className="h-14 w-14 text-gray-600" />
            <div className="text-center">
              <p className="text-gray-400 font-medium">
                {search ? 'No matching resumes' : 'No resumes yet'}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {search
                  ? 'Try a different search term.'
                  : 'Upload your first resume to get started.'}
              </p>
            </div>
            {!search && (
              <Link to="/upload">
                <Button icon={<HiArrowUpTray className="h-4 w-4" />}>
                  Upload Resume
                </Button>
              </Link>
            )}
          </div>
        </Card>
      )}

      {/* ── Resume Cards ───────────────────────────────────────── */}
      <div className="space-y-3">
        {visible.map((resume, i) => (
          <Card
            key={resume.id}
            hoverable
            className="animate-slideUp"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              {/* Info */}
              <div className="flex items-center gap-4 min-w-0">
                <div className="flex items-center justify-center h-11 w-11 rounded-xl bg-blue-500/10 shrink-0">
                  <HiDocumentText className="h-5 w-5 text-blue-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-200 truncate">
                    {resume.filename}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <HiClock className="h-3.5 w-3.5 text-gray-500" />
                    <span className="text-xs text-gray-500">
                      {formatDate(resume.uploadDate)}
                    </span>
                    {resume.atsScore != null && (
                      <Badge
                        variant={
                          resume.atsScore >= 80
                            ? 'green'
                            : resume.atsScore >= 60
                              ? 'amber'
                              : 'red'
                        }
                      >
                        ATS: {resume.atsScore}%
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0 sm:ml-auto">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate(`/analysis/${resume.id}`)}
                  icon={<HiEye className="h-4 w-4" />}
                >
                  View
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleReanalyze(resume.id)}
                  icon={<HiArrowPath className="h-4 w-4" />}
                >
                  Re-analyze
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDeleteTarget(resume)}
                  icon={<HiTrash className="h-4 w-4" />}
                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                >
                  Delete
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* ── Load More ──────────────────────────────────────────── */}
      {hasMore && (
        <div className="flex justify-center pt-2">
          <Button
            variant="secondary"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
          >
            Load More ({filtered.length - visibleCount} remaining)
          </Button>
        </div>
      )}

      {/* ── Delete Confirmation Modal ──────────────────────────── */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => !isDeleting && setDeleteTarget(null)}
        title="Delete Resume"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-300">
            Are you sure you want to delete{' '}
            <span className="font-semibold text-gray-100">
              {deleteTarget?.filename}
            </span>
            ? This action cannot be undone.
          </p>

          <div className="flex justify-end gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleDelete}
              isLoading={isDeleting}
              icon={<HiTrash className="h-4 w-4" />}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
