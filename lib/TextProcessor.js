import { ENGLISH_STOP_WORDS } from "./data/stopwords-en.js";
import { stem } from "./utils/stemmer.js";

/**
 * Text preprocessing and tokenization utilities
 */
export class TextProcessor {
  constructor(cacheManager = null) {
    this.cacheManager = cacheManager;
  }
  /**
   * Preprocess text by normalizing and cleaning
   * @param {string} text - Input text to preprocess
   * @param {string} language - Language code for language-specific processing
   * @returns {string} Preprocessed text
   */
  preprocess(text, language = "en") {
    if (typeof text !== "string") {
      throw new Error("Input text must be a string");
    }

    // Convert to lowercase
    let processed = text.toLowerCase();

    // Remove extra whitespace and normalize
    processed = processed.trim().replace(/\s+/g, " ");

    // Handle contractions (basic English contractions)
    if (language === "en" || language === "auto") {
      const contractions = {
        "won't": "will not",
        "can't": "cannot",
        "n't": " not",
        "'re": " are",
        "'ve": " have",
        "'ll": " will",
        "'d": " would",
        "'m": " am",
        "'s": " is",
      };

      for (const [contraction, expansion] of Object.entries(contractions)) {
        processed = processed.replace(new RegExp(contraction, "g"), expansion);
      }
    }

    return processed;
  }

  /**
   * Tokenize text into individual words/tokens
   * @param {string} text - Input text to tokenize
   * @param {string} language - Language code for language-specific tokenization
   * @returns {string[]} Array of tokens
   */
  tokenize(text, language = "en") {
    if (typeof text !== "string") {
      throw new Error("Input text must be a string");
    }

    // Preprocess the text first
    const preprocessed = this.preprocess(text, language);

    // Split on whitespace and punctuation, but keep alphanumeric characters
    const tokens = preprocessed
      .split(/[^\w\s]|\s+/)
      .map((token) => token.trim())
      .filter((token) => token.length > 0)
      .filter((token) => /^[a-zA-Z]+$/.test(token)); // Only keep alphabetic tokens

    return tokens;
  }

  /**
   * Remove stop words from token array
   * @param {string[]} tokens - Array of tokens
   * @param {string} language - Language code for language-specific stop words
   * @returns {string[]} Filtered tokens without stop words
   */
  removeStopWords(tokens, language = "en") {
    if (!Array.isArray(tokens)) {
      throw new Error("Tokens must be an array");
    }

    if (language === "en" || language === "auto") {
      return tokens.filter(
        (token) =>
          token.length > 2 && // Keep words longer than 2 characters
          !ENGLISH_STOP_WORDS.has(token.toLowerCase())
      );
    }

    // For unsupported languages, just filter very short words
    return tokens.filter((token) => token.length > 2);
  }

  /**
   * Apply stemming to reduce words to their root form
   * @param {string[]} tokens - Array of tokens to stem
   * @param {string} language - Language code for language-specific stemming
   * @returns {string[]} Array of stemmed tokens
   */
  stemWords(tokens, language = "en") {
    if (!Array.isArray(tokens)) {
      throw new Error("Tokens must be an array");
    }

    if (language === "en" || language === "auto") {
      return tokens.map((token) => stem(token));
    }

    // For unsupported languages, return tokens as-is
    return tokens;
  }

  /**
   * Complete text processing pipeline
   * @param {string} text - Input text to process
   * @param {string} language - Language code
   * @returns {string[]} Array of processed tokens
   */
  processText(text, language = "en") {
    // Check cache first
    if (this.cacheManager) {
      const cachedTokens = this.cacheManager.getCachedTokens(text, language);
      if (cachedTokens !== undefined) {
        return cachedTokens;
      }
    }

    // Process text
    const tokens = this.tokenize(text, language);
    const filteredTokens = this.removeStopWords(tokens, language);
    const stemmedTokens = this.stemWords(filteredTokens, language);

    // Cache result
    if (this.cacheManager) {
      this.cacheManager.setCachedTokens(text, language, stemmedTokens);
    }

    return stemmedTokens;
  }
}
