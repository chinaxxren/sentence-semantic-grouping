import { PerformanceOptimizer } from "./utils/PerformanceOptimizer.js";

/**
 * TF-IDF vectorization and similarity calculation utilities
 */
export class VectorBuilder {
  constructor(cacheManager = null, performanceOptions = {}) {
    this.cacheManager = cacheManager;
    this.performanceOptimizer = new PerformanceOptimizer(performanceOptions);
  }
  /**
   * Calculate term frequency for a document
   * @param {string[]} tokens - Array of tokens in the document
   * @returns {Map<string, number>} Map of term to frequency
   */
  calculateTermFrequency(tokens) {
    const tf = new Map();
    const totalTerms = tokens.length;

    if (totalTerms === 0) return tf;

    // Count occurrences of each term
    for (const token of tokens) {
      tf.set(token, (tf.get(token) || 0) + 1);
    }

    // Normalize by total number of terms
    for (const [term, count] of tf.entries()) {
      tf.set(term, count / totalTerms);
    }

    return tf;
  }

  /**
   * Calculate inverse document frequency for all terms
   * @param {string[][]} tokenizedSentences - Array of tokenized sentences
   * @returns {Map<string, number>} Map of term to IDF value
   */
  calculateInverseDocumentFrequency(tokenizedSentences) {
    const idf = new Map();
    const totalDocuments = tokenizedSentences.length;

    if (totalDocuments === 0) return idf;

    // Count document frequency for each term
    const documentFrequency = new Map();

    for (const tokens of tokenizedSentences) {
      const uniqueTerms = new Set(tokens);
      for (const term of uniqueTerms) {
        documentFrequency.set(term, (documentFrequency.get(term) || 0) + 1);
      }
    }

    // Calculate IDF for each term
    for (const [term, df] of documentFrequency.entries()) {
      idf.set(term, Math.log(totalDocuments / df));
    }

    return idf;
  }

  /**
   * Build vocabulary from tokenized sentences
   * @param {string[][]} tokenizedSentences - Array of tokenized sentences
   * @returns {string[]} Sorted array of unique terms
   */
  buildVocabulary(tokenizedSentences) {
    const vocabulary = new Set();

    for (const tokens of tokenizedSentences) {
      for (const token of tokens) {
        vocabulary.add(token);
      }
    }

    return Array.from(vocabulary).sort();
  }

  /**
   * Build TF-IDF vectors for tokenized sentences
   * @param {string[][]} tokenizedSentences - Array of tokenized sentences
   * @returns {number[][]} Array of TF-IDF vectors
   */
  buildTfIdfVectors(tokenizedSentences) {
    if (!Array.isArray(tokenizedSentences)) {
      throw new Error("Input must be an array of tokenized sentences");
    }

    if (tokenizedSentences.length === 0) {
      return [];
    }

    // Check cache first
    if (this.cacheManager) {
      const cachedVectors =
        this.cacheManager.getCachedVectors(tokenizedSentences);
      if (cachedVectors !== undefined) {
        return cachedVectors;
      }
    }

    // Build vocabulary and calculate IDF
    const vocabulary = this.buildVocabulary(tokenizedSentences);
    const idf = this.calculateInverseDocumentFrequency(tokenizedSentences);

    // Build TF-IDF vectors
    const vectors = [];

    for (const tokens of tokenizedSentences) {
      const tf = this.calculateTermFrequency(tokens);
      const vector = new Array(vocabulary.length).fill(0);

      for (let i = 0; i < vocabulary.length; i++) {
        const term = vocabulary[i];
        const termFreq = tf.get(term) || 0;
        const inverseDocFreq = idf.get(term) || 0;
        vector[i] = termFreq * inverseDocFreq;
      }

      vectors.push(vector);
    }

    // Cache result
    if (this.cacheManager) {
      this.cacheManager.setCachedVectors(tokenizedSentences, vectors);
    }

    return vectors;
  }

  /**
   * Calculate cosine similarity between two vectors
   * @param {number[]} vector1 - First vector
   * @param {number[]} vector2 - Second vector
   * @returns {number} Cosine similarity score (0-1)
   */
  calculateCosineSimilarity(vector1, vector2) {
    if (!Array.isArray(vector1) || !Array.isArray(vector2)) {
      throw new Error("Both inputs must be arrays");
    }

    if (vector1.length !== vector2.length) {
      throw new Error("Vectors must have the same length");
    }

    if (vector1.length === 0) {
      return 0;
    }

    // Use optimized calculation for better performance
    return this.performanceOptimizer.optimizedCosineSimilarity(
      vector1,
      vector2
    );
  }

  /**
   * Build similarity matrix for all vector pairs
   * @param {number[][]} vectors - Array of vectors
   * @returns {number[][]} Similarity matrix
   */
  buildSimilarityMatrix(vectors) {
    if (!Array.isArray(vectors)) {
      throw new Error("Input must be an array of vectors");
    }

    // Check cache first
    if (this.cacheManager) {
      const cachedMatrix = this.cacheManager.getCachedSimilarity(vectors);
      if (cachedMatrix !== undefined) {
        return cachedMatrix;
      }
    }

    // Use performance optimizer for matrix calculation
    const matrix = this.performanceOptimizer.optimizeSimilarityMatrix(
      vectors,
      (v1, v2) => this.calculateCosineSimilarity(v1, v2)
    );

    // Convert sparse matrix to dense if needed for compatibility
    const denseMatrix = matrix.toDense ? matrix.toDense() : matrix;

    // Cache result
    if (this.cacheManager) {
      this.cacheManager.setCachedSimilarity(vectors, denseMatrix);
    }

    return denseMatrix;
  }

  /**
   * Get vocabulary terms for debugging/inspection
   * @param {string[][]} tokenizedSentences - Array of tokenized sentences
   * @returns {string[]} Array of vocabulary terms
   */
  getVocabulary(tokenizedSentences) {
    return this.buildVocabulary(tokenizedSentences);
  }
}
