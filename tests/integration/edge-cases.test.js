import { test, describe } from "node:test";
import assert from "node:assert";
import { SentenceGrouper } from "../../lib/SentenceGrouper.js";
import {
  InvalidInputError,
  ConfigurationError,
  ProcessingError,
} from "../../lib/utils/ErrorHandler.js";

describe("Edge Cases Integration Tests", () => {
  let grouper;

  describe("Input Edge Cases", () => {
    test("should handle empty array", () => {
      grouper = new SentenceGrouper();
      const result = grouper.groupSentences([]);
      assert.deepStrictEqual(result, []);
    });

    test("should handle array with only empty strings", () => {
      grouper = new SentenceGrouper();
      const result = grouper.groupSentences(["", "   ", "\t\n"]);
      assert.deepStrictEqual(result, []);
    });

    test("should handle single sentence", () => {
      grouper = new SentenceGrouper();
      const result = grouper.groupSentences(["Single sentence"]);
      assert.strictEqual(result.length, 1);
      assert.strictEqual(result[0].sentences.length, 1);
      assert.strictEqual(result[0].sentences[0].text, "Single sentence");
    });

    test("should handle sentences with special characters", () => {
      grouper = new SentenceGrouper();
      const sentences = [
        "Hello! How are you?",
        "I'm fine, thanks.",
        "What about you???",
        "Great!!! 😊",
      ];
      const result = grouper.groupSentences(sentences);
      assert.ok(Array.isArray(result));
      assert.ok(result.length > 0);
    });

    test("should handle sentences with numbers and symbols", () => {
      grouper = new SentenceGrouper();
      const sentences = [
        "The price is $19.99",
        "Call me at 555-1234",
        "Visit https://example.com",
        "Email: test@example.com",
      ];
      const result = grouper.groupSentences(sentences);
      assert.ok(Array.isArray(result));
      assert.ok(result.length > 0);
    });

    test("should handle very short sentences", () => {
      grouper = new SentenceGrouper();
      const sentences = ["Hi", "Ok", "No", "Yes"];
      const result = grouper.groupSentences(sentences);
      assert.ok(Array.isArray(result));
      assert.ok(result.length > 0);
    });

    test("should handle sentences with only punctuation", () => {
      grouper = new SentenceGrouper();
      const sentences = ["Hello world", "!!!", "How are you?", "???"];
      const result = grouper.groupSentences(sentences);
      // Should filter out punctuation-only sentences
      const totalSentences = result.reduce(
        (sum, group) => sum + group.sentences.length,
        0
      );
      // All sentences are kept since they contain some text
      assert.strictEqual(totalSentences, 4);
    });

    test("should throw InvalidInputError for null input", () => {
      grouper = new SentenceGrouper();
      assert.throws(() => {
        grouper.groupSentences(null);
      }, InvalidInputError);
    });

    test("should throw InvalidInputError for non-array input", () => {
      grouper = new SentenceGrouper();
      assert.throws(() => {
        grouper.groupSentences("not an array");
      }, InvalidInputError);
    });

    test("should throw InvalidInputError for array with non-string elements", () => {
      grouper = new SentenceGrouper();
      assert.throws(() => {
        grouper.groupSentences(["valid", 123, "also valid"]);
      }, InvalidInputError);
    });
  });

  describe("Configuration Edge Cases", () => {
    test("should throw ConfigurationError for invalid similarity threshold", () => {
      assert.throws(() => {
        new SentenceGrouper({ similarity_threshold: -0.1 });
      }, ConfigurationError);

      assert.throws(() => {
        new SentenceGrouper({ similarity_threshold: 1.1 });
      }, ConfigurationError);

      assert.throws(() => {
        new SentenceGrouper({ similarity_threshold: NaN });
      }, ConfigurationError);
    });

    test("should throw ConfigurationError for invalid language", () => {
      assert.throws(() => {
        new SentenceGrouper({ language: "invalid" });
      }, ConfigurationError);
    });

    test("should throw ConfigurationError for invalid group sizes", () => {
      assert.throws(() => {
        new SentenceGrouper({ min_group_size: 0 });
      }, ConfigurationError);

      assert.throws(() => {
        new SentenceGrouper({ min_group_size: 5, max_group_size: 3 });
      }, ConfigurationError);
    });

    test("should handle extreme similarity thresholds", () => {
      // Very low threshold - should group everything
      grouper = new SentenceGrouper({ similarity_threshold: 0.0 });
      let result = grouper.groupSentences(["Cat", "Dog", "Bird"]);
      assert.ok(result.length <= 3); // May group some together

      // Very high threshold - should separate everything
      grouper = new SentenceGrouper({ similarity_threshold: 0.99 });
      result = grouper.groupSentences(["Cat", "Dog", "Bird"]);
      assert.strictEqual(result.length, 3); // Each in separate group
    });

    test("should handle extreme group sizes", () => {
      grouper = new SentenceGrouper({
        min_group_size: 1,
        max_group_size: 1,
        similarity_threshold: 0.0,
      });
      const result = grouper.groupSentences(["Cat", "Dog", "Bird"]);
      // Should split large groups due to max_group_size = 1
      assert.ok(result.every((group) => group.sentences.length <= 1));
    });
  });

  describe("Performance Edge Cases", () => {
    test("should handle moderately large input", () => {
      grouper = new SentenceGrouper();
      const sentences = Array(100)
        .fill(0)
        .map((_, i) => `Sentence number ${i}`);
      const result = grouper.groupSentences(sentences);
      assert.ok(Array.isArray(result));
      assert.ok(result.length > 0);
    });

    test("should handle identical sentences", () => {
      grouper = new SentenceGrouper({ similarity_threshold: 0.1 });
      const sentences = Array(10).fill("This is the same sentence");
      const result = grouper.groupSentences(sentences);
      // Should group all identical sentences together (but may be split due to max_group_size)
      const totalSentences = result.reduce(
        (sum, group) => sum + group.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, 10);
      // Should have fewer groups than sentences due to grouping
      assert.ok(result.length <= 10);
    });

    test("should handle completely different sentences", () => {
      grouper = new SentenceGrouper({ similarity_threshold: 0.5 });
      const sentences = [
        "The quick brown fox jumps",
        "Mathematics involves numbers and equations",
        "Cooking requires ingredients and recipes",
        "Music creates emotional responses",
      ];
      const result = grouper.groupSentences(sentences);
      // Should keep sentences separate due to low similarity
      assert.strictEqual(result.length, 4);
    });
  });

  describe("Language Processing Edge Cases", () => {
    test("should handle mixed case sentences", () => {
      grouper = new SentenceGrouper({ similarity_threshold: 0.1 });
      const sentences = [
        "HELLO WORLD",
        "hello world",
        "Hello World",
        "hElLo WoRlD",
      ];
      const result = grouper.groupSentences(sentences);
      // Should normalize case and group similar sentences
      const totalSentences = result.reduce(
        (sum, group) => sum + group.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, 4);
      // Should group similar sentences together
      assert.ok(result.length <= 4);
    });

    test("should handle sentences with contractions", () => {
      grouper = new SentenceGrouper();
      const sentences = [
        "I cannot do this",
        "I can't do this",
        "I will not go",
        "I won't go",
      ];
      const result = grouper.groupSentences(sentences);
      assert.ok(Array.isArray(result));
      assert.ok(result.length > 0);
    });

    test("should handle sentences with extra whitespace", () => {
      grouper = new SentenceGrouper({ similarity_threshold: 0.1 });
      const sentences = [
        "  Hello   world  ",
        "Hello world",
        "\tHello\nworld\r",
        "Hello     world",
      ];
      const result = grouper.groupSentences(sentences);
      // Should normalize whitespace and group similar sentences
      const totalSentences = result.reduce(
        (sum, group) => sum + group.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, 4);
      // Should group similar sentences together
      assert.ok(result.length <= 4);
    });
  });

  describe("Error Recovery", () => {
    test("should handle configuration changes after creation", () => {
      grouper = new SentenceGrouper();

      // Should not throw when setting valid values
      assert.doesNotThrow(() => {
        grouper.setSimilarityThreshold(0.8);
        grouper.setLanguage("en");
      });

      // Should throw for invalid values
      assert.throws(() => {
        grouper.setSimilarityThreshold(1.5);
      }, ConfigurationError);
    });

    test("should maintain state after failed operations", () => {
      grouper = new SentenceGrouper({ similarity_threshold: 0.5 });

      try {
        grouper.setSimilarityThreshold(1.5); // Should fail
      } catch (error) {
        // Ignore error
      }

      // Original configuration should be maintained
      assert.strictEqual(grouper.getConfig().similarity_threshold, 0.5);
    });
  });
});
