import { test, describe } from "node:test";
import assert from "node:assert";
import { LRUCache, CacheManager } from "../../lib/utils/CacheManager.js";

describe("LRUCache", () => {
  test("should create cache with default size", () => {
    const cache = new LRUCache();
    assert.strictEqual(cache.maxSize, 100);
    assert.strictEqual(cache.size(), 0);
  });

  test("should create cache with custom size", () => {
    const cache = new LRUCache(50);
    assert.strictEqual(cache.maxSize, 50);
  });

  test("should set and get values", () => {
    const cache = new LRUCache(3);
    cache.set("key1", "value1");
    cache.set("key2", "value2");

    assert.strictEqual(cache.get("key1"), "value1");
    assert.strictEqual(cache.get("key2"), "value2");
    assert.strictEqual(cache.size(), 2);
  });

  test("should return undefined for non-existent keys", () => {
    const cache = new LRUCache();
    assert.strictEqual(cache.get("nonexistent"), undefined);
  });

  test("should evict least recently used items", () => {
    const cache = new LRUCache(2);
    cache.set("key1", "value1");
    cache.set("key2", "value2");
    cache.set("key3", "value3"); // Should evict key1

    assert.strictEqual(cache.get("key1"), undefined);
    assert.strictEqual(cache.get("key2"), "value2");
    assert.strictEqual(cache.get("key3"), "value3");
    assert.strictEqual(cache.size(), 2);
  });

  test("should update LRU order on access", () => {
    const cache = new LRUCache(2);
    cache.set("key1", "value1");
    cache.set("key2", "value2");
    cache.get("key1"); // Make key1 most recently used
    cache.set("key3", "value3"); // Should evict key2, not key1

    assert.strictEqual(cache.get("key1"), "value1");
    assert.strictEqual(cache.get("key2"), undefined);
    assert.strictEqual(cache.get("key3"), "value3");
  });

  test("should check if key exists", () => {
    const cache = new LRUCache();
    cache.set("key1", "value1");

    assert.strictEqual(cache.has("key1"), true);
    assert.strictEqual(cache.has("key2"), false);
  });

  test("should clear all entries", () => {
    const cache = new LRUCache();
    cache.set("key1", "value1");
    cache.set("key2", "value2");

    cache.clear();
    assert.strictEqual(cache.size(), 0);
    assert.strictEqual(cache.get("key1"), undefined);
  });

  test("should provide cache statistics", () => {
    const cache = new LRUCache(10);
    cache.set("key1", "value1");
    cache.set("key2", "value2");

    const stats = cache.getStats();
    assert.strictEqual(stats.size, 2);
    assert.strictEqual(stats.maxSize, 10);
    assert.ok(Array.isArray(stats.keys));
    assert.strictEqual(stats.keys.length, 2);
  });
});

describe("CacheManager", () => {
  let cacheManager;

  test("should create cache manager with default options", () => {
    cacheManager = new CacheManager();
    assert.strictEqual(cacheManager.options.enableCache, true);
    assert.strictEqual(cacheManager.options.maxCacheSize, 100);
    assert.strictEqual(cacheManager.options.maxMemoryMB, 50);
  });

  test("should create cache manager with custom options", () => {
    cacheManager = new CacheManager({
      enableCache: false,
      maxCacheSize: 50,
      maxMemoryMB: 25,
    });
    assert.strictEqual(cacheManager.options.enableCache, false);
    assert.strictEqual(cacheManager.options.maxCacheSize, 50);
    assert.strictEqual(cacheManager.options.maxMemoryMB, 25);
  });

  describe("Key generation", () => {
    test("should generate keys for strings", () => {
      cacheManager = new CacheManager();
      const key = cacheManager.generateKey("test string", "prefix");
      assert.strictEqual(key, "prefix:test string");
    });

    test("should generate keys for arrays", () => {
      cacheManager = new CacheManager();
      const key = cacheManager.generateKey(["a", "b", "c"]);
      assert.strictEqual(key, '["a","b","c"]');
    });

    test("should hash long keys", () => {
      cacheManager = new CacheManager();
      const longString = "a".repeat(200);
      const key = cacheManager.generateKey(longString);
      assert.ok(key.length < longString.length);
    });
  });

  describe("Token caching", () => {
    test("should cache and retrieve tokens", () => {
      cacheManager = new CacheManager();
      const sentence = "Hello world";
      const tokens = ["hello", "world"];

      // Should return undefined initially
      assert.strictEqual(cacheManager.getCachedTokens(sentence), undefined);

      // Cache tokens
      cacheManager.setCachedTokens(sentence, "en", tokens);

      // Should retrieve cached tokens
      const cachedTokens = cacheManager.getCachedTokens(sentence);
      assert.deepStrictEqual(cachedTokens, tokens);
    });

    test("should respect language in token caching", () => {
      cacheManager = new CacheManager();
      const sentence = "Hello world";
      const tokensEn = ["hello", "world"];
      const tokensZh = ["你好", "世界"];

      cacheManager.setCachedTokens(sentence, "en", tokensEn);
      cacheManager.setCachedTokens(sentence, "zh", tokensZh);

      assert.deepStrictEqual(
        cacheManager.getCachedTokens(sentence, "en"),
        tokensEn
      );
      assert.deepStrictEqual(
        cacheManager.getCachedTokens(sentence, "zh"),
        tokensZh
      );
    });

    test("should not cache when disabled", () => {
      cacheManager = new CacheManager({ enableCache: false });
      const sentence = "Hello world";
      const tokens = ["hello", "world"];

      cacheManager.setCachedTokens(sentence, "en", tokens);
      assert.strictEqual(cacheManager.getCachedTokens(sentence), undefined);
    });
  });

  describe("Vector caching", () => {
    test("should cache and retrieve vectors", () => {
      cacheManager = new CacheManager();
      const tokenizedSentences = [
        ["hello", "world"],
        ["foo", "bar"],
      ];
      const vectors = [
        [1, 0],
        [0, 1],
      ];

      cacheManager.setCachedVectors(tokenizedSentences, vectors);
      const cachedVectors = cacheManager.getCachedVectors(tokenizedSentences);

      assert.deepStrictEqual(cachedVectors, vectors);
    });
  });

  describe("Similarity caching", () => {
    test("should cache and retrieve similarity matrix", () => {
      cacheManager = new CacheManager();
      const vectors = [
        [1, 0],
        [0, 1],
      ];
      const similarity = [
        [1, 0],
        [0, 1],
      ];

      cacheManager.setCachedSimilarity(vectors, similarity);
      const cachedSimilarity = cacheManager.getCachedSimilarity(vectors);

      assert.deepStrictEqual(cachedSimilarity, similarity);
    });
  });

  describe("Statistics and management", () => {
    test("should track cache statistics", () => {
      cacheManager = new CacheManager();

      // Initial stats
      let stats = cacheManager.getStats();
      assert.strictEqual(stats.hits, 0);
      assert.strictEqual(stats.misses, 0);

      // Cache miss
      cacheManager.getCachedTokens("test");
      stats = cacheManager.getStats();
      assert.strictEqual(stats.misses, 1);

      // Cache hit
      cacheManager.setCachedTokens("test", "en", ["test"]);
      cacheManager.getCachedTokens("test");
      stats = cacheManager.getStats();
      assert.strictEqual(stats.hits, 1);
    });

    test("should clear all caches", () => {
      cacheManager = new CacheManager();

      cacheManager.setCachedTokens("test", "en", ["test"]);
      cacheManager.setCachedVectors([["test"]], [[1]]);

      cacheManager.clearAll();

      // Check that caches are cleared (this will increment miss count)
      assert.strictEqual(cacheManager.getCachedTokens("test"), undefined);
      assert.strictEqual(cacheManager.getCachedVectors([["test"]]), undefined);

      // Clear again to reset stats after the checks above
      cacheManager.clearAll();

      const stats = cacheManager.getStats();
      assert.strictEqual(stats.hits, 0);
      assert.strictEqual(stats.misses, 0);
    });

    test("should enable/disable caching", () => {
      cacheManager = new CacheManager();

      assert.strictEqual(cacheManager.isEnabled(), true);

      cacheManager.setEnabled(false);
      assert.strictEqual(cacheManager.isEnabled(), false);

      cacheManager.setEnabled(true);
      assert.strictEqual(cacheManager.isEnabled(), true);
    });

    test("should estimate memory usage", () => {
      cacheManager = new CacheManager();

      const memoryUsage = cacheManager.estimateMemoryUsage();
      assert.ok(typeof memoryUsage.totalMB === "string");
      assert.ok(typeof memoryUsage.withinLimit === "boolean");
    });
  });
});
