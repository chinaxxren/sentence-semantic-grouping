#!/usr/bin/env node

/**
 * 句子语义分组库基础使用示例
 *
 * 此示例演示了库的核心功能，包括基础分组、配置选项和性能监控。
 */

import { SentenceGrouper } from "../lib/index.js";

console.log("🚀 句子语义分组 - 基础使用示例\n");

// 关于不同主题的示例句子
const sentences = [
  // 技术主题
  "人工智能正在改变现代技术。",
  "机器学习算法随着更多数据而改进。",
  "AI系统可以比人类更快地处理信息。",

  // 自然主题
  "森林是许多不同动物物种的家园。",
  "树木提供氧气并帮助清洁空气。",
  "野生动物保护对生态系统平衡很重要。",

  // 食物主题
  "意大利菜以意大利面和披萨而闻名。",
  "新鲜的食材制作最好的餐点。",
  "烹饪既是艺术也是科学。",

  // 体育主题
  "篮球需要团队合作和策略。",
  "运动员努力训练以提高他们的表现。",
  "体育将来自不同背景的人们聚集在一起。",
];

console.log("📝 输入句子：");
sentences.forEach((sentence, index) => {
  console.log(`${index + 1}. ${sentence}`);
});
console.log();

// 使用默认设置的基础用法
console.log("🔍 基础分组（默认设置）：");
const basicGrouper = new SentenceGrouper();
const basicGroups = basicGrouper.groupSentences(sentences);

basicGroups.forEach((group, index) => {
  console.log(
    `\n组 ${index + 1}（相似度：${group.similarity_score.toFixed(3)}）：`
  );
  group.sentences.forEach((sentence) => {
    console.log(`  • ${sentence.text}`);
  });
});

// 使用自定义配置的高级用法
console.log("\n\n🎛️  高级分组（自定义设置）：");
const advancedGrouper = new SentenceGrouper({
  similarity_threshold: 0.2, // 更低的阈值以获得更多分组
  enableCache: true, // 启用缓存以提高性能
  preserve_order: true, // 保持原始顺序
});

const advancedGroups = advancedGrouper.groupSentences(sentences);

advancedGroups.forEach((group, index) => {
  console.log(
    `\n组 ${index + 1}（相似度：${group.similarity_score.toFixed(3)}）：`
  );
  group.sentences.forEach((sentence) => {
    console.log(`  • ${sentence.text}`);
  });
});

// 性能监控
console.log("\n\n📊 性能统计：");
const perfStats = advancedGrouper.getPerformanceStats();
console.log(`缓存命中率：${perfStats.cache.hitRate}`);
console.log(`内存使用：${perfStats.memory.totalMB}MB`);
console.log(
  `缓存命中：${perfStats.cache.hits}，未命中：${perfStats.cache.misses}`
);

// 词汇提取
console.log("\n\n📚 词汇分析：");
const vocabulary = advancedGrouper.getVocabulary(sentences);
console.log(`总唯一词汇：${vocabulary.length}`);
console.log(`最常见词汇：${vocabulary.slice(0, 10).join("，")}`);

// 内存使用估算
console.log("\n\n💾 内存使用估算：");
const memoryEstimate = advancedGrouper.estimateMemoryUsage(sentences);
console.log(
  `${sentences.length}个句子的估算内存：${memoryEstimate.totalMemoryMB}MB`
);
console.log(`建议稀疏矩阵：${memoryEstimate.recommendSparse}`);
console.log(`建议批处理：${memoryEstimate.recommendBatching}`);

// 基准测试
console.log("\n\n⏱️  性能基准：");
const benchmark = advancedGrouper.benchmark(sentences);
console.log(`优化处理时间：${benchmark.withOptimizations.timeMs}ms`);
console.log(`未优化处理时间：${benchmark.withoutOptimizations.timeMs}ms`);
console.log(`性能改进：${benchmark.improvements.timeReduction}`);

console.log("\n✅ 示例成功完成！");
console.log("\n💡 提示：");
console.log("  • 更低的similarity_threshold创建更多组");
console.log("  • 为重复处理启用缓存");
console.log("  • 对大数据集（>100句）使用稀疏矩阵");
console.log("  • 在内存受限环境中启用批处理");
