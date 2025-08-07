import { TextProcessor } from "./TextProcessor.js";
import { VectorBuilder } from "./VectorBuilder.js";
import { ClusteringEngine } from "./ClusteringEngine.js";
import {
  ErrorHandler,
  ConfigurationError,
  InvalidInputError,
  ProcessingError,
} from "./utils/ErrorHandler.js";
import { CacheManager } from "./utils/CacheManager.js";

/**
 * Main class for grouping sentences by semantic similarity
 */
export class SentenceGrouper {
  /**
   * @param {Configuration} options - Configuration options
   */
  constructor(options = {}) {
    this.config = {
      similarity_threshold: 0.3,
      language: "auto",
      min_group_size: 1,
      max_group_size: 10,
      preserve_order: true,
      enableCache: true,
      maxCacheSize: 100,
      maxMemoryMB: 50,
      // Performance optimization options
      enableSparseMatrix: true,
      enableBatching: true,
      enableMemoryPool: true,
      batchSize: 50,
      memoryThresholdMB: 100,
      ...options,
    };

    // Initialize cache manager
    this.cacheManager = new CacheManager({
      enableCache: this.config.enableCache,
      maxCacheSize: this.config.maxCacheSize,
      maxMemoryMB: this.config.maxMemoryMB,
    });

    // Performance optimization options
    const performanceOptions = {
      enableSparseMatrix: this.config.enableSparseMatrix,
      enableBatching: this.config.enableBatching,
      enableMemoryPool: this.config.enableMemoryPool,
      batchSize: this.config.batchSize,
      memoryThresholdMB: this.config.memoryThresholdMB,
    };

    // Initialize components with cache manager and performance options
    this.textProcessor = new TextProcessor(this.cacheManager);
    this.vectorBuilder = new VectorBuilder(
      this.cacheManager,
      performanceOptions
    );
    this.clusteringEngine = new ClusteringEngine();

    // Validate configuration
    this._validateConfig();
  }

  /**
   * Validate configuration options
   * @private
   */
  _validateConfig() {
    try {
      ErrorHandler.validateConfiguration(this.config);
    } catch (error) {
      if (error instanceof ConfigurationError) {
        throw error;
      }
      throw new ConfigurationError(
        `Configuration validation failed: ${error.message}`
      );
    }
  }

  /**
   * Create sentence objects from string array
   * @param {string[]} sentences - Array of sentence strings
   * @returns {Sentence[]} Array of sentence objects
   * @private
   */
  _createSentenceObjects(sentences) {
    return sentences.map((text, id) => ({
      id,
      text: text, // Preserve original text exactly
      tokens: [],
      vector: [],
      language: this.config.language === "auto" ? "en" : this.config.language,
    }));
  }

  /**
   * Process sentences through text processing pipeline
   * @param {Sentence[]} sentenceObjects - Array of sentence objects
   * @returns {Sentence[]} Processed sentence objects
   * @private
   */
  _processSentences(sentenceObjects) {
    return sentenceObjects.map((sentence) => ({
      ...sentence,
      tokens: this.textProcessor.processText(sentence.text, sentence.language),
    }));
  }

  /**
   * Build TF-IDF vectors for sentences
   * @param {Sentence[]} sentenceObjects - Array of processed sentence objects
   * @returns {Sentence[]} Sentence objects with vectors
   * @private
   */
  _buildVectors(sentenceObjects) {
    const tokenizedSentences = sentenceObjects.map((s) => s.tokens);
    const vectors = this.vectorBuilder.buildTfIdfVectors(tokenizedSentences);

    return sentenceObjects.map((sentence, index) => ({
      ...sentence,
      vector: vectors[index] || [],
    }));
  }

  /**
   * Group sentences by semantic similarity
   * @param {string[]} sentences - Array of sentences to group
   * @returns {Group[]} Array of grouped sentences
   */
  groupSentences(sentences) {
    try {
      // Input validation using ErrorHandler
      ErrorHandler.validateSentencesInput(sentences);

      if (sentences.length === 0) {
        return [];
      }

      // Check for performance warnings
      const warnings = ErrorHandler.checkPerformanceWarnings(sentences);
      if (warnings.hasWarnings && typeof console !== "undefined") {
        console.warn(
          "SentenceGrouper Performance Warnings:",
          warnings.messages
        );
      }

      // Filter out problematic entries without modifying text
      const validSentences = sentences.filter((sentence) => {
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
      });

      if (validSentences.length === 0) {
        return [];
      }

      // Step 1: Create sentence objects
      let sentenceObjects;
      try {
        sentenceObjects = this._createSentenceObjects(validSentences);
      } catch (error) {
        ErrorHandler.handleProcessingError(error, "sentence object creation");
      }

      // Step 2: Process sentences (tokenization, stemming, etc.)
      try {
        sentenceObjects = this._processSentences(sentenceObjects);
      } catch (error) {
        ErrorHandler.handleProcessingError(error, "text processing");
      }

      // Step 3: Build TF-IDF vectors
      try {
        sentenceObjects = this._buildVectors(sentenceObjects);
      } catch (error) {
        ErrorHandler.handleProcessingError(error, "vector building");
      }

      // Step 4: Build similarity matrix
      let similarityMatrix;
      try {
        const vectors = sentenceObjects.map((s) => s.vector);
        similarityMatrix = this.vectorBuilder.buildSimilarityMatrix(vectors);
      } catch (error) {
        ErrorHandler.handleProcessingError(
          error,
          "similarity matrix calculation"
        );
      }

      // Step 5: Cluster sentences
      try {
        const groups = this.clusteringEngine.cluster(
          sentenceObjects,
          similarityMatrix,
          this.config.similarity_threshold,
          {
            min_group_size: this.config.min_group_size,
            max_group_size: this.config.max_group_size,
            preserve_order: this.config.preserve_order,
          }
        );

        return groups;
      } catch (error) {
        ErrorHandler.handleProcessingError(error, "sentence clustering");
      }
    } catch (error) {
      // Re-throw our custom errors as-is
      if (
        error instanceof InvalidInputError ||
        error instanceof ProcessingError ||
        error instanceof ConfigurationError
      ) {
        throw error;
      }

      // Wrap unexpected errors
      throw new ProcessingError(
        `Unexpected error in groupSentences: ${error.message}`,
        error
      );
    }
  }

  /**
   * Set the language preference
   * @param {string} language - Language code ('auto', 'en')
   */
  setLanguage(language) {
    try {
      ErrorHandler.validateConfiguration({ language });
      this.config.language = language;
    } catch (error) {
      if (error instanceof ConfigurationError) {
        throw error;
      }
      throw new ConfigurationError(
        `Invalid language setting: ${error.message}`
      );
    }
  }

  /**
   * Set the similarity threshold for grouping
   * @param {number} threshold - Similarity threshold (0-1)
   */
  setSimilarityThreshold(threshold) {
    try {
      ErrorHandler.validateConfiguration({ similarity_threshold: threshold });
      this.config.similarity_threshold = threshold;
    } catch (error) {
      if (error instanceof ConfigurationError) {
        throw error;
      }
      throw new ConfigurationError(
        `Invalid similarity threshold: ${error.message}`
      );
    }
  }

  /**
   * Set the minimum group size
   * @param {number} size - Minimum group size
   */
  setMinGroupSize(size) {
    if (typeof size !== "number" || size < 1 || !Number.isInteger(size)) {
      throw new Error("Minimum group size must be a positive integer");
    }
    if (size > this.config.max_group_size) {
      throw new Error(
        "Minimum group size cannot be greater than maximum group size"
      );
    }
    this.config.min_group_size = size;
  }

  /**
   * Set the maximum group size
   * @param {number} size - Maximum group size
   */
  setMaxGroupSize(size) {
    if (typeof size !== "number" || size < 1 || !Number.isInteger(size)) {
      throw new Error("Maximum group size must be a positive integer");
    }
    if (size < this.config.min_group_size) {
      throw new Error(
        "Maximum group size cannot be less than minimum group size"
      );
    }
    this.config.max_group_size = size;
  }

  /**
   * Set whether to preserve original sentence order
   * @param {boolean} preserve - Whether to preserve order
   */
  setPreserveOrder(preserve) {
    if (typeof preserve !== "boolean") {
      throw new Error("Preserve order must be a boolean");
    }
    this.config.preserve_order = preserve;
  }

  /**
   * Get current configuration
   * @returns {Configuration} Current configuration object
   */
  getConfig() {
    return { ...this.config };
  }

  /**
   * Reset configuration to defaults
   */
  resetConfig() {
    this.config = {
      similarity_threshold: 0.3,
      language: "auto",
      min_group_size: 1,
      max_group_size: 10,
      preserve_order: true,
    };
  }

  /**
   * Get vocabulary from processed sentences (for debugging)
   * @param {string[]} sentences - Array of sentences
   * @returns {string[]} Vocabulary terms
   */
  getVocabulary(sentences) {
    if (!Array.isArray(sentences) || sentences.length === 0) {
      return [];
    }

    const tokenizedSentences = sentences.map((s) =>
      this.textProcessor.processText(
        s,
        this.config.language === "auto" ? "en" : this.config.language
      )
    );

    return this.vectorBuilder.getVocabulary(tokenizedSentences);
  }

  /**
   * Enable or disable caching
   * @param {boolean} enabled - Whether to enable caching
   */
  setCacheEnabled(enabled) {
    this.config.enableCache = enabled;
    this.cacheManager.setEnabled(enabled);
  }

  /**
   * Check if caching is enabled
   * @returns {boolean} True if caching is enabled
   */
  isCacheEnabled() {
    return this.cacheManager.isEnabled();
  }

  /**
   * Clear all caches
   */
  clearCache() {
    this.cacheManager.clearAll();
  }

  /**
   * Get cache statistics
   * @returns {Object} Cache statistics
   */
  getCacheStats() {
    return this.cacheManager.getStats();
  }

  /**
   * Get memory usage estimate
   * @returns {Object} Memory usage estimate
   */
  getMemoryUsage() {
    return this.cacheManager.estimateMemoryUsage();
  }

  /**
   * Set cache size limits
   * @param {number} maxSize - Maximum number of cached items
   * @param {number} maxMemoryMB - Maximum memory usage in MB
   */
  setCacheLimits(maxSize, maxMemoryMB) {
    this.config.maxCacheSize = maxSize;
    this.config.maxMemoryMB = maxMemoryMB;

    // Recreate cache manager with new limits
    this.cacheManager = new CacheManager({
      enableCache: this.config.enableCache,
      maxCacheSize: maxSize,
      maxMemoryMB: maxMemoryMB,
    });

    // Performance optimization options
    const performanceOptions = {
      enableSparseMatrix: this.config.enableSparseMatrix,
      enableBatching: this.config.enableBatching,
      enableMemoryPool: this.config.enableMemoryPool,
      batchSize: this.config.batchSize,
      memoryThresholdMB: this.config.memoryThresholdMB,
    };

    // Update components with new cache manager and performance options
    this.textProcessor = new TextProcessor(this.cacheManager);
    this.vectorBuilder = new VectorBuilder(
      this.cacheManager,
      performanceOptions
    );
  }

  /**
   * Enable or disable performance optimizations
   * @param {Object} optimizations - Optimization settings
   */
  setPerformanceOptimizations(optimizations) {
    this.config = { ...this.config, ...optimizations };

    // Recreate vector builder with new performance options
    const performanceOptions = {
      enableSparseMatrix: this.config.enableSparseMatrix,
      enableBatching: this.config.enableBatching,
      enableMemoryPool: this.config.enableMemoryPool,
      batchSize: this.config.batchSize,
      memoryThresholdMB: this.config.memoryThresholdMB,
    };

    this.vectorBuilder = new VectorBuilder(
      this.cacheManager,
      performanceOptions
    );
  }

  /**
   * Get performance statistics
   * @returns {Object} Performance statistics
   */
  getPerformanceStats() {
    return {
      cache: this.getCacheStats(),
      memory: this.getMemoryUsage(),
      optimizer: this.vectorBuilder.performanceOptimizer.getStats(),
    };
  }

  /**
   * Estimate memory usage for given input
   * @param {string[]} sentences - Input sentences
   * @returns {Object} Memory usage estimate
   */
  estimateMemoryUsage(sentences) {
    if (!Array.isArray(sentences) || sentences.length === 0) {
      return { error: "Invalid input" };
    }

    const sentenceCount = sentences.length;
    const avgSentenceLength =
      sentences.reduce((sum, s) => sum + s.length, 0) / sentenceCount;
    const estimatedVectorSize = Math.min(avgSentenceLength * 0.1, 1000); // Rough estimate

    return this.vectorBuilder.performanceOptimizer.estimateMemoryUsage(
      sentenceCount,
      estimatedVectorSize
    );
  }

  /**
   * Benchmark processing performance
   * @param {string[]} sentences - Test sentences
   * @returns {Object} Benchmark results
   */
  benchmark(sentences) {
    const results = {
      inputSize: sentences.length,
      withOptimizations: {},
      withoutOptimizations: {},
    };

    // Test with optimizations
    const startWith = Date.now();
    this.groupSentences(sentences);
    results.withOptimizations = {
      timeMs: Date.now() - startWith,
      memoryEstimate: this.estimateMemoryUsage(sentences),
      cacheStats: this.getCacheStats(),
    };

    // Test without optimizations (create temporary instance)
    const tempGrouper = new SentenceGrouper({
      ...this.config,
      enableCache: false,
      enableSparseMatrix: false,
      enableBatching: false,
      enableMemoryPool: false,
    });

    const startWithout = Date.now();
    tempGrouper.groupSentences(sentences);
    results.withoutOptimizations = {
      timeMs: Date.now() - startWithout,
      memoryEstimate: tempGrouper.estimateMemoryUsage(sentences),
    };

    // Calculate improvements
    results.improvements = {
      timeReduction: `${(
        (1 -
          results.withOptimizations.timeMs /
            results.withoutOptimizations.timeMs) *
        100
      ).toFixed(2)}%`,
      memoryReduction: results.withOptimizations.memoryEstimate.recommendSparse
        ? "Sparse matrix used"
        : "Dense matrix used",
    };

    return results;
  }

  /**
   * Clean up performance optimizer resources
   */
  cleanup() {
    if (this.vectorBuilder && this.vectorBuilder.performanceOptimizer) {
      this.vectorBuilder.performanceOptimizer.cleanup();
    }
    this.clearCache();
  }
}
