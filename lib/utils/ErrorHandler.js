/**
 * Custom error classes for the sentence grouping library
 */

/**
 * Base error class for sentence grouping operations
 */
export class SentenceGroupingError extends Error {
  constructor(message, code = "SENTENCE_GROUPING_ERROR") {
    super(message);
    this.name = "SentenceGroupingError";
    this.code = code;

    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, SentenceGroupingError);
    }
  }
}

/**
 * Error for invalid input data
 */
export class InvalidInputError extends SentenceGroupingError {
  constructor(message) {
    super(message, "INVALID_INPUT");
    this.name = "InvalidInputError";
  }
}

/**
 * Error for invalid configuration
 */
export class ConfigurationError extends SentenceGroupingError {
  constructor(message) {
    super(message, "CONFIGURATION_ERROR");
    this.name = "ConfigurationError";
  }
}

/**
 * Error for processing failures
 */
export class ProcessingError extends SentenceGroupingError {
  constructor(message, originalError = null) {
    super(message, "PROCESSING_ERROR");
    this.name = "ProcessingError";
    this.originalError = originalError;
  }
}

/**
 * Error handler utility class
 */
export class ErrorHandler {
  /**
   * Validate input sentences array
   * @param {any} sentences - Input to validate
   * @throws {InvalidInputError} If input is invalid
   */
  static validateSentencesInput(sentences) {
    if (sentences === null || sentences === undefined) {
      throw new InvalidInputError(
        "Input sentences cannot be null or undefined"
      );
    }

    if (!Array.isArray(sentences)) {
      throw new InvalidInputError(
        `Input must be an array, received ${typeof sentences}`
      );
    }

    // Check for array-like objects that aren't real arrays
    if (!sentences.hasOwnProperty("length")) {
      throw new InvalidInputError(
        "Input must be a proper array with length property"
      );
    }

    // Validate each sentence
    for (let i = 0; i < sentences.length; i++) {
      const sentence = sentences[i];

      if (sentence === null || sentence === undefined) {
        throw new InvalidInputError(
          `Sentence at index ${i} cannot be null or undefined`
        );
      }

      if (typeof sentence !== "string") {
        throw new InvalidInputError(
          `Sentence at index ${i} must be a string, received ${typeof sentence}: ${JSON.stringify(
            sentence
          )}`
        );
      }
    }
  }

  /**
   * Validate configuration object
   * @param {Object} config - Configuration to validate
   * @throws {ConfigurationError} If configuration is invalid
   */
  static validateConfiguration(config) {
    if (typeof config !== "object" || config === null) {
      throw new ConfigurationError("Configuration must be an object");
    }

    const {
      similarity_threshold,
      language,
      min_group_size,
      max_group_size,
      preserve_order,
    } = config;

    // Validate similarity_threshold
    if (similarity_threshold !== undefined) {
      if (typeof similarity_threshold !== "number") {
        throw new ConfigurationError(
          `similarity_threshold must be a number, received ${typeof similarity_threshold}`
        );
      }
      if (isNaN(similarity_threshold)) {
        throw new ConfigurationError("similarity_threshold cannot be NaN");
      }
      if (!isFinite(similarity_threshold)) {
        throw new ConfigurationError("similarity_threshold must be finite");
      }
      if (similarity_threshold < 0 || similarity_threshold > 1) {
        throw new ConfigurationError(
          `similarity_threshold must be between 0 and 1, received ${similarity_threshold}`
        );
      }
    }

    // Validate language
    if (language !== undefined) {
      if (typeof language !== "string") {
        throw new ConfigurationError(
          `language must be a string, received ${typeof language}`
        );
      }
      if (!["auto", "en"].includes(language)) {
        throw new ConfigurationError(
          `language must be 'auto' or 'en', received '${language}'`
        );
      }
    }

    // Validate min_group_size
    if (min_group_size !== undefined) {
      if (typeof min_group_size !== "number") {
        throw new ConfigurationError(
          `min_group_size must be a number, received ${typeof min_group_size}`
        );
      }
      if (isNaN(min_group_size)) {
        throw new ConfigurationError("min_group_size cannot be NaN");
      }
      if (!Number.isInteger(min_group_size)) {
        throw new ConfigurationError(
          `min_group_size must be an integer, received ${min_group_size}`
        );
      }
      if (min_group_size < 1) {
        throw new ConfigurationError(
          `min_group_size must be at least 1, received ${min_group_size}`
        );
      }
    }

    // Validate max_group_size
    if (max_group_size !== undefined) {
      if (typeof max_group_size !== "number") {
        throw new ConfigurationError(
          `max_group_size must be a number, received ${typeof max_group_size}`
        );
      }
      if (isNaN(max_group_size)) {
        throw new ConfigurationError("max_group_size cannot be NaN");
      }
      if (!Number.isInteger(max_group_size)) {
        throw new ConfigurationError(
          `max_group_size must be an integer, received ${max_group_size}`
        );
      }
      if (max_group_size < 1) {
        throw new ConfigurationError(
          `max_group_size must be at least 1, received ${max_group_size}`
        );
      }
    }

    // Validate relationship between min and max group sizes
    if (min_group_size !== undefined && max_group_size !== undefined) {
      if (min_group_size > max_group_size) {
        throw new ConfigurationError(
          `min_group_size (${min_group_size}) cannot be greater than max_group_size (${max_group_size})`
        );
      }
    }

    // Validate preserve_order
    if (preserve_order !== undefined) {
      if (typeof preserve_order !== "boolean") {
        throw new ConfigurationError(
          `preserve_order must be a boolean, received ${typeof preserve_order}`
        );
      }
    }
  }

  /**
   * Handle processing errors with context
   * @param {Error} error - Original error
   * @param {string} context - Context where error occurred
   * @throws {ProcessingError} Wrapped processing error
   */
  static handleProcessingError(error, context) {
    if (error instanceof SentenceGroupingError) {
      // Re-throw our custom errors as-is
      throw error;
    }

    const message = `Processing failed in ${context}: ${error.message}`;
    throw new ProcessingError(message, error);
  }

  /**
   * Sanitize sentences by filtering out problematic entries
   * @param {string[]} sentences - Input sentences
   * @returns {string[]} Sanitized sentences
   */
  static sanitizeSentences(sentences) {
    if (!Array.isArray(sentences)) {
      return [];
    }

    return sentences
      .filter((sentence) => {
        // Filter out non-strings
        if (typeof sentence !== "string") {
          return false;
        }

        // Filter out empty or whitespace-only strings
        if (sentence.trim().length === 0) {
          return false;
        }

        // Filter out extremely long sentences (potential memory issues)
        if (sentence.length > 10000) {
          return false;
        }

        return true;
      })
      .map((sentence) => sentence.trim()); // Trim whitespace
  }

  /**
   * Check if input is likely to cause performance issues
   * @param {string[]} sentences - Input sentences
   * @returns {Object} Performance warnings
   */
  static checkPerformanceWarnings(sentences) {
    const warnings = {
      hasWarnings: false,
      messages: [],
    };

    if (sentences.length > 1000) {
      warnings.hasWarnings = true;
      warnings.messages.push(
        `Large input size (${sentences.length} sentences) may cause performance issues`
      );
    }

    const avgLength =
      sentences.reduce((sum, s) => sum + s.length, 0) / sentences.length;
    if (avgLength > 500) {
      warnings.hasWarnings = true;
      warnings.messages.push(
        `Long average sentence length (${avgLength.toFixed(
          0
        )} chars) may slow processing`
      );
    }

    const totalChars = sentences.reduce((sum, s) => sum + s.length, 0);
    if (totalChars > 100000) {
      warnings.hasWarnings = true;
      warnings.messages.push(
        `Large total text size (${totalChars} chars) may require significant memory`
      );
    }

    return warnings;
  }
}
