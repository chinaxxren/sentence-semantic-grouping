import { test, describe } from "node:test";
import assert from "node:assert";
import { TextProcessor } from "../../lib/TextProcessor.js";

describe("TextProcessor", () => {
  let processor;

  test("should create TextProcessor instance", () => {
    processor = new TextProcessor();
    assert.ok(processor instanceof TextProcessor);
  });

  describe("preprocess", () => {
    test("should normalize text to lowercase", () => {
      processor = new TextProcessor();
      const result = processor.preprocess("Hello World!");
      assert.strictEqual(result, "hello world!");
    });

    test("should handle contractions", () => {
      processor = new TextProcessor();
      const result = processor.preprocess("I can't go there");
      assert.strictEqual(result, "i cannot go there");
    });

    test("should normalize whitespace", () => {
      processor = new TextProcessor();
      const result = processor.preprocess("  Hello    World  ");
      assert.strictEqual(result, "hello world");
    });

    test("should throw error for non-string input", () => {
      processor = new TextProcessor();
      assert.throws(() => {
        processor.preprocess(123);
      }, /Input text must be a string/);
    });
  });

  describe("tokenize", () => {
    test("should tokenize simple sentence", () => {
      processor = new TextProcessor();
      const result = processor.tokenize("Hello world");
      assert.deepStrictEqual(result, ["hello", "world"]);
    });

    test("should handle punctuation", () => {
      processor = new TextProcessor();
      const result = processor.tokenize("Hello, world!");
      assert.deepStrictEqual(result, ["hello", "world"]);
    });

    test("should filter out numbers and special characters", () => {
      processor = new TextProcessor();
      const result = processor.tokenize("Hello 123 world!");
      assert.deepStrictEqual(result, ["hello", "world"]);
    });

    test("should throw error for non-string input", () => {
      processor = new TextProcessor();
      assert.throws(() => {
        processor.tokenize(123);
      }, /Input text must be a string/);
    });
  });

  describe("removeStopWords", () => {
    test("should remove English stop words", () => {
      processor = new TextProcessor();
      const tokens = ["the", "cat", "is", "on", "the", "mat"];
      const result = processor.removeStopWords(tokens);
      assert.deepStrictEqual(result, ["cat", "mat"]);
    });

    test("should keep words longer than 2 characters", () => {
      processor = new TextProcessor();
      const tokens = ["cat", "is", "big"];
      const result = processor.removeStopWords(tokens);
      assert.deepStrictEqual(result, ["cat", "big"]);
    });

    test("should throw error for non-array input", () => {
      processor = new TextProcessor();
      assert.throws(() => {
        processor.removeStopWords("not an array");
      }, /Tokens must be an array/);
    });
  });

  describe("stemWords", () => {
    test("should stem English words", () => {
      processor = new TextProcessor();
      const tokens = ["running", "cats", "better"];
      const result = processor.stemWords(tokens);
      assert.deepStrictEqual(result, ["run", "cat", "better"]);
    });

    test("should handle empty array", () => {
      processor = new TextProcessor();
      const result = processor.stemWords([]);
      assert.deepStrictEqual(result, []);
    });

    test("should throw error for non-array input", () => {
      processor = new TextProcessor();
      assert.throws(() => {
        processor.stemWords("not an array");
      }, /Tokens must be an array/);
    });
  });

  describe("processText", () => {
    test("should process complete text pipeline", () => {
      processor = new TextProcessor();
      const text = "The cats are running quickly!";
      const result = processor.processText(text);
      // Should tokenize, remove stop words, and stem
      assert.deepStrictEqual(result, ["cat", "run", "quickly"]);
    });

    test("should handle complex sentence", () => {
      processor = new TextProcessor();
      const text = "I can't believe the dogs were running so quickly.";
      const result = processor.processText(text);
      // Check that key words are present after processing
      assert.ok(result.includes("cannot"));
      assert.ok(result.includes("believe"));
      assert.ok(result.includes("dog"));
      assert.ok(result.includes("run"));
      assert.ok(result.includes("quickly"));
    });
  });
});
