#!/usr/bin/env node

/**
 * Advanced Usage Example for Sentence Semantic Grouping Library
 *
 * This example demonstrates advanced features including:
 * - Performance optimization for large datasets
 * - Custom configuration for specific use cases
 * - Error handling and edge cases
 * - Memory management and monitoring
 */

import { SentenceGrouper } from "../lib/index.js";

console.log("🚀 Sentence Semantic Grouping - Advanced Usage Example\n");

// Large dataset simulation
function generateLargeDataset(size = 100) {
  const topics = [
    "technology",
    "science",
    "nature",
    "sports",
    "food",
    "travel",
    "art",
    "music",
  ];
  const templates = [
    "The field of {topic} has many interesting aspects to explore.",
    "Recent developments in {topic} show promising results.",
    "Many people are passionate about {topic} and its applications.",
    "Understanding {topic} requires dedication and study.",
    "The future of {topic} looks bright with new innovations.",
  ];

  const sentences = [];
  for (let i = 0; i < size; i++) {
    const topic = topics[i % topics.length];
    const template = templates[i % templates.length];
    sentences.push(template.replace("{topic}", topic) + ` (${i + 1})`);
  }

  return sentences;
}

// Example 1: Optimized processing for large datasets
console.log("📈 Example 1: Large Dataset Processing");
const largeDataset = generateLargeDataset(150);
console.log(`Generated ${largeDataset.length} sentences for processing\n`);

const optimizedGrouper = new SentenceGrouper({
  similarity_threshold: 0.25,
  enableCache: true,
  enableSparseMatrix: true, // Use sparse matrix for memory efficiency
  enableBatching: true, // Process in batches
  enableMemoryPool: true, // Reuse objects
  batchSize: 30, // Process 30 sentences at a time
  maxMemoryMB: 50, // Limit memory usage
  memoryThresholdMB: 20, // Trigger optimizations at 20MB
});

console.log("⚡ Processing with optimizations enabled...");
const startTime = Date.now();
const optimizedGroups = optimizedGrouper.groupSentences(largeDataset);
const processingTime = Date.now() - startTime;

console.log(
  `✅ Processed ${largeDataset.length} sentences in ${processingTime}ms`
);
console.log(`📊 Created ${optimizedGroups.length} groups`);
console.log(
  `🎯 Average group size: ${(
    largeDataset.length / optimizedGroups.length
  ).toFixed(1)}`
);

// Performance analysis
const perfStats = optimizedGrouper.getPerformanceStats();
console.log(`\n📊 Performance Statistics:`);
console.log(`  Cache Hit Rate: ${perfStats.cache.hitRate}`);
console.log(`  Memory Usage: ${perfStats.memory.totalMB}MB`);
console.log(
  `  Optimizations Applied: ${perfStats.optimizer.optimizationsApplied}`
);

// Example 2: Custom configuration for different use cases
console.log("\n\n🎛️  Example 2: Use Case Specific Configurations");

// Configuration for news article grouping (strict similarity)
const newsGrouper = new SentenceGrouper({
  similarity_threshold: 0.4, // Higher threshold for precise grouping
  min_group_size: 2, // At least 2 sentences per group
  max_group_size: 5, // Limit group size for readability
  preserve_order: true,
});

// Configuration for FAQ grouping (loose similarity)
const faqGrouper = new SentenceGrouper({
  similarity_threshold: 0.2, // Lower threshold for broader grouping
  min_group_size: 1, // Allow single-sentence groups
  max_group_size: 10, // Larger groups for comprehensive answers
  preserve_order: false, // Order by similarity instead
});

const newsArticles = [
  "The stock market reached new highs today.",
  "Technology stocks led the market gains.",
  "The weather forecast predicts rain tomorrow.",
  "Meteorologists expect heavy precipitation.",
  "The new smartphone features advanced AI.",
  "Mobile technology continues to evolve rapidly.",
];

const faqQuestions = [
  "How do I reset my password?",
  "What is the password reset process?",
  "How can I change my account settings?",
  "Where do I find my profile options?",
  "What payment methods do you accept?",
  "Can I pay with credit card?",
];

console.log("📰 News Article Grouping (strict similarity):");
const newsGroups = newsGrouper.groupSentences(newsArticles);
newsGroups.forEach((group, index) => {
  console.log(`  Group ${index + 1}: ${group.sentences.length} articles`);
});

console.log("\n❓ FAQ Grouping (loose similarity):");
const faqGroups = faqGrouper.groupSentences(faqQuestions);
faqGroups.forEach((group, index) => {
  console.log(`  Group ${index + 1}: ${group.sentences.length} questions`);
});

// Example 3: Error handling and edge cases
console.log("\n\n🛡️  Example 3: Error Handling and Edge Cases");

const robustGrouper = new SentenceGrouper({
  similarity_threshold: 0.3,
  enableCache: true,
});

// Test with various edge cases
const edgeCases = [
  [], // Empty array
  [""], // Empty string
  ["Single sentence."], // Single sentence
  ["A", "B", "C"], // Very short sentences
  ["   Whitespace   ", "\t\tTabs\t\t"], // Whitespace handling
  ["Identical sentence.", "Identical sentence."], // Duplicates
];

edgeCases.forEach((testCase, index) => {
  try {
    console.log(`\n🧪 Test Case ${index + 1}: ${JSON.stringify(testCase)}`);
    const result = robustGrouper.groupSentences(testCase);
    console.log(`  ✅ Result: ${result.length} groups`);
  } catch (error) {
    console.log(`  ❌ Error: ${error.message}`);
  }
});

// Example 4: Memory monitoring and cleanup
console.log("\n\n💾 Example 4: Memory Management");

const memoryGrouper = new SentenceGrouper({
  enableCache: true,
  enableMemoryPool: true,
  maxCacheSize: 20,
});

// Process multiple batches to demonstrate memory management
const batches = [
  generateLargeDataset(30),
  generateLargeDataset(30),
  generateLargeDataset(30),
];

console.log("🔄 Processing multiple batches...");
batches.forEach((batch, index) => {
  console.log(`\nBatch ${index + 1}:`);
  const groups = memoryGrouper.groupSentences(batch);
  const memoryUsage = memoryGrouper.getMemoryUsage();
  console.log(`  Groups: ${groups.length}, Memory: ${memoryUsage.totalMB}MB`);
});

// Check cache statistics
const finalCacheStats = memoryGrouper.getCacheStats();
console.log(`\n📊 Final Cache Statistics:`);
console.log(
  `  Total Operations: ${finalCacheStats.hits + finalCacheStats.misses}`
);
console.log(`  Hit Rate: ${finalCacheStats.hitRate}`);
console.log(`  Cache Size: ${finalCacheStats.caches.tokens.size} items`);

// Cleanup resources
console.log("\n🧹 Cleaning up resources...");
memoryGrouper.cleanup();
const cleanedStats = memoryGrouper.getCacheStats();
console.log(`  Cache after cleanup: ${cleanedStats.caches.tokens.size} items`);

// Example 5: Benchmarking and comparison
console.log("\n\n⏱️  Example 5: Performance Benchmarking");

const benchmarkSentences = generateLargeDataset(80);

// Benchmark different configurations
const configs = [
  { name: "Basic", config: {} },
  { name: "Cached", config: { enableCache: true } },
  {
    name: "Optimized",
    config: {
      enableCache: true,
      enableSparseMatrix: true,
      enableBatching: true,
    },
  },
];

console.log("🏁 Running benchmarks...");
configs.forEach(({ name, config }) => {
  const grouper = new SentenceGrouper(config);
  const benchmark = grouper.benchmark(benchmarkSentences);

  console.log(`\n${name} Configuration:`);
  console.log(`  Optimized Time: ${benchmark.withOptimizations.timeMs}ms`);
  console.log(`  Unoptimized Time: ${benchmark.withoutOptimizations.timeMs}ms`);
  console.log(`  Improvement: ${benchmark.improvements.timeReduction}`);
  console.log(`  Memory Strategy: ${benchmark.improvements.memoryReduction}`);
});

console.log("\n✅ Advanced examples completed successfully!");
console.log("\n💡 Key Takeaways:");
console.log("  • Use optimizations for datasets > 100 sentences");
console.log("  • Configure thresholds based on your use case");
console.log("  • Handle edge cases gracefully in production");
console.log("  • Monitor memory usage for long-running applications");
console.log("  • Benchmark different configurations for your data");
