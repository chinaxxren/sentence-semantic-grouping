import { test, describe } from "node:test";
import assert from "node:assert";
import { VectorBuilder } from "../../lib/VectorBuilder.js";

describe("VectorBuilder", () => {
  let builder;

  test("should create VectorBuilder instance", () => {
    builder = new VectorBuilder();
    assert.ok(builder instanceof VectorBuilder);
  });

  describe("calculateTermFrequency", () => {
    test("should calculate term frequency correctly", () => {
      builder = new VectorBuilder();
      const tokens = ["cat", "dog", "cat"];
      const tf = builder.calculateTermFrequency(tokens);

      assert.strictEqual(tf.get("cat"), 2 / 3);
      assert.strictEqual(tf.get("dog"), 1 / 3);
    });

    test("should handle empty token array", () => {
      builder = new VectorBuilder();
      const tf = builder.calculateTermFrequency([]);
      assert.strictEqual(tf.size, 0);
    });
  });

  describe("calculateInverseDocumentFrequency", () => {
    test("should calculate IDF correctly", () => {
      builder = new VectorBuilder();
      const sentences = [
        ["cat", "dog"],
        ["cat", "bird"],
        ["dog", "bird"],
      ];
      const idf = builder.calculateInverseDocumentFrequency(sentences);

      // cat appears in 2/3 documents: log(3/2)
      assert.ok(Math.abs(idf.get("cat") - Math.log(3 / 2)) < 0.0001);
      // dog appears in 2/3 documents: log(3/2)
      assert.ok(Math.abs(idf.get("dog") - Math.log(3 / 2)) < 0.0001);
      // bird appears in 2/3 documents: log(3/2)
      assert.ok(Math.abs(idf.get("bird") - Math.log(3 / 2)) < 0.0001);
    });

    test("should handle empty sentences array", () => {
      builder = new VectorBuilder();
      const idf = builder.calculateInverseDocumentFrequency([]);
      assert.strictEqual(idf.size, 0);
    });
  });

  describe("buildVocabulary", () => {
    test("should build sorted vocabulary", () => {
      builder = new VectorBuilder();
      const sentences = [["cat", "dog"], ["bird", "cat"], ["dog"]];
      const vocab = builder.buildVocabulary(sentences);

      assert.deepStrictEqual(vocab, ["bird", "cat", "dog"]);
    });

    test("should handle empty sentences", () => {
      builder = new VectorBuilder();
      const vocab = builder.buildVocabulary([]);
      assert.deepStrictEqual(vocab, []);
    });
  });

  describe("buildTfIdfVectors", () => {
    test("should build TF-IDF vectors correctly", () => {
      builder = new VectorBuilder();
      const sentences = [
        ["cat", "dog"],
        ["cat", "bird"],
      ];
      const vectors = builder.buildTfIdfVectors(sentences);

      assert.strictEqual(vectors.length, 2);
      assert.strictEqual(vectors[0].length, 3); // vocabulary size
      assert.strictEqual(vectors[1].length, 3);

      // Check that vectors contain non-zero values
      assert.ok(vectors[0].some((val) => val > 0));
      assert.ok(vectors[1].some((val) => val > 0));
    });

    test("should handle empty input", () => {
      builder = new VectorBuilder();
      const vectors = builder.buildTfIdfVectors([]);
      assert.deepStrictEqual(vectors, []);
    });

    test("should throw error for non-array input", () => {
      builder = new VectorBuilder();
      assert.throws(() => {
        builder.buildTfIdfVectors("not an array");
      }, /Input must be an array/);
    });
  });

  describe("calculateCosineSimilarity", () => {
    test("should calculate cosine similarity correctly", () => {
      builder = new VectorBuilder();
      const vector1 = [1, 0, 0];
      const vector2 = [0, 1, 0];
      const similarity = builder.calculateCosineSimilarity(vector1, vector2);

      assert.strictEqual(similarity, 0); // Orthogonal vectors
    });

    test("should return 1 for identical vectors", () => {
      builder = new VectorBuilder();
      const vector1 = [1, 2, 3];
      const vector2 = [1, 2, 3];
      const similarity = builder.calculateCosineSimilarity(vector1, vector2);

      assert.ok(Math.abs(similarity - 1) < 0.0001);
    });

    test("should handle zero vectors", () => {
      builder = new VectorBuilder();
      const vector1 = [0, 0, 0];
      const vector2 = [1, 2, 3];
      const similarity = builder.calculateCosineSimilarity(vector1, vector2);

      assert.strictEqual(similarity, 0);
    });

    test("should throw error for different length vectors", () => {
      builder = new VectorBuilder();
      assert.throws(() => {
        builder.calculateCosineSimilarity([1, 2], [1, 2, 3]);
      }, /Vectors must have the same length/);
    });

    test("should throw error for non-array inputs", () => {
      builder = new VectorBuilder();
      assert.throws(() => {
        builder.calculateCosineSimilarity("not array", [1, 2]);
      }, /Both inputs must be arrays/);
    });
  });

  describe("buildSimilarityMatrix", () => {
    test("should build symmetric similarity matrix", () => {
      builder = new VectorBuilder();
      const vectors = [
        [1, 0, 0],
        [0, 1, 0],
        [1, 1, 0],
      ];
      const matrix = builder.buildSimilarityMatrix(vectors);

      assert.strictEqual(matrix.length, 3);
      assert.strictEqual(matrix[0].length, 3);

      // Diagonal should be 1
      assert.strictEqual(matrix[0][0], 1);
      assert.strictEqual(matrix[1][1], 1);
      assert.strictEqual(matrix[2][2], 1);

      // Matrix should be symmetric
      assert.strictEqual(matrix[0][1], matrix[1][0]);
      assert.strictEqual(matrix[0][2], matrix[2][0]);
      assert.strictEqual(matrix[1][2], matrix[2][1]);
    });

    test("should handle empty vectors array", () => {
      builder = new VectorBuilder();
      const matrix = builder.buildSimilarityMatrix([]);
      assert.deepStrictEqual(matrix, []);
    });

    test("should throw error for non-array input", () => {
      builder = new VectorBuilder();
      assert.throws(() => {
        builder.buildSimilarityMatrix("not an array");
      }, /Input must be an array/);
    });
  });

  describe("getVocabulary", () => {
    test("should return vocabulary for inspection", () => {
      builder = new VectorBuilder();
      const sentences = [["cat", "dog"], ["bird"]];
      const vocab = builder.getVocabulary(sentences);

      assert.deepStrictEqual(vocab, ["bird", "cat", "dog"]);
    });
  });
});
