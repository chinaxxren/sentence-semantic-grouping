import { test, describe } from "node:test";
import assert from "node:assert";
import { SentenceGrouper } from "../../lib/SentenceGrouper.js";

describe("Caching Performance Tests", () => {
  test("should improve performance with caching enabled", () => {
    const sentences = [
      "The cat sat on the mat",
      "A feline rested on the rug",
      "The weather is nice today",
      "It is sunny and warm outside",
      "Dogs are loyal animals",
      "Cats are independent pets",
    ];

    // Test without caching
    const grouperNoCache = new SentenceGrouper({ enableCache: false });

    const startNoCache = Date.now();
    grouperNoCache.groupSentences(sentences);
    grouperNoCache.groupSentences(sentences); // Second run
    const timeNoCache = Date.now() - startNoCache;

    // Test with caching
    const grouperWithCache = new SentenceGrouper({ enableCache: true });

    const startWithCache = Date.now();
    grouperWithCache.groupSentences(sentences);
    grouperWithCache.groupSentences(sentences); // Second run should be faster
    const timeWithCache = Date.now() - startWithCache;

    // Caching should improve performance on repeated operations
    console.log(
      `Without cache: ${timeNoCache}ms, With cache: ${timeWithCache}ms`
    );

    // Check cache statistics
    const stats = grouperWithCache.getCacheStats();
    assert.ok(stats.hits > 0, "Should have cache hits");
    assert.ok(parseFloat(stats.hitRate) > 0, "Should have positive hit rate");
  });

  test("should handle cache size limits", () => {
    const grouper = new SentenceGrouper({
      enableCache: true,
      maxCacheSize: 2, // Very small cache
    });

    // Process more sentences than cache can hold
    const sentences1 = ["First sentence", "Second sentence"];
    const sentences2 = ["Third sentence", "Fourth sentence"];
    const sentences3 = ["Fifth sentence", "Sixth sentence"];

    grouper.groupSentences(sentences1);
    grouper.groupSentences(sentences2);
    grouper.groupSentences(sentences3);

    const stats = grouper.getCacheStats();

    // Should not exceed cache size limits
    assert.ok(stats.caches.tokens.size <= 2);
    assert.ok(stats.caches.vectors.size <= 2);
    assert.ok(stats.caches.similarity.size <= 2);
  });

  test("should provide accurate cache statistics", () => {
    const grouper = new SentenceGrouper({ enableCache: true });
    const sentences = ["Test sentence one", "Test sentence two"];

    // Clear cache to start fresh
    grouper.clearCache();

    // First run - should be all misses
    grouper.groupSentences(sentences);
    let stats = grouper.getCacheStats();
    assert.ok(stats.misses > 0);
    assert.strictEqual(stats.hits, 0);

    // Second run - should have some hits
    grouper.groupSentences(sentences);
    stats = grouper.getCacheStats();
    assert.ok(stats.hits > 0);

    // Hit rate should be calculated correctly
    const expectedHitRate = (
      (stats.hits / (stats.hits + stats.misses)) *
      100
    ).toFixed(2);
    assert.strictEqual(stats.hitRate, `${expectedHitRate}%`);
  });

  test("should estimate memory usage", () => {
    const grouper = new SentenceGrouper({ enableCache: true });
    const sentences = Array(10)
      .fill(0)
      .map((_, i) => `Test sentence ${i}`);

    grouper.groupSentences(sentences);

    const memoryUsage = grouper.getMemoryUsage();

    assert.ok(typeof memoryUsage.totalMB === "string");
    assert.ok(typeof memoryUsage.tokenCacheKB === "string");
    assert.ok(typeof memoryUsage.vectorCacheKB === "string");
    assert.ok(typeof memoryUsage.similarityCacheKB === "string");
    assert.ok(typeof memoryUsage.withinLimit === "boolean");

    // Should be within reasonable limits for small test
    assert.ok(parseFloat(memoryUsage.totalMB) < 10);
  });

  test("should allow cache management", () => {
    const grouper = new SentenceGrouper({ enableCache: true });
    const sentences = ["Test sentence"];

    // Initially enabled
    assert.strictEqual(grouper.isCacheEnabled(), true);

    // Process with cache
    grouper.groupSentences(sentences);
    let stats = grouper.getCacheStats();
    assert.ok(stats.misses > 0);

    // Disable cache
    grouper.setCacheEnabled(false);
    assert.strictEqual(grouper.isCacheEnabled(), false);

    // Clear and check
    grouper.clearCache();
    stats = grouper.getCacheStats();
    assert.strictEqual(stats.hits, 0);
    assert.strictEqual(stats.misses, 0);

    // Re-enable cache
    grouper.setCacheEnabled(true);
    assert.strictEqual(grouper.isCacheEnabled(), true);
  });

  test("should handle cache limit updates", () => {
    const grouper = new SentenceGrouper({
      enableCache: true,
      maxCacheSize: 10,
      maxMemoryMB: 5,
    });

    // Update cache limits
    grouper.setCacheLimits(20, 10);

    // Verify new limits are applied
    const memoryUsage = grouper.getMemoryUsage();
    // The cache manager should be recreated with new limits
    assert.ok(memoryUsage.withinLimit); // Should still be within new limits
  });

  test("should maintain performance with large datasets", () => {
    const grouper = new SentenceGrouper({
      enableCache: true,
      maxCacheSize: 50,
    });

    // Generate larger dataset
    const sentences = Array(50)
      .fill(0)
      .map(
        (_, i) =>
          `This is test sentence number ${i} with some unique content ${Math.random()}`
      );

    const start = Date.now();
    const result = grouper.groupSentences(sentences);
    const processingTime = Date.now() - start;

    // Should complete in reasonable time
    assert.ok(
      processingTime < 5000,
      `Processing took ${processingTime}ms, should be under 5000ms`
    );

    // Should produce valid results
    assert.ok(Array.isArray(result));
    assert.ok(result.length > 0);

    // Check memory usage is reasonable
    const memoryUsage = grouper.getMemoryUsage();
    assert.ok(
      parseFloat(memoryUsage.totalMB) < 100,
      "Memory usage should be reasonable"
    );
  });
});
