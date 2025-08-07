import { test, describe } from "node:test";
import assert from "node:assert";
import {
  ErrorHandler,
  SentenceGroupingError,
  InvalidInputError,
  ConfigurationError,
  ProcessingError,
} from "../../lib/utils/ErrorHandler.js";

describe("ErrorHandler", () => {
  describe("Custom Error Classes", () => {
    test("should create SentenceGroupingError with correct properties", () => {
      const error = new SentenceGroupingError("Test message", "TEST_CODE");
      assert.strictEqual(error.name, "SentenceGroupingError");
      assert.strictEqual(error.message, "Test message");
      assert.strictEqual(error.code, "TEST_CODE");
      assert.ok(error instanceof Error);
    });

    test("should create InvalidInputError", () => {
      const error = new InvalidInputError("Invalid input");
      assert.strictEqual(error.name, "InvalidInputError");
      assert.strictEqual(error.code, "INVALID_INPUT");
    });

    test("should create ConfigurationError", () => {
      const error = new ConfigurationError("Config error");
      assert.strictEqual(error.name, "ConfigurationError");
      assert.strictEqual(error.code, "CONFIGURATION_ERROR");
    });

    test("should create ProcessingError with original error", () => {
      const originalError = new Error("Original");
      const error = new ProcessingError("Processing failed", originalError);
      assert.strictEqual(error.name, "ProcessingError");
      assert.strictEqual(error.originalError, originalError);
    });
  });

  describe("validateSentencesInput", () => {
    test("should pass for valid sentence array", () => {
      const sentences = ["Hello world", "How are you?"];
      assert.doesNotThrow(() => {
        ErrorHandler.validateSentencesInput(sentences);
      });
    });

    test("should throw for null input", () => {
      assert.throws(() => {
        ErrorHandler.validateSentencesInput(null);
      }, InvalidInputError);
    });

    test("should throw for undefined input", () => {
      assert.throws(() => {
        ErrorHandler.validateSentencesInput(undefined);
      }, InvalidInputError);
    });

    test("should throw for non-array input", () => {
      assert.throws(() => {
        ErrorHandler.validateSentencesInput("not an array");
      }, InvalidInputError);
    });

    test("should throw for array with non-string elements", () => {
      assert.throws(() => {
        ErrorHandler.validateSentencesInput(["valid", 123, "also valid"]);
      }, InvalidInputError);
    });

    test("should throw for array with null elements", () => {
      assert.throws(() => {
        ErrorHandler.validateSentencesInput(["valid", null, "also valid"]);
      }, InvalidInputError);
    });

    test("should handle empty array", () => {
      assert.doesNotThrow(() => {
        ErrorHandler.validateSentencesInput([]);
      });
    });
  });

  describe("validateConfiguration", () => {
    test("should pass for valid configuration", () => {
      const config = {
        similarity_threshold: 0.5,
        language: "en",
        min_group_size: 1,
        max_group_size: 10,
        preserve_order: true,
      };
      assert.doesNotThrow(() => {
        ErrorHandler.validateConfiguration(config);
      });
    });

    test("should throw for invalid similarity_threshold", () => {
      assert.throws(() => {
        ErrorHandler.validateConfiguration({ similarity_threshold: -0.1 });
      }, ConfigurationError);

      assert.throws(() => {
        ErrorHandler.validateConfiguration({ similarity_threshold: 1.1 });
      }, ConfigurationError);

      assert.throws(() => {
        ErrorHandler.validateConfiguration({ similarity_threshold: NaN });
      }, ConfigurationError);

      assert.throws(() => {
        ErrorHandler.validateConfiguration({ similarity_threshold: Infinity });
      }, ConfigurationError);
    });

    test("should throw for invalid language", () => {
      assert.throws(() => {
        ErrorHandler.validateConfiguration({ language: "invalid" });
      }, ConfigurationError);

      assert.throws(() => {
        ErrorHandler.validateConfiguration({ language: 123 });
      }, ConfigurationError);
    });

    test("should throw for invalid group sizes", () => {
      assert.throws(() => {
        ErrorHandler.validateConfiguration({ min_group_size: 0 });
      }, ConfigurationError);

      assert.throws(() => {
        ErrorHandler.validateConfiguration({ min_group_size: 1.5 });
      }, ConfigurationError);

      assert.throws(() => {
        ErrorHandler.validateConfiguration({
          min_group_size: 5,
          max_group_size: 3,
        });
      }, ConfigurationError);
    });

    test("should throw for invalid preserve_order", () => {
      assert.throws(() => {
        ErrorHandler.validateConfiguration({ preserve_order: "true" });
      }, ConfigurationError);
    });
  });

  describe("sanitizeSentences", () => {
    test("should filter out non-strings", () => {
      const input = ["valid", 123, "also valid", null, undefined];
      const result = ErrorHandler.sanitizeSentences(input);
      assert.deepStrictEqual(result, ["valid", "also valid"]);
    });

    test("should filter out empty strings", () => {
      const input = ["valid", "", "   ", "also valid"];
      const result = ErrorHandler.sanitizeSentences(input);
      assert.deepStrictEqual(result, ["valid", "also valid"]);
    });

    test("should trim whitespace", () => {
      const input = ["  valid  ", "\ttest\n"];
      const result = ErrorHandler.sanitizeSentences(input);
      assert.deepStrictEqual(result, ["valid", "test"]);
    });

    test("should filter out extremely long sentences", () => {
      const longSentence = "a".repeat(15000);
      const input = ["valid", longSentence, "also valid"];
      const result = ErrorHandler.sanitizeSentences(input);
      assert.deepStrictEqual(result, ["valid", "also valid"]);
    });

    test("should handle non-array input", () => {
      const result = ErrorHandler.sanitizeSentences("not an array");
      assert.deepStrictEqual(result, []);
    });
  });

  describe("checkPerformanceWarnings", () => {
    test("should warn for large input size", () => {
      const sentences = Array(1500).fill("test sentence");
      const warnings = ErrorHandler.checkPerformanceWarnings(sentences);
      assert.strictEqual(warnings.hasWarnings, true);
      assert.ok(
        warnings.messages.some((msg) => msg.includes("Large input size"))
      );
    });

    test("should warn for long sentences", () => {
      const sentences = ["a".repeat(600), "b".repeat(700)];
      const warnings = ErrorHandler.checkPerformanceWarnings(sentences);
      assert.strictEqual(warnings.hasWarnings, true);
      assert.ok(
        warnings.messages.some((msg) =>
          msg.includes("Long average sentence length")
        )
      );
    });

    test("should warn for large total text size", () => {
      const sentences = Array(500).fill("a".repeat(250));
      const warnings = ErrorHandler.checkPerformanceWarnings(sentences);
      assert.strictEqual(warnings.hasWarnings, true);
      assert.ok(
        warnings.messages.some((msg) => msg.includes("Large total text size"))
      );
    });

    test("should not warn for reasonable input", () => {
      const sentences = ["Hello world", "How are you?", "Nice weather today"];
      const warnings = ErrorHandler.checkPerformanceWarnings(sentences);
      assert.strictEqual(warnings.hasWarnings, false);
      assert.strictEqual(warnings.messages.length, 0);
    });
  });

  describe("handleProcessingError", () => {
    test("should re-throw custom errors as-is", () => {
      const customError = new InvalidInputError("Custom error");
      assert.throws(() => {
        ErrorHandler.handleProcessingError(customError, "test context");
      }, InvalidInputError);
    });

    test("should wrap generic errors", () => {
      const genericError = new Error("Generic error");
      assert.throws(() => {
        ErrorHandler.handleProcessingError(genericError, "test context");
      }, ProcessingError);
    });

    test("should include context in wrapped error message", () => {
      const genericError = new Error("Generic error");
      try {
        ErrorHandler.handleProcessingError(genericError, "test context");
      } catch (error) {
        assert.ok(error.message.includes("test context"));
        assert.ok(error.message.includes("Generic error"));
      }
    });
  });
});
