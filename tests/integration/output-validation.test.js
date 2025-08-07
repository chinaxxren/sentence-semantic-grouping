import { test, describe } from "node:test";
import assert from "node:assert";
import { SentenceGrouper } from "../../lib/SentenceGrouper.js";

describe("Output Format Validation Tests", () => {
  describe("Group Structure Validation", () => {
    test("should return correctly structured groups", () => {
      const grouper = new SentenceGrouper();
      const sentences = [
        "First test sentence.",
        "Second test sentence.",
        "Third test sentence.",
      ];

      const groups = grouper.groupSentences(sentences);

      // Validate top-level structure
      assert.ok(Array.isArray(groups), "Should return an array");
      assert.ok(groups.length > 0, "Should have at least one group");

      groups.forEach((group, groupIndex) => {
        // Validate group properties
        assert.ok(
          typeof group === "object",
          `Group ${groupIndex} should be an object`
        );
        assert.ok(group !== null, `Group ${groupIndex} should not be null`);

        // Required properties
        assert.ok(
          group.hasOwnProperty("id"),
          `Group ${groupIndex} should have id property`
        );
        assert.ok(
          group.hasOwnProperty("sentences"),
          `Group ${groupIndex} should have sentences property`
        );
        assert.ok(
          group.hasOwnProperty("similarity_score"),
          `Group ${groupIndex} should have similarity_score property`
        );

        // Property types
        assert.ok(
          typeof group.id === "number",
          `Group ${groupIndex} id should be a number`
        );
        assert.ok(
          Number.isInteger(group.id),
          `Group ${groupIndex} id should be an integer`
        );
        assert.ok(
          group.id >= 0,
          `Group ${groupIndex} id should be non-negative`
        );

        assert.ok(
          Array.isArray(group.sentences),
          `Group ${groupIndex} sentences should be an array`
        );
        assert.ok(
          group.sentences.length > 0,
          `Group ${groupIndex} should have at least one sentence`
        );

        assert.ok(
          typeof group.similarity_score === "number",
          `Group ${groupIndex} similarity_score should be a number`
        );
        assert.ok(
          !isNaN(group.similarity_score),
          `Group ${groupIndex} similarity_score should not be NaN`
        );
        assert.ok(
          isFinite(group.similarity_score),
          `Group ${groupIndex} similarity_score should be finite`
        );
        assert.ok(
          group.similarity_score >= 0,
          `Group ${groupIndex} similarity_score should be non-negative`
        );
        assert.ok(
          group.similarity_score <= 1,
          `Group ${groupIndex} similarity_score should be <= 1`
        );
      });
    });

    test("should have unique group IDs", () => {
      const grouper = new SentenceGrouper();
      const sentences = Array(10)
        .fill(0)
        .map((_, i) => `Sentence ${i} for ID testing`);

      const groups = grouper.groupSentences(sentences);
      const groupIds = groups.map((g) => g.id);
      const uniqueIds = new Set(groupIds);

      assert.strictEqual(
        groupIds.length,
        uniqueIds.size,
        "All group IDs should be unique"
      );

      // IDs should be sequential starting from 0
      const sortedIds = [...groupIds].sort((a, b) => a - b);
      sortedIds.forEach((id, index) => {
        assert.strictEqual(id, index, `Group ID should be ${index}, got ${id}`);
      });
    });
  });

  describe("Sentence Structure Validation", () => {
    test("should return correctly structured sentences", () => {
      const grouper = new SentenceGrouper();
      const inputSentences = [
        "Validate sentence structure test.",
        "Another sentence for validation.",
        "Third sentence in the test.",
      ];

      const groups = grouper.groupSentences(inputSentences);

      groups.forEach((group, groupIndex) => {
        group.sentences.forEach((sentence, sentenceIndex) => {
          const sentenceId = `Group ${groupIndex}, Sentence ${sentenceIndex}`;

          // Validate sentence properties
          assert.ok(
            typeof sentence === "object",
            `${sentenceId} should be an object`
          );
          assert.ok(sentence !== null, `${sentenceId} should not be null`);

          // Required properties
          assert.ok(
            sentence.hasOwnProperty("id"),
            `${sentenceId} should have id property`
          );
          assert.ok(
            sentence.hasOwnProperty("text"),
            `${sentenceId} should have text property`
          );
          assert.ok(
            sentence.hasOwnProperty("tokens"),
            `${sentenceId} should have tokens property`
          );
          assert.ok(
            sentence.hasOwnProperty("vector"),
            `${sentenceId} should have vector property`
          );
          assert.ok(
            sentence.hasOwnProperty("language"),
            `${sentenceId} should have language property`
          );

          // Property types and values
          assert.ok(
            typeof sentence.id === "number",
            `${sentenceId} id should be a number`
          );
          assert.ok(
            Number.isInteger(sentence.id),
            `${sentenceId} id should be an integer`
          );
          assert.ok(
            sentence.id >= 0,
            `${sentenceId} id should be non-negative`
          );

          assert.ok(
            typeof sentence.text === "string",
            `${sentenceId} text should be a string`
          );
          assert.ok(
            sentence.text.length > 0,
            `${sentenceId} text should not be empty`
          );
          assert.ok(
            inputSentences.includes(sentence.text),
            `${sentenceId} text should match input`
          );

          assert.ok(
            Array.isArray(sentence.tokens),
            `${sentenceId} tokens should be an array`
          );
          sentence.tokens.forEach((token, tokenIndex) => {
            assert.ok(
              typeof token === "string",
              `${sentenceId} token ${tokenIndex} should be a string`
            );
            assert.ok(
              token.length > 0,
              `${sentenceId} token ${tokenIndex} should not be empty`
            );
          });

          assert.ok(
            Array.isArray(sentence.vector),
            `${sentenceId} vector should be an array`
          );
          assert.ok(
            sentence.vector.length > 0,
            `${sentenceId} vector should not be empty`
          );
          sentence.vector.forEach((value, valueIndex) => {
            assert.ok(
              typeof value === "number",
              `${sentenceId} vector[${valueIndex}] should be a number`
            );
            assert.ok(
              !isNaN(value),
              `${sentenceId} vector[${valueIndex}] should not be NaN`
            );
            assert.ok(
              isFinite(value),
              `${sentenceId} vector[${valueIndex}] should be finite`
            );
          });

          assert.ok(
            typeof sentence.language === "string",
            `${sentenceId} language should be a string`
          );
          assert.ok(
            ["en", "auto"].includes(sentence.language),
            `${sentenceId} language should be valid`
          );
        });
      });
    });

    test("should maintain sentence ID consistency", () => {
      const grouper = new SentenceGrouper();
      const sentences = [
        "First sentence for ID consistency.",
        "Second sentence for ID consistency.",
        "Third sentence for ID consistency.",
        "Fourth sentence for ID consistency.",
      ];

      const groups = grouper.groupSentences(sentences);

      // Collect all sentence IDs
      const allSentenceIds = [];
      groups.forEach((group) => {
        group.sentences.forEach((sentence) => {
          allSentenceIds.push(sentence.id);
        });
      });

      // Should have all original sentence IDs
      assert.strictEqual(allSentenceIds.length, sentences.length);

      // IDs should be unique
      const uniqueIds = new Set(allSentenceIds);
      assert.strictEqual(uniqueIds.size, sentences.length);

      // IDs should be in range [0, sentences.length - 1]
      allSentenceIds.forEach((id) => {
        assert.ok(
          id >= 0 && id < sentences.length,
          `Sentence ID ${id} should be in valid range`
        );
      });
    });
  });

  describe("Data Integrity Validation", () => {
    test("should preserve original sentence text exactly", () => {
      const grouper = new SentenceGrouper();
      const originalSentences = [
        "Preserve this text EXACTLY as written!",
        "Including special characters: @#$%^&*()",
        "And numbers: 123456789",
        "With   extra   spaces   between   words",
        "Trailing spaces should be preserved   ",
        "   Leading spaces too",
        "Mixed Case Should Be Preserved",
      ];

      const groups = grouper.groupSentences(originalSentences);

      // Collect all processed sentence texts
      const processedTexts = [];
      groups.forEach((group) => {
        group.sentences.forEach((sentence) => {
          processedTexts.push(sentence.text);
        });
      });

      // Every original sentence should be found exactly once
      originalSentences.forEach((originalText) => {
        const matches = processedTexts.filter((text) => text === originalText);
        assert.strictEqual(
          matches.length,
          1,
          `Original sentence "${originalText}" should appear exactly once in output`
        );
      });

      // No extra sentences should be added
      assert.strictEqual(processedTexts.length, originalSentences.length);
    });

    test("should handle empty and whitespace sentences correctly", () => {
      const grouper = new SentenceGrouper();
      const sentences = [
        "Valid sentence one.",
        "",
        "Valid sentence two.",
        "   ",
        "\t\n\r",
        "Valid sentence three.",
        "  \t  \n  \r  ",
      ];

      const groups = grouper.groupSentences(sentences);

      // Should only process non-empty sentences
      const processedTexts = [];
      groups.forEach((group) => {
        group.sentences.forEach((sentence) => {
          processedTexts.push(sentence.text);
        });
      });

      // Should have exactly 3 valid sentences
      assert.strictEqual(processedTexts.length, 3);
      assert.ok(processedTexts.includes("Valid sentence one."));
      assert.ok(processedTexts.includes("Valid sentence two."));
      assert.ok(processedTexts.includes("Valid sentence three."));
    });

    test("should maintain vector dimensionality consistency", () => {
      const grouper = new SentenceGrouper();
      const sentences = [
        "Short sentence.",
        "This is a much longer sentence with many more words to test vector consistency.",
        "Medium length sentence here.",
        "Another sentence of different length for testing purposes.",
      ];

      const groups = grouper.groupSentences(sentences);

      // Collect all vectors
      const allVectors = [];
      groups.forEach((group) => {
        group.sentences.forEach((sentence) => {
          allVectors.push(sentence.vector);
        });
      });

      // All vectors should have the same dimensionality
      if (allVectors.length > 1) {
        const firstVectorLength = allVectors[0].length;
        allVectors.forEach((vector, index) => {
          assert.strictEqual(
            vector.length,
            firstVectorLength,
            `Vector ${index} should have same length as first vector (${firstVectorLength})`
          );
        });
      }
    });
  });

  describe("Edge Case Output Validation", () => {
    test("should handle single sentence input", () => {
      const grouper = new SentenceGrouper();
      const sentences = ["Single sentence test."];

      const groups = grouper.groupSentences(sentences);

      assert.strictEqual(groups.length, 1, "Should have exactly one group");
      assert.strictEqual(
        groups[0].sentences.length,
        1,
        "Group should have exactly one sentence"
      );
      assert.strictEqual(groups[0].sentences[0].text, "Single sentence test.");
      assert.strictEqual(groups[0].sentences[0].id, 0);
      assert.strictEqual(groups[0].id, 0);
      assert.strictEqual(groups[0].similarity_score, 1.0);
    });

    test("should handle identical sentences", () => {
      const grouper = new SentenceGrouper({ similarity_threshold: 0.1 });
      const sentences = [
        "Identical sentence.",
        "Identical sentence.",
        "Identical sentence.",
        "Different sentence.",
      ];

      const groups = grouper.groupSentences(sentences);

      // Find the group with identical sentences
      const identicalGroup = groups.find(
        (group) =>
          group.sentences.length > 1 &&
          group.sentences.every((s) => s.text === "Identical sentence.")
      );

      if (identicalGroup) {
        assert.strictEqual(identicalGroup.sentences.length, 3);
        assert.ok(
          identicalGroup.similarity_score > 0.9,
          "Identical sentences should have high similarity"
        );

        // Verify IDs are different even for identical text
        const ids = identicalGroup.sentences.map((s) => s.id);
        const uniqueIds = new Set(ids);
        assert.strictEqual(
          uniqueIds.size,
          3,
          "Even identical sentences should have unique IDs"
        );
      }
    });

    test("should handle very long sentences", () => {
      const grouper = new SentenceGrouper();
      const longSentence =
        "This is a very long sentence that contains many words and should test the system's ability to handle lengthy input text without breaking or producing invalid output structures. ".repeat(
          10
        );
      const sentences = [
        longSentence,
        "Short sentence.",
        longSentence.substring(0, 100) + "...", // Truncated version
      ];

      const groups = grouper.groupSentences(sentences);

      // Should handle all sentences
      const totalSentences = groups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, sentences.length);

      // Long sentences should have valid structure
      groups.forEach((group) => {
        group.sentences.forEach((sentence) => {
          if (sentence.text.length > 1000) {
            assert.ok(
              sentence.tokens.length > 0,
              "Long sentence should have tokens"
            );
            assert.ok(
              sentence.vector.length > 0,
              "Long sentence should have vector"
            );
            assert.ok(
              sentence.vector.every((v) => !isNaN(v) && isFinite(v)),
              "Long sentence vector should have valid values"
            );
          }
        });
      });
    });

    test("should handle special Unicode characters", () => {
      const grouper = new SentenceGrouper();
      const sentences = [
        "English sentence with émojis 😀🎉.",
        "Sentence with accénted chàracters.",
        "Mathematical symbols: ∑∆∇∂∫.",
        "Currency symbols: $€£¥₹.",
        "Arrows and symbols: →←↑↓⇒⇐.",
      ];

      const groups = grouper.groupSentences(sentences);

      // Should process all sentences
      const totalSentences = groups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, sentences.length);

      // Verify Unicode characters are preserved
      const processedTexts = [];
      groups.forEach((group) => {
        group.sentences.forEach((sentence) => {
          processedTexts.push(sentence.text);
        });
      });

      sentences.forEach((originalText) => {
        assert.ok(
          processedTexts.includes(originalText),
          `Unicode sentence "${originalText}" should be preserved exactly`
        );
      });
    });
  });

  describe("Consistency Validation", () => {
    test("should produce consistent results across multiple runs", () => {
      const grouper = new SentenceGrouper({
        similarity_threshold: 0.3,
        enableCache: false, // Disable cache to test consistency
      });

      const sentences = [
        "Consistency test sentence one.",
        "Consistency test sentence two.",
        "Different topic sentence.",
        "Another different topic sentence.",
      ];

      // Run multiple times
      const results = [];
      for (let i = 0; i < 3; i++) {
        const groups = grouper.groupSentences(sentences);
        results.push(groups);
      }

      // Results should be identical
      for (let i = 1; i < results.length; i++) {
        assert.strictEqual(
          results[i].length,
          results[0].length,
          `Run ${i} should have same number of groups as run 0`
        );

        for (let j = 0; j < results[i].length; j++) {
          assert.strictEqual(
            results[i][j].sentences.length,
            results[0][j].sentences.length,
            `Run ${i} group ${j} should have same number of sentences`
          );

          // Similarity scores should be identical (within floating point precision)
          assert.ok(
            Math.abs(
              results[i][j].similarity_score - results[0][j].similarity_score
            ) < 1e-10,
            `Run ${i} group ${j} should have same similarity score`
          );
        }
      }
    });

    test("should maintain referential integrity", () => {
      const grouper = new SentenceGrouper();
      const sentences = [
        "Reference integrity test one.",
        "Reference integrity test two.",
        "Reference integrity test three.",
      ];

      const groups = grouper.groupSentences(sentences);

      // Collect all sentence objects
      const allSentenceObjects = [];
      groups.forEach((group) => {
        group.sentences.forEach((sentence) => {
          allSentenceObjects.push(sentence);
        });
      });

      // Each sentence object should be unique (different references)
      for (let i = 0; i < allSentenceObjects.length; i++) {
        for (let j = i + 1; j < allSentenceObjects.length; j++) {
          if (allSentenceObjects[i].id !== allSentenceObjects[j].id) {
            assert.notStrictEqual(
              allSentenceObjects[i],
              allSentenceObjects[j],
              `Sentence objects with different IDs should be different references`
            );
          }
        }
      }

      // Modifying one sentence object should not affect others
      if (allSentenceObjects.length > 1) {
        const originalText = allSentenceObjects[1].text;
        allSentenceObjects[0].text = "MODIFIED";
        assert.strictEqual(
          allSentenceObjects[1].text,
          originalText,
          "Modifying one sentence should not affect others"
        );
      }
    });
  });
});
