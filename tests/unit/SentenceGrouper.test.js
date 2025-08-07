import { test, describe } from "node:test";
import assert from "node:assert";
import { SentenceGrouper } from "../../lib/SentenceGrouper.js";
import {
  InvalidInputError,
  ConfigurationError,
} from "../../lib/utils/ErrorHandler.js";

describe("SentenceGrouper", () => {
  let grouper;

  test("should create instance with default configuration", () => {
    grouper = new SentenceGrouper();
    assert.strictEqual(grouper.config.similarity_threshold, 0.3);
    assert.strictEqual(grouper.config.language, "auto");
    assert.strictEqual(grouper.config.min_group_size, 1);
    assert.strictEqual(grouper.config.max_group_size, 10);
    assert.strictEqual(grouper.config.preserve_order, true);
  });

  test("should create instance with custom configuration", () => {
    const options = {
      similarity_threshold: 0.5,
      language: "en",
      min_group_size: 2,
      max_group_size: 5,
      preserve_order: false,
    };
    grouper = new SentenceGrouper(options);
    assert.strictEqual(grouper.config.similarity_threshold, 0.5);
    assert.strictEqual(grouper.config.language, "en");
    assert.strictEqual(grouper.config.min_group_size, 2);
    assert.strictEqual(grouper.config.max_group_size, 5);
    assert.strictEqual(grouper.config.preserve_order, false);
  });

  test("should throw error for invalid configuration", () => {
    assert.throws(() => {
      new SentenceGrouper({ similarity_threshold: -0.1 });
    }, ConfigurationError);

    assert.throws(() => {
      new SentenceGrouper({ language: "invalid" });
    }, ConfigurationError);

    assert.throws(() => {
      new SentenceGrouper({ min_group_size: 0 });
    }, ConfigurationError);

    assert.throws(() => {
      new SentenceGrouper({ min_group_size: 5, max_group_size: 3 });
    }, ConfigurationError);
  });

  describe("Configuration methods", () => {
    test("should set language preference", () => {
      grouper = new SentenceGrouper();
      grouper.setLanguage("en");
      assert.strictEqual(grouper.config.language, "en");
    });

    test("should throw error for invalid language", () => {
      grouper = new SentenceGrouper();
      assert.throws(() => {
        grouper.setLanguage("invalid");
      }, ConfigurationError);
    });

    test("should set similarity threshold", () => {
      grouper = new SentenceGrouper();
      grouper.setSimilarityThreshold(0.7);
      assert.strictEqual(grouper.config.similarity_threshold, 0.7);
    });

    test("should throw error for invalid similarity threshold", () => {
      grouper = new SentenceGrouper();
      assert.throws(() => {
        grouper.setSimilarityThreshold(-0.1);
      }, ConfigurationError);

      assert.throws(() => {
        grouper.setSimilarityThreshold(1.1);
      }, ConfigurationError);
    });

    test("should set minimum group size", () => {
      grouper = new SentenceGrouper();
      grouper.setMinGroupSize(2);
      assert.strictEqual(grouper.config.min_group_size, 2);
    });

    test("should throw error for invalid minimum group size", () => {
      grouper = new SentenceGrouper();
      assert.throws(() => {
        grouper.setMinGroupSize(0);
      }, /Minimum group size must be a positive integer/);

      assert.throws(() => {
        grouper.setMinGroupSize(15); // greater than default max
      }, /Minimum group size cannot be greater than maximum group size/);
    });

    test("should set maximum group size", () => {
      grouper = new SentenceGrouper();
      grouper.setMaxGroupSize(15);
      assert.strictEqual(grouper.config.max_group_size, 15);
    });

    test("should set preserve order", () => {
      grouper = new SentenceGrouper();
      grouper.setPreserveOrder(false);
      assert.strictEqual(grouper.config.preserve_order, false);
    });

    test("should get configuration", () => {
      grouper = new SentenceGrouper();
      const config = grouper.getConfig();
      assert.strictEqual(config.similarity_threshold, 0.3);
      assert.strictEqual(config.language, "auto");
    });

    test("should reset configuration", () => {
      grouper = new SentenceGrouper({ similarity_threshold: 0.8 });
      grouper.resetConfig();
      assert.strictEqual(grouper.config.similarity_threshold, 0.3);
    });
  });

  describe("groupSentences", () => {
    test("should group sentences correctly", () => {
      grouper = new SentenceGrouper({ similarity_threshold: 0.1 });
      const sentences = [
        "The cat sat on the mat",
        "A feline rested on the rug",
        "The weather is nice today",
      ];

      const groups = grouper.groupSentences(sentences);

      assert.ok(Array.isArray(groups));
      assert.ok(groups.length > 0);

      // Verify group structure
      groups.forEach((group) => {
        assert.ok(group.hasOwnProperty("id"));
        assert.ok(group.hasOwnProperty("sentences"));
        assert.ok(group.hasOwnProperty("similarity_score"));
        assert.ok(Array.isArray(group.sentences));
      });
    });

    test("should handle empty input", () => {
      grouper = new SentenceGrouper();
      const groups = grouper.groupSentences([]);
      assert.deepStrictEqual(groups, []);
    });

    test("should handle single sentence", () => {
      grouper = new SentenceGrouper();
      const groups = grouper.groupSentences(["Single sentence"]);

      assert.strictEqual(groups.length, 1);
      assert.strictEqual(groups[0].sentences.length, 1);
      assert.strictEqual(groups[0].sentences[0].text, "Single sentence");
    });

    test("should filter out empty sentences", () => {
      grouper = new SentenceGrouper();
      const groups = grouper.groupSentences([
        "Valid sentence",
        "",
        "   ",
        "Another sentence",
      ]);

      // Should only process non-empty sentences
      const totalSentences = groups.reduce(
        (sum, group) => sum + group.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, 2);
    });

    test("should throw error for invalid input", () => {
      grouper = new SentenceGrouper();

      assert.throws(() => {
        grouper.groupSentences("not an array");
      }, InvalidInputError);

      assert.throws(() => {
        grouper.groupSentences([123, "valid sentence"]);
      }, InvalidInputError);
    });
  });

  describe("getVocabulary", () => {
    test("should return vocabulary from sentences", () => {
      grouper = new SentenceGrouper();
      const sentences = ["The cat sat", "The dog ran"];
      const vocab = grouper.getVocabulary(sentences);

      assert.ok(Array.isArray(vocab));
      assert.ok(vocab.length > 0);
      assert.ok(vocab.includes("cat"));
      assert.ok(vocab.includes("dog"));
    });

    test("should handle empty sentences", () => {
      grouper = new SentenceGrouper();
      const vocab = grouper.getVocabulary([]);
      assert.deepStrictEqual(vocab, []);
    });
  });
});
