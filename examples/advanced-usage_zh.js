#!/usr/bin/env node

/**
 * 句子语义分组库高级使用示例
 *
 * 此示例演示高级功能，包括：
 * - 大数据集的性能优化
 * - 特定用例的自定义配置
 * - 错误处理和边缘情况
 * - 内存管理和监控
 */

import { SentenceGrouper } from "../lib/index.js";

console.log("🚀 句子语义分组 - 高级使用示例\n");

// 大数据集模拟
function generateLargeDataset(size = 100) {
  const topics = [
    "技术",
    "科学",
    "自然",
    "体育",
    "食物",
    "旅行",
    "艺术",
    "音乐",
  ];
  const templates = [
    "{topic}领域有许多有趣的方面值得探索。",
    "{topic}的最新发展显示出有希望的结果。",
    "许多人对{topic}及其应用充满热情。",
    "理解{topic}需要奉献和学习。",
    "{topic}的未来随着新创新看起来光明。",
  ];

  const sentences = [];
  for (let i = 0; i < size; i++) {
    const topic = topics[i % topics.length];
    const template = templates[i % templates.length];
    sentences.push(template.replace("{topic}", topic) + ` (${i + 1})`);
  }

  return sentences;
}

// 示例1：大数据集的优化处理
console.log("📈 示例1：大数据集处理");
const largeDataset = generateLargeDataset(150);
console.log(`生成了${largeDataset.length}个句子进行处理\n`);

const optimizedGrouper = new SentenceGrouper({
  similarity_threshold: 0.25,
  enableCache: true,
  enableSparseMatrix: true, // 使用稀疏矩阵以提高内存效率
  enableBatching: true, // 批处理
  enableMemoryPool: true, // 重用对象
  batchSize: 30, // 一次处理30个句子
  maxMemoryMB: 50, // 限制内存使用
  memoryThresholdMB: 20, // 在20MB时触发优化
});

console.log("⚡ 启用优化进行处理...");
const startTime = Date.now();
const optimizedGroups = optimizedGrouper.groupSentences(largeDataset);
const processingTime = Date.now() - startTime;

console.log(`✅ 在${processingTime}ms内处理了${largeDataset.length}个句子`);
console.log(`📊 创建了${optimizedGroups.length}个组`);
console.log(
  `🎯 平均组大小：${(largeDataset.length / optimizedGroups.length).toFixed(1)}`
);

// 性能分析
const perfStats = optimizedGrouper.getPerformanceStats();
console.log(`\n📊 性能统计：`);
console.log(`  缓存命中率：${perfStats.cache.hitRate}`);
console.log(`  内存使用：${perfStats.memory.totalMB}MB`);
console.log(`  应用的优化：${perfStats.optimizer.optimizationsApplied}`);

// 示例2：特定用例的自定义配置
console.log("\n\n🎛️  示例2：用例特定配置");

// 新闻文章分组配置（严格相似性）
const newsGrouper = new SentenceGrouper({
  similarity_threshold: 0.4, // 更高阈值以获得精确分组
  min_group_size: 2, // 每组至少2个句子
  max_group_size: 5, // 限制组大小以提高可读性
  preserve_order: true,
});

// FAQ分组配置（宽松相似性）
const faqGrouper = new SentenceGrouper({
  similarity_threshold: 0.2, // 更低阈值以获得更广泛的分组
  min_group_size: 1, // 允许单句组
  max_group_size: 10, // 更大的组以获得全面答案
  preserve_order: false, // 按相似性而非顺序排序
});

const newsArticles = [
  "股市今天达到新高。",
  "科技股引领市场涨幅。",
  "天气预报预测明天有雨。",
  "气象学家预计有大量降水。",
  "新智能手机具有先进的AI功能。",
  "移动技术继续快速发展。",
];

const faqQuestions = [
  "如何重置我的密码？",
  "密码重置流程是什么？",
  "如何更改我的账户设置？",
  "在哪里找到我的个人资料选项？",
  "你们接受什么付款方式？",
  "我可以用信用卡付款吗？",
];

console.log("📰 新闻文章分组（严格相似性）：");
const newsGroups = newsGrouper.groupSentences(newsArticles);
newsGroups.forEach((group, index) => {
  console.log(`  组 ${index + 1}：${group.sentences.length} 篇文章`);
});

console.log("\n❓ FAQ分组（宽松相似性）：");
const faqGroups = faqGrouper.groupSentences(faqQuestions);
faqGroups.forEach((group, index) => {
  console.log(`  组 ${index + 1}：${group.sentences.length} 个问题`);
});

// 示例3：错误处理和边缘情况
console.log("\n\n🛡️  示例3：错误处理和边缘情况");

const robustGrouper = new SentenceGrouper({
  similarity_threshold: 0.3,
  enableCache: true,
});

// 测试各种边缘情况
const edgeCases = [
  [], // 空数组
  [""], // 空字符串
  ["单个句子。"], // 单个句子
  ["A", "B", "C"], // 非常短的句子
  ["   空白   ", "\t\t制表符\t\t"], // 空白字符处理
  ["相同句子。", "相同句子。"], // 重复
];

edgeCases.forEach((testCase, index) => {
  try {
    console.log(`\n🧪 测试用例 ${index + 1}：${JSON.stringify(testCase)}`);
    const result = robustGrouper.groupSentences(testCase);
    console.log(`  ✅ 结果：${result.length} 个组`);
  } catch (error) {
    console.log(`  ❌ 错误：${error.message}`);
  }
});

// 示例4：内存监控和清理
console.log("\n\n💾 示例4：内存管理");

const memoryGrouper = new SentenceGrouper({
  enableCache: true,
  enableMemoryPool: true,
  maxCacheSize: 20,
});

// 处理多个批次以演示内存管理
const batches = [
  generateLargeDataset(30),
  generateLargeDataset(30),
  generateLargeDataset(30),
];

console.log("🔄 处理多个批次...");
batches.forEach((batch, index) => {
  console.log(`\n批次 ${index + 1}：`);
  const groups = memoryGrouper.groupSentences(batch);
  const memoryUsage = memoryGrouper.getMemoryUsage();
  console.log(`  组：${groups.length}，内存：${memoryUsage.totalMB}MB`);
});

// 检查缓存统计
const finalCacheStats = memoryGrouper.getCacheStats();
console.log(`\n📊 最终缓存统计：`);
console.log(`  总操作：${finalCacheStats.hits + finalCacheStats.misses}`);
console.log(`  命中率：${finalCacheStats.hitRate}`);
console.log(`  缓存大小：${finalCacheStats.caches.tokens.size} 项`);

// 清理资源
console.log("\n🧹 清理资源...");
memoryGrouper.cleanup();
const cleanedStats = memoryGrouper.getCacheStats();
console.log(`  清理后缓存：${cleanedStats.caches.tokens.size} 项`);

// 示例5：基准测试和比较
console.log("\n\n⏱️  示例5：性能基准测试");

const benchmarkSentences = generateLargeDataset(80);

// 基准测试不同配置
const configs = [
  { name: "基础", config: {} },
  { name: "缓存", config: { enableCache: true } },
  {
    name: "优化",
    config: {
      enableCache: true,
      enableSparseMatrix: true,
      enableBatching: true,
    },
  },
];

console.log("🏁 运行基准测试...");
configs.forEach(({ name, config }) => {
  const grouper = new SentenceGrouper(config);
  const benchmark = grouper.benchmark(benchmarkSentences);

  console.log(`\n${name}配置：`);
  console.log(`  优化时间：${benchmark.withOptimizations.timeMs}ms`);
  console.log(`  未优化时间：${benchmark.withoutOptimizations.timeMs}ms`);
  console.log(`  改进：${benchmark.improvements.timeReduction}`);
  console.log(`  内存策略：${benchmark.improvements.memoryReduction}`);
});

console.log("\n✅ 高级示例成功完成！");
console.log("\n💡 关键要点：");
console.log("  • 对超过100句的数据集使用优化");
console.log("  • 根据您的用例配置阈值");
console.log("  • 在生产中优雅地处理边缘情况");
console.log("  • 监控长期运行应用程序的内存使用");
console.log("  • 为您的数据基准测试不同配置");
