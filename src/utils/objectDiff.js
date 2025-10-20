/**
 * Deep comparison utility to calculate differences between two objects
 * Returns only the fields that have changed
 */

/**
 * Check if a value is a plain object
 */
const isPlainObject = (value) => {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
};

/**
 * Deep equality check for primitive values, arrays, and objects
 */
const isEqual = (value1, value2) => {
  // Handle null and undefined
  if (value1 === value2) return true;
  if (value1 == null || value2 == null) return false;

  // Handle arrays
  if (Array.isArray(value1) && Array.isArray(value2)) {
    if (value1.length !== value2.length) return false;
    return value1.every((item, index) => isEqual(item, value2[index]));
  }

  // Handle objects
  if (isPlainObject(value1) && isPlainObject(value2)) {
    const keys1 = Object.keys(value1);
    const keys2 = Object.keys(value2);
    if (keys1.length !== keys2.length) return false;
    return keys1.every(key => isEqual(value1[key], value2[key]));
  }

  // Handle primitives and other types
  return value1 === value2;
};

/**
 * Calculate the diff between original and updated objects
 * @param {Object} original - The original object
 * @param {Object} updated - The updated object
 * @param {Object} options - Configuration options
 * @param {Array<string>} options.excludeKeys - Keys to exclude from diff calculation
 * @returns {Object} Object containing only the changed fields
 */
export const calculateDiff = (original, updated, options = {}) => {
  const { excludeKeys = [] } = options;
  const diff = {};

  // If either is not an object, return the updated value
  if (!isPlainObject(original) || !isPlainObject(updated)) {
    return updated;
  }

  // Check all keys in the updated object
  for (const key in updated) {
    // Skip excluded keys
    if (excludeKeys.includes(key)) {
      continue;
    }

    // Skip if the key doesn't exist in updated object or is undefined
    if (!(key in updated) || updated[key] === undefined) {
      continue;
    }

    // If the key doesn't exist in original, it's a new field
    if (!(key in original)) {
      diff[key] = updated[key];
      continue;
    }

    // Check if values are different
    if (!isEqual(original[key], updated[key])) {
      diff[key] = updated[key];
    }
  }

  return diff;
};

/**
 * Check if there are any changes between two objects
 * @param {Object} original - The original object
 * @param {Object} updated - The updated object
 * @param {Object} options - Configuration options
 * @returns {boolean} True if there are changes, false otherwise
 */
export const hasChanges = (original, updated, options = {}) => {
  const diff = calculateDiff(original, updated, options);
  return Object.keys(diff).length > 0;
};
