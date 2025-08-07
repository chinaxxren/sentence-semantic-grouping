import { test, describe } from "node:test";
import assert from "node:assert";
import {
  SparseMatrix,
  BatchProcessor,
  MemoryPool,
  PerformanceOptimizer,
} from "../../lib/utils/PerformanceOptimizer.js";

describe("SparseMatrix", () => {
  test("should create sparse matrix with correct dimensions", () => {
    const matrix = new SparseMatrix(3, 3);
    assert.strictEqual(matrix.rows, 3);
    assert.strictEqual(matrix.cols, 3);
  });

  test("should set and get values correctly", () => {
    const matrix = new SparseMatrix(3, 3);
    matrix.set(0, 1, 0.5);
    matrix.set(1, 2, 0.8);

    assert.strictEqual(matrix.get(0, 1), 0.5);
    assert.strictEqual(matrix.get(1, 2), 0.8);
    assert.strictEqual(matrix.get(0, 0), 0); // Default value
  });

  test("should not store zero values", () => {
    const matrix = new SparseMatrix(3, 3);
    matrix.set(0, 1, 0.5);
    matrix.set(0, 1, 0); // Should remove the value

    assert.strictEqual(matrix.get(0, 1), 0);
    assert.strictEqual(matrix.data.size, 0);
  });

  test("should convert to dense matrix", () => {
    const matrix = new SparseMatrix(2, 2);
    matrix.set(0, 1, 0.5);
    matrix.set(1, 0, 0.3);

    const dense = matrix.toDense();
    assert.deepStrictEqual(dense, [
      [0, 0.5],
      [0.3, 0],
    ]);
  });

  test("should provide memory statistics", () => {
    const matrix = new SparseMatrix(10, 10);
    matrix.set(0, 1, 0.5);
    matrix.set(5, 7, 0.8);

    const stats = matrix.getMemoryStats();
    assert.strictEqual(stats.totalCells, 100);
    assert.strictEqual(stats.nonZeroCells, 2);
    assert.ok(stats.sparsity.includes("%"));
    assert.ok(stats.memoryReduction.includes("%"));
  });
});

describe("BatchProcessor", () => {
  test("should create batch processor with default size", () => {
    const processor = new BatchProcessor();
    assert.strictEqual(processor.batchSize, 50);
  });

  test("should create batch processor with custom size", () => {
    const processor = new BatchProcessor(10);
    assert.strictEqual(processor.batchSize, 10);
  });

  test("should process items in batches", async () => {
    const processor = new BatchProcessor(3);
    const items = [1, 2, 3, 4, 5, 6, 7];
    const processedBatches = [];

    const result = await processor.processBatches(
      items,
      (batch) => {
        processedBatches.push(batch.length);
        return batch.map((x) => x * 2);
      },
      (results) => results.flat()
    );

    assert.deepStrictEqual(processedBatches, [3, 3, 1]); // Batch sizes
    assert.deepStrictEqual(result, [2, 4, 6, 8, 10, 12, 14]);
  });

  test("should process chunked similarity matrix", () => {
    const processor = new BatchProcessor(2);
    const vectors = [
      [1, 0],
      [0, 1],
      [1, 1],
    ];

    const matrix = processor.processChunkedSimilarity(vectors, (v1, v2) => {
      // Simple dot product similarity
      return v1.reduce((sum, val, i) => sum + val * v2[i], 0);
    });

    assert.strictEqual(matrix.length, 3);
    assert.strictEqual(matrix[0].length, 3);
    assert.strictEqual(matrix[0][0], 1); // Diagonal
    assert.strictEqual(matrix[1][1], 1); // Diagonal
    assert.strictEqual(matrix[2][2], 1); // Diagonal
  });
});

describe("MemoryPool", () => {
  test("should create memory pool", () => {
    const pool = new MemoryPool();
    assert.ok(pool instanceof MemoryPool);
  });

  test("should reuse arrays", () => {
    const pool = new MemoryPool();

    // Get array
    const arr1 = pool.getArray(5);
    assert.strictEqual(arr1.length, 5);

    // Return array
    pool.returnArray(arr1);

    // Get array again - should reuse
    const arr2 = pool.getArray(5);
    assert.strictEqual(arr2, arr1); // Same reference
    assert.ok(arr2.every((val) => val === 0)); // Should be cleared
  });

  test("should reuse objects", () => {
    const pool = new MemoryPool();

    // Get object
    const obj1 = pool.getObject();
    obj1.test = "value";

    // Return object
    pool.returnObject(obj1);

    // Get object again - should reuse
    const obj2 = pool.getObject();
    assert.strictEqual(obj2, obj1); // Same reference
    assert.strictEqual(obj2.test, undefined); // Should be cleared
  });

  test("should provide pool statistics", () => {
    const pool = new MemoryPool();

    const arr1 = pool.getArray(5);
    const arr2 = pool.getArray(10);
    const obj1 = pool.getObject();

    pool.returnArray(arr1);
    pool.returnArray(arr2);
    pool.returnObject(obj1);

    const stats = pool.getStats();
    assert.ok(Array.isArray(stats.arrayPools));
    assert.strictEqual(stats.objectPoolSize, 1);
    assert.strictEqual(stats.totalArrays, 2);
  });

  test("should clear all pools", () => {
    const pool = new MemoryPool();

    const arr = pool.getArray(5);
    const obj = pool.getObject();

    pool.returnArray(arr);
    pool.returnObject(obj);

    pool.clear();

    const stats = pool.getStats();
    assert.strictEqual(stats.totalArrays, 0);
    assert.strictEqual(stats.objectPoolSize, 0);
  });
});

describe("PerformanceOptimizer", () => {
  test("should create performance optimizer with default options", () => {
    const optimizer = new PerformanceOptimizer();
    assert.strictEqual(optimizer.options.enableSparseMatrix, true);
    assert.strictEqual(optimizer.options.enableBatching, true);
    assert.strictEqual(optimizer.options.enableMemoryPool, true);
  });

  test("should create performance optimizer with custom options", () => {
    const optimizer = new PerformanceOptimizer({
      enableSparseMatrix: false,
      batchSize: 25,
    });
    assert.strictEqual(optimizer.options.enableSparseMatrix, false);
    assert.strictEqual(optimizer.options.batchSize, 25);
  });

  test("should optimize dot product calculation", () => {
    const optimizer = new PerformanceOptimizer();
    const vector1 = [1, 2, 3, 4];
    const vector2 = [2, 3, 4, 5];

    const result = optimizer.optimizedDotProduct(vector1, vector2);
    const expected = 1 * 2 + 2 * 3 + 3 * 4 + 4 * 5; // 40

    assert.strictEqual(result, expected);
  });

  test("should optimize magnitude calculation", () => {
    const optimizer = new PerformanceOptimizer();
    const vector = [3, 4]; // 3-4-5 triangle

    const result = optimizer.optimizedMagnitude(vector);
    assert.strictEqual(result, 5);
  });

  test("should optimize cosine similarity calculation", () => {
    const optimizer = new PerformanceOptimizer();
    const vector1 = [1, 0];
    const vector2 = [0, 1];

    const result = optimizer.optimizedCosineSimilarity(vector1, vector2);
    assert.strictEqual(result, 0); // Orthogonal vectors
  });

  test("should handle identical vectors in cosine similarity", () => {
    const optimizer = new PerformanceOptimizer();
    const vector1 = [1, 2, 3];
    const vector2 = [1, 2, 3];

    const result = optimizer.optimizedCosineSimilarity(vector1, vector2);
    assert.ok(Math.abs(result - 1) < 0.0001); // Should be 1
  });

  test("should estimate memory usage", () => {
    const optimizer = new PerformanceOptimizer();

    const estimate = optimizer.estimateMemoryUsage(100, 50);

    assert.ok(typeof estimate.vectorMemoryMB === "string");
    assert.ok(typeof estimate.matrixMemoryMB === "string");
    assert.ok(typeof estimate.totalMemoryMB === "string");
    assert.ok(typeof estimate.recommendSparse === "boolean");
    assert.ok(typeof estimate.recommendBatching === "boolean");
  });

  test("should provide optimization statistics", () => {
    const optimizer = new PerformanceOptimizer();

    const stats = optimizer.getStats();

    assert.ok(typeof stats.optimizationsApplied === "number");
    assert.ok(typeof stats.memoryReduced === "number");
    assert.ok(typeof stats.processingTimeReduced === "number");
    assert.ok(stats.memoryPoolStats);
    assert.ok(stats.options);
  });

  test("should clean up resources", () => {
    const optimizer = new PerformanceOptimizer();

    // Use some resources
    optimizer.optimizedDotProduct([1, 2], [3, 4]);

    optimizer.cleanup();

    const stats = optimizer.getStats();
    assert.strictEqual(stats.optimizationsApplied, 0);
    assert.strictEqual(stats.memoryReduced, 0);
    assert.strictEqual(stats.processingTimeReduced, 0);
  });

  test("should optimize similarity matrix for large datasets", () => {
    const optimizer = new PerformanceOptimizer({
      memoryThresholdMB: 0.001, // Very low threshold to trigger sparse matrix
    });

    const vectors = [
      [1, 0],
      [0, 1],
      [1, 1],
    ];
    const similarityFn = (v1, v2) =>
      v1.reduce((sum, val, i) => sum + val * v2[i], 0);

    const result = optimizer.optimizeSimilarityMatrix(vectors, similarityFn);

    // Should return sparse matrix for "large" dataset
    assert.ok(result.toDense || Array.isArray(result));
  });
});
