/**
 * Type definitions and interfaces for the Sentence Semantic Grouping library
 *
 * This file provides JSDoc type definitions for better IDE support and documentation.
 * While JavaScript doesn't have native type checking, these definitions help with
 * development and can be used with TypeScript declaration generation tools.
 */

/**
 * Configuration options for the SentenceGrouper
 * @typedef {Object} SentenceGrouperConfig
 * @property {number} [similarity_threshold=0.3] - Minimum similarity score for grouping (0-1)
 * @property {string} [language='auto'] - Language for text processing ('auto', 'en')
 * @property {number} [min_group_size=1] - Minimum number of sentences per group
 * @property {number} [max_group_size=Infinity] - Maximum number of sentences per group
 * @property {boolean} [preserve_order=true] - Whether to maintain original sentence order
 * @property {boolean} [enableCache=true] - Enable caching for performance
 * @property {boolean} [enableSparseMatrix=false] - Use sparse matrix for large datasets
 * @property {boolean} [enableBatching=false] - Process in batches for memory efficiency
 * @property {boolean} [enableMemoryPool=false] - Use memory pooling for object reuse
 * @property {number} [maxCacheSize=100] - Maximum number of cached items
 * @property {number} [maxMemoryMB=100] - Maximum memory usage in MB
 * @property {number} [batchSize=50] - Number of sentences per batch
 * @property {number} [memoryThresholdMB=10] - Memory threshold for optimization
 */

/**
 * A processed sentence with metadata
 * @typedef {Object} Sentence
 * @property {number} id - Unique identifier for the sentence
 * @property {string} text - Original sentence text
 * @property {string[]} tokens - Processed tokens from the sentence
 * @property {number[]} vector - TF-IDF vector representation
 * @property {string} language - Detected or specified language
 */

/**
 * A group of semantically similar sentences
 * @typedef {Object} Group
 * @property {number} id - Unique identifier for the group
 * @property {Sentence[]} sentences - Array of sentences in this group
 * @property {number} similarity_score - Average similarity score within the group
 */

/**
 * Performance statistics for caching
 * @typedef {Object} CacheStats
 * @property {number} hits - Number of cache hits
 * @property {number} misses - Number of cache misses
 * @property {number} evictions - Number of cache evictions
 * @property {string} hitRate - Cache hit rate as percentage string
 * @property {Object} caches - Individual cache statistics
 * @property {Object} caches.tokens - Token cache statistics
 * @property {Object} caches.vectors - Vector cache statistics
 * @property {Object} caches.similarity - Similarity cache statistics
 */

/**
 * Memory usage statistics
 * @typedef {Object} MemoryUsage
 * @property {string} tokenCacheKB - Token cache memory usage in KB
 * @property {string} vectorCacheKB - Vector cache memory usage in KB
 * @property {string} similarityCacheKB - Similarity cache memory usage in KB
 * @property {string} totalMB - Total memory usage in MB
 * @property {boolean} withinLimit - Whether usage is within configured limits
 */

/**
 * Performance optimization statistics
 * @typedef {Object} PerformanceStats
 * @property {CacheStats} cache - Cache performance statistics
 * @property {MemoryUsage} memory - Memory usage statistics
 * @property {Object} optimizer - Optimization statistics
 * @property {number} optimizer.optimizationsApplied - Number of optimizations applied
 * @property {number} optimizer.memoryReduced - Memory reduced through optimizations
 * @property {number} optimizer.processingTimeReduced - Processing time reduced
 */

/**
 * Memory estimation for dataset size
 * @typedef {Object} MemoryEstimate
 * @property {string} vectorMemoryMB - Estimated vector memory usage in MB
 * @property {string} matrixMemoryMB - Estimated similarity matrix memory usage in MB
 * @property {string} totalMemoryMB - Total estimated memory usage in MB
 * @property {boolean} recommendSparse - Whether sparse matrix is recommended
 * @property {boolean} recommendBatching - Whether batching is recommended
 */

/**
 * Benchmark results for performance testing
 * @typedef {Object} BenchmarkResult
 * @property {number} inputSize - Number of sentences processed
 * @property {number} processingTime - Time taken in milliseconds
 * @property {number} sentencesPerSecond - Processing rate
 * @property {string} memoryUsage - Memory usage in MB
 * @property {string} cacheHitRate - Cache hit rate percentage
 * @property {number} groupsCreated - Number of groups created
 */

/**
 * Vocabulary information extracted from sentences
 * @typedef {Object} VocabularyInfo
 * @property {string[]} terms - Unique terms found in the text
 * @property {number} totalTerms - Total number of terms
 * @property {number} uniqueTerms - Number of unique terms
 * @property {Object.<string, number>} termFrequency - Frequency of each term
 */

/**
 * Error context for debugging
 * @typedef {Object} ErrorContext
 * @property {string} operation - The operation that failed
 * @property {*} input - The input that caused the error
 * @property {Object} config - Configuration at time of error
 * @property {string} timestamp - When the error occurred
 */

/**
 * Processing warnings for performance optimization
 * @typedef {Object} ProcessingWarnings
 * @property {boolean} hasWarnings - Whether any warnings were generated
 * @property {string[]} messages - Array of warning messages
 * @property {Object} details - Detailed warning information
 */

// Export types for external use (mainly for documentation)
export const Types = {
  SentenceGrouperConfig: "SentenceGrouperConfig",
  Sentence: "Sentence",
  Group: "Group",
  CacheStats: "CacheStats",
  MemoryUsage: "MemoryUsage",
  PerformanceStats: "PerformanceStats",
  MemoryEstimate: "MemoryEstimate",
  BenchmarkResult: "BenchmarkResult",
  VocabularyInfo: "VocabularyInfo",
  ErrorContext: "ErrorContext",
  ProcessingWarnings: "ProcessingWarnings",
};
