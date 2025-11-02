/**
 * Merges discontinuous time ranges within a given threshold.
 * 
 * @param {Array<[number, number]>} ranges - Array of [start, end) ranges (unsorted, may overlap)
 * @param {number} threshold - Max gap (in ms) allowed between ranges to still be merged
 * @returns {Array<[number, number]>} - Sorted, non-overlapping merged ranges
 */
const mergeTimeRanges = (ranges, threshold) => {
  if (!Array.isArray(ranges)) {
    throw new TypeError('ranges must be an array of [start, end] pairs');
  }
  if (typeof threshold !== 'number' || Number.isNaN(threshold)) {
    throw new TypeError('threshold must be a number');
  }

  // Filter invalid items and normalize reversed intervals
  const cleaned = ranges
    .filter(r => Array.isArray(r) && r.length === 2 && Number.isFinite(r[0]) && Number.isFinite(r[1]))
    .map(([s, e]) => {
      const start = Math.min(s, e);
      const end = Math.max(s, e);
      return [start, end];
    });

  if (cleaned.length === 0) return [];

  // Sort by start then by end
  cleaned.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  const merged = [];
  let [curStart, curEnd] = cleaned[0];

  for (let i = 1; i < cleaned.length; i++) {
    const [s, e] = cleaned[i];

    // Merge if overlapping, touching, or gap <= threshold
    if (s <= curEnd + threshold) {
      curEnd = Math.max(curEnd, e);
    } else {
      merged.push([curStart, curEnd]);
      curStart = s;
      curEnd = e;
    }
  }

  merged.push([curStart, curEnd]);
  return merged;
};

module.exports = {
  mergeTimeRanges
};
