/**
 * Performance optimization utilities for sentence processing
 */

/**
 * Sparse matrix implementation for memory efficiency
 */
export class SparseMatrix {
  constructor(rows, cols) {
    this.rows = rows;
    this.cols = cols;
    this.data = new Map(); // Store only non-zero values
  }

  /**
   * Set value at position (row, col)
   * @param {number} row - Row index
   * @param {number} col - Column index
   * @param {number} value - Value to set
   */
  set(row, col, value) {
    if (value === 0) {
      this.delete(row, col);
      return;
    }

    const key = `${row},${col}`;
    this.data.set(key, value);
  }

  /**
   * Get value at position (row, col)
   * @param {number} row - Row index
   * @param {number} col - Column index
   * @returns {number} Value at position (0 if not set)
   */
  get(row, col) {
    const key = `${row},${col}`;
    return this.data.get(key) || 0;
  }

  /**
   * Delete value at position (row, col)
   * @param {number} row - Row index
   * @param {number} col - Column index
   */
  delete(row, col) {
    const key = `${row},${col}`;
    this.data.delete(key);
  }

  /**
   * Convert to dense matrix (for compatibility)
   * @returns {number[][]} Dense matrix representation
   */
  toDense() {
    const matrix = Array(this.rows)
      .fill(null)
      .map(() => Array(this.cols).fill(0));

    for (const [key, value] of this.data.entries()) {
      const [row, col] = key.split(",").map(Number);
      matrix[row][col] = value;
    }

    return matrix;
  }

  /**
   * Get memory usage statistics
   * @returns {Object} Memory usage info
   */
  getMemoryStats() {
    const totalCells = this.rows * this.cols;
    const nonZeroCells = this.data.size;
    const sparsity = (((totalCells - nonZeroCells) / totalCells) * 100).toFixed(
      2
    );

    return {
      totalCells,
      nonZeroCells,
      sparsity: `${sparsity}%`,
      memoryReduction: `${((1 - nonZeroCells / totalCells) * 100).toFixed(2)}%`,
    };
  }
}

/**
 * Batch processor for handling large datasets efficiently
 */
export class BatchProcessor {
  constructor(batchSize = 50) {
    this.batchSize = batchSize;
  }

  /**
   * Process array in batches
   * @param {Array} items - Items to process
   * @param {Function} processor - Processing function
   * @param {Function} combiner - Function to combine batch results
   * @returns {any} Combined result
   */
  async processBatches(items, processor, combiner) {
    const results = [];

    for (let i = 0; i < items.length; i += this.batchSize) {
      const batch = items.slice(i, i + this.batchSize);
      const batchResult = await processor(batch, i);
      results.push(batchResult);

      // Allow other operations to run
      if (i % (this.batchSize * 4) === 0) {
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }

    return combiner ? combiner(results) : results;
  }

  /**
   * Process similarity matrix in chunks to avoid memory issues
   * @param {number[][]} vectors - Input vectors
   * @param {Function} similarityFn - Similarity calculation function
   * @returns {number[][]} Similarity matrix
   */
  processChunkedSimilarity(vectors, similarityFn) {
    const n = vectors.length;
    const matrix = Array(n)
      .fill(null)
      .map(() => Array(n).fill(0));
    const chunkSize = Math.min(this.batchSize, n);

    for (let i = 0; i < n; i += chunkSize) {
      for (let j = i; j < n; j += chunkSize) {
        const endI = Math.min(i + chunkSize, n);
        const endJ = Math.min(j + chunkSize, n);

        // Process chunk
        for (let ii = i; ii < endI; ii++) {
          for (let jj = Math.max(j, ii); jj < endJ; jj++) {
            if (ii === jj) {
              matrix[ii][jj] = 1;
            } else {
              const similarity = similarityFn(vectors[ii], vectors[jj]);
              matrix[ii][jj] = similarity;
              matrix[jj][ii] = similarity;
            }
          }
        }
      }
    }

    return matrix;
  }
}

/**
 * Memory pool for reusing objects and arrays
 */
export class MemoryPool {
  constructor() {
    this.arrayPools = new Map(); // Size -> Array[]
    this.objectPool = [];
    this.maxPoolSize = 100;
  }

  /**
   * Get array from pool or create new one
   * @param {number} size - Array size needed
   * @returns {Array} Reusable array
   */
  getArray(size) {
    const pool = this.arrayPools.get(size);
    if (pool && pool.length > 0) {
      return pool.pop();
    }
    return new Array(size);
  }

  /**
   * Return array to pool for reuse
   * @param {Array} array - Array to return
   */
  returnArray(array) {
    if (!array || array.length === 0) return;

    const size = array.length;
    array.fill(0); // Clear contents

    if (!this.arrayPools.has(size)) {
      this.arrayPools.set(size, []);
    }

    const pool = this.arrayPools.get(size);
    if (pool.length < this.maxPoolSize) {
      pool.push(array);
    }
  }

  /**
   * Get object from pool or create new one
   * @returns {Object} Reusable object
   */
  getObject() {
    if (this.objectPool.length > 0) {
      return this.objectPool.pop();
    }
    return {};
  }

  /**
   * Return object to pool for reuse
   * @param {Object} obj - Object to return
   */
  returnObject(obj) {
    if (!obj) return;

    // Clear object properties
    for (const key in obj) {
      delete obj[key];
    }

    if (this.objectPool.length < this.maxPoolSize) {
      this.objectPool.push(obj);
    }
  }

  /**
   * Clear all pools
   */
  clear() {
    this.arrayPools.clear();
    this.objectPool.length = 0;
  }

  /**
   * Get pool statistics
   * @returns {Object} Pool statistics
   */
  getStats() {
    const arrayPoolSizes = Array.from(this.arrayPools.entries()).map(
      ([size, pool]) => ({
        size,
        count: pool.length,
      })
    );

    return {
      arrayPools: arrayPoolSizes,
      objectPoolSize: this.objectPool.length,
      totalArrays: arrayPoolSizes.reduce((sum, pool) => sum + pool.count, 0),
    };
  }
}

/**
 * Performance optimizer with various optimization strategies
 */
export class PerformanceOptimizer {
  constructor(options = {}) {
    this.options = {
      enableSparseMatrix: true,
      enableBatching: true,
      enableMemoryPool: true,
      batchSize: 50,
      memoryThresholdMB: 100,
      ...options,
    };

    this.memoryPool = new MemoryPool();
    this.batchProcessor = new BatchProcessor(this.options.batchSize);
    this.stats = {
      optimizationsApplied: 0,
      memoryReduced: 0,
      processingTimeReduced: 0,
    };
  }

  /**
   * Optimize similarity matrix calculation
   * @param {number[][]} vectors - Input vectors
   * @param {Function} similarityFn - Similarity calculation function
   * @returns {number[][]|SparseMatrix} Optimized similarity matrix
   */
  optimizeSimilarityMatrix(vectors, similarityFn) {
    const n = vectors.length;
    const estimatedMemoryMB = (n * n * 8) / (1024 * 1024); // 8 bytes per number

    if (
      this.options.enableSparseMatrix &&
      estimatedMemoryMB > this.options.memoryThresholdMB
    ) {
      // Use sparse matrix for large datasets
      return this.createSparseSimilarityMatrix(vectors, similarityFn);
    } else if (this.options.enableBatching && n > this.options.batchSize) {
      // Use batch processing for medium datasets
      return this.batchProcessor.processChunkedSimilarity(
        vectors,
        similarityFn
      );
    } else {
      // Use standard processing for small datasets
      return this.createDenseSimilarityMatrix(vectors, similarityFn);
    }
  }

  /**
   * Create sparse similarity matrix
   * @param {number[][]} vectors - Input vectors
   * @param {Function} similarityFn - Similarity calculation function
   * @returns {SparseMatrix} Sparse similarity matrix
   */
  createSparseSimilarityMatrix(vectors, similarityFn) {
    const n = vectors.length;
    const matrix = new SparseMatrix(n, n);

    for (let i = 0; i < n; i++) {
      matrix.set(i, i, 1); // Diagonal is always 1

      for (let j = i + 1; j < n; j++) {
        const similarity = similarityFn(vectors[i], vectors[j]);

        // Only store non-zero similarities to save memory
        if (similarity > 0.001) {
          // Threshold for sparsity
          matrix.set(i, j, similarity);
          matrix.set(j, i, similarity);
        }
      }
    }

    this.stats.optimizationsApplied++;
    return matrix;
  }

  /**
   * Create dense similarity matrix with optimizations
   * @param {number[][]} vectors - Input vectors
   * @param {Function} similarityFn - Similarity calculation function
   * @returns {number[][]} Dense similarity matrix
   */
  createDenseSimilarityMatrix(vectors, similarityFn) {
    const n = vectors.length;
    const matrix = Array(n)
      .fill(null)
      .map(() =>
        this.options.enableMemoryPool
          ? this.memoryPool.getArray(n)
          : new Array(n).fill(0)
      );

    for (let i = 0; i < n; i++) {
      matrix[i][i] = 1;

      for (let j = i + 1; j < n; j++) {
        const similarity = similarityFn(vectors[i], vectors[j]);
        matrix[i][j] = similarity;
        matrix[j][i] = similarity;
      }
    }

    return matrix;
  }

  /**
   * Optimize vector operations using SIMD-like techniques
   * @param {number[]} vector1 - First vector
   * @param {number[]} vector2 - Second vector
   * @returns {number} Optimized dot product
   */
  optimizedDotProduct(vector1, vector2) {
    let dotProduct = 0;
    const len = vector1.length;

    // Process in chunks of 4 for better CPU cache usage
    let i = 0;
    for (; i < len - 3; i += 4) {
      dotProduct +=
        vector1[i] * vector2[i] +
        vector1[i + 1] * vector2[i + 1] +
        vector1[i + 2] * vector2[i + 2] +
        vector1[i + 3] * vector2[i + 3];
    }

    // Handle remaining elements
    for (; i < len; i++) {
      dotProduct += vector1[i] * vector2[i];
    }

    return dotProduct;
  }

  /**
   * Optimize magnitude calculation
   * @param {number[]} vector - Input vector
   * @returns {number} Vector magnitude
   */
  optimizedMagnitude(vector) {
    let magnitude = 0;
    const len = vector.length;

    // Process in chunks for better performance
    let i = 0;
    for (; i < len - 3; i += 4) {
      magnitude +=
        vector[i] * vector[i] +
        vector[i + 1] * vector[i + 1] +
        vector[i + 2] * vector[i + 2] +
        vector[i + 3] * vector[i + 3];
    }

    for (; i < len; i++) {
      magnitude += vector[i] * vector[i];
    }

    return Math.sqrt(magnitude);
  }

  /**
   * Memory-efficient cosine similarity calculation
   * @param {number[]} vector1 - First vector
   * @param {number[]} vector2 - Second vector
   * @returns {number} Cosine similarity
   */
  optimizedCosineSimilarity(vector1, vector2) {
    if (vector1.length !== vector2.length || vector1.length === 0) {
      return 0;
    }

    const dotProduct = this.optimizedDotProduct(vector1, vector2);
    const magnitude1 = this.optimizedMagnitude(vector1);
    const magnitude2 = this.optimizedMagnitude(vector2);

    if (magnitude1 === 0 || magnitude2 === 0) {
      return 0;
    }

    const similarity = dotProduct / (magnitude1 * magnitude2);
    return Math.max(0, Math.min(1, similarity));
  }

  /**
   * Estimate memory usage for given input size
   * @param {number} sentenceCount - Number of sentences
   * @param {number} avgVectorSize - Average vector size
   * @returns {Object} Memory usage estimate
   */
  estimateMemoryUsage(sentenceCount, avgVectorSize) {
    const vectorMemoryMB = (sentenceCount * avgVectorSize * 8) / (1024 * 1024);
    const matrixMemoryMB = (sentenceCount * sentenceCount * 8) / (1024 * 1024);
    const totalMemoryMB = vectorMemoryMB + matrixMemoryMB;

    return {
      vectorMemoryMB: vectorMemoryMB.toFixed(2),
      matrixMemoryMB: matrixMemoryMB.toFixed(2),
      totalMemoryMB: totalMemoryMB.toFixed(2),
      recommendSparse: totalMemoryMB > this.options.memoryThresholdMB,
      recommendBatching: sentenceCount > this.options.batchSize,
    };
  }

  /**
   * Get optimization statistics
   * @returns {Object} Optimization statistics
   */
  getStats() {
    return {
      ...this.stats,
      memoryPoolStats: this.memoryPool.getStats(),
      options: this.options,
    };
  }

  /**
   * Clean up resources
   */
  cleanup() {
    this.memoryPool.clear();
    this.stats = {
      optimizationsApplied: 0,
      memoryReduced: 0,
      processingTimeReduced: 0,
    };
  }
}
