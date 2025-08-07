# Troubleshooting Guide

This guide helps you resolve common issues when using the Sentence Semantic Grouping library.

## Table of Contents

- [Installation Issues](#installation-issues)
- [Configuration Problems](#configuration-problems)
- [Performance Issues](#performance-issues)
- [Memory Problems](#memory-problems)
- [Grouping Quality Issues](#grouping-quality-issues)
- [Error Messages](#error-messages)
- [Debugging Tips](#debugging-tips)

## Installation Issues

### Module Not Found Error

**Problem:**

```
Error [ERR_MODULE_NOT_FOUND]: Cannot find module 'sentence-semantic-grouping'
```

**Solutions:**

1. Ensure the package is installed:

   ```bash
   npm install sentence-semantic-grouping
   ```

2. Check your import statement:

   ```javascript
   // Correct
   import { SentenceGrouper } from "sentence-semantic-grouping";

   // Also correct
   const { SentenceGrouper } = require("sentence-semantic-grouping");
   ```

3. Verify your Node.js version (requires Node.js 16+):
   ```bash
   node --version
   ```

### ES Module Issues

**Problem:**

```
SyntaxError: Cannot use import statement outside a module
```

**Solutions:**

1. Add `"type": "module"` to your package.json:

   ```json
   {
     "type": "module"
   }
   ```

2. Or use CommonJS require:

   ```javascript
   const { SentenceGrouper } = require("sentence-semantic-grouping");
   ```

3. Or use .mjs file extension:
   ```bash
   mv script.js script.mjs
   ```

## Configuration Problems

### Invalid Similarity Threshold

**Problem:**

```
ConfigurationError: similarity_threshold must be between 0 and 1
```

**Solution:**
Ensure the similarity threshold is within the valid range:

```javascript
// Correct
const grouper = new SentenceGrouper({
  similarity_threshold: 0.3, // Valid: 0 ≤ threshold ≤ 1
});

// Incorrect
const grouper = new SentenceGrouper({
  similarity_threshold: 1.5, // Invalid: > 1
});
```

### Invalid Group Size Configuration

**Problem:**

```
ConfigurationError: min_group_size must be greater than 0
```

**Solution:**
Ensure group sizes are valid:

```javascript
// Correct
const grouper = new SentenceGrouper({
  min_group_size: 1,
  max_group_size: 10,
});

// Incorrect
const grouper = new SentenceGrouper({
  min_group_size: 0, // Must be ≥ 1
  max_group_size: 0.5, // Must be ≥ min_group_size
});
```

### Language Configuration Issues

**Problem:**

```
ConfigurationError: Unsupported language: 'xyz'
```

**Solution:**
Use supported language codes:

```javascript
// Supported languages
const grouper = new SentenceGrouper({
  language: "auto", // Auto-detect (recommended)
});

const grouper = new SentenceGrouper({
  language: "en", // English
});
```

## Performance Issues

### Slow Processing

**Problem:** Processing takes too long for your dataset size.

**Diagnosis:**

```javascript
const grouper = new SentenceGrouper();
const sentences = getLargeSentenceArray();

// Benchmark to identify bottlenecks
const benchmark = grouper.benchmark(sentences);
console.log("Processing time:", benchmark.withOptimizations.timeMs);
```

**Solutions:**

1. **Enable caching for repeated processing:**

   ```javascript
   const grouper = new SentenceGrouper({
     enableCache: true,
     maxCacheSize: 200, // Increase cache size
   });
   ```

2. **Use sparse matrix for large datasets:**

   ```javascript
   const grouper = new SentenceGrouper({
     enableSparseMatrix: true, // For datasets > 100 sentences
   });
   ```

3. **Enable batching for very large datasets:**

   ```javascript
   const grouper = new SentenceGrouper({
     enableBatching: true,
     batchSize: 50, // Process 50 sentences at a time
   });
   ```

4. **Combine optimizations:**
   ```javascript
   const grouper = new SentenceGrouper({
     enableCache: true,
     enableSparseMatrix: true,
     enableBatching: true,
     enableMemoryPool: true,
   });
   ```

### Low Cache Hit Rate

**Problem:** Cache hit rate is below 30%.

**Diagnosis:**

```javascript
const stats = grouper.getCacheStats();
console.log(`Cache hit rate: ${stats.hitRate}`);
```

**Solutions:**

1. **Increase cache size:**

   ```javascript
   const grouper = new SentenceGrouper({
     maxCacheSize: 500, // Increase from default 100
   });
   ```

2. **Process similar content together:**

   ```javascript
   // Group similar sentences in batches
   const batch1 = technicalSentences;
   const batch2 = businessSentences;

   grouper.groupSentences(batch1);
   grouper.groupSentences(batch2);
   ```

3. **Clear cache periodically:**
   ```javascript
   // Clear cache after processing different types of content
   grouper.groupSentences(batch1);
   grouper.clearCache();
   grouper.groupSentences(batch2);
   ```

## Memory Problems

### Out of Memory Errors

**Problem:**

```
JavaScript heap out of memory
```

**Diagnosis:**

```javascript
const estimate = grouper.estimateMemoryUsage(sentences);
console.log(`Estimated memory: ${estimate.totalMemoryMB}MB`);
console.log(`Recommend sparse matrix: ${estimate.recommendSparse}`);
```

**Solutions:**

1. **Enable memory optimizations:**

   ```javascript
   const grouper = new SentenceGrouper({
     enableSparseMatrix: true,
     enableBatching: true,
     maxMemoryMB: 500, // Set memory limit
     batchSize: 25, // Smaller batches
   });
   ```

2. **Process in smaller chunks:**

   ```javascript
   const chunkSize = 100;
   const allGroups = [];

   for (let i = 0; i < sentences.length; i += chunkSize) {
     const chunk = sentences.slice(i, i + chunkSize);
     const groups = grouper.groupSentences(chunk);
     allGroups.push(...groups);

     // Clear cache between chunks
     grouper.clearCache();
   }
   ```

3. **Monitor memory usage:**
   ```javascript
   const memoryUsage = grouper.getMemoryUsage();
   if (parseFloat(memoryUsage.totalMB) > 100) {
     grouper.clearCache();
   }
   ```

### Memory Leaks

**Problem:** Memory usage keeps increasing over time.

**Solutions:**

1. **Clean up resources:**

   ```javascript
   // Always clean up when done
   const grouper = new SentenceGrouper();

   // Process data
   const groups = grouper.groupSentences(sentences);

   // Clean up
   grouper.cleanup();
   ```

2. **Clear caches periodically:**

   ```javascript
   let processedBatches = 0;

   batches.forEach((batch) => {
     grouper.groupSentences(batch);
     processedBatches++;

     // Clear cache every 10 batches
     if (processedBatches % 10 === 0) {
       grouper.clearCache();
     }
   });
   ```

3. **Use memory pooling:**
   ```javascript
   const grouper = new SentenceGrouper({
     enableMemoryPool: true, // Reuse objects
   });
   ```

## Grouping Quality Issues

### Too Many Groups (Under-grouping)

**Problem:** Sentences that should be grouped together are in separate groups.

**Solutions:**

1. **Lower the similarity threshold:**

   ```javascript
   const grouper = new SentenceGrouper({
     similarity_threshold: 0.2, // Lower from default 0.3
   });
   ```

2. **Check sentence preprocessing:**

   ```javascript
   const vocabulary = grouper.getVocabulary(sentences);
   console.log("Vocabulary:", vocabulary);

   // Look for issues like:
   // - Too many unique terms
   // - Poor tokenization
   // - Language detection problems
   ```

3. **Adjust group size constraints:**
   ```javascript
   const grouper = new SentenceGrouper({
     min_group_size: 1, // Allow single-sentence groups
     max_group_size: 20, // Allow larger groups
   });
   ```

### Too Few Groups (Over-grouping)

**Problem:** Dissimilar sentences are being grouped together.

**Solutions:**

1. **Raise the similarity threshold:**

   ```javascript
   const grouper = new SentenceGrouper({
     similarity_threshold: 0.5, // Higher from default 0.3
   });
   ```

2. **Set stricter group size limits:**

   ```javascript
   const grouper = new SentenceGrouper({
     min_group_size: 2, // Require at least 2 sentences
     max_group_size: 5, // Limit group size
   });
   ```

3. **Analyze similarity scores:**

   ```javascript
   const groups = grouper.groupSentences(sentences);

   groups.forEach((group, index) => {
     console.log(`Group ${index + 1} similarity: ${group.similarity_score}`);
     if (group.similarity_score < 0.3) {
       console.warn("Low similarity group detected");
     }
   });
   ```

### Inconsistent Grouping

**Problem:** Similar runs produce different results.

**Solutions:**

1. **Disable order randomization:**

   ```javascript
   const grouper = new SentenceGrouper({
     preserve_order: true, // Maintain consistent ordering
   });
   ```

2. **Clear cache between runs:**

   ```javascript
   grouper.clearCache();
   const groups1 = grouper.groupSentences(sentences);

   grouper.clearCache();
   const groups2 = grouper.groupSentences(sentences);
   ```

3. **Use consistent configuration:**

   ```javascript
   // Save configuration for reuse
   const config = {
     similarity_threshold: 0.3,
     preserve_order: true,
     enableCache: false, // Disable for consistent results
   };

   const grouper = new SentenceGrouper(config);
   ```

## Error Messages

### InvalidInputError

**Error:** `InvalidInputError: Input must be an array of strings`

**Causes and Solutions:**

1. **Null or undefined input:**

   ```javascript
   // Wrong
   grouper.groupSentences(null);

   // Correct
   grouper.groupSentences([]);
   ```

2. **Non-array input:**

   ```javascript
   // Wrong
   grouper.groupSentences("single string");

   // Correct
   grouper.groupSentences(["single string"]);
   ```

3. **Array with non-string elements:**

   ```javascript
   // Wrong
   grouper.groupSentences(["text", 123, null]);

   // Correct
   grouper.groupSentences(["text", "123", "other text"]);
   ```

### ProcessingError

**Error:** `ProcessingError: Text processing failed`

**Solutions:**

1. **Check input text encoding:**

   ```javascript
   // Ensure proper UTF-8 encoding
   const sentences = textArray.map(
     (text) => text.normalize("NFC") // Normalize Unicode
   );
   ```

2. **Handle special characters:**

   ```javascript
   // Clean input if necessary
   const cleanSentences = sentences.map(
     (text) => text.replace(/[^\w\s\.\!\?]/g, " ") // Remove special chars
   );
   ```

3. **Check sentence length:**
   ```javascript
   // Filter out extremely long sentences
   const validSentences = sentences.filter(
     (text) => text.length > 0 && text.length < 10000
   );
   ```

## Debugging Tips

### Enable Debug Logging

```javascript
// Monitor performance during processing
const grouper = new SentenceGrouper({ enableCache: true });

console.log("Starting processing...");
const start = Date.now();

const groups = grouper.groupSentences(sentences);

const processingTime = Date.now() - start;
console.log(`Processing completed in ${processingTime}ms`);

// Check performance stats
const stats = grouper.getPerformanceStats();
console.log("Performance stats:", {
  cacheHitRate: stats.cache.hitRate,
  memoryUsage: stats.memory.totalMB,
  optimizations: stats.optimizer.optimizationsApplied,
});
```

### Analyze Intermediate Results

```javascript
// Check vocabulary extraction
const vocabulary = grouper.getVocabulary(sentences);
console.log(`Vocabulary size: ${vocabulary.length}`);
console.log("Sample terms:", vocabulary.slice(0, 10));

// Check memory estimates
const estimate = grouper.estimateMemoryUsage(sentences);
console.log("Memory estimate:", estimate);

// Benchmark different configurations
const configs = [
  { name: "Default", config: {} },
  {
    name: "Optimized",
    config: { enableCache: true, enableSparseMatrix: true },
  },
];

configs.forEach(({ name, config }) => {
  const testGrouper = new SentenceGrouper(config);
  const benchmark = testGrouper.benchmark(sentences.slice(0, 50));
  console.log(`${name}: ${benchmark.withOptimizations.timeMs}ms`);
});
```

### Test with Sample Data

```javascript
// Test with known data to verify behavior
const testSentences = [
  "The cat is sleeping on the mat.",
  "A cat is resting on the rug.",
  "The dog is barking loudly.",
  "Dogs make a lot of noise.",
];

const groups = grouper.groupSentences(testSentences);

console.log("Test results:");
groups.forEach((group, index) => {
  console.log(
    `Group ${index + 1} (similarity: ${group.similarity_score.toFixed(3)}):`
  );
  group.sentences.forEach((sentence) => {
    console.log(`  - ${sentence.text}`);
  });
});
```

### Performance Profiling

```javascript
// Profile different dataset sizes
const sizes = [10, 50, 100, 200];

sizes.forEach((size) => {
  const testData = generateTestSentences(size);
  const grouper = new SentenceGrouper();

  const start = Date.now();
  const groups = grouper.groupSentences(testData);
  const time = Date.now() - start;

  console.log(`Size ${size}: ${time}ms, ${groups.length} groups`);
});
```

## Getting Help

If you're still experiencing issues:

1. **Check the GitHub Issues:** [Issues Page](https://github.com/your-username/sentence-semantic-grouping/issues)
2. **Create a Minimal Reproduction:** Include the smallest possible code that reproduces the issue
3. **Include Environment Details:**

   - Node.js version
   - Operating system
   - Library version
   - Sample input data (if possible)

4. **Provide Error Details:**
   - Full error message
   - Stack trace
   - Configuration used
   - Expected vs actual behavior

## Common Patterns

### Production Usage Pattern

```javascript
class ProductionSentenceGrouper {
  constructor() {
    this.grouper = new SentenceGrouper({
      enableCache: true,
      enableSparseMatrix: true,
      maxMemoryMB: 200,
      memoryThresholdMB: 100,
    });
  }

  async processBatch(sentences) {
    try {
      // Validate input
      if (!Array.isArray(sentences)) {
        throw new Error("Input must be an array");
      }

      // Check memory before processing
      const estimate = this.grouper.estimateMemoryUsage(sentences);
      if (parseFloat(estimate.totalMemoryMB) > 150) {
        console.warn("High memory usage expected");
      }

      // Process with monitoring
      const start = Date.now();
      const groups = this.grouper.groupSentences(sentences);
      const processingTime = Date.now() - start;

      // Log performance
      const stats = this.grouper.getPerformanceStats();
      console.log(
        `Processed ${sentences.length} sentences in ${processingTime}ms`
      );
      console.log(`Cache hit rate: ${stats.cache.hitRate}`);

      // Clean up if memory usage is high
      if (parseFloat(stats.memory.totalMB) > 100) {
        this.grouper.clearCache();
      }

      return groups;
    } catch (error) {
      console.error("Processing failed:", error.message);
      throw error;
    }
  }

  cleanup() {
    this.grouper.cleanup();
  }
}
```

This troubleshooting guide should help you resolve most common issues. For additional help, please refer to the API documentation or create an issue on GitHub.
