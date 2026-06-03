/**
 * Utility Helpers
 * ===============
 * Shared helper functions used throughout the ResumeIQ frontend.
 */

/**
 * Format a date string into a human-readable format.
 * @param {string} dateString - ISO date string or any parseable date
 * @returns {string} Formatted date (e.g., "May 22, 2026")
 */
export function formatDate(dateString) {
  if (!dateString) return 'N/A';

  const date = new Date(dateString);

  if (isNaN(date.getTime())) return 'Invalid date';

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Return a Tailwind color class based on the ATS score.
 * @param {number} score - ATS compatibility score (0–100)
 * @returns {string} Tailwind text color class
 */
export function getScoreColor(score) {
  if (score >= 80) return 'text-accent-green';
  if (score >= 60) return 'text-accent-amber';
  return 'text-accent-red';
}

/**
 * Return a human-readable label for the ATS score.
 * @param {number} score - ATS compatibility score (0–100)
 * @returns {string} Label string
 */
export function getScoreLabel(score) {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Needs Improvement';
  return 'Poor';
}

/**
 * Truncate text to a maximum length, appending an ellipsis if trimmed.
 * @param {string} text - Input text
 * @param {number} [maxLength=100] - Max character count before truncation
 * @returns {string} Truncated text
 */
export function truncateText(text, maxLength = 100) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '…';
}

/**
 * Format a byte count into a human-readable file size.
 * @param {number} bytes - Size in bytes
 * @returns {string} Formatted size (e.g., "1.5 MB")
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  if (!bytes || bytes < 0) return 'N/A';

  const units = ['Bytes', 'KB', 'MB', 'GB'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const size = parseFloat((bytes / Math.pow(k, i)).toFixed(2));

  return `${size} ${units[i]}`;
}

/**
 * Parse a joined string into an array of items.
 * Prioritizes ' | ' separator used in the backend.
 * @param {string} text - The joined string
 * @returns {string[]} Array of items
 */
export function parseTextList(text) {
  if (!text) return [];

  // Use ' | ' if present (new format)
  if (text.includes(' | ')) {
    return text
      .split(' | ')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  // Fallback: split by comma or newline (avoiding dots to preserve sentences)
  return text
    .split(/[,\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}
