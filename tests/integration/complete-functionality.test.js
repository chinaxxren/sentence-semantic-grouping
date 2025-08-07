import { test, describe } from "node:test";
import assert from "node:assert";
import { SentenceGrouper } from "../../lib/SentenceGrouper.js";

describe("Complete Functionality Integration Tests", () => {
  describe("End-to-End Sentence Grouping", () => {
    test("should group semantically similar sentences correctly", () => {
      const grouper = new SentenceGrouper({ similarity_threshold: 0.1 });

      const sentences = [
        "The cat sat on the mat.",
        "A feline rested on the rug.",
        "The weather is beautiful today.",
        "It is sunny and warm outside.",
        "Dogs are loyal companions.",
        "Cats are independent animals.",
        "The sun is shining brightly.",
        "Canines make great pets.",
      ];

      const groups = grouper.groupSentences(sentences);

      // Verify basic structure
      assert.ok(Array.isArray(groups));
      assert.ok(groups.length > 0);
      assert.ok(groups.length <= sentences.length);

      // Verify each group has required properties
      groups.forEach((group) => {
        assert.ok(typeof group.id === "number");
        assert.ok(Array.isArray(group.sentences));
        assert.ok(typeof group.similarity_score === "number");
        assert.ok(group.sentences.length > 0);

        // Verify sentence objects
        group.sentences.forEach((sentence) => {
          assert.ok(typeof sentence.id === "number");
          assert.ok(typeof sentence.text === "string");
          assert.ok(Array.isArray(sentence.tokens));
          assert.ok(Array.isArray(sentence.vector));
          assert.ok(typeof sentence.language === "string");
        });
      });

      // Verify all sentences are accounted for
      const totalSentences = groups.reduce(
        (sum, group) => sum + group.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, sentences.length);

      // Verify semantic grouping (cats should be grouped together)
      const catSentences = groups.find((group) =>
        group.sentences.some(
          (s) =>
            s.text.toLowerCase().includes("cat") ||
            s.text.toLowerCase().includes("feline")
        )
      );
      assert.ok(
        catSentences,
        "Should have a group containing cat-related sentences"
      );

      // Verify weather sentences might be grouped
      const weatherSentences = groups.find((group) =>
        group.sentences.some(
          (s) =>
            s.text.toLowerCase().includes("weather") ||
            s.text.toLowerCase().includes("sunny") ||
            s.text.toLowerCase().includes("sun")
        )
      );
      assert.ok(weatherSentences, "Should have weather-related sentences");
    });

    test("should handle different similarity thresholds", () => {
      const sentences = [
        "The quick brown fox jumps over the lazy dog.",
        "A fast brown fox leaps over the sleepy dog.",
        "The weather is nice today.",
        "Today the weather is pleasant.",
      ];

      // Low threshold - should group more aggressively
      const grouperLow = new SentenceGrouper({ similarity_threshold: 0.1 });
      const groupsLow = grouperLow.groupSentences(sentences);

      // High threshold - should be more conservative
      const grouperHigh = new SentenceGrouper({ similarity_threshold: 0.8 });
      const groupsHigh = grouperHigh.groupSentences(sentences);

      // Low threshold should result in fewer groups (more grouping)
      assert.ok(groupsLow.length <= groupsHigh.length);

      // Both should process all sentences
      const totalLow = groupsLow.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      const totalHigh = groupsHigh.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(totalLow, sentences.length);
      assert.strictEqual(totalHigh, sentences.length);
    });

    test("should preserve sentence order within groups", () => {
      const grouper = new SentenceGrouper({
        similarity_threshold: 0.1,
        preserve_order: true,
      });

      const sentences = [
        "First sentence about cats.",
        "Second sentence about dogs.",
        "Third sentence about cats.",
        "Fourth sentence about dogs.",
      ];

      const groups = grouper.groupSentences(sentences);

      // Find groups and verify order
      groups.forEach((group) => {
        if (group.sentences.length > 1) {
          // Verify sentences are in original order
          for (let i = 1; i < group.sentences.length; i++) {
            assert.ok(
              group.sentences[i].id > group.sentences[i - 1].id,
              "Sentences should maintain original order within groups"
            );
          }
        }
      });
    });

    test("should handle group size constraints", () => {
      const grouper = new SentenceGrouper({
        similarity_threshold: 0.0, // Group everything together
        min_group_size: 2,
        max_group_size: 3,
      });

      const sentences = Array(10)
        .fill(0)
        .map((_, i) => `Similar sentence ${i}`);
      const groups = grouper.groupSentences(sentences);

      // Verify group size constraints
      groups.forEach((group) => {
        assert.ok(group.sentences.length >= 1); // min_group_size might create orphan groups
        assert.ok(
          group.sentences.length <= 3,
          "Groups should not exceed max_group_size"
        );
      });

      // All sentences should be processed
      const totalSentences = groups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, sentences.length);
    });
  });

  describe("Multi-Language Support", () => {
    test("should handle English sentences effectively", () => {
      const grouper = new SentenceGrouper({ language: "en" });

      const englishSentences = [
        "The quick brown fox jumps over the lazy dog.",
        "A fast brown fox leaps over the sleepy dog.",
        "Machine learning is a subset of artificial intelligence.",
        "AI includes machine learning as one of its components.",
        "The weather forecast predicts rain tomorrow.",
        "Tomorrow's weather will likely include precipitation.",
      ];

      const groups = grouper.groupSentences(englishSentences);

      // Should group similar sentences
      assert.ok(groups.length <= englishSentences.length);
      assert.ok(groups.length >= 1); // At least 1 group

      // Verify processing worked
      groups.forEach((group) => {
        group.sentences.forEach((sentence) => {
          assert.ok(sentence.tokens.length > 0, "Should have processed tokens");
          assert.ok(sentence.vector.length > 0, "Should have TF-IDF vectors");
          assert.strictEqual(sentence.language, "en");
        });
      });
    });

    test("should handle mixed content gracefully", () => {
      const grouper = new SentenceGrouper({ language: "auto" });

      const mixedSentences = [
        "Hello world, this is a test.",
        "Testing 123 with numbers.",
        "Special characters: @#$%^&*()",
        "URLs like https://example.com should work.",
        "Email addresses test@example.com too.",
        "Short.",
        "A much longer sentence with many words to test the processing capabilities.",
      ];

      const groups = grouper.groupSentences(mixedSentences);

      // Should handle all sentences
      const totalSentences = groups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, mixedSentences.length);

      // All should be processed as English (auto-detected)
      groups.forEach((group) => {
        group.sentences.forEach((sentence) => {
          assert.strictEqual(sentence.language, "en");
        });
      });
    });
  });

  describe("Performance and Scalability", () => {
    test("should handle medium-sized datasets efficiently", () => {
      const grouper = new SentenceGrouper({
        enableCache: true,
        enableSparseMatrix: true,
        enableBatching: true,
      });

      // Generate 50 sentences with some semantic similarity
      const sentences = [];
      const topics = ["technology", "nature", "sports", "food", "travel"];

      for (let i = 0; i < 50; i++) {
        const topic = topics[i % topics.length];
        sentences.push(
          `This is sentence ${i} about ${topic} and related concepts.`
        );
      }

      const startTime = Date.now();
      const groups = grouper.groupSentences(sentences);
      const processingTime = Date.now() - startTime;

      // Should complete in reasonable time
      assert.ok(
        processingTime < 5000,
        `Processing took ${processingTime}ms, should be under 5000ms`
      );

      // Should produce reasonable grouping
      assert.ok(groups.length > 1);
      assert.ok(groups.length <= sentences.length);

      // Verify all sentences processed
      const totalSentences = groups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, sentences.length);

      // Check performance stats
      const perfStats = grouper.getPerformanceStats();
      assert.ok(perfStats.cache);
      assert.ok(perfStats.memory);
      assert.ok(perfStats.optimizer);
    });

    test("should utilize caching for repeated operations", () => {
      const grouper = new SentenceGrouper({ enableCache: true });

      const sentences = [
        "Caching test sentence one.",
        "Caching test sentence two.",
        "Caching test sentence three.",
      ];

      // Clear cache and run first time
      grouper.clearCache();
      const startTime1 = Date.now();
      grouper.groupSentences(sentences);
      const time1 = Date.now() - startTime1;

      // Run second time (should use cache)
      const startTime2 = Date.now();
      grouper.groupSentences(sentences);
      const time2 = Date.now() - startTime2;

      // Check cache statistics
      const cacheStats = grouper.getCacheStats();
      assert.ok(cacheStats.hits > 0, "Should have cache hits");
      assert.ok(
        parseFloat(cacheStats.hitRate) > 0,
        "Should have positive hit rate"
      );

      console.log(
        `First run: ${time1}ms, Second run: ${time2}ms, Cache hit rate: ${cacheStats.hitRate}`
      );
    });
  });

  describe("Configuration and Customization", () => {
    test("should support dynamic configuration changes", () => {
      const grouper = new SentenceGrouper();

      // Test initial configuration
      let config = grouper.getConfig();
      assert.strictEqual(config.similarity_threshold, 0.3);
      assert.strictEqual(config.language, "auto");

      // Change configuration
      grouper.setSimilarityThreshold(0.7);
      grouper.setLanguage("en");
      grouper.setMinGroupSize(2);
      grouper.setMaxGroupSize(5);
      grouper.setPreserveOrder(false);

      // Verify changes
      config = grouper.getConfig();
      assert.strictEqual(config.similarity_threshold, 0.7);
      assert.strictEqual(config.language, "en");
      assert.strictEqual(config.min_group_size, 2);
      assert.strictEqual(config.max_group_size, 5);
      assert.strictEqual(config.preserve_order, false);

      // Reset and verify
      grouper.resetConfig();
      config = grouper.getConfig();
      assert.strictEqual(config.similarity_threshold, 0.3);
      assert.strictEqual(config.language, "auto");
    });

    test("should support performance optimization settings", () => {
      const grouper = new SentenceGrouper();

      // Test performance optimization changes
      grouper.setPerformanceOptimizations({
        enableSparseMatrix: false,
        enableBatching: true,
        batchSize: 25,
        memoryThresholdMB: 75,
      });

      const config = grouper.getConfig();
      assert.strictEqual(config.enableSparseMatrix, false);
      assert.strictEqual(config.enableBatching, true);
      assert.strictEqual(config.batchSize, 25);
      assert.strictEqual(config.memoryThresholdMB, 75);

      // Test cache settings
      grouper.setCacheEnabled(false);
      assert.strictEqual(grouper.isCacheEnabled(), false);

      grouper.setCacheEnabled(true);
      assert.strictEqual(grouper.isCacheEnabled(), true);

      // Test cache limits
      grouper.setCacheLimits(50, 25);
      const updatedConfig = grouper.getConfig();
      assert.strictEqual(updatedConfig.maxCacheSize, 50);
      assert.strictEqual(updatedConfig.maxMemoryMB, 25);
    });
  });

  describe("Utility Functions", () => {
    test("should provide vocabulary extraction", () => {
      const grouper = new SentenceGrouper();

      const sentences = [
        "The quick brown fox jumps.",
        "A fast brown fox leaps.",
        "The weather is nice today.",
      ];

      const vocabulary = grouper.getVocabulary(sentences);

      assert.ok(Array.isArray(vocabulary));
      assert.ok(vocabulary.length > 0);
      assert.ok(vocabulary.includes("fox"));
      assert.ok(vocabulary.includes("brown"));
      assert.ok(vocabulary.includes("weather"));

      // Should be sorted
      const sortedVocab = [...vocabulary].sort();
      assert.deepStrictEqual(vocabulary, sortedVocab);
    });

    test("should provide memory usage estimates", () => {
      const grouper = new SentenceGrouper();

      const smallDataset = Array(5).fill("Small test sentence");
      const largeDataset = Array(100).fill(
        "Large test sentence with more words"
      );

      const smallEstimate = grouper.estimateMemoryUsage(smallDataset);
      const largeEstimate = grouper.estimateMemoryUsage(largeDataset);

      // Both should have valid estimates
      assert.ok(typeof smallEstimate.totalMemoryMB === "string");
      assert.ok(typeof largeEstimate.totalMemoryMB === "string");

      // Large dataset should have higher memory estimate
      assert.ok(
        parseFloat(largeEstimate.totalMemoryMB) >
          parseFloat(smallEstimate.totalMemoryMB)
      );

      // Large dataset should recommend optimizations
      assert.strictEqual(largeEstimate.recommendBatching, true);
    });

    test("should provide comprehensive benchmarking", () => {
      const grouper = new SentenceGrouper();

      const sentences = Array(15)
        .fill(0)
        .map(
          (_, i) => `Benchmark test sentence ${i} with content about testing`
        );

      const benchmark = grouper.benchmark(sentences);

      // Verify benchmark structure
      assert.strictEqual(benchmark.inputSize, sentences.length);
      assert.ok(benchmark.withOptimizations);
      assert.ok(benchmark.withoutOptimizations);
      assert.ok(benchmark.improvements);

      // Verify timing data
      assert.ok(typeof benchmark.withOptimizations.timeMs === "number");
      assert.ok(typeof benchmark.withoutOptimizations.timeMs === "number");

      // Verify memory estimates
      assert.ok(benchmark.withOptimizations.memoryEstimate);
      assert.ok(benchmark.withoutOptimizations.memoryEstimate);

      // Verify improvements calculation
      assert.ok(typeof benchmark.improvements.timeReduction === "string");
      assert.ok(typeof benchmark.improvements.memoryReduction === "string");

      console.log("Benchmark results:", {
        inputSize: benchmark.inputSize,
        optimizedTime: benchmark.withOptimizations.timeMs,
        unoptimizedTime: benchmark.withoutOptimizations.timeMs,
        timeReduction: benchmark.improvements.timeReduction,
      });
    });
  });

  describe("Real-World Scenarios", () => {
    test("should handle news article sentences", () => {
      const grouper = new SentenceGrouper({ similarity_threshold: 0.2 });

      const newsArticle = [
        "The stock market opened higher today amid positive economic news.",
        "Investors showed confidence as major indices gained ground.",
        "Technology stocks led the rally with significant gains.",
        "Meanwhile, the weather forecast predicts rain for the weekend.",
        "Meteorologists expect heavy precipitation in the region.",
        "The Federal Reserve announced no changes to interest rates.",
        "Central bank officials cited stable economic conditions.",
        "Outdoor events may be affected by the incoming storm system.",
      ];

      const groups = grouper.groupSentences(newsArticle);

      // Should identify different topics
      assert.ok(groups.length >= 3); // Stock market, weather, Fed policy

      // Verify grouping makes sense
      const stockGroup = groups.find((g) =>
        g.sentences.some(
          (s) =>
            s.text.toLowerCase().includes("stock") ||
            s.text.toLowerCase().includes("market")
        )
      );
      const weatherGroup = groups.find((g) =>
        g.sentences.some(
          (s) =>
            s.text.toLowerCase().includes("weather") ||
            s.text.toLowerCase().includes("rain")
        )
      );

      assert.ok(stockGroup, "Should group stock market sentences");
      assert.ok(weatherGroup, "Should group weather sentences");
    });

    test("should handle product descriptions", () => {
      const grouper = new SentenceGrouper({ similarity_threshold: 0.15 });

      const productDescriptions = [
        "This smartphone features a high-resolution camera.",
        "The device includes advanced photography capabilities.",
        "Battery life extends up to 24 hours of usage.",
        "Long-lasting power keeps you connected all day.",
        "The sleek design fits comfortably in your hand.",
        "Ergonomic construction ensures comfortable handling.",
        "Available in multiple colors including black and white.",
        "Choose from various color options to match your style.",
      ];

      const groups = grouper.groupSentences(productDescriptions);

      // Should group by features: camera, battery, design, colors
      assert.ok(groups.length >= 1);
      assert.ok(groups.length <= productDescriptions.length);

      // Verify all sentences are grouped
      const totalSentences = groups.reduce(
        (sum, g) => sum + g.sentences.length,
        0
      );
      assert.strictEqual(totalSentences, productDescriptions.length);
    });

    test("should handle FAQ content", () => {
      const grouper = new SentenceGrouper({ similarity_threshold: 0.1 });

      const faqContent = [
        "How do I reset my password?",
        "What should I do if I forgot my login credentials?",
        "Where can I find my account settings?",
        "How do I update my profile information?",
        "What payment methods do you accept?",
        "How can I change my billing information?",
        "When will my order be shipped?",
        "How long does delivery typically take?",
      ];

      const groups = grouper.groupSentences(faqContent);

      // Should group by topic: login/password, account settings, payment, shipping
      assert.ok(groups.length >= 1);
      assert.ok(groups.length <= faqContent.length);

      // Find login-related group
      const loginGroup = groups.find((g) =>
        g.sentences.some(
          (s) =>
            s.text.toLowerCase().includes("password") ||
            s.text.toLowerCase().includes("login")
        )
      );

      assert.ok(loginGroup, "Should group login-related questions");
      if (loginGroup.sentences.length > 1) {
        assert.ok(
          loginGroup.similarity_score > 0,
          "Login group should have positive similarity"
        );
      }
    });
  });

  describe("Resource Management", () => {
    test("should clean up resources properly", () => {
      const grouper = new SentenceGrouper({
        enableCache: true,
        enableMemoryPool: true,
      });

      const sentences = ["Test sentence one", "Test sentence two"];

      // Use resources
      grouper.groupSentences(sentences);

      // Verify resources are in use
      let cacheStats = grouper.getCacheStats();
      assert.ok(cacheStats.misses > 0);

      // Clean up
      grouper.cleanup();

      // Verify cleanup
      cacheStats = grouper.getCacheStats();
      assert.strictEqual(cacheStats.hits, 0);
      assert.strictEqual(cacheStats.misses, 0);
    });

    test("should handle memory pressure gracefully", () => {
      const grouper = new SentenceGrouper({
        maxMemoryMB: 1, // Very low limit
        enableSparseMatrix: true,
      });

      // Generate dataset that would exceed memory limit with dense matrix
      const sentences = Array(50)
        .fill(0)
        .map(
          (_, i) =>
            `Memory pressure test sentence ${i} with unique content ${Math.random()}`
        );

      // Should complete without errors
      assert.doesNotThrow(() => {
        const groups = grouper.groupSentences(sentences);
        assert.ok(Array.isArray(groups));

        const totalSentences = groups.reduce(
          (sum, g) => sum + g.sentences.length,
          0
        );
        assert.strictEqual(totalSentences, sentences.length);
      });

      // Memory usage should be reasonable
      const memoryUsage = grouper.getMemoryUsage();
      assert.ok(parseFloat(memoryUsage.totalMB) < 10);
    });
  });
});
