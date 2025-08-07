import { test, describe } from "node:test";
import assert from "node:assert";
import { ClusteringEngine } from "../../lib/ClusteringEngine.js";

describe("ClusteringEngine", () => {
  let engine;

  test("should create ClusteringEngine instance", () => {
    engine = new ClusteringEngine();
    assert.ok(engine instanceof ClusteringEngine);
  });

  describe("findConnectedComponents", () => {
    test("should find connected components correctly", () => {
      engine = new ClusteringEngine();
      const edges = [
        [0, 1],
        [2, 3],
      ];
      const components = engine.findConnectedComponents(4, edges);

      assert.strictEqual(components.length, 2);
      // Should have two components: [0,1] and [2,3]
      const sortedComponents = components.map((c) => c.sort()).sort();
      assert.deepStrictEqual(sortedComponents, [
        [0, 1],
        [2, 3],
      ]);
    });

    test("should handle single nodes", () => {
      engine = new ClusteringEngine();
      const components = engine.findConnectedComponents(3, []);

      assert.strictEqual(components.length, 3);
      // Each node should be its own component
      const sortedComponents = components.map((c) => c.sort()).sort();
      assert.deepStrictEqual(sortedComponents, [[0], [1], [2]]);
    });

    test("should handle fully connected graph", () => {
      engine = new ClusteringEngine();
      const edges = [
        [0, 1],
        [1, 2],
        [0, 2],
      ];
      const components = engine.findConnectedComponents(3, edges);

      assert.strictEqual(components.length, 1);
      assert.deepStrictEqual(components[0].sort(), [0, 1, 2]);
    });
  });

  describe("createAdjacencyEdges", () => {
    test("should create edges based on threshold", () => {
      engine = new ClusteringEngine();
      const matrix = [
        [1.0, 0.8, 0.2],
        [0.8, 1.0, 0.3],
        [0.2, 0.3, 1.0],
      ];
      const edges = engine.createAdjacencyEdges(matrix, 0.5);

      assert.deepStrictEqual(edges, [[0, 1]]); // Only 0.8 >= 0.5
    });

    test("should handle empty matrix", () => {
      engine = new ClusteringEngine();
      const edges = engine.createAdjacencyEdges([], 0.5);
      assert.deepStrictEqual(edges, []);
    });
  });

  describe("clusterBySimilarity", () => {
    test("should cluster sentences correctly", () => {
      engine = new ClusteringEngine();
      const sentences = [
        { id: 0, text: "cat" },
        { id: 1, text: "dog" },
        { id: 2, text: "bird" },
      ];
      const matrix = [
        [1.0, 0.8, 0.1],
        [0.8, 1.0, 0.2],
        [0.1, 0.2, 1.0],
      ];

      const groups = engine.clusterBySimilarity(sentences, matrix, 0.5);

      assert.strictEqual(groups.length, 2);
      // First group should have sentences 0 and 1 (similarity 0.8)
      // Second group should have sentence 2
      const groupSizes = groups.map((g) => g.sentences.length).sort();
      assert.deepStrictEqual(groupSizes, [1, 2]);
    });

    test("should handle empty sentences", () => {
      engine = new ClusteringEngine();
      const groups = engine.clusterBySimilarity([], [], 0.5);
      assert.deepStrictEqual(groups, []);
    });

    test("should throw error for invalid inputs", () => {
      engine = new ClusteringEngine();

      assert.throws(() => {
        engine.clusterBySimilarity("not array", [], 0.5);
      }, /Sentences must be an array/);

      assert.throws(() => {
        engine.clusterBySimilarity([], "not array", 0.5);
      }, /Similarity matrix must be an array/);

      assert.throws(() => {
        engine.clusterBySimilarity([], [], -0.1);
      }, /Threshold must be a number between 0 and 1/);
    });
  });

  describe("optimizeGroups", () => {
    test("should split large groups", () => {
      engine = new ClusteringEngine();
      const largeGroup = {
        id: 0,
        sentences: Array.from({ length: 15 }, (_, i) => ({
          id: i,
          text: `sentence${i}`,
        })),
        similarity_score: 0.8,
      };

      const optimized = engine.optimizeGroups([largeGroup], {
        max_group_size: 5,
      });

      assert.strictEqual(optimized.length, 3); // 15 sentences split into groups of 5
      optimized.forEach((group) => {
        assert.ok(group.sentences.length <= 5);
      });
    });

    test("should handle minimum group size", () => {
      engine = new ClusteringEngine();
      const groups = [
        {
          id: 0,
          sentences: [{ id: 0, text: "single" }],
          similarity_score: 0.5,
        },
        {
          id: 1,
          sentences: [
            { id: 1, text: "pair1" },
            { id: 2, text: "pair2" },
          ],
          similarity_score: 0.8,
        },
      ];

      const optimized = engine.optimizeGroups(groups, { min_group_size: 2 });

      assert.strictEqual(optimized.length, 2);
      // Single sentence should be moved to orphan group
      const groupSizes = optimized.map((g) => g.sentences.length).sort();
      assert.deepStrictEqual(groupSizes, [1, 2]);
    });

    test("should throw error for non-array input", () => {
      engine = new ClusteringEngine();
      assert.throws(() => {
        engine.optimizeGroups("not array");
      }, /Groups must be an array/);
    });
  });

  describe("maintainOrder", () => {
    test("should maintain original sentence order", () => {
      engine = new ClusteringEngine();
      const originalSentences = [
        { id: 0, text: "first" },
        { id: 1, text: "second" },
        { id: 2, text: "third" },
      ];

      const groups = [
        {
          id: 0,
          sentences: [originalSentences[2], originalSentences[0]], // Out of order
          similarity_score: 0.8,
        },
      ];

      const ordered = engine.maintainOrder(originalSentences, groups);

      assert.strictEqual(ordered[0].sentences[0].id, 0); // first should come first
      assert.strictEqual(ordered[0].sentences[1].id, 2); // third should come second
    });

    test("should throw error for invalid inputs", () => {
      engine = new ClusteringEngine();

      assert.throws(() => {
        engine.maintainOrder("not array", []);
      }, /Original sentences must be an array/);

      assert.throws(() => {
        engine.maintainOrder([], "not array");
      }, /Groups must be an array/);
    });
  });

  describe("cluster", () => {
    test("should run complete clustering pipeline", () => {
      engine = new ClusteringEngine();
      const sentences = [
        { id: 0, text: "cat" },
        { id: 1, text: "dog" },
        { id: 2, text: "bird" },
      ];
      const matrix = [
        [1.0, 0.8, 0.1],
        [0.8, 1.0, 0.2],
        [0.1, 0.2, 1.0],
      ];

      const groups = engine.cluster(sentences, matrix, 0.5, {
        min_group_size: 1,
        max_group_size: 10,
        preserve_order: true,
      });

      assert.ok(Array.isArray(groups));
      assert.ok(groups.length > 0);
      groups.forEach((group) => {
        assert.ok(group.hasOwnProperty("id"));
        assert.ok(group.hasOwnProperty("sentences"));
        assert.ok(group.hasOwnProperty("similarity_score"));
      });
    });
  });
});
