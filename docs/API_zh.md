# API 文档

本文档提供句子语义分组库的详细 API 文档。

## 目录

- [SentenceGrouper](#sentencegrouper)
- [配置](#配置)
- [数据类型](#数据类型)
- [错误处理](#错误处理)
- [工具类](#工具类)

## SentenceGrouper

用于按语义相似性对句子进行分组的主类。

### 构造函数

```javascript
new SentenceGrouper(config?)
```

使用可选配置创建新的 SentenceGrouper 实例。

**参数：**

- `config` (SentenceGrouperConfig, 可选)：配置选项

**示例：**

```javascript
const grouper = new SentenceGrouper({
  similarity_threshold: 0.3,
  enableCache: true,
});
```

### 核心方法

#### groupSentences(sentences)

按语义相似性对句子数组进行分组。

**参数：**

- `sentences` (string[])：要分组的句子数组

**返回：**

- `Group[]`：分组句子数组

**抛出：**

- `InvalidInputError`：如果输入不是有效的字符串数组
- `ProcessingError`：如果处理失败

**示例：**

```javascript
const sentences = ["猫在睡觉。", "一只猫在休息。", "狗在叫。"];

const groups = grouper.groupSentences(sentences);
```

#### getVocabulary(sentences)

在文本处理后从句子中提取词汇。

**参数：**

- `sentences` (string[])：句子数组

**返回：**

- `string[]`：排序的唯一词汇项数组

**示例：**

```javascript
const vocabulary = grouper.getVocabulary(sentences);
console.log(vocabulary); // ['猫', '狗', '休息', '睡觉', ...]
```

### 性能方法

#### getPerformanceStats()

返回全面的性能统计。

**返回：**

- `PerformanceStats`：性能统计对象

**示例：**

```javascript
const stats = grouper.getPerformanceStats();
console.log(`缓存命中率: ${stats.cache.hitRate}`);
console.log(`内存使用: ${stats.memory.totalMB}MB`);
```

#### estimateMemoryUsage(sentences)

估算处理给定句子的内存使用量。

**参数：**

- `sentences` (string[])：要分析的句子数组

**返回：**

- `MemoryEstimate`：带建议的内存使用估算

**示例：**

```javascript
const estimate = grouper.estimateMemoryUsage(sentences);
console.log(`估算内存: ${estimate.totalMemoryMB}MB`);
console.log(`建议稀疏矩阵: ${estimate.recommendSparse}`);
```

#### benchmark(sentences)

对有无优化的性能进行基准测试。

**参数：**

- `sentences` (string[])：要基准测试的句子数组

**返回：**

- `BenchmarkResult`：详细的基准测试结果

**示例：**

```javascript
const benchmark = grouper.benchmark(sentences);
console.log(`优化版: ${benchmark.withOptimizations.timeMs}ms`);
console.log(`未优化版: ${benchmark.withoutOptimizations.timeMs}ms`);
```

### 配置方法

#### setLanguage(language)

设置文本处理的语言。

**参数：**

- `language` (string)：语言代码 ('auto', 'en')

**抛出：**

- `ConfigurationError`：如果语言无效

**示例：**

```javascript
grouper.setLanguage("en");
```

#### setSimilarityThreshold(threshold)

设置分组的相似度阈值。

**参数：**

- `threshold` (number)：相似度阈值 (0-1)

**抛出：**

- `ConfigurationError`：如果阈值超出范围

**示例：**

```javascript
grouper.setSimilarityThreshold(0.25);
```

#### setMinGroupSize(size)

设置每组的最小句子数。

**参数：**

- `size` (number)：最小组大小 (≥ 1)

**抛出：**

- `ConfigurationError`：如果大小无效

#### setMaxGroupSize(size)

设置每组的最大句子数。

**参数：**

- `size` (number)：最大组大小 (≥ min_group_size)

**抛出：**

- `ConfigurationError`：如果大小无效

#### setPreserveOrder(preserve)

设置是否在组内保持原始句子顺序。

**参数：**

- `preserve` (boolean)：是否保持顺序

#### getConfiguration()

返回当前配置。

**返回：**

- `SentenceGrouperConfig`：当前配置对象

#### resetConfiguration()

将配置重置为默认值。

### 缓存管理

#### getCacheStats()

返回缓存统计。

**返回：**

- `CacheStats`：缓存性能统计

**示例：**

```javascript
const stats = grouper.getCacheStats();
console.log(`命中: ${stats.hits}, 未命中: ${stats.misses}`);
```

#### getMemoryUsage()

返回当前内存使用。

**返回：**

- `MemoryUsage`：内存使用统计

#### clearCache()

清除所有缓存。

#### cleanup()

清理资源并清除缓存。处理完成后调用此方法。

## 配置

### SentenceGrouperConfig

SentenceGrouper 的配置对象。

```javascript
{
  similarity_threshold: 0.3,     // 相似度阈值 (0-1)
  language: 'auto',              // 语言 ('auto', 'en')
  min_group_size: 1,             // 每组最小句子数
  max_group_size: Infinity,      // 每组最大句子数
  preserve_order: true,          // 保持句子顺序
  enableCache: true,             // 启用缓存
  enableSparseMatrix: false,     // 使用稀疏矩阵
  enableBatching: false,         // 批处理
  enableMemoryPool: false,       // 使用内存池
  maxCacheSize: 100,             // 最大缓存项数
  maxMemoryMB: 100,              // 内存限制（MB）
  batchSize: 50,                 // 每批句子数
  memoryThresholdMB: 10          // 优化的内存阈值
}
```

### 配置指南

#### similarity_threshold

控制句子需要多相似才能分组在一起：

- `0.1-0.2`：非常宽松的分组（广泛类别）
- `0.3-0.4`：适度分组（默认范围）
- `0.5-0.7`：严格分组（非常相似的句子）
- `0.8-1.0`：非常严格的分组（几乎相同）

#### 性能选项

- `enableCache`：对于重复处理总是推荐
- `enableSparseMatrix`：用于超过 100 句的数据集
- `enableBatching`：用于内存受限的环境
- `enableMemoryPool`：用于高频处理

## 数据类型

### Group

表示一组语义相似的句子。

```javascript
{
  id: number,                    // 唯一组标识符
  sentences: Sentence[],         // 组中的句子数组
  similarity_score: number       // 组内平均相似度 (0-1)
}
```

### Sentence

表示带有元数据的处理句子。

```javascript
{
  id: number,                    // 唯一句子标识符
  text: string,                  // 原始句子文本
  tokens: string[],              // 处理后的词元
  vector: number[],              // TF-IDF向量表示
  language: string               // 检测到/指定的语言
}
```

### PerformanceStats

性能统计对象。

```javascript
{
  cache: {
    hits: number,                // 缓存命中
    misses: number,              // 缓存未命中
    evictions: number,           // 缓存驱逐
    hitRate: string,             // 命中率百分比
    caches: {                    // 各个缓存统计
      tokens: CacheInfo,
      vectors: CacheInfo,
      similarity: CacheInfo
    }
  },
  memory: {
    tokenCacheKB: string,        // 词元缓存内存
    vectorCacheKB: string,       // 向量缓存内存
    similarityCacheKB: string,   // 相似度缓存内存
    totalMB: string,             // 总内存使用
    withinLimit: boolean         // 是否在配置限制内
  },
  optimizer: {
    optimizationsApplied: number, // 应用的优化数量
    memoryReduced: number,        // 减少的内存（字节）
    processingTimeReduced: number // 减少的时间（毫秒）
  }
}
```

### MemoryEstimate

数据集的内存使用估算。

```javascript
{
  vectorMemoryMB: string,        // 估算向量内存
  matrixMemoryMB: string,        // 估算矩阵内存
  totalMemoryMB: string,         // 总估算内存
  recommendSparse: boolean,      // 建议稀疏矩阵
  recommendBatching: boolean     // 建议批处理
}
```

### BenchmarkResult

比较优化与未优化性能的基准测试结果。

```javascript
{
  inputSize: number,             // 测试的句子数
  withOptimizations: {
    timeMs: number,              // 优化处理时间
    memoryEstimate: MemoryEstimate,
    cacheStats: CacheStats
  },
  withoutOptimizations: {
    timeMs: number,              // 未优化处理时间
    memoryEstimate: MemoryEstimate
  },
  improvements: {
    timeReduction: string,       // 时间改进百分比
    memoryReduction: string      // 内存优化描述
  }
}
```

## 错误处理

### 错误类型

#### SentenceGroupingError

所有库错误的基础错误类。

```javascript
class SentenceGroupingError extends Error {
  constructor(message, context) {
    super(message);
    this.name = "SentenceGroupingError";
    this.context = context;
  }
}
```

#### InvalidInputError

输入验证失败时抛出。

```javascript
try {
  grouper.groupSentences(null);
} catch (error) {
  if (error instanceof InvalidInputError) {
    console.error("无效输入:", error.message);
  }
}
```

#### ConfigurationError

配置无效时抛出。

```javascript
try {
  new SentenceGrouper({ similarity_threshold: 1.5 });
} catch (error) {
  if (error instanceof ConfigurationError) {
    console.error("配置错误:", error.message);
  }
}
```

#### ProcessingError

处理失败时抛出。

```javascript
try {
  grouper.groupSentences(sentences);
} catch (error) {
  if (error instanceof ProcessingError) {
    console.error("处理失败:", error.message);
    console.error("上下文:", error.context);
  }
}
```

### 错误上下文

所有错误都包含用于调试的上下文信息：

```javascript
{
  operation: string,             // 失败的操作
  input: any,                    // 导致错误的输入
  config: object,                // 错误时的配置
  timestamp: string              // 错误发生时间
}
```

## 工具类

### TextProcessor

处理文本预处理和分词。

```javascript
import { TextProcessor } from "sentence-semantic-grouping";

const processor = new TextProcessor();
const tokens = processor.processText("你好世界！", "en");
```

### VectorBuilder

处理 TF-IDF 向量化和相似度计算。

```javascript
import { VectorBuilder } from "sentence-semantic-grouping";

const builder = new VectorBuilder();
const vectors = builder.buildTfIdfVectors(tokenizedSentences);
```

### ClusteringEngine

基于相似度处理句子聚类。

```javascript
import { ClusteringEngine } from "sentence-semantic-grouping";

const engine = new ClusteringEngine();
const clusters = engine.cluster(sentences, similarityMatrix, threshold);
```

### CacheManager

管理性能优化的缓存。

```javascript
import { CacheManager } from "sentence-semantic-grouping";

const cache = new CacheManager({ maxSize: 100 });
```

### PerformanceOptimizer

为大数据集提供性能优化。

```javascript
import { PerformanceOptimizer } from "sentence-semantic-grouping";

const optimizer = new PerformanceOptimizer({
  enableSparseMatrix: true,
  enableBatching: true,
});
```

## 高级用法

### 自定义文本处理

您可以使用自定义文本处理扩展库：

```javascript
import { TextProcessor } from "sentence-semantic-grouping";

class CustomTextProcessor extends TextProcessor {
  preprocess(text, language) {
    // 自定义预处理逻辑
    return super.preprocess(text, language);
  }
}

// 与SentenceGrouper一起使用
const grouper = new SentenceGrouper();
grouper.textProcessor = new CustomTextProcessor();
```

### 性能监控

在生产中监控性能：

```javascript
const grouper = new SentenceGrouper({ enableCache: true });

// 处理句子
const groups = grouper.groupSentences(sentences);

// 检查性能
const stats = grouper.getPerformanceStats();

if (parseFloat(stats.cache.hitRate) < 50) {
  console.warn("缓存命中率低，考虑调整缓存大小");
}

if (parseFloat(stats.memory.totalMB) > 100) {
  console.warn("内存使用高，考虑启用优化");
}
```

### 批处理

批量处理大数据集：

```javascript
const grouper = new SentenceGrouper({
  enableBatching: true,
  batchSize: 50,
});

const largeSentences = getLargeSentenceArray();
const groups = grouper.groupSentences(largeSentences);

// 处理期间监控内存
const memoryUsage = grouper.getMemoryUsage();
console.log(`内存使用: ${memoryUsage.totalMB}MB`);
```

这完成了 API 文档。更多示例和用例，请参阅主 README.md 文件。
