# API Documentation

This document provides detailed API documentation for the Sentence Semantic Grouping library.

## Table of Contents

- [SentenceGrouper](#sentencegrouper)
- [Configuration](#configuration)
- [Data Types](#data-types)
- [Error Handling](#error-handling)
- [Utility Classes](#utility-classes)

## SentenceGrouper

The main class for grouping sentences by semantic similarity.

### Constructor

```javascript
new SentenceGrouper(config?)
```

Creates a new SentenceGrouper instance with optional configuration.

**Parameters:**

- `config` (SentenceGrouperConfig, optional): Configuration options

**Example:**

```javascript
const grouper = new SentenceGrouper({
  similarity_threshold: 0.3,
  enableCache: true,
});
```

### Core Methods

#### groupSentences(sentences)

Groups an array of sentences by semantic similarity.

**Parameters:**

- `sentences` (string[]): Array of sentences to group

**Returns:**

- `Group[]`: Array of grouped sentences

**Throws:**

- `InvalidInputError`: If input is not a valid array of strings
- `ProcessingError`: If processing fails

**Example:**

```javascript
const sentences = [
  "The cat is sleeping.",
  "A cat is resting.",
  "The dog is barking.",
];

const groups = grouper.groupSentences(sentences);
```

#### getVocabulary(sentences)

Extracts vocabulary from sentences after text processing.

**Parameters:**

- `sentences` (string[]): Array of sentences

**Returns:**

- `string[]`: Sorted array of unique vocabulary terms

**Example:**

```javascript
const vocabulary = grouper.getVocabulary(sentences);
console.log(vocabulary); // ['cat', 'dog', 'rest', 'sleep', ...]
```

### Performance Methods

#### getPerformanceStats()

Returns comprehensive performance statistics.

**Returns:**

- `PerformanceStats`: Performance statistics object

**Example:**

```javascript
const stats = grouper.getPerformanceStats();
console.log(`Cache hit rate: ${stats.cache.hitRate}`);
console.log(`Memory usage: ${stats.memory.totalMB}MB`);
```

#### estimateMemoryUsage(sentences)

Estimates memory usage for processing the given sentences.

**Parameters:**

- `sentences` (string[]): Array of sentences to analyze

**Returns:**

- `MemoryEstimate`: Memory usage estimate with recommendations

**Example:**

```javascript
const estimate = grouper.estimateMemoryUsage(sentences);
console.log(`Estimated memory: ${estimate.totalMemoryMB}MB`);
console.log(`Recommend sparse matrix: ${estimate.recommendSparse}`);
```

#### benchmark(sentences)

Benchmarks performance with and without optimizations.

**Parameters:**

- `sentences` (string[]): Array of sentences to benchmark

**Returns:**

- `BenchmarkResult`: Detailed benchmark results

**Example:**

```javascript
const benchmark = grouper.benchmark(sentences);
console.log(`Optimized: ${benchmark.withOptimizations.timeMs}ms`);
console.log(`Unoptimized: ${benchmark.withoutOptimizations.timeMs}ms`);
```

### Configuration Methods

#### setLanguage(language)

Sets the language for text processing.

**Parameters:**

- `language` (string): Language code ('auto', 'en')

**Throws:**

- `ConfigurationError`: If language is invalid

**Example:**

```javascript
grouper.setLanguage("en");
```

#### setSimilarityThreshold(threshold)

Sets the similarity threshold for grouping.

**Parameters:**

- `threshold` (number): Similarity threshold (0-1)

**Throws:**

- `ConfigurationError`: If threshold is out of range

**Example:**

```javascript
grouper.setSimilarityThreshold(0.25);
```

#### setMinGroupSize(size)

Sets the minimum number of sentences per group.

**Parameters:**

- `size` (number): Minimum group size (≥ 1)

**Throws:**

- `ConfigurationError`: If size is invalid

#### setMaxGroupSize(size)

Sets the maximum number of sentences per group.

**Parameters:**

- `size` (number): Maximum group size (≥ min_group_size)

**Throws:**

- `ConfigurationError`: If size is invalid

#### setPreserveOrder(preserve)

Sets whether to preserve original sentence order within groups.

**Parameters:**

- `preserve` (boolean): Whether to preserve order

#### getConfiguration()

Returns the current configuration.

**Returns:**

- `SentenceGrouperConfig`: Current configuration object

#### resetConfiguration()

Resets configuration to default values.

### Cache Management

#### getCacheStats()

Returns cache statistics.

**Returns:**

- `CacheStats`: Cache performance statistics

**Example:**

```javascript
const stats = grouper.getCacheStats();
console.log(`Hits: ${stats.hits}, Misses: ${stats.misses}`);
```

#### getMemoryUsage()

Returns current memory usage.

**Returns:**

- `MemoryUsage`: Memory usage statistics

#### clearCache()

Clears all caches.

#### cleanup()

Cleans up resources and clears caches. Call this when done processing.

## Configuration

### SentenceGrouperConfig

Configuration object for SentenceGrouper.

```javascript
{
  similarity_threshold: 0.3,     // Similarity threshold (0-1)
  language: 'auto',              // Language ('auto', 'en')
  min_group_size: 1,             // Minimum sentences per group
  max_group_size: Infinity,      // Maximum sentences per group
  preserve_order: true,          // Preserve sentence order
  enableCache: true,             // Enable caching
  enableSparseMatrix: false,     // Use sparse matrix
  enableBatching: false,         // Process in batches
  enableMemoryPool: false,       // Use memory pooling
  maxCacheSize: 100,             // Maximum cached items
  maxMemoryMB: 100,              // Memory limit in MB
  batchSize: 50,                 // Sentences per batch
  memoryThresholdMB: 10          // Memory threshold for optimizations
}
```

### Configuration Guidelines

#### similarity_threshold

Controls how similar sentences need to be to group together:

- `0.1-0.2`: Very loose grouping (broad categories)
- `0.3-0.4`: Moderate grouping (default range)
- `0.5-0.7`: Strict grouping (very similar sentences)
- `0.8-1.0`: Very strict grouping (nearly identical)

#### Performance Options

- `enableCache`: Always recommended for repeated processing
- `enableSparseMatrix`: Use for datasets > 100 sentences
- `enableBatching`: Use for memory-constrained environments
- `enableMemoryPool`: Use for high-frequency processing

## Data Types

### Group

Represents a group of semantically similar sentences.

```javascript
{
  id: number,                    // Unique group identifier
  sentences: Sentence[],         // Array of sentences in group
  similarity_score: number       // Average similarity within group (0-1)
}
```

### Sentence

Represents a processed sentence with metadata.

```javascript
{
  id: number,                    // Unique sentence identifier
  text: string,                  // Original sentence text
  tokens: string[],              // Processed tokens
  vector: number[],              // TF-IDF vector representation
  language: string               // Detected/specified language
}
```

### PerformanceStats

Performance statistics object.

```javascript
{
  cache: {
    hits: number,                // Cache hits
    misses: number,              // Cache misses
    evictions: number,           // Cache evictions
    hitRate: string,             // Hit rate percentage
    caches: {                    // Individual cache stats
      tokens: CacheInfo,
      vectors: CacheInfo,
      similarity: CacheInfo
    }
  },
  memory: {
    tokenCacheKB: string,        // Token cache memory
    vectorCacheKB: string,       // Vector cache memory
    similarityCacheKB: string,   // Similarity cache memory
    totalMB: string,             // Total memory usage
    withinLimit: boolean         // Within configured limits
  },
  optimizer: {
    optimizationsApplied: number, // Number of optimizations
    memoryReduced: number,        // Memory reduced (bytes)
    processingTimeReduced: number // Time reduced (ms)
  }
}
```

### MemoryEstimate

Memory usage estimate for a dataset.

```javascript
{
  vectorMemoryMB: string,        // Estimated vector memory
  matrixMemoryMB: string,        // Estimated matrix memory
  totalMemoryMB: string,         // Total estimated memory
  recommendSparse: boolean,      // Recommend sparse matrix
  recommendBatching: boolean     // Recommend batching
}
```

### BenchmarkResult

Benchmark results comparing optimized vs unoptimized performance.

```javascript
{
  inputSize: number,             // Number of sentences tested
  withOptimizations: {
    timeMs: number,              // Processing time with optimizations
    memoryEstimate: MemoryEstimate,
    cacheStats: CacheStats
  },
  withoutOptimizations: {
    timeMs: number,              // Processing time without optimizations
    memoryEstimate: MemoryEstimate
  },
  improvements: {
    timeReduction: string,       // Time improvement percentage
    memoryReduction: string      // Memory optimization description
  }
}
```

## Error Handling

### Error Types

#### SentenceGroupingError

Base error class for all library errors.

```javascript
class SentenceGroupingError extends Error {
  constructor(message, context) {
    super(message);
    this.name = "SentenceGroupingError";
    this.context = context;
  }
}
```

#### InvalidInputError

Thrown when input validation fails.

```javascript
try {
  grouper.groupSentences(null);
} catch (error) {
  if (error instanceof InvalidInputError) {
    console.error("Invalid input:", error.message);
  }
}
```

#### ConfigurationError

Thrown when configuration is invalid.

```javascript
try {
  new SentenceGrouper({ similarity_threshold: 1.5 });
} catch (error) {
  if (error instanceof ConfigurationError) {
    console.error("Configuration error:", error.message);
  }
}
```

#### ProcessingError

Thrown when processing fails.

```javascript
try {
  grouper.groupSentences(sentences);
} catch (error) {
  if (error instanceof ProcessingError) {
    console.error("Processing failed:", error.message);
    console.error("Context:", error.context);
  }
}
```

### Error Context

All errors include context information for debugging:

```javascript
{
  operation: string,             // Operation that failed
  input: any,                    // Input that caused error
  config: object,                // Configuration at time of error
  timestamp: string              // When error occurred
}
```

## Utility Classes

### TextProcessor

Handles text preprocessing and tokenization.

```javascript
import { TextProcessor } from "sentence-semantic-grouping";

const processor = new TextProcessor();
const tokens = processor.processText("Hello world!", "en");
```

### VectorBuilder

Handles TF-IDF vectorization and similarity calculations.

```javascript
import { VectorBuilder } from "sentence-semantic-grouping";

const builder = new VectorBuilder();
const vectors = builder.buildTfIdfVectors(tokenizedSentences);
```

### ClusteringEngine

Handles sentence clustering based on similarity.

```javascript
import { ClusteringEngine } from "sentence-semantic-grouping";

const engine = new ClusteringEngine();
const clusters = engine.cluster(sentences, similarityMatrix, threshold);
```

### CacheManager

Manages caching for performance optimization.

```javascript
import { CacheManager } from "sentence-semantic-grouping";

const cache = new CacheManager({ maxSize: 100 });
```

### PerformanceOptimizer

Provides performance optimizations for large datasets.

```javascript
import { PerformanceOptimizer } from "sentence-semantic-grouping";

const optimizer = new PerformanceOptimizer({
  enableSparseMatrix: true,
  enableBatching: true,
});
```

## Advanced Usage

### Custom Text Processing

You can extend the library with custom text processing:

```javascript
import { TextProcessor } from "sentence-semantic-grouping";

class CustomTextProcessor extends TextProcessor {
  preprocess(text, language) {
    // Custom preprocessing logic
    return super.preprocess(text, language);
  }
}

// Use with SentenceGrouper
const grouper = new SentenceGrouper();
grouper.textProcessor = new CustomTextProcessor();
```

### Performance Monitoring

Monitor performance in production:

```javascript
const grouper = new SentenceGrouper({ enableCache: true });

// Process sentences
const groups = grouper.groupSentences(sentences);

// Check performance
const stats = grouper.getPerformanceStats();

if (parseFloat(stats.cache.hitRate) < 50) {
  console.warn("Low cache hit rate, consider adjusting cache size");
}

if (parseFloat(stats.memory.totalMB) > 100) {
  console.warn("High memory usage, consider enabling optimizations");
}
```

### Batch Processing

Process large datasets in batches:

```javascript
const grouper = new SentenceGrouper({
  enableBatching: true,
  batchSize: 50,
});

const largeSentences = getLargeSentenceArray();
const groups = grouper.groupSentences(largeSentences);

// Monitor memory during processing
const memoryUsage = grouper.getMemoryUsage();
console.log(`Memory usage: ${memoryUsage.totalMB}MB`);
```

This completes the API documentation. For more examples and use cases, see the main README.md file.
