// validation/inputValidators.js


/**
 * Very small, fast validators for triplet payloads.
 * - isPositiveInteger: minimal Number coercion + integer check
 * - isSafeString: allowlist-based check (letters/numbers/space and a few punctuation)
 * - validateTriplets: validate array shape, ids and optional name fields; returns cleaned array or error
 */

/** Fast positive integer check */
function isPositiveInteger(value) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0;
}


const SAFE_STRING_RE = /^[A-Za-z0-9\s\-\_,\.'()]{1,200}$/;
function isSafeString(s) {
  if (typeof s !== 'string') return false;
  const trimmed = s.trim();
  if (trimmed.length === 0 || trimmed.length > 200) return false;

  // basic allowlist test
  if (!SAFE_STRING_RE.test(trimmed)) return false;

  // extra cheap checks to block common SQL injection tokens if present
  const low = trimmed.toLowerCase();
  if (low.includes('--') || low.includes('/*') || low.includes('*/') || low.includes(';')) return false;
  // block explicit SQL keywords used in injection attempts (cheap substring check)
  const bannedKeywords = [' or ', ' and ', ' union ', ' select ', ' insert ', ' update ', ' delete ', ' drop ', ' truncate '];
  for (const kw of bannedKeywords) {
    if (low.includes(kw)) return false;
  }

  return true;
}

/**
 * Validate the "results" array of triplets.
 * Accepts objects with { locationId, categoryId, subcategoryId } and optional name fields.
 *
 * Returns:
 *   { valid: true, cleaned: [ { locationId, categoryId, subcategoryId, locationName?, categoryName?, subcategoryName? } ] }
 * or
 *   { valid: false, index, reason }
 *
 * This function *normalizes* ids to Numbers (single cheap pass).
 */
function validateTriplets(results) {
  if (!Array.isArray(results) || results.length === 0) {
    return { valid: false, reason: 'results must be a non-empty array' };
  }

  const cleaned = new Array(results.length);

  for (let i = 0; i < results.length; i++) {
    const r = results[i];

    // basic shape
    if (!r || typeof r !== 'object') {
      return { valid: false, index: i, reason: 'each result must be an object' };
    }

    const locationId = Number(r.locationId);
    const categoryId = Number(r.categoryId);
    const subcategoryId = Number(r.subcategoryId);

    if (!isPositiveInteger(locationId)) {
      return { valid: false, index: i, reason: 'invalid locationId' };
    }
    if (!isPositiveInteger(categoryId)) {
      return { valid: false, index: i, reason: 'invalid categoryId' };
    }
    if (!isPositiveInteger(subcategoryId)) {
      return { valid: false, index: i, reason: 'invalid subcategoryId' };
    }

    // optional name fields: if provided, must be safe strings
    let locationName = undefined;
    let categoryName = undefined;
    let subcategoryName = undefined;

    if (r.locationName !== undefined) {
      if (!isSafeString(r.locationName)) {
        return { valid: false, index: i, reason: 'unsafe locationName' };
      }
      locationName = r.locationName.trim();
    }

    if (r.categoryName !== undefined) {
      if (!isSafeString(r.categoryName)) {
        return { valid: false, index: i, reason: 'unsafe categoryName' };
      }
      categoryName = r.categoryName.trim();
    }

    if (r.subcategoryName !== undefined) {
      if (!isSafeString(r.subcategoryName)) {
        return { valid: false, index: i, reason: 'unsafe subcategoryName' };
      }
      subcategoryName = r.subcategoryName.trim();
    }

    cleaned[i] = {
      locationId,
      categoryId,
      subcategoryId,
      ...(locationName ? { locationName } : {}),
      ...(categoryName ? { categoryName } : {}),
      ...(subcategoryName ? { subcategoryName } : {})
    };
  }

  return { valid: true, cleaned };
}

module.exports = {
  isPositiveInteger,
  isSafeString,
  validateTriplets
};
