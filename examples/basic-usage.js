#!/usr/bin/env node

/**
 * Basic Usage Example for Sentence Semantic Grouping Library
 *
 * This example demonstrates the core functionality of the library
 * including basic grouping, configuration options, and performance monitoring.
 */

import { SentenceGrouper } from "../lib/index.js";

console.log("🚀 Sentence Semantic Grouping - Basic Usage Example\n");

// Example sentences about different topics
const sentences = [
  // Technology topic
  "Artificial intelligence is transforming modern technology.",
  "Machine learning algorithms improve with more data.",
  "AI systems can process information faster than humans.",

  // Nature topic
  "The forest is home to many different species of animals.",
  "Trees provide oxygen and help clean the air.",
  "Wildlife conservation is important for ecosystem balance.",

  // Food topic
  "Italian cuisine is famous for pasta and pizza.",
  "Fresh ingredients make the best meals.",
  "Cooking is both an art and a science.",

  // Sports topic
  "Basketball requires teamwork and strategy.",
  "Athletes train hard to improve their performance.",
  "Sports bring people together from different backgrounds.",
];

console.log("📝 Input sentences:");
sentences.forEach((sentence, index) => {
  console.log(`${index + 1}. ${sentence}`);
});
console.log();

// Basic usage with default settings
console.log("🔍 Basic Grouping (default settings):");
const basicGrouper = new SentenceGrouper();
const basicGroups = basicGrouper.groupSentences(sentences);

basicGroups.forEach((group, index) => {
  console.log(
    `\nGroup ${index + 1} (similarity: ${group.similarity_score.toFixed(3)}):`
  );
  group.sentences.forEach((sentence) => {
    console.log(`  • ${sentence.text}`);
  });
});

// Advanced usage with custom configuration
console.log("\n\n🎛️  Advanced Grouping (custom settings):");
const advancedGrouper = new SentenceGrouper({
  similarity_threshold: 0.2, // Lower threshold for more grouping
  enableCache: true, // Enable caching for performance
  preserve_order: true, // Maintain original order
});

const advancedGroups = advancedGrouper.groupSentences(sentences);

advancedGroups.forEach((group, index) => {
  console.log(
    `\nGroup ${index + 1} (similarity: ${group.similarity_score.toFixed(3)}):`
  );
  group.sentences.forEach((sentence) => {
    console.log(`  • ${sentence.text}`);
  });
});

// Performance monitoring
console.log("\n\n📊 Performance Statistics:");
const perfStats = advancedGrouper.getPerformanceStats();
console.log(`Cache Hit Rate: ${perfStats.cache.hitRate}`);
console.log(`Memory Usage: ${perfStats.memory.totalMB}MB`);
console.log(
  `Cache Hits: ${perfStats.cache.hits}, Misses: ${perfStats.cache.misses}`
);

// Vocabulary extraction
console.log("\n\n📚 Vocabulary Analysis:");
const vocabulary = advancedGrouper.getVocabulary(sentences);
console.log(`Total unique terms: ${vocabulary.length}`);
console.log(`Most common terms: ${vocabulary.slice(0, 10).join(", ")}`);

// Memory usage estimation
console.log("\n\n💾 Memory Usage Estimation:");
const memoryEstimate = advancedGrouper.estimateMemoryUsage(sentences);
console.log(
  `Estimated memory for ${sentences.length} sentences: ${memoryEstimate.totalMemoryMB}MB`
);
console.log(`Recommend sparse matrix: ${memoryEstimate.recommendSparse}`);
console.log(`Recommend batching: ${memoryEstimate.recommendBatching}`);

// Benchmarking
console.log("\n\n⏱️  Performance Benchmark:");
const benchmark = advancedGrouper.benchmark(sentences);
console.log(
  `Optimized processing time: ${benchmark.withOptimizations.timeMs}ms`
);
console.log(
  `Unoptimized processing time: ${benchmark.withoutOptimizations.timeMs}ms`
);
console.log(`Performance improvement: ${benchmark.improvements.timeReduction}`);

console.log("\n✅ Example completed successfully!");
console.log("\n💡 Tips:");
console.log("  • Lower similarity_threshold creates more groups");
console.log("  • Enable caching for repeated processing");
console.log("  • Use sparse matrix for large datasets (>100 sentences)");
console.log("  • Enable batching for memory-constrained environments");
