# Sentence Semantic Grouping

A JavaScript library for grouping sentences by semantic similarity using TF-IDF vectorization and cosine similarity clustering. No large language models required!

[![npm version](https://badge.fury.io/js/sentence-semantic-grouping.svg)](https://badge.fury.io/js/sentence-semantic-grouping)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js CI](https://github.com/your-username/sentence-semantic-grouping/workflows/Node.js%20CI/badge.svg)](https://github.com/your-username/sentence-semantic-grouping/actions)

## Features

- 🚀 **Fast and Lightweight**: No external dependencies on large language models
- 🎯 **Semantic Grouping**: Groups sentences based on semantic similarity using TF-IDF and cosine similarity
- ⚡ **Performance Optimized**: Built-in caching, sparse matrix support, and batch processing
- 🛡️ **Robust Error Handling**: Comprehensive input validation and error recovery
- 📊 **Performance Monitoring**: Built-in benchmarking and memory usage tracking
- 🔧 **Highly Configurable**: Customizable similarity thresholds, group sizes, and optimization settings
- 📝 **TypeScript Support**: Full JSDoc type definitions for better IDE support

## Installation

```bash
npm install sentence-semantic-grouping
```

## Quick Start

```javascript
import { SentenceGrouper } from "sentence-semantic-grouping";

const grouper = new SentenceGrouper();

const sentences = [
  "Artificial intelligence is transforming technology.",
  "Machine learning algorithms improve with data.",
  "The weather is nice today.",
  "It is sunny and warm outside.",
];

const groups = grouper.groupSentences(sentences);

console.log(groups);
// Output: Array of groups with semantically similar sentences
```

## API Reference

### SentenceGrouper

The main class for grouping sentences by semantic similarity.

#### Constructor

```javascript
new SentenceGrouper(config);
```

**Parameters:**

- `config` (Object, optional): Configuration options

**Configuration Options:**

- `similarity_threshold` (number, default: 0.3): Minimum similarity score for grouping (0-1)
- `language` (string, default: 'auto'): Language for text processing ('auto', 'en')
- `min_group_size` (number, default: 1): Minimum sentences per group
- `max_group_size` (number, default: Infinity): Maximum sentences per group
- `preserve_order` (boolean, default: true): Maintain original sentence order
- `enableCache` (boolean, default: true): Enable caching for performance
- `enableSparseMatrix` (boolean, default: false): Use sparse matrix for large datasets
- `enableBatching` (boolean, default: false): Process in batches for memory efficiency
- `maxCacheSize` (number, default: 100): Maximum cached items
- `maxMemoryMB` (number, default: 100): Memory usage limit in MB

#### Methods

##### groupSentences(sentences)

Groups an array of sentences by semantic similarity.

**Parameters:**

- `sentences` (string[]): Array of sentences to group

**Returns:**

- `Group[]`: Array of grouped sentences

**Example:**

```javascript
const grouper = new SentenceGrouper({
  similarity_threshold: 0.2,
  preserve_order: true,
});

const sentences = [
  "The cat is sleeping.",
  "A cat is resting.",
  "The dog is barking.",
  "Dogs make noise.",
];

const groups = grouper.groupSentences(sentences);
```

##### getVocabulary(sentences)

Extracts vocabulary from sentences.

**Parameters:**

- `sentences` (string[]): Array of sentences

**Returns:**

- `string[]`: Array of unique vocabulary terms

##### getPerformanceStats()

Returns performance statistics including cache hit rates and memory usage.

**Returns:**

- `PerformanceStats`: Performance statistics object

##### estimateMemoryUsage(sentences)

Estimates memory usage for processing the given sentences.

**Parameters:**

- `sentences` (string[]): Array of sentences

**Returns:**

- `MemoryEstimate`: Memory usage estimate

##### benchmark(sentences)

Benchmarks performance with and without optimizations.

**Parameters:**

- `sentences` (string[]): Array of sentences to benchmark

**Returns:**

- `BenchmarkResult`: Benchmark results

##### Configuration Methods

- `setLanguage(language)`: Set language preference
- `setSimilarityThreshold(threshold)`: Set similarity threshold
- `setMinGroupSize(size)`: Set minimum group size
- `setMaxGroupSize(size)`: Set maximum group size
- `setPreserveOrder(preserve)`: Set order preservation
- `getConfiguration()`: Get current configuration
- `resetConfiguration()`: Reset to default configuration

##### Cache Management

- `getCacheStats()`: Get cache statistics
- `getMemoryUsage()`: Get current memory usage
- `clearCache()`: Clear all caches
- `cleanup()`: Clean up resources

## Data Structures

### Group

Represents a group of semantically similar sentences.

```javascript
{
  id: 0,                    // Unique group identifier
  sentences: [              // Array of sentences in this group
    {
      id: 0,                // Sentence identifier
      text: "Original text", // Original sentence text
      tokens: ["token1"],   // Processed tokens
      vector: [0.1, 0.2],   // TF-IDF vector
      language: "en"        // Detected language
    }
  ],
  similarity_score: 0.85    // Average similarity within group
}
```

## Usage Examples

### Basic Usage

```javascript
import { SentenceGrouper } from "sentence-semantic-grouping";

const grouper = new SentenceGrouper();

const sentences = [
  "The stock market is rising today.",
  "Technology stocks are performing well.",
  "The weather forecast predicts rain.",
  "It will be cloudy and wet tomorrow.",
];

const groups = grouper.groupSentences(sentences);

groups.forEach((group, index) => {
  console.log(`Group ${index + 1}:`);
  group.sentences.forEach((sentence) => {
    console.log(`  • ${sentence.text}`);
  });
});
```

### Advanced Configuration

```javascript
const grouper = new SentenceGrouper({
  similarity_threshold: 0.25, // Lower threshold for more grouping
  min_group_size: 2, // Require at least 2 sentences per group
  max_group_size: 5, // Limit group size
  enableCache: true, // Enable caching
  enableSparseMatrix: true, // Use sparse matrix for efficiency
  preserve_order: true, // Maintain original order
});
```

### Performance Optimization for Large Datasets

```javascript
const optimizedGrouper = new SentenceGrouper({
  enableCache: true,
  enableSparseMatrix: true, // Memory efficient for large datasets
  enableBatching: true, // Process in batches
  enableMemoryPool: true, // Reuse objects
  batchSize: 50, // Process 50 sentences at a time
  maxMemoryMB: 100, // Limit memory usage
  memoryThresholdMB: 50, // Trigger optimizations at 50MB
});

// Process large dataset
const largeDataset = generateLargeDataset(500);
const groups = optimizedGrouper.groupSentences(largeDataset);

// Monitor performance
const stats = optimizedGrouper.getPerformanceStats();
console.log(`Cache hit rate: ${stats.cache.hitRate}`);
console.log(`Memory usage: ${stats.memory.totalMB}MB`);
```

### Error Handling

```javascript
import {
  SentenceGrouper,
  InvalidInputError,
  ConfigurationError,
} from "sentence-semantic-grouping";

try {
  const grouper = new SentenceGrouper({
    similarity_threshold: 1.5, // Invalid threshold
  });
} catch (error) {
  if (error instanceof ConfigurationError) {
    console.error("Configuration error:", error.message);
  }
}

try {
  const grouper = new SentenceGrouper();
  const groups = grouper.groupSentences(null); // Invalid input
} catch (error) {
  if (error instanceof InvalidInputError) {
    console.error("Input error:", error.message);
  }
}
```

### Memory Management

```javascript
const grouper = new SentenceGrouper({
  enableCache: true,
  maxCacheSize: 50,
});

// Process multiple batches
const batches = [batch1, batch2, batch3];

batches.forEach((batch, index) => {
  const groups = grouper.groupSentences(batch);

  // Monitor memory usage
  const memoryUsage = grouper.getMemoryUsage();
  console.log(`Batch ${index + 1} memory: ${memoryUsage.totalMB}MB`);

  // Clear cache if needed
  if (parseFloat(memoryUsage.totalMB) > 50) {
    grouper.clearCache();
  }
});

// Clean up when done
grouper.cleanup();
```

### Benchmarking

```javascript
const grouper = new SentenceGrouper({
  enableCache: true,
  enableSparseMatrix: true,
});

const testSentences = generateTestData(100);
const benchmark = grouper.benchmark(testSentences);

console.log("Benchmark Results:");
console.log(`Optimized: ${benchmark.withOptimizations.timeMs}ms`);
console.log(`Unoptimized: ${benchmark.withoutOptimizations.timeMs}ms`);
console.log(`Improvement: ${benchmark.improvements.timeReduction}`);
```

## Performance Guidelines

### Dataset Size Recommendations

- **Small datasets (< 50 sentences)**: Use default settings
- **Medium datasets (50-200 sentences)**: Enable caching
- **Large datasets (200+ sentences)**: Enable sparse matrix and batching

```javascript
// Small datasets
const smallGrouper = new SentenceGrouper();

// Medium datasets
const mediumGrouper = new SentenceGrouper({
  enableCache: true,
});

// Large datasets
const largeGrouper = new SentenceGrouper({
  enableCache: true,
  enableSparseMatrix: true,
  enableBatching: true,
  batchSize: 50,
});
```

### Memory Optimization

Monitor memory usage and adjust settings accordingly:

```javascript
const grouper = new SentenceGrouper();

// Check memory estimate before processing
const estimate = grouper.estimateMemoryUsage(sentences);
console.log(`Estimated memory: ${estimate.totalMemoryMB}MB`);

if (estimate.recommendSparse) {
  grouper.config.enableSparseMatrix = true;
}

if (estimate.recommendBatching) {
  grouper.config.enableBatching = true;
}
```

## Use Cases

### Content Organization

Group similar articles, blog posts, or documents:

```javascript
const contentGrouper = new SentenceGrouper({
  similarity_threshold: 0.3,
  min_group_size: 2,
});

const articles = [
  "New AI breakthrough in medical diagnosis",
  "Machine learning improves healthcare outcomes",
  "Stock market reaches new highs",
  "Technology sector leads market gains",
];

const groups = contentGrouper.groupSentences(articles);
```

### FAQ Organization

Group similar questions for better FAQ organization:

```javascript
const faqGrouper = new SentenceGrouper({
  similarity_threshold: 0.2, // Lower threshold for broader grouping
  preserve_order: false, // Group by similarity, not order
});

const questions = [
  "How do I reset my password?",
  "What is the password reset process?",
  "How can I change my account settings?",
  "Where do I update my profile?",
];

const groupedFAQs = faqGrouper.groupSentences(questions);
```

### Search Result Clustering

Group similar search results:

```javascript
const searchGrouper = new SentenceGrouper({
  similarity_threshold: 0.25,
  max_group_size: 5, // Limit group size for display
});

const searchResults = getSearchResults(query);
const clusteredResults = searchGrouper.groupSentences(searchResults);
```

## Browser Support

This library is designed for Node.js environments. For browser usage, you'll need a bundler like Webpack or Rollup that can handle ES modules.

## Performance Benchmarks

Typical performance on modern hardware:

- **100 sentences**: ~2-5ms processing time
- **500 sentences**: ~15-30ms processing time
- **1000 sentences**: ~50-100ms processing time

Memory usage scales approximately O(n²) for the similarity matrix, but sparse matrix optimization reduces this significantly for large datasets.

## Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for a list of changes and version history.

## Support

- 📖 [Documentation](https://github.com/your-username/sentence-semantic-grouping/wiki)
- 🐛 [Issue Tracker](https://github.com/your-username/sentence-semantic-grouping/issues)
- 💬 [Discussions](https://github.com/your-username/sentence-semantic-grouping/discussions)

## Related Projects

- [Natural](https://github.com/NaturalNode/natural) - Natural language processing in JavaScript
- [compromise](https://github.com/spencermountain/compromise) - Natural language understanding
- [ml-matrix](https://github.com/mljs/matrix) - Matrix operations for machine learning

---

Made with ❤️ by the Sentence Semantic Grouping team
