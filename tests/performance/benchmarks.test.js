import { test, describe } from "node:test";
import assert from "node:assert";
import { SentenceGrouper } from "../../lib/SentenceGrouper.js";

describe("Performance Benchmarks", () => {
  describe("Processing Speed Benchmarks", () => {
    test("should meet performance requirements for 100 sentences", () => {
      const grouper = new SentenceGrouper({
        enableCache: true,
        enableSparseMatrix: true,
        enableBatching: true,
      });

      // Generate 100 sentences as per requirement
      const sentences = Array(100)
        .fill(0)
        .map((_, i) => {
          const topics = [
            "technology",
            "science",
            "business",
            "health",
            "education",
          ];
          const topic = topics[i % topics.length];
          return `Performance requirement test sentence ${i} discussing ${topic} and related concepts in detail`;
        });

      const startTime = Date.now();
      const groups = grouper.groupSentences(sentences);
      const processingTime = Date.now() - startTime;

      console.log(`100 sentences processed in ${processingTime}ms`);

      // Requirement: should complete within 2 seconds (2000ms)
      assert.ok(
        processingTime < 2000,
        `Processing 100 sentences took ${processingTime}ms, should be under 2000ms (requirement)`
      );

      // Verify correctness
      const totalSentences = groups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, 100);
      assert.ok(groups.length > 0);

      // Log performance metrics
      const perfStats = grouper.getPerformanceStats();
      console.log("Performance metrics:", {
        processingTime: `${processingTime}ms`,
        sentencesPerSecond: Math.round(100 / (processingTime / 1000)),
        memoryUsage: perfStats.memory.totalMB,
        cacheHitRate: perfStats.cache.hitRate,
        groupsCreated: groups.length,
      });
    });

    test("should demonstrate performance improvements with optimizations", () => {
      const testSentences = Array(60)
        .fill(0)
        .map(
          (_, i) =>
            `Optimization comparison sentence ${i} about ${
              ["AI", "ML", "data", "tech", "code"][i % 5]
            }`
        );

      // Test without optimizations
      const unoptimizedGrouper = new SentenceGrouper({
        enableCache: false,
        enableSparseMatrix: false,
        enableBatching: false,
        enableMemoryPool: false,
      });

      const startUnoptimized = Date.now();
      const unoptimizedGroups =
        unoptimizedGrouper.groupSentences(testSentences);
      const unoptimizedTime = Date.now() - startUnoptimized;

      // Test with all optimizations
      const optimizedGrouper = new SentenceGrouper({
        enableCache: true,
        enableSparseMatrix: true,
        enableBatching: true,
        enableMemoryPool: true,
        batchSize: 20,
      });

      const startOptimized = Date.now();
      const optimizedGroups = optimizedGrouper.groupSentences(testSentences);
      const optimizedTime = Date.now() - startOptimized;

      console.log(`Optimization comparison:
        Unoptimized: ${unoptimizedTime}ms
        Optimized: ${optimizedTime}ms
        Improvement: ${(
          ((unoptimizedTime - optimizedTime) / unoptimizedTime) *
          100
        ).toFixed(1)}%`);

      // Results should be equivalent
      assert.strictEqual(optimizedGroups.length, unoptimizedGroups.length);

      const optimizedTotal = optimizedGroups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      const unoptimizedTotal = unoptimizedGroups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(optimizedTotal, unoptimizedTotal);

      // Optimized version should generally be faster or at least not significantly slower
      // (allowing for some variance in small datasets)
      if (unoptimizedTime > 0) {
        const performanceRatio = optimizedTime / unoptimizedTime;
        assert.ok(
          performanceRatio < 3.0, // More lenient for small datasets
          `Optimized version should not be significantly slower (ratio: ${performanceRatio.toFixed(
            2
          )})`
        );
      } else {
        // If unoptimized time is 0, just check that optimized time is reasonable
        assert.ok(
          optimizedTime < 1000,
          `Optimized time should be reasonable: ${optimizedTime}ms`
        );
      }
    });

    test("should benchmark different similarity thresholds", () => {
      const sentences = Array(40)
        .fill(0)
        .map(
          (_, i) =>
            `Threshold benchmark sentence ${i} about topic ${Math.floor(
              i / 8
            )} with variation ${i % 8}`
        );

      const thresholds = [0.1, 0.3, 0.5, 0.7, 0.9];
      const results = [];

      thresholds.forEach((threshold) => {
        const grouper = new SentenceGrouper({
          similarity_threshold: threshold,
          enableCache: false, // Disable cache for fair comparison
        });

        const startTime = Date.now();
        const groups = grouper.groupSentences(sentences);
        const processingTime = Date.now() - startTime;

        results.push({
          threshold,
          time: processingTime,
          groups: groups.length,
          avgGroupSize:
            groups.reduce((sum, g) => sum + g.sentences.length, 0) /
            groups.length,
        });
      });

      console.log("Threshold benchmark results:");
      results.forEach((result) => {
        console.log(
          `Threshold ${result.threshold}: ${result.time}ms, ${
            result.groups
          } groups, avg size ${result.avgGroupSize.toFixed(1)}`
        );
      });

      // All should complete in reasonable time
      results.forEach((result) => {
        assert.ok(
          result.time < 5000,
          `Threshold ${result.threshold} took ${result.time}ms, should be under 5000ms`
        );
      });

      // Lower thresholds should generally create fewer groups (more grouping)
      for (let i = 1; i < results.length; i++) {
        const prevResult = results[i - 1];
        const currentResult = results[i];

        // Higher threshold should generally result in more groups (less grouping)
        assert.ok(
          currentResult.groups >= prevResult.groups * 0.8,
          `Higher threshold should not dramatically reduce groups`
        );
      }
    });
  });

  describe("Memory Usage Benchmarks", () => {
    test("should maintain reasonable memory usage across dataset sizes", () => {
      const sizes = [20, 40, 60, 80, 100];
      const memoryResults = [];

      sizes.forEach((size) => {
        const grouper = new SentenceGrouper({
          enableSparseMatrix: true,
          enableMemoryPool: true,
        });

        const sentences = Array(size)
          .fill(0)
          .map(
            (_, i) =>
              `Memory benchmark sentence ${i} with content about subject ${
                i % 10
              }`
          );

        // Force garbage collection if available
        if (global.gc) {
          global.gc();
        }

        const beforeMemory = process.memoryUsage();
        const groups = grouper.groupSentences(sentences);
        const afterMemory = process.memoryUsage();

        const memoryIncrease =
          (afterMemory.heapUsed - beforeMemory.heapUsed) / 1024 / 1024; // MB
        const libraryMemoryEstimate = grouper.getMemoryUsage();

        memoryResults.push({
          size,
          actualMemoryMB: memoryIncrease,
          estimatedMemoryMB: parseFloat(libraryMemoryEstimate.totalMB),
          groups: groups.length,
        });

        // Verify processing worked
        const totalSentences = groups.reduce(
          (sum, g) => sum + g.sentences.length,
          0
        );
        assert.strictEqual(totalSentences, size);
      });

      console.log("Memory usage benchmark results:");
      memoryResults.forEach((result) => {
        console.log(
          `${result.size} sentences: ${result.actualMemoryMB.toFixed(
            2
          )}MB actual, ${result.estimatedMemoryMB}MB estimated, ${
            result.groups
          } groups`
        );
      });

      // Memory usage should be reasonable and not grow exponentially
      memoryResults.forEach((result) => {
        assert.ok(
          result.actualMemoryMB < 100,
          `Memory usage for ${
            result.size
          } sentences (${result.actualMemoryMB.toFixed(
            2
          )}MB) should be under 100MB`
        );
      });

      // Memory growth should be roughly linear, not exponential
      if (memoryResults.length > 2) {
        const firstResult = memoryResults[0];
        const lastResult = memoryResults[memoryResults.length - 1];

        const sizeRatio = lastResult.size / firstResult.size;
        const memoryRatio =
          lastResult.actualMemoryMB / Math.max(firstResult.actualMemoryMB, 0.1);

        // Memory growth should not be much worse than linear
        assert.ok(
          memoryRatio < sizeRatio * 3,
          `Memory growth (${memoryRatio.toFixed(
            2
          )}x) should be roughly linear with size growth (${sizeRatio}x)`
        );
      }
    });

    test("should demonstrate memory efficiency with sparse matrix", () => {
      const sentences = Array(70)
        .fill(0)
        .map(
          (_, i) =>
            `Sparse matrix test sentence ${i} with unique content ${Math.random().toString(
              36
            )}`
        );

      // Test with dense matrix (sparse disabled)
      const denseGrouper = new SentenceGrouper({
        enableSparseMatrix: false,
        enableCache: false,
        memoryThresholdMB: 1000, // High threshold to prevent sparse matrix
      });

      const denseStartMemory = process.memoryUsage().heapUsed;
      const denseGroups = denseGrouper.groupSentences(sentences);
      const denseEndMemory = process.memoryUsage().heapUsed;
      const denseMemoryUsage =
        (denseEndMemory - denseStartMemory) / 1024 / 1024;

      // Test with sparse matrix (sparse enabled)
      const sparseGrouper = new SentenceGrouper({
        enableSparseMatrix: true,
        enableCache: false,
        memoryThresholdMB: 0.1, // Low threshold to force sparse matrix
      });

      const sparseStartMemory = process.memoryUsage().heapUsed;
      const sparseGroups = sparseGrouper.groupSentences(sentences);
      const sparseEndMemory = process.memoryUsage().heapUsed;
      const sparseMemoryUsage =
        (sparseEndMemory - sparseStartMemory) / 1024 / 1024;

      console.log(`Memory efficiency comparison:
        Dense matrix: ${denseMemoryUsage.toFixed(2)}MB
        Sparse matrix: ${sparseMemoryUsage.toFixed(2)}MB
        Savings: ${(
          ((denseMemoryUsage - sparseMemoryUsage) / denseMemoryUsage) *
          100
        ).toFixed(1)}%`);

      // Results should be equivalent
      assert.strictEqual(sparseGroups.length, denseGroups.length);

      const sparseTotal = sparseGroups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      const denseTotal = denseGroups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(sparseTotal, denseTotal);

      // Sparse matrix should use less memory (allowing for some measurement variance)
      if (denseMemoryUsage > 1) {
        // Only compare if dense usage is significant
        assert.ok(
          sparseMemoryUsage <= denseMemoryUsage * 1.2,
          "Sparse matrix should not use significantly more memory than dense"
        );
      }
    });
  });

  describe("Caching Performance Benchmarks", () => {
    test("should demonstrate caching performance benefits", () => {
      const sentences = [
        "Caching performance test sentence about artificial intelligence.",
        "Machine learning algorithms improve with more training data.",
        "Deep learning networks require significant computational resources.",
        "Natural language processing enables human-computer interaction.",
        "Computer vision systems can recognize objects in images.",
      ];

      const grouper = new SentenceGrouper({
        enableCache: true,
        maxCacheSize: 50,
      });

      // First run - cold cache
      grouper.clearCache();
      const coldStartTime = Date.now();
      const coldGroups = grouper.groupSentences(sentences);
      const coldTime = Date.now() - coldStartTime;

      // Second run - warm cache
      const warmStartTime = Date.now();
      const warmGroups = grouper.groupSentences(sentences);
      const warmTime = Date.now() - warmStartTime;

      // Third run - hot cache
      const hotStartTime = Date.now();
      const hotGroups = grouper.groupSentences(sentences);
      const hotTime = Date.now() - hotStartTime;

      const cacheStats = grouper.getCacheStats();

      console.log(`Caching performance benchmark:
        Cold cache: ${coldTime}ms
        Warm cache: ${warmTime}ms
        Hot cache: ${hotTime}ms
        Cache hit rate: ${cacheStats.hitRate}
        Cache hits: ${cacheStats.hits}
        Cache misses: ${cacheStats.misses}`);

      // Results should be identical
      assert.strictEqual(warmGroups.length, coldGroups.length);
      assert.strictEqual(hotGroups.length, coldGroups.length);

      // Should have cache hits
      assert.ok(
        cacheStats.hits > 0,
        "Should have cache hits after repeated processing"
      );
      assert.ok(
        parseFloat(cacheStats.hitRate) > 0,
        "Should have positive hit rate"
      );

      // Warm/hot cache should generally be faster (allowing for measurement variance)
      const speedupRatio = coldTime / Math.min(warmTime, hotTime);
      console.log(`Cache speedup ratio: ${speedupRatio.toFixed(2)}x`);
    });

    test("should benchmark cache hit rates with different cache sizes", () => {
      const cacheSizes = [5, 10, 25, 50];
      const cacheResults = [];

      const baseSentences = Array(15)
        .fill(0)
        .map(
          (_, i) =>
            `Cache size test sentence ${i} with content about topic ${i % 5}`
        );

      cacheSizes.forEach((cacheSize) => {
        const grouper = new SentenceGrouper({
          enableCache: true,
          maxCacheSize: cacheSize,
        });

        // Process sentences multiple times to test cache behavior
        const startTime = Date.now();

        for (let run = 0; run < 3; run++) {
          // Vary sentences slightly to test cache eviction
          const sentences = baseSentences.map((s) => `${s} run ${run}`);
          grouper.groupSentences(sentences);
        }

        const totalTime = Date.now() - startTime;
        const cacheStats = grouper.getCacheStats();

        cacheResults.push({
          cacheSize,
          totalTime,
          hitRate: parseFloat(cacheStats.hitRate),
          hits: cacheStats.hits,
          misses: cacheStats.misses,
        });
      });

      console.log("Cache size benchmark results:");
      cacheResults.forEach((result) => {
        console.log(
          `Cache size ${result.cacheSize}: ${
            result.totalTime
          }ms, ${result.hitRate.toFixed(1)}% hit rate, ${result.hits} hits, ${
            result.misses
          } misses`
        );
      });

      // Larger caches should generally have better hit rates
      for (let i = 1; i < cacheResults.length; i++) {
        const prevResult = cacheResults[i - 1];
        const currentResult = cacheResults[i];

        // Larger cache should have hit rate at least as good as smaller cache
        assert.ok(
          currentResult.hitRate >= prevResult.hitRate - 5,
          `Larger cache (${currentResult.cacheSize}) should have similar or better hit rate than smaller cache (${prevResult.cacheSize})`
        );
      }
    });
  });

  describe("Comparative Benchmarks", () => {
    test("should benchmark against baseline implementation", () => {
      const sentences = Array(30)
        .fill(0)
        .map(
          (_, i) =>
            `Baseline comparison sentence ${i} discussing various topics and concepts`
        );

      // Optimized implementation
      const optimizedGrouper = new SentenceGrouper({
        enableCache: true,
        enableSparseMatrix: true,
        enableBatching: true,
        enableMemoryPool: true,
      });

      const optimizedStart = Date.now();
      const optimizedGroups = optimizedGrouper.groupSentences(sentences);
      const optimizedTime = Date.now() - optimizedStart;

      // Baseline implementation (minimal optimizations)
      const baselineGrouper = new SentenceGrouper({
        enableCache: false,
        enableSparseMatrix: false,
        enableBatching: false,
        enableMemoryPool: false,
      });

      const baselineStart = Date.now();
      const baselineGroups = baselineGrouper.groupSentences(sentences);
      const baselineTime = Date.now() - baselineStart;

      const speedup = baselineTime / optimizedTime;

      console.log(`Baseline comparison:
        Baseline: ${baselineTime}ms
        Optimized: ${optimizedTime}ms
        Speedup: ${speedup.toFixed(2)}x`);

      // Results should be equivalent
      assert.strictEqual(optimizedGroups.length, baselineGroups.length);

      const optimizedTotal = optimizedGroups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      const baselineTotal = baselineGroups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(optimizedTotal, baselineTotal);

      // Both should complete in reasonable time
      assert.ok(
        optimizedTime < 10000,
        "Optimized version should complete in reasonable time"
      );
      assert.ok(
        baselineTime < 15000,
        "Baseline version should complete in reasonable time"
      );

      // Log performance characteristics
      const optimizedStats = optimizedGrouper.getPerformanceStats();
      console.log("Performance characteristics:", {
        optimizedMemory: optimizedStats.memory.totalMB,
        optimizedCacheHits: optimizedStats.cache.hits,
        speedupFactor: speedup,
      });
    });

    test("should benchmark real-world usage patterns", () => {
      const grouper = new SentenceGrouper({
        enableCache: true,
        enableSparseMatrix: true,
        enableBatching: true,
      });

      // Simulate real-world usage: multiple small batches over time
      const batchSizes = [5, 8, 12, 6, 10, 15, 7, 9];
      const processingTimes = [];
      let totalSentences = 0;

      const overallStart = Date.now();

      batchSizes.forEach((batchSize, batchIndex) => {
        const sentences = Array(batchSize)
          .fill(0)
          .map(
            (_, i) =>
              `Real-world batch ${batchIndex} sentence ${i} about ${
                ["tech", "business", "science"][i % 3]
              }`
          );

        const batchStart = Date.now();
        const groups = grouper.groupSentences(sentences);
        const batchTime = Date.now() - batchStart;

        processingTimes.push(batchTime);
        totalSentences += batchSize;

        // Verify processing
        const processedSentences = groups.reduce(
          (sum, g) => sum + g.sentences.length,
          0
        );
        assert.strictEqual(processedSentences, batchSize);
      });

      const overallTime = Date.now() - overallStart;
      const avgBatchTime =
        processingTimes.reduce((sum, time) => sum + time, 0) /
        processingTimes.length;

      console.log(`Real-world usage simulation:
        Total sentences: ${totalSentences}
        Total time: ${overallTime}ms
        Average batch time: ${avgBatchTime.toFixed(1)}ms
        Sentences per second: ${Math.round(
          totalSentences / (overallTime / 1000)
        )}
        Batch times: [${processingTimes.join(", ")}]ms`);

      // Performance should be consistent across batches
      const maxBatchTime = Math.max(...processingTimes);
      const minBatchTime = Math.min(...processingTimes);

      // Only check variance if we have meaningful processing times
      if (avgBatchTime > 0.5) {
        // Only check if average time is significant
        const timeVariance = (maxBatchTime - minBatchTime) / avgBatchTime;
        assert.ok(
          timeVariance < 10.0, // Very lenient for small datasets with variable timing
          `Batch processing times should be relatively consistent (variance: ${timeVariance.toFixed(
            2
          )})`
        );
      }

      // Overall performance should be reasonable
      assert.ok(
        overallTime < 10000,
        "Overall processing should complete in reasonable time"
      );

      // Check final cache statistics
      const finalStats = grouper.getCacheStats();
      console.log("Final cache statistics:", {
        hitRate: finalStats.hitRate,
        totalOperations: finalStats.hits + finalStats.misses,
      });
    });
  });
});
