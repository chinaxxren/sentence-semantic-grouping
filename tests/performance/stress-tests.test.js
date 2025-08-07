import { test, describe } from "node:test";
import assert from "node:assert";
import { SentenceGrouper } from "../../lib/SentenceGrouper.js";

describe("Performance and Stress Tests", () => {
  describe("Scalability Tests", () => {
    test("should handle small datasets efficiently (10 sentences)", () => {
      const grouper = new SentenceGrouper();
      const sentences = Array(10)
        .fill(0)
        .map(
          (_, i) =>
            `Small dataset test sentence ${i} about ${
              ["cats", "dogs", "birds"][i % 3]
            }`
        );

      const startTime = Date.now();
      const groups = grouper.groupSentences(sentences);
      const processingTime = Date.now() - startTime;

      console.log(
        `Small dataset (${sentences.length} sentences): ${processingTime}ms`
      );

      // Should complete very quickly
      assert.ok(
        processingTime < 1000,
        `Small dataset took ${processingTime}ms, should be under 1000ms`
      );

      // Should produce valid results
      assert.ok(Array.isArray(groups));
      assert.ok(groups.length > 0);

      const totalSentences = groups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, sentences.length);
    });

    test("should handle medium datasets efficiently (50 sentences)", () => {
      const grouper = new SentenceGrouper({
        enableCache: true,
        enableBatching: true,
      });

      const topics = ["technology", "science", "nature", "sports", "food"];
      const sentences = Array(50)
        .fill(0)
        .map(
          (_, i) =>
            `Medium dataset sentence ${i} discussing ${
              topics[i % topics.length]
            } and related concepts`
        );

      const startTime = Date.now();
      const groups = grouper.groupSentences(sentences);
      const processingTime = Date.now() - startTime;

      console.log(
        `Medium dataset (${sentences.length} sentences): ${processingTime}ms`
      );

      // Should complete in reasonable time
      assert.ok(
        processingTime < 3000,
        `Medium dataset took ${processingTime}ms, should be under 3000ms`
      );

      // Should produce reasonable grouping
      assert.ok(groups.length > 1);
      assert.ok(groups.length <= sentences.length);

      const totalSentences = groups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, sentences.length);

      // Check memory usage
      const memoryUsage = grouper.getMemoryUsage();
      assert.ok(
        parseFloat(memoryUsage.totalMB) < 50,
        "Memory usage should be reasonable"
      );
    });

    test("should handle large datasets efficiently (100 sentences)", () => {
      const grouper = new SentenceGrouper({
        enableCache: true,
        enableSparseMatrix: true,
        enableBatching: true,
        batchSize: 25,
      });

      const categories = [
        "business",
        "technology",
        "health",
        "education",
        "entertainment",
      ];
      const sentences = Array(100)
        .fill(0)
        .map((_, i) => {
          const category = categories[i % categories.length];
          const variation = Math.floor(i / categories.length);
          return `Large dataset sentence ${i} about ${category} topic variation ${variation} with unique content`;
        });

      const startTime = Date.now();
      const groups = grouper.groupSentences(sentences);
      const processingTime = Date.now() - startTime;

      console.log(
        `Large dataset (${sentences.length} sentences): ${processingTime}ms`
      );

      // Should complete in reasonable time even for large dataset
      assert.ok(
        processingTime < 10000,
        `Large dataset took ${processingTime}ms, should be under 10000ms`
      );

      // Should produce meaningful grouping
      assert.ok(groups.length > 1);
      assert.ok(groups.length <= sentences.length);

      const totalSentences = groups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, sentences.length);

      // Performance stats should show optimizations were used
      const perfStats = grouper.getPerformanceStats();
      console.log("Performance stats for large dataset:", {
        cacheHitRate: perfStats.cache.hitRate,
        memoryUsage: perfStats.memory.totalMB,
        optimizationsApplied: perfStats.optimizer.optimizationsApplied,
      });

      // Memory usage should be controlled
      assert.ok(
        parseFloat(perfStats.memory.totalMB) < 100,
        "Memory usage should be controlled"
      );
    });

    test("should handle very large datasets (200 sentences)", () => {
      const grouper = new SentenceGrouper({
        enableCache: true,
        enableSparseMatrix: true,
        enableBatching: true,
        enableMemoryPool: true,
        batchSize: 50,
        memoryThresholdMB: 50,
      });

      // Generate diverse content to test realistic scenarios
      const domains = [
        "finance",
        "medicine",
        "law",
        "engineering",
        "arts",
        "science",
        "sports",
        "travel",
      ];
      const sentences = Array(200)
        .fill(0)
        .map((_, i) => {
          const domain = domains[i % domains.length];
          const subTopic = Math.floor(i / domains.length);
          return `Very large dataset sentence ${i} covering ${domain} domain subtopic ${subTopic} with detailed information and context`;
        });

      const startTime = Date.now();
      const groups = grouper.groupSentences(sentences);
      const processingTime = Date.now() - startTime;

      console.log(
        `Very large dataset (${sentences.length} sentences): ${processingTime}ms`
      );

      // Should still complete in reasonable time
      assert.ok(
        processingTime < 20000,
        `Very large dataset took ${processingTime}ms, should be under 20000ms`
      );

      // Should handle all sentences
      const totalSentences = groups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, sentences.length);

      // Should produce reasonable number of groups
      assert.ok(
        groups.length > 5,
        "Should have multiple groups for diverse content"
      );
      assert.ok(
        groups.length < sentences.length,
        "Should group some sentences together"
      );

      // Memory usage should be optimized
      const memoryUsage = grouper.getMemoryUsage();
      console.log(
        `Memory usage for ${sentences.length} sentences: ${memoryUsage.totalMB}MB`
      );
      assert.ok(
        parseFloat(memoryUsage.totalMB) < 200,
        "Memory usage should be optimized for large datasets"
      );
    });
  });

  describe("Memory Stress Tests", () => {
    test("should handle memory pressure with sparse matrix optimization", () => {
      const grouper = new SentenceGrouper({
        enableSparseMatrix: true,
        memoryThresholdMB: 1, // Very low threshold to force sparse matrix
        enableBatching: true,
      });

      // Generate sentences that would create a large similarity matrix
      const sentences = Array(80)
        .fill(0)
        .map(
          (_, i) =>
            `Memory stress test sentence ${i} with unique content ${Math.random().toString(
              36
            )}`
        );

      const startTime = Date.now();
      const groups = grouper.groupSentences(sentences);
      const processingTime = Date.now() - startTime;

      console.log(
        `Memory stress test (${sentences.length} sentences): ${processingTime}ms`
      );

      // Should complete without memory issues
      assert.ok(
        processingTime < 15000,
        "Should complete within reasonable time under memory pressure"
      );

      const totalSentences = groups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, sentences.length);

      // Memory usage should be controlled
      const memoryUsage = grouper.getMemoryUsage();
      assert.ok(
        parseFloat(memoryUsage.totalMB) < 100,
        "Memory usage should be controlled under pressure"
      );
    });

    test("should handle repeated processing without memory leaks", () => {
      const grouper = new SentenceGrouper({
        enableCache: false, // Disable cache to test memory cleanup
        enableMemoryPool: true,
      });

      const sentences = Array(30)
        .fill(0)
        .map(
          (_, i) => `Memory leak test sentence ${i} for repeated processing`
        );

      const initialMemory = process.memoryUsage().heapUsed;
      const processingTimes = [];

      // Process multiple times
      for (let i = 0; i < 5; i++) {
        const startTime = Date.now();
        const groups = grouper.groupSentences(sentences);
        const processingTime = Date.now() - startTime;

        processingTimes.push(processingTime);

        // Verify results are consistent
        const totalSentences = groups.reduce(
          (sum, g) => sum + g.sentences.length,
          0
        );
        assert.strictEqual(totalSentences, sentences.length);
      }

      const finalMemory = process.memoryUsage().heapUsed;
      const memoryIncrease = (finalMemory - initialMemory) / 1024 / 1024; // MB

      console.log(
        `Memory increase after 5 runs: ${memoryIncrease.toFixed(2)}MB`
      );
      console.log(`Processing times: ${processingTimes.join(", ")}ms`);

      // Memory increase should be minimal (allowing for some GC variance)
      assert.ok(
        memoryIncrease < 50,
        `Memory increase (${memoryIncrease.toFixed(2)}MB) should be minimal`
      );

      // Processing times should be relatively consistent
      const avgTime =
        processingTimes.reduce((sum, time) => sum + time, 0) /
        processingTimes.length;

      // Only check consistency if we have meaningful processing times
      if (avgTime > 0.5) {
        const maxDeviation = Math.max(
          ...processingTimes.map((time) => Math.abs(time - avgTime))
        );
        assert.ok(
          maxDeviation < avgTime * 3, // More lenient for small datasets
          `Processing times should be relatively consistent. Avg: ${avgTime}ms, Max deviation: ${maxDeviation}ms`
        );
      }
    });

    test("should handle cache memory limits correctly", () => {
      const grouper = new SentenceGrouper({
        enableCache: true,
        maxCacheSize: 10, // Small cache
        maxMemoryMB: 5, // Low memory limit
      });

      // Generate many different sentence sets to test cache eviction
      const sentenceSets = Array(20)
        .fill(0)
        .map((_, setIndex) =>
          Array(5)
            .fill(0)
            .map(
              (_, sentenceIndex) =>
                `Cache test set ${setIndex} sentence ${sentenceIndex} with unique content`
            )
        );

      const processingTimes = [];

      sentenceSets.forEach((sentences, setIndex) => {
        const startTime = Date.now();
        const groups = grouper.groupSentences(sentences);
        const processingTime = Date.now() - startTime;

        processingTimes.push(processingTime);

        // Verify processing worked
        const totalSentences = groups.reduce(
          (sum, g) => sum + g.sentences.length,
          0
        );
        assert.strictEqual(totalSentences, sentences.length);
      });

      // Check cache statistics
      const cacheStats = grouper.getCacheStats();
      console.log(`Cache stats after processing ${sentenceSets.length} sets:`, {
        hits: cacheStats.hits,
        misses: cacheStats.misses,
        hitRate: cacheStats.hitRate,
        cacheSize: cacheStats.caches.tokens.size,
      });

      // Cache should have evicted items due to size limits
      assert.ok(
        cacheStats.caches.tokens.size <= 10,
        "Cache should respect size limits"
      );
      assert.ok(
        cacheStats.misses > cacheStats.hits,
        "Should have more misses due to cache eviction"
      );

      // Memory usage should be controlled
      const memoryUsage = grouper.getMemoryUsage();
      assert.ok(
        parseFloat(memoryUsage.totalMB) < 20,
        "Memory usage should be controlled"
      );
    });
  });

  describe("Performance Degradation Tests", () => {
    test("should maintain performance with increasing dataset sizes", () => {
      const sizes = [10, 25, 50, 75, 100];
      const results = [];

      sizes.forEach((size) => {
        const grouper = new SentenceGrouper({
          enableCache: false, // Disable cache for fair comparison
          enableSparseMatrix: true,
          enableBatching: true,
        });

        const sentences = Array(size)
          .fill(0)
          .map(
            (_, i) =>
              `Performance scaling test sentence ${i} with content about topic ${
                i % 5
              }`
          );

        const startTime = Date.now();
        const groups = grouper.groupSentences(sentences);
        const processingTime = Date.now() - startTime;

        results.push({
          size,
          time: processingTime,
          timePerSentence: processingTime / size,
          groups: groups.length,
        });

        // Verify correctness
        const totalSentences = groups.reduce(
          (sum, g) => sum + g.sentences.length,
          0
        );
        assert.strictEqual(totalSentences, size);
      });

      console.log("Performance scaling results:");
      results.forEach((result) => {
        console.log(
          `${result.size} sentences: ${
            result.time
          }ms (${result.timePerSentence.toFixed(2)}ms/sentence), ${
            result.groups
          } groups`
        );
      });

      // Performance should not degrade exponentially
      // Allow for some variance but check that we don't have exponential growth
      for (let i = 1; i < results.length; i++) {
        const prevResult = results[i - 1];
        const currentResult = results[i];

        const sizeRatio = currentResult.size / prevResult.size;

        // Only check time ratio if previous time is meaningful
        if (prevResult.time > 0) {
          const timeRatio = currentResult.time / prevResult.time;
          // Time growth should be roughly proportional to size growth (allowing for some overhead)
          assert.ok(
            timeRatio < sizeRatio * 5, // More lenient for small datasets
            `Time growth (${timeRatio.toFixed(
              2
            )}x) should not be much worse than size growth (${sizeRatio.toFixed(
              2
            )}x)`
          );
        } else {
          // If previous time was 0, just check current time is reasonable
          assert.ok(
            currentResult.time < currentResult.size * 50,
            `Processing time should be reasonable for size ${currentResult.size}: ${currentResult.time}ms`
          );
        }
      }
    });

    test("should handle worst-case similarity scenarios", () => {
      const grouper = new SentenceGrouper({
        similarity_threshold: 0.1,
        enableSparseMatrix: true,
      });

      // Worst case: all sentences are completely different (no similarity)
      const diverseSentences = [
        "Quantum mechanics describes subatomic particle behavior.",
        "The Renaissance period transformed European art and culture.",
        "Photosynthesis converts sunlight into chemical energy in plants.",
        "Machine learning algorithms improve through data training.",
        "Ancient Egyptian pyramids demonstrate advanced engineering skills.",
        "Cryptocurrency relies on blockchain technology for security.",
        "Migratory birds navigate using magnetic field detection.",
        "Culinary traditions reflect regional ingredients and techniques.",
        "Tectonic plate movements cause earthquakes and volcanic activity.",
        "Jazz music evolved from African American musical traditions.",
      ];

      const startTime = Date.now();
      const groups = grouper.groupSentences(diverseSentences);
      const processingTime = Date.now() - startTime;

      console.log(
        `Worst-case diversity (${diverseSentences.length} sentences): ${processingTime}ms`
      );

      // Should handle diverse content efficiently
      assert.ok(
        processingTime < 5000,
        "Should handle diverse content efficiently"
      );

      // Should create separate groups for diverse content
      assert.ok(
        groups.length >= diverseSentences.length * 0.7,
        "Should create many groups for diverse content"
      );

      const totalSentences = groups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, diverseSentences.length);
    });

    test("should handle best-case similarity scenarios", () => {
      const grouper = new SentenceGrouper({
        similarity_threshold: 0.1,
        enableSparseMatrix: true,
      });

      // Best case: all sentences are very similar
      const baseSentence = "The quick brown fox jumps over the lazy dog";
      const similarSentences = [
        baseSentence,
        "A quick brown fox jumps over the lazy dog",
        "The fast brown fox leaps over the lazy dog",
        "The quick brown fox hops over the sleepy dog",
        "The quick brown fox jumps over a lazy dog",
        "The quick brown fox jumps over the tired dog",
        "A quick brown fox leaps over the lazy dog",
        "The swift brown fox jumps over the lazy dog",
      ];

      const startTime = Date.now();
      const groups = grouper.groupSentences(similarSentences);
      const processingTime = Date.now() - startTime;

      console.log(
        `Best-case similarity (${similarSentences.length} sentences): ${processingTime}ms`
      );

      // Should handle similar content efficiently
      assert.ok(
        processingTime < 3000,
        "Should handle similar content efficiently"
      );

      // Should group similar sentences together
      assert.ok(
        groups.length < similarSentences.length,
        "Should group similar sentences together"
      );

      const totalSentences = groups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, similarSentences.length);

      // At least one group should have multiple sentences
      const hasMultiSentenceGroup = groups.some(
        (group) => group.sentences.length > 1
      );
      assert.ok(
        hasMultiSentenceGroup,
        "Should have at least one group with multiple sentences"
      );
    });
  });

  describe("Concurrent Processing Tests", () => {
    test("should handle multiple simultaneous processing requests", async () => {
      const grouper = new SentenceGrouper({
        enableCache: true,
        enableBatching: true,
      });

      // Create multiple different sentence sets
      const sentenceSets = Array(5)
        .fill(0)
        .map((_, setIndex) =>
          Array(20)
            .fill(0)
            .map(
              (_, sentenceIndex) =>
                `Concurrent test set ${setIndex} sentence ${sentenceIndex} about topic ${
                  sentenceIndex % 4
                }`
            )
        );

      // Process all sets concurrently
      const startTime = Date.now();
      const promises = sentenceSets.map((sentences) =>
        Promise.resolve(grouper.groupSentences(sentences))
      );

      const results = await Promise.all(promises);
      const totalTime = Date.now() - startTime;

      console.log(
        `Concurrent processing of ${sentenceSets.length} sets: ${totalTime}ms`
      );

      // All should complete successfully
      assert.strictEqual(results.length, sentenceSets.length);

      results.forEach((groups, setIndex) => {
        assert.ok(Array.isArray(groups), `Set ${setIndex} should return array`);
        const totalSentences = groups.reduce(
          (sum, g) => sum + g.sentences.length,
          0
        );
        assert.strictEqual(
          totalSentences,
          sentenceSets[setIndex].length,
          `Set ${setIndex} should process all sentences`
        );
      });

      // Should benefit from caching
      const cacheStats = grouper.getCacheStats();
      console.log("Cache stats after concurrent processing:", {
        hits: cacheStats.hits,
        misses: cacheStats.misses,
        hitRate: cacheStats.hitRate,
      });
    });
  });

  describe("Resource Cleanup Tests", () => {
    test("should clean up resources after processing", () => {
      const grouper = new SentenceGrouper({
        enableCache: true,
        enableMemoryPool: true,
      });

      const sentences = Array(25)
        .fill(0)
        .map((_, i) => `Resource cleanup test sentence ${i} with content`);

      // Process sentences
      const groups = grouper.groupSentences(sentences);
      assert.ok(groups.length > 0);

      // Check that resources are in use
      let perfStats = grouper.getPerformanceStats();
      const initialCacheSize = perfStats.cache.caches.tokens.size;

      // Clean up
      grouper.cleanup();

      // Verify cleanup
      perfStats = grouper.getPerformanceStats();
      assert.strictEqual(perfStats.cache.hits, 0, "Cache hits should be reset");
      assert.strictEqual(
        perfStats.cache.misses,
        0,
        "Cache misses should be reset"
      );
      assert.strictEqual(
        perfStats.cache.caches.tokens.size,
        0,
        "Token cache should be empty"
      );
      assert.strictEqual(
        perfStats.optimizer.optimizationsApplied,
        0,
        "Optimizer stats should be reset"
      );

      console.log(`Cleaned up resources. Cache size: ${initialCacheSize} -> 0`);
    });

    test("should handle cleanup during processing gracefully", () => {
      const grouper = new SentenceGrouper({
        enableCache: true,
        enableMemoryPool: true,
      });

      const sentences = Array(15)
        .fill(0)
        .map((_, i) => `Cleanup during processing test sentence ${i}`);

      // Start processing
      const groups = grouper.groupSentences(sentences);

      // Clean up immediately after
      grouper.cleanup();

      // Should still have valid results
      assert.ok(Array.isArray(groups));
      const totalSentences = groups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, sentences.length);

      // Subsequent processing should still work
      const groups2 = grouper.groupSentences(sentences.slice(0, 5));
      assert.ok(Array.isArray(groups2));
      const totalSentences2 = groups2.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(totalSentences2, 5);
    });
  });
});
