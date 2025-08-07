# 句子语义分组库

一个基于 TF-IDF 向量化和余弦相似度聚类的 JavaScript 库，用于按语义相似性对句子进行分组。无需大型语言模型！

[![npm version](https://badge.fury.io/js/sentence-semantic-grouping.svg)](https://badge.fury.io/js/sentence-semantic-grouping)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js CI](https://github.com/your-username/sentence-semantic-grouping/workflows/Node.js%20CI/badge.svg)](https://github.com/your-username/sentence-semantic-grouping/actions)

## 特性

- 🚀 **快速轻量**：无需依赖大型语言模型
- 🎯 **语义分组**：基于 TF-IDF 和余弦相似度的语义相似性分组
- ⚡ **性能优化**：内置缓存、稀疏矩阵支持和批处理
- 🛡️ **健壮的错误处理**：全面的输入验证和错误恢复
- 📊 **性能监控**：内置基准测试和内存使用跟踪
- 🔧 **高度可配置**：可自定义相似度阈值、组大小和优化设置
- 📝 **TypeScript 支持**：完整的 JSDoc 类型定义，提供更好的 IDE 支持

## 安装

```bash
npm install sentence-semantic-grouping
```

## 快速开始

```javascript
import { SentenceGrouper } from "sentence-semantic-grouping";

const grouper = new SentenceGrouper();

const sentences = [
  "人工智能正在改变技术。",
  "机器学习算法随着数据改进。",
  "今天天气很好。",
  "外面阳光明媚，很温暖。",
];

const groups = grouper.groupSentences(sentences);

console.log(groups);
// 输出：包含语义相似句子的分组数组
```

## API 参考

### SentenceGrouper

用于按语义相似性对句子进行分组的主类。

#### 构造函数

```javascript
new SentenceGrouper(config);
```

**参数：**

- `config` (Object, 可选)：配置选项

**配置选项：**

- `similarity_threshold` (number, 默认: 0.3)：分组的最小相似度分数 (0-1)
- `language` (string, 默认: 'auto')：文本处理语言 ('auto', 'en')
- `min_group_size` (number, 默认: 1)：每组最小句子数
- `max_group_size` (number, 默认: Infinity)：每组最大句子数
- `preserve_order` (boolean, 默认: true)：保持原始句子顺序
- `enableCache` (boolean, 默认: true)：启用缓存以提高性能
- `enableSparseMatrix` (boolean, 默认: false)：对大数据集使用稀疏矩阵
- `enableBatching` (boolean, 默认: false)：批处理以提高内存效率
- `maxCacheSize` (number, 默认: 100)：最大缓存项数
- `maxMemoryMB` (number, 默认: 100)：内存使用限制（MB）

#### 方法

##### groupSentences(sentences)

按语义相似性对句子数组进行分组。

**参数：**

- `sentences` (string[])：要分组的句子数组

**返回：**

- `Group[]`：分组句子数组

**示例：**

```javascript
const grouper = new SentenceGrouper({
  similarity_threshold: 0.2,
  preserve_order: true,
});

const sentences = ["猫在睡觉。", "一只猫在休息。", "狗在叫。", "狗发出噪音。"];

const groups = grouper.groupSentences(sentences);
```

##### getVocabulary(sentences)

从句子中提取词汇。

**参数：**

- `sentences` (string[])：句子数组

**返回：**

- `string[]`：唯一词汇项数组

##### getPerformanceStats()

返回包括缓存命中率和内存使用的性能统计。

**返回：**

- `PerformanceStats`：性能统计对象

##### estimateMemoryUsage(sentences)

估算处理给定句子的内存使用量。

**参数：**

- `sentences` (string[])：要分析的句子数组

**返回：**

- `MemoryEstimate`：内存使用估算

##### benchmark(sentences)

对有无优化的性能进行基准测试。

**参数：**

- `sentences` (string[])：要基准测试的句子数组

**返回：**

- `BenchmarkResult`：基准测试结果

##### 配置方法

- `setLanguage(language)`：设置语言偏好
- `setSimilarityThreshold(threshold)`：设置相似度阈值
- `setMinGroupSize(size)`：设置最小组大小
- `setMaxGroupSize(size)`：设置最大组大小
- `setPreserveOrder(preserve)`：设置顺序保持
- `getConfiguration()`：获取当前配置
- `resetConfiguration()`：重置为默认配置

##### 缓存管理

- `getCacheStats()`：获取缓存统计
- `getMemoryUsage()`：获取当前内存使用
- `clearCache()`：清除所有缓存
- `cleanup()`：清理资源

## 数据结构

### Group

表示一组语义相似的句子。

```javascript
{
  id: 0,                    // 唯一组标识符
  sentences: [              // 此组中的句子数组
    {
      id: 0,                // 句子标识符
      text: "原始文本",      // 原始句子文本
      tokens: ["词元1"],     // 处理后的词元
      vector: [0.1, 0.2],   // TF-IDF向量
      language: "en"        // 检测到的语言
    }
  ],
  similarity_score: 0.85    // 组内平均相似度
}
```

## 使用示例

### 基础用法

```javascript
import { SentenceGrouper } from "sentence-semantic-grouping";

const grouper = new SentenceGrouper();

const sentences = [
  "今天股市上涨。",
  "科技股表现良好。",
  "天气预报预测有雨。",
  "明天将是阴天和潮湿的。",
];

const groups = grouper.groupSentences(sentences);

groups.forEach((group, index) => {
  console.log(`组 ${index + 1}:`);
  group.sentences.forEach((sentence) => {
    console.log(`  • ${sentence.text}`);
  });
});
```

### 高级配置

```javascript
const grouper = new SentenceGrouper({
  similarity_threshold: 0.25, // 更低的阈值以获得更多分组
  min_group_size: 2, // 每组至少需要2个句子
  max_group_size: 5, // 限制组大小
  enableCache: true, // 启用缓存
  enableSparseMatrix: true, // 对效率使用稀疏矩阵
  preserve_order: true, // 保持原始顺序
});
```

### 大数据集的性能优化

```javascript
const optimizedGrouper = new SentenceGrouper({
  enableCache: true,
  enableSparseMatrix: true, // 对大数据集内存高效
  enableBatching: true, // 批处理
  enableMemoryPool: true, // 重用对象
  batchSize: 50, // 一次处理50个句子
  maxMemoryMB: 100, // 限制内存使用
  memoryThresholdMB: 50, // 在50MB时触发优化
});

// 处理大数据集
const largeDataset = generateLargeDataset(500);
const groups = optimizedGrouper.groupSentences(largeDataset);

// 监控性能
const stats = optimizedGrouper.getPerformanceStats();
console.log(`缓存命中率: ${stats.cache.hitRate}`);
console.log(`内存使用: ${stats.memory.totalMB}MB`);
```

### 错误处理

```javascript
import {
  SentenceGrouper,
  InvalidInputError,
  ConfigurationError,
} from "sentence-semantic-grouping";

try {
  const grouper = new SentenceGrouper({
    similarity_threshold: 1.5, // 无效阈值
  });
} catch (error) {
  if (error instanceof ConfigurationError) {
    console.error("配置错误:", error.message);
  }
}

try {
  const grouper = new SentenceGrouper();
  const groups = grouper.groupSentences(null); // 无效输入
} catch (error) {
  if (error instanceof InvalidInputError) {
    console.error("输入错误:", error.message);
  }
}
```

### 内存管理

```javascript
const grouper = new SentenceGrouper({
  enableCache: true,
  maxCacheSize: 50,
});

// 处理多个批次
const batches = [batch1, batch2, batch3];

batches.forEach((batch, index) => {
  const groups = grouper.groupSentences(batch);

  // 监控内存使用
  const memoryUsage = grouper.getMemoryUsage();
  console.log(`批次 ${index + 1} 内存: ${memoryUsage.totalMB}MB`);

  // 如需要清除缓存
  if (parseFloat(memoryUsage.totalMB) > 50) {
    grouper.clearCache();
  }
});

// 完成后清理
grouper.cleanup();
```

### 基准测试

```javascript
const grouper = new SentenceGrouper({
  enableCache: true,
  enableSparseMatrix: true,
});

const testSentences = generateTestData(100);
const benchmark = grouper.benchmark(testSentences);

console.log("基准测试结果:");
console.log(`优化版: ${benchmark.withOptimizations.timeMs}ms`);
console.log(`未优化版: ${benchmark.withoutOptimizations.timeMs}ms`);
console.log(`改进: ${benchmark.improvements.timeReduction}`);
```

## 性能指南

### 数据集大小建议

- **小数据集 (< 50 句)**：使用默认设置
- **中等数据集 (50-200 句)**：启用缓存
- **大数据集 (200+句)**：启用稀疏矩阵和批处理

```javascript
// 小数据集
const smallGrouper = new SentenceGrouper();

// 中等数据集
const mediumGrouper = new SentenceGrouper({
  enableCache: true,
});

// 大数据集
const largeGrouper = new SentenceGrouper({
  enableCache: true,
  enableSparseMatrix: true,
  enableBatching: true,
  batchSize: 50,
});
```

### 内存优化

监控内存使用并相应调整设置：

```javascript
const grouper = new SentenceGrouper();

// 处理前检查内存估算
const estimate = grouper.estimateMemoryUsage(sentences);
console.log(`估算内存: ${estimate.totalMemoryMB}MB`);

if (estimate.recommendSparse) {
  grouper.config.enableSparseMatrix = true;
}

if (estimate.recommendBatching) {
  grouper.config.enableBatching = true;
}
```

## 使用场景

### 内容组织

对相似的文章、博客文章或文档进行分组：

```javascript
const contentGrouper = new SentenceGrouper({
  similarity_threshold: 0.3,
  min_group_size: 2,
});

const articles = [
  "医疗诊断中的新AI突破",
  "机器学习改善医疗保健结果",
  "股市达到新高",
  "科技板块引领市场涨幅",
];

const groups = contentGrouper.groupSentences(articles);
```

### FAQ 组织

对相似问题进行分组以更好地组织 FAQ：

```javascript
const faqGrouper = new SentenceGrouper({
  similarity_threshold: 0.2, // 更低阈值以获得更广泛的分组
  preserve_order: false, // 按相似性分组，而非顺序
});

const questions = [
  "如何重置我的密码？",
  "密码重置流程是什么？",
  "如何更改我的账户设置？",
  "在哪里更新我的个人资料？",
];

const groupedFAQs = faqGrouper.groupSentences(questions);
```

### 搜索结果聚类

对相似的搜索结果进行分组：

```javascript
const searchGrouper = new SentenceGrouper({
  similarity_threshold: 0.25,
  max_group_size: 5, // 限制组大小以便显示
});

const searchResults = getSearchResults(query);
const clusteredResults = searchGrouper.groupSentences(searchResults);
```

## 浏览器支持

此库专为 Node.js 环境设计。对于浏览器使用，您需要一个能处理 ES 模块的打包工具，如 Webpack 或 Rollup。

## 性能基准

在现代硬件上的典型性能：

- **100 句**：~2-5ms 处理时间
- **500 句**：~15-30ms 处理时间
- **1000 句**：~50-100ms 处理时间

内存使用大约按相似度矩阵的 O(n²)缩放，但稀疏矩阵优化显著减少了大数据集的内存使用。

## 贡献

欢迎贡献！请阅读我们的[贡献指南](CONTRIBUTING.md)了解行为准则和提交拉取请求的流程详情。

## 许可证

此项目采用 MIT 许可证 - 详情请参阅[LICENSE](LICENSE)文件。

## 更新日志

查看[CHANGELOG.md](CHANGELOG.md)了解更改列表和版本历史。

## 支持

- 📖 [文档](https://github.com/your-username/sentence-semantic-grouping/wiki)
- 🐛 [问题跟踪器](https://github.com/your-username/sentence-semantic-grouping/issues)
- 💬 [讨论](https://github.com/your-username/sentence-semantic-grouping/discussions)

## 相关项目

- [Natural](https://github.com/NaturalNode/natural) - JavaScript 中的自然语言处理
- [compromise](https://github.com/spencermountain/compromise) - 自然语言理解
- [ml-matrix](https://github.com/mljs/matrix) - 机器学习的矩阵操作

---

由句子语义分组团队用 ❤️ 制作
