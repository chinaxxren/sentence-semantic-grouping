/**
 * Simple Porter Stemmer implementation for English
 * Based on the Porter Stemming Algorithm
 */

/**
 * Check if a character is a vowel
 * @param {string} char - Character to check
 * @param {number} index - Position in word
 * @param {string} word - Full word
 * @returns {boolean} True if vowel
 */
function isVowel(char, index, word) {
  if ("aeiou".includes(char.toLowerCase())) return true;
  if (
    char.toLowerCase() === "y" &&
    index > 0 &&
    !isVowel(word[index - 1], index - 1, word)
  ) {
    return true;
  }
  return false;
}

/**
 * Calculate measure of a word (number of vowel-consonant sequences)
 * @param {string} word - Word to measure
 * @returns {number} Measure value
 */
function measure(word) {
  let m = 0;
  let n = word.length;
  let i = 0;

  // Skip initial consonants
  while (i < n && !isVowel(word[i], i, word)) i++;

  // Count VC patterns
  while (i < n) {
    // Skip vowels
    while (i < n && isVowel(word[i], i, word)) i++;
    if (i >= n) break;
    m++;
    // Skip consonants
    while (i < n && !isVowel(word[i], i, word)) i++;
  }

  return m;
}

/**
 * Check if word contains a vowel
 * @param {string} word - Word to check
 * @returns {boolean} True if contains vowel
 */
function containsVowel(word) {
  for (let i = 0; i < word.length; i++) {
    if (isVowel(word[i], i, word)) return true;
  }
  return false;
}

/**
 * Check if word ends with double consonant
 * @param {string} word - Word to check
 * @returns {boolean} True if ends with double consonant
 */
function endsWithDoubleConsonant(word) {
  if (word.length < 2) return false;
  const last = word[word.length - 1];
  const secondLast = word[word.length - 2];
  return last === secondLast && !isVowel(last, word.length - 1, word);
}

/**
 * Check if word ends with cvc pattern (consonant-vowel-consonant)
 * where the last consonant is not w, x, or y
 * @param {string} word - Word to check
 * @returns {boolean} True if ends with cvc
 */
function cvc(word) {
  if (word.length < 3) return false;
  const len = word.length;
  return (
    !isVowel(word[len - 3], len - 3, word) &&
    isVowel(word[len - 2], len - 2, word) &&
    !isVowel(word[len - 1], len - 1, word) &&
    !"wxy".includes(word[len - 1])
  );
}

/**
 * Apply Porter Stemmer Step 1a
 * @param {string} word - Word to stem
 * @returns {string} Stemmed word
 */
function step1a(word) {
  if (word.endsWith("sses")) {
    return word.slice(0, -2); // sses -> ss
  }
  if (word.endsWith("ies")) {
    return word.slice(0, -2); // ies -> i
  }
  if (word.endsWith("ss")) {
    return word; // ss -> ss
  }
  if (word.endsWith("s") && word.length > 1) {
    return word.slice(0, -1); // s -> (empty)
  }
  return word;
}

/**
 * Apply Porter Stemmer Step 1b
 * @param {string} word - Word to stem
 * @returns {string} Stemmed word
 */
function step1b(word) {
  if (word.endsWith("eed")) {
    const stem = word.slice(0, -3);
    if (measure(stem) > 0) {
      return stem + "ee";
    }
    return word;
  }

  if (word.endsWith("ed")) {
    const stem = word.slice(0, -2);
    if (containsVowel(stem)) {
      word = stem;
      // Post-processing
      if (word.endsWith("at") || word.endsWith("bl") || word.endsWith("iz")) {
        return word + "e";
      }
      if (
        endsWithDoubleConsonant(word) &&
        !"lsz".includes(word[word.length - 1])
      ) {
        return word.slice(0, -1);
      }
      if (measure(word) === 1 && cvc(word)) {
        return word + "e";
      }
    }
    return word;
  }

  if (word.endsWith("ing")) {
    const stem = word.slice(0, -3);
    if (containsVowel(stem)) {
      word = stem;
      // Post-processing (same as above)
      if (word.endsWith("at") || word.endsWith("bl") || word.endsWith("iz")) {
        return word + "e";
      }
      if (
        endsWithDoubleConsonant(word) &&
        !"lsz".includes(word[word.length - 1])
      ) {
        return word.slice(0, -1);
      }
      if (measure(word) === 1 && cvc(word)) {
        return word + "e";
      }
    }
    return word;
  }

  return word;
}

/**
 * Simple Porter Stemmer - applies basic stemming rules
 * @param {string} word - Word to stem
 * @returns {string} Stemmed word
 */
export function stem(word) {
  if (word.length <= 2) return word;

  word = word.toLowerCase();
  word = step1a(word);
  word = step1b(word);

  // Additional simple rules for common suffixes
  const suffixes = [
    ["ational", "ate"],
    ["tional", "tion"],
    ["enci", "ence"],
    ["anci", "ance"],
    ["izer", "ize"],
    ["alli", "al"],
    ["entli", "ent"],
    ["eli", "e"],
    ["ousli", "ous"],
    ["ization", "ize"],
    ["ation", "ate"],
    ["ator", "ate"],
    ["alism", "al"],
    ["iveness", "ive"],
    ["fulness", "ful"],
    ["ousness", "ous"],
    ["aliti", "al"],
    ["iviti", "ive"],
    ["biliti", "ble"],
  ];

  for (const [suffix, replacement] of suffixes) {
    if (word.endsWith(suffix)) {
      const stem = word.slice(0, -suffix.length);
      if (measure(stem) > 0) {
        return stem + replacement;
      }
    }
  }

  return word;
}
