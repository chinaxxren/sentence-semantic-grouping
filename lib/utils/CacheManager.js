/**
 * Cache manager for optimizing repeated processing operations
 */

/**
 * LRU (Least Recently Used) Cache implementation
 */
export class LRUCache {
  constructor(maxSize = 100) {
    this.maxSize = maxSize;
    this.cache = new Map();
  }

  /**
   * Get value from cache
   * @param {string} key - Cache key
   * @returns {any} Cached value or undefined
   */
  get(key) {
    if (this.cache.has(key)) {
      // Move to end (most recently used)
      const value = this.cache.get(key);
      this.cache.delete(key);
      this.cache.set(key, value);
      return value;
    }
    return undefined;
  }

  /**
   * Set value in cache
   * @param {string} key - Cache key
   * @param {any} value - Value to cache
   */
  set(key, value) {
    if (this.cache.has(key)) {
      // Update existing key
      this.cache.delete(key);
    } else if (this.cache.size >= this.maxSize) {
      // Remove least recently used (first item)
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    this.cache.set(key, value);
  }

  /**
   * Check if key exists in cache
   * @param {string} key - Cache key
   * @returns {boolean} True if key exists
   */
  has(key) {
    return this.cache.has(key);
  }

  /**
   * Clear all cache entries
   */
  clear() {
    this.cache.clear();
  }

  /**
   * Get current cache size
   * @returns {number} Number of cached items
   */
  size() {
    return this.cache.size;
  }

  /**
   * Get cache statistics
   * @returns {Object} Cache statistics
   */
  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      keys: Array.from(this.cache.keys()),
    };
  }
}

/**
 * Cache manager for sentence processing operations
 */
export class CacheManager {
  constructor(options = {}) {
    this.options = {
      enableCache: true,
      maxCacheSize: 100,
      maxMemoryMB: 50,
      ...options,
    };

    // Different caches for different operations
    this.tokenCache = new LRUCache(this.options.maxCacheSize);
    this.vectorCache = new LRUCache(this.options.maxCacheSize);
    this.similarityCache = new LRUCache(this.options.maxCacheSize);

    // Cache statistics
    this.stats = {
      hits: 0,
      misses: 0,
      evictions: 0,
    };
  }

  /**
   * Generate cache key from input
   * @param {any} input - Input to generate key from
   * @param {string} prefix - Key prefix
   * @returns {string} Cache key
   */
  generateKey(input, prefix = "") {
    let key;

    if (typeof input === "string") {
      key = input;
    } else if (Array.isArray(input)) {
      key = JSON.stringify(input);
    } else {
      key = JSON.stringify(input);
    }

    // Create hash for long keys to avoid memory issues
    if (key.length > 100) {
      key = this.simpleHash(key);
    }

    return prefix ? `${prefix}:${key}` : key;
  }

  /**
   * Simple hash function for long strings
   * @param {string} str - String to hash
   * @returns {string} Hash string
   */
  simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString(36);
  }

  /**
   * Get cached tokens for a sentence
   * @param {string} sentence - Input sentence
   * @param {string} language - Language code
   * @returns {string[]|undefined} Cached tokens or undefined
   */
  getCachedTokens(sentence, language = "en") {
    if (!this.options.enableCache) return undefined;

    const key = this.generateKey(`${sentence}:${language}`, "tokens");
    const result = this.tokenCache.get(key);

    if (result !== undefined) {
      this.stats.hits++;
      return result;
    } else {
      this.stats.misses++;
      return undefined;
    }
  }

  /**
   * Cache tokens for a sentence
   * @param {string} sentence - Input sentence
   * @param {string} language - Language code
   * @param {string[]} tokens - Processed tokens
   */
  setCachedTokens(sentence, language = "en", tokens) {
    if (!this.options.enableCache) return;

    const key = this.generateKey(`${sentence}:${language}`, "tokens");
    this.tokenCache.set(key, tokens);
  }

  /**
   * Get cached TF-IDF vectors
   * @param {string[][]} tokenizedSentences - Tokenized sentences
   * @returns {number[][]|undefined} Cached vectors or undefined
   */
  getCachedVectors(tokenizedSentences) {
    if (!this.options.enableCache) return undefined;

    const key = this.generateKey(tokenizedSentences, "vectors");
    const result = this.vectorCache.get(key);

    if (result !== undefined) {
      this.stats.hits++;
      return result;
    } else {
      this.stats.misses++;
      return undefined;
    }
  }

  /**
   * Cache TF-IDF vectors
   * @param {string[][]} tokenizedSentences - Tokenized sentences
   * @param {number[][]} vectors - TF-IDF vectors
   */
  setCachedVectors(tokenizedSentences, vectors) {
    if (!this.options.enableCache) return;

    const key = this.generateKey(tokenizedSentences, "vectors");
    this.vectorCache.set(key, vectors);
  }

  /**
   * Get cached similarity matrix
   * @param {number[][]} vectors - Input vectors
   * @returns {number[][]|undefined} Cached similarity matrix or undefined
   */
  getCachedSimilarity(vectors) {
    if (!this.options.enableCache) return undefined;

    const key = this.generateKey(vectors, "similarity");
    const result = this.similarityCache.get(key);

    if (result !== undefined) {
      this.stats.hits++;
      return result;
    } else {
      this.stats.misses++;
      return undefined;
    }
  }

  /**
   * Cache similarity matrix
   * @param {number[][]} vectors - Input vectors
   * @param {number[][]} similarityMatrix - Similarity matrix
   */
  setCachedSimilarity(vectors, similarityMatrix) {
    if (!this.options.enableCache) return;

    const key = this.generateKey(vectors, "similarity");
    this.similarityCache.set(key, similarityMatrix);
  }

  /**
   * Clear all caches
   */
  clearAll() {
    this.tokenCache.clear();
    this.vectorCache.clear();
    this.similarityCache.clear();
    this.stats = { hits: 0, misses: 0, evictions: 0 };
  }

  /**
   * Get cache statistics
   * @returns {Object} Cache statistics
   */
  getStats() {
    const hitRate =
      this.stats.hits + this.stats.misses > 0
        ? (
            (this.stats.hits / (this.stats.hits + this.stats.misses)) *
            100
          ).toFixed(2)
        : 0;

    return {
      ...this.stats,
      hitRate: `${hitRate}%`,
      caches: {
        tokens: this.tokenCache.getStats(),
        vectors: this.vectorCache.getStats(),
        similarity: this.similarityCache.getStats(),
      },
    };
  }

  /**
   * Estimate memory usage (rough approximation)
   * @returns {Object} Memory usage estimate
   */
  estimateMemoryUsage() {
    const tokenMemory = this.tokenCache.size() * 100; // Rough estimate
    const vectorMemory = this.vectorCache.size() * 1000; // Vectors are larger
    const similarityMemory = this.similarityCache.size() * 2000; // Matrices are largest

    const totalBytes = tokenMemory + vectorMemory + similarityMemory;
    const totalMB = (totalBytes / (1024 * 1024)).toFixed(2);

    return {
      tokenCacheKB: (tokenMemory / 1024).toFixed(2),
      vectorCacheKB: (vectorMemory / 1024).toFixed(2),
      similarityCacheKB: (similarityMemory / 1024).toFixed(2),
      totalMB,
      withinLimit: totalMB <= this.options.maxMemoryMB,
    };
  }

  /**
   * Enable or disable caching
   * @param {boolean} enabled - Whether to enable caching
   */
  setEnabled(enabled) {
    this.options.enableCache = enabled;
    if (!enabled) {
      this.clearAll();
    }
  }

  /**
   * Check if caching is enabled
   * @returns {boolean} True if caching is enabled
   */
  isEnabled() {
    return this.options.enableCache;
  }
}
