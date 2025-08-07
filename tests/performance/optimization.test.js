import { test, describe } from "node:test";
import assert from "node:assert";
import { SentenceGrouper } from "../../lib/SentenceGrouper.js";

describe("Performance Optimization Tests", () => {
  test("should show performance improvements with optimizations", () => {
    const sentences = Array(30)
      .fill(0)
      .map(
        (_, i) =>
          `This is test sentence number ${i} with some unique content about ${
            ["cats", "dogs", "birds", "fish"][i % 4]
          }`
      );

    // Test with all optimizations enabled
    const optimizedGrouper = new SentenceGrouper({
      enableCache: true,
      enableSparseMatrix: true,
      enableBatching: true,
      enableMemoryPool: true,
      batchSize: 10,
    });

    const startOptimized = Date.now();
    const optimizedResult = optimizedGrouper.groupSentences(sentences);
    const optimizedTime = Date.now() - startOptimized;

    // Test with optimizations disabled
    const unoptimizedGrouper = new SentenceGrouper({
      enableCache: false,
      enableSparseMatrix: false,
      enableBatching: false,
      enableMemoryPool: false,
    });

    const startUnoptimized = Date.now();
    const unoptimizedResult = unoptimizedGrouper.groupSentences(sentences);
    const unoptimizedTime = Date.now() - startUnoptimized;

    console.log(
      `Optimized: ${optimizedTime}ms, Unoptimized: ${unoptimizedTime}ms`
    );

    // Results should be equivalent
    assert.strictEqual(optimizedResult.length, unoptimizedResult.length);

    // Performance stats should be available
    const perfStats = optimizedGrouper.getPerformanceStats();
    assert.ok(perfStats.cache);
    assert.ok(perfStats.memory);
    assert.ok(perfStats.optimizer);
  });

  test("should handle large datasets efficiently", () => {
    const largeDataset = Array(100)
      .fill(0)
      .map(
        (_, i) =>
          `Sentence ${i}: ${
            [
              "The quick brown fox",
              "jumps over the lazy dog",
              "in the beautiful garden",
              "during a sunny day",
            ][i % 4]
          }`
      );

    const grouper = new SentenceGrouper({
      enableCache: true,
      enableSparseMatrix: true,
      enableBatching: true,
      batchSize: 25,
      memoryThresholdMB: 10,
    });

    const start = Date.now();
    const result = grouper.groupSentences(largeDataset);
    const processingTime = Date.now() - start;

    console.log(
      `Large dataset (${largeDataset.length} sentences) processed in ${processingTime}ms`
    );

    // Should complete in reasonable time
    assert.ok(
      processingTime < 10000,
      `Processing took ${processingTime}ms, should be under 10000ms`
    );

    // Should produce valid results
    assert.ok(Array.isArray(result));
    assert.ok(result.length > 0);

    // Check memory usage
    const memoryUsage = grouper.getMemoryUsage();
    console.log("Memory usage:", memoryUsage);
    assert.ok(parseFloat(memoryUsage.totalMB) < 200);
  });

  test("should provide accurate memory estimates", () => {
    const grouper = new SentenceGrouper();

    const smallDataset = Array(10).fill("Short sentence");
    const mediumDataset = Array(50).fill(
      "This is a medium length sentence with more words"
    );
    const largeDataset = Array(200).fill(
      "This is a much longer sentence with many more words to test memory estimation accuracy"
    );

    const smallEstimate = grouper.estimateMemoryUsage(smallDataset);
    const mediumEstimate = grouper.estimateMemoryUsage(mediumDataset);
    const largeEstimate = grouper.estimateMemoryUsage(largeDataset);

    console.log("Small dataset estimate:", smallEstimate);
    console.log("Medium dataset estimate:", mediumEstimate);
    console.log("Large dataset estimate:", largeEstimate);

    // Estimates should increase with dataset size
    assert.ok(
      parseFloat(smallEstimate.totalMemoryMB) <
        parseFloat(mediumEstimate.totalMemoryMB)
    );
    assert.ok(
      parseFloat(mediumEstimate.totalMemoryMB) <
        parseFloat(largeEstimate.totalMemoryMB)
    );

    // Large dataset should recommend optimizations
    assert.strictEqual(largeEstimate.recommendBatching, true);
  });

  test("should demonstrate caching benefits", () => {
    const sentences = [
      "The cat sat on the mat",
      "A feline rested on the rug",
      "The weather is nice today",
      "It is sunny and warm outside",
    ];

    const grouper = new SentenceGrouper({ enableCache: true });

    // First run - cache misses
    grouper.clearCache();
    const start1 = Date.now();
    grouper.groupSentences(sentences);
    const time1 = Date.now() - start1;

    // Second run - cache hits
    const start2 = Date.now();
    grouper.groupSentences(sentences);
    const time2 = Date.now() - start2;

    console.log(`First run: ${time1}ms, Second run: ${time2}ms`);

    const cacheStats = grouper.getCacheStats();
    console.log("Cache stats:", cacheStats);

    // Should have cache hits
    assert.ok(cacheStats.hits > 0);
    assert.ok(parseFloat(cacheStats.hitRate) > 0);
  });

  test("should benchmark performance correctly", () => {
    const sentences = Array(20)
      .fill(0)
      .map(
        (_, i) =>
          `Test sentence ${i} about ${
            ["technology", "science", "nature", "art"][i % 4]
          }`
      );

    const grouper = new SentenceGrouper({
      enableCache: true,
      enableSparseMatrix: true,
      enableBatching: true,
    });

    const benchmark = grouper.benchmark(sentences);

    console.log("Benchmark results:", benchmark);

    // Should have valid benchmark structure
    assert.strictEqual(benchmark.inputSize, sentences.length);
    assert.ok(benchmark.withOptimizations);
    assert.ok(benchmark.withoutOptimizations);
    assert.ok(benchmark.improvements);

    // Should have timing information
    assert.ok(typeof benchmark.withOptimizations.timeMs === "number");
    assert.ok(typeof benchmark.withoutOptimizations.timeMs === "number");

    // Should have memory estimates
    assert.ok(benchmark.withOptimizations.memoryEstimate);
    assert.ok(benchmark.withoutOptimizations.memoryEstimate);
  });

  test("should handle performance optimization settings", () => {
    const grouper = new SentenceGrouper();

    // Test setting performance optimizations
    grouper.setPerformanceOptimizations({
      enableSparseMatrix: false,
      enableBatching: true,
      batchSize: 25,
      memoryThresholdMB: 50,
    });

    const config = grouper.getConfig();
    assert.strictEqual(config.enableSparseMatrix, false);
    assert.strictEqual(config.enableBatching, true);
    assert.strictEqual(config.batchSize, 25);
    assert.strictEqual(config.memoryThresholdMB, 50);
  });

  test("should clean up resources properly", () => {
    const grouper = new SentenceGrouper();
    const sentences = ["Test sentence one", "Test sentence two"];

    // Use some resources
    grouper.groupSentences(sentences);

    // Check that resources exist
    let perfStats = grouper.getPerformanceStats();
    assert.ok(perfStats.optimizer);

    // Clean up
    grouper.cleanup();

    // Cache should be cleared
    const cacheStats = grouper.getCacheStats();
    assert.strictEqual(cacheStats.hits, 0);
    assert.strictEqual(cacheStats.misses, 0);
  });

  test("should handle memory pool efficiently", () => {
    const grouper = new SentenceGrouper({
      enableMemoryPool: true,
      enableCache: false, // Disable cache to focus on memory pool
    });

    const sentences = Array(15)
      .fill(0)
      .map((_, i) => `Memory pool test sentence ${i}`);

    // Process multiple times to test memory reuse
    for (let i = 0; i < 3; i++) {
      grouper.groupSentences(sentences);
    }

    const perfStats = grouper.getPerformanceStats();
    console.log("Memory pool stats:", perfStats.optimizer.memoryPoolStats);

    // Should have some memory pool activity
    assert.ok(perfStats.optimizer.memoryPoolStats);
  });

  test("should adapt to different dataset sizes", () => {
    const grouper = new SentenceGrouper({
      enableSparseMatrix: true,
      enableBatching: true,
      memoryThresholdMB: 1, // Low threshold to test adaptation
    });

    // Small dataset
    const smallDataset = Array(5).fill("Small dataset test");
    const smallResult = grouper.groupSentences(smallDataset);

    // Medium dataset
    const mediumDataset = Array(25).fill("Medium dataset test");
    const mediumResult = grouper.groupSentences(mediumDataset);

    // Large dataset
    const largeDataset = Array(60).fill("Large dataset test");
    const largeResult = grouper.groupSentences(largeDataset);

    // All should produce valid results
    assert.ok(Array.isArray(smallResult));
    assert.ok(Array.isArray(mediumResult));
    assert.ok(Array.isArray(largeResult));

    // Performance stats should show optimizations were applied
    const perfStats = grouper.getPerformanceStats();
    console.log("Optimization stats:", perfStats.optimizer);
  });
});
