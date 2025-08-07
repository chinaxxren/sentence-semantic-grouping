# 故障排除指南

本指南帮助您解决使用句子语义分组库时的常见问题。

## 目录

- [安装问题](#安装问题)
- [配置问题](#配置问题)
- [性能问题](#性能问题)
- [内存问题](#内存问题)
- [分组质量问题](#分组质量问题)
- [错误消息](#错误消息)
- [调试技巧](#调试技巧)

## 安装问题

### 模块未找到错误

**问题：**

```
Error [ERR_MODULE_NOT_FOUND]: Cannot find module 'sentence-semantic-grouping'
```

**解决方案：**

1. 确保包已安装：

   ```bash
   npm install sentence-semantic-grouping
   ```

2. 检查您的导入语句：

   ```javascript
   // 正确
   import { SentenceGrouper } from "sentence-semantic-grouping";

   // 也正确
   const { SentenceGrouper } = require("sentence-semantic-grouping");
   ```

3. 验证您的 Node.js 版本（需要 Node.js 16+）：
   ```bash
   node --version
   ```

### ES 模块问题

**问题：**

```
SyntaxError: Cannot use import statement outside a module
```

**解决方案：**

1. 在 package.json 中添加`"type": "module"`：

   ```json
   {
     "type": "module"
   }
   ```

2. 或使用 CommonJS require：

   ```javascript
   const { SentenceGrouper } = require("sentence-semantic-grouping");
   ```

3. 或使用.mjs 文件扩展名：
   ```bash
   mv script.js script.mjs
   ```

## 配置问题

### 无效相似度阈值

**问题：**

```
ConfigurationError: similarity_threshold must be between 0 and 1
```

**解决方案：**
确保相似度阈值在有效范围内：

```javascript
// 正确
const grouper = new SentenceGrouper({
  similarity_threshold: 0.3, // 有效：0 ≤ threshold ≤ 1
});

// 错误
const grouper = new SentenceGrouper({
  similarity_threshold: 1.5, // 无效：> 1
});
```

### 无效组大小配置

**问题：**

```
ConfigurationError: min_group_size must be greater than 0
```

**解决方案：**
确保组大小有效：

```javascript
// 正确
const grouper = new SentenceGrouper({
  min_group_size: 1,
  max_group_size: 10,
});

// 错误
const grouper = new SentenceGrouper({
  min_group_size: 0, // 必须 ≥ 1
  max_group_size: 0.5, // 必须 ≥ min_group_size
});
```

### 语言配置问题

**问题：**

```
ConfigurationError: Unsupported language: 'xyz'
```

**解决方案：**
使用支持的语言代码：

```javascript
// 支持的语言
const grouper = new SentenceGrouper({
  language: "auto", // 自动检测（推荐）
});

const grouper = new SentenceGrouper({
  language: "en", // 英语
});
```

## 性能问题

### 处理缓慢

**问题：** 对于您的数据集大小，处理时间过长。

**诊断：**

```javascript
const grouper = new SentenceGrouper();
const sentences = getLargeSentenceArray();

// 基准测试以识别瓶颈
const benchmark = grouper.benchmark(sentences);
console.log("处理时间:", benchmark.withOptimizations.timeMs);
```

**解决方案：**

1. **为重复处理启用缓存：**

   ```javascript
   const grouper = new SentenceGrouper({
     enableCache: true,
     maxCacheSize: 200, // 增加缓存大小
   });
   ```

2. **对大数据集使用稀疏矩阵：**

   ```javascript
   const grouper = new SentenceGrouper({
     enableSparseMatrix: true, // 对于超过100句的数据集
   });
   ```

3. **对非常大的数据集启用批处理：**

   ```javascript
   const grouper = new SentenceGrouper({
     enableBatching: true,
     batchSize: 50, // 一次处理50个句子
   });
   ```

4. **组合优化：**
   ```javascript
   const grouper = new SentenceGrouper({
     enableCache: true,
     enableSparseMatrix: true,
     enableBatching: true,
     enableMemoryPool: true,
   });
   ```

### 低缓存命中率

**问题：** 缓存命中率低于 30%。

**诊断：**

```javascript
const stats = grouper.getCacheStats();
console.log(`缓存命中率: ${stats.hitRate}`);
```

**解决方案：**

1. **增加缓存大小：**

   ```javascript
   const grouper = new SentenceGrouper({
     maxCacheSize: 500, // 从默认100增加
   });
   ```

2. **将相似内容一起处理：**

   ```javascript
   // 将相似句子分批处理
   const batch1 = technicalSentences;
   const batch2 = businessSentences;

   grouper.groupSentences(batch1);
   grouper.groupSentences(batch2);
   ```

3. **定期清除缓存：**
   ```javascript
   // 处理不同类型内容后清除缓存
   grouper.groupSentences(batch1);
   grouper.clearCache();
   grouper.groupSentences(batch2);
   ```

## 内存问题

### 内存不足错误

**问题：**

```
JavaScript heap out of memory
```

**诊断：**

```javascript
const estimate = grouper.estimateMemoryUsage(sentences);
console.log(`估算内存: ${estimate.totalMemoryMB}MB`);
console.log(`建议稀疏矩阵: ${estimate.recommendSparse}`);
```

**解决方案：**

1. **启用内存优化：**

   ```javascript
   const grouper = new SentenceGrouper({
     enableSparseMatrix: true,
     enableBatching: true,
     maxMemoryMB: 500, // 设置内存限制
     batchSize: 25, // 更小的批次
   });
   ```

2. **分小块处理：**

   ```javascript
   const chunkSize = 100;
   const allGroups = [];

   for (let i = 0; i < sentences.length; i += chunkSize) {
     const chunk = sentences.slice(i, i + chunkSize);
     const groups = grouper.groupSentences(chunk);
     allGroups.push(...groups);

     // 在块之间清除缓存
     grouper.clearCache();
   }
   ```

3. **监控内存使用：**
   ```javascript
   const memoryUsage = grouper.getMemoryUsage();
   if (parseFloat(memoryUsage.totalMB) > 100) {
     grouper.clearCache();
   }
   ```

### 内存泄漏

**问题：** 内存使用随时间持续增加。

**解决方案：**

1. **清理资源：**

   ```javascript
   // 完成后始终清理
   const grouper = new SentenceGrouper();

   // 处理数据
   const groups = grouper.groupSentences(sentences);

   // 清理
   grouper.cleanup();
   ```

2. **定期清除缓存：**

   ```javascript
   let processedBatches = 0;

   batches.forEach((batch) => {
     grouper.groupSentences(batch);
     processedBatches++;

     // 每10批清除缓存
     if (processedBatches % 10 === 0) {
       grouper.clearCache();
     }
   });
   ```

3. **使用内存池：**
   ```javascript
   const grouper = new SentenceGrouper({
     enableMemoryPool: true, // 重用对象
   });
   ```

## 分组质量问题

### 组太多（分组不足）

**问题：** 应该分组在一起的句子在不同的组中。

**解决方案：**

1. **降低相似度阈值：**

   ```javascript
   const grouper = new SentenceGrouper({
     similarity_threshold: 0.2, // 从默认0.3降低
   });
   ```

2. **检查句子预处理：**

   ```javascript
   const vocabulary = grouper.getVocabulary(sentences);
   console.log("词汇:", vocabulary);

   // 查找问题如：
   // - 太多唯一词汇
   // - 分词不良
   // - 语言检测问题
   ```

3. **调整组大小约束：**
   ```javascript
   const grouper = new SentenceGrouper({
     min_group_size: 1, // 允许单句组
     max_group_size: 20, // 允许更大的组
   });
   ```

### 组太少（过度分组）

**问题：** 不相似的句子被分组在一起。

**解决方案：**

1. **提高相似度阈值：**

   ```javascript
   const grouper = new SentenceGrouper({
     similarity_threshold: 0.5, // 从默认0.3提高
   });
   ```

2. **设置更严格的组大小限制：**

   ```javascript
   const grouper = new SentenceGrouper({
     min_group_size: 2, // 至少需要2个句子
     max_group_size: 5, // 限制组大小
   });
   ```

3. **分析相似度分数：**

   ```javascript
   const groups = grouper.groupSentences(sentences);

   groups.forEach((group, index) => {
     console.log(`组 ${index + 1} 相似度: ${group.similarity_score}`);
     if (group.similarity_score < 0.3) {
       console.warn("检测到低相似度组");
     }
   });
   ```

### 不一致的分组

**问题：** 相似的运行产生不同的结果。

**解决方案：**

1. **禁用顺序随机化：**

   ```javascript
   const grouper = new SentenceGrouper({
     preserve_order: true, // 保持一致的排序
   });
   ```

2. **在运行之间清除缓存：**

   ```javascript
   grouper.clearCache();
   const groups1 = grouper.groupSentences(sentences);

   grouper.clearCache();
   const groups2 = grouper.groupSentences(sentences);
   ```

3. **使用一致的配置：**

   ```javascript
   // 保存配置以供重用
   const config = {
     similarity_threshold: 0.3,
     preserve_order: true,
     enableCache: false, // 禁用以获得一致结果
   };

   const grouper = new SentenceGrouper(config);
   ```

## 错误消息

### InvalidInputError

**错误：** `InvalidInputError: Input must be an array of strings`

**原因和解决方案：**

1. **空或未定义输入：**

   ```javascript
   // 错误
   grouper.groupSentences(null);

   // 正确
   grouper.groupSentences([]);
   ```

2. **非数组输入：**

   ```javascript
   // 错误
   grouper.groupSentences("单个字符串");

   // 正确
   grouper.groupSentences(["单个字符串"]);
   ```

3. **包含非字符串元素的数组：**

   ```javascript
   // 错误
   grouper.groupSentences(["文本", 123, null]);

   // 正确
   grouper.groupSentences(["文本", "123", "其他文本"]);
   ```

### ProcessingError

**错误：** `ProcessingError: Text processing failed`

**解决方案：**

1. **检查输入文本编码：**

   ```javascript
   // 确保正确的UTF-8编码
   const sentences = textArray.map(
     (text) => text.normalize("NFC") // 标准化Unicode
   );
   ```

2. **处理特殊字符：**

   ```javascript
   // 如有必要清理输入
   const cleanSentences = sentences.map(
     (text) => text.replace(/[^\w\s\.\!\?]/g, " ") // 移除特殊字符
   );
   ```

3. **检查句子长度：**
   ```javascript
   // 过滤掉极长的句子
   const validSentences = sentences.filter(
     (text) => text.length > 0 && text.length < 10000
   );
   ```

## 调试技巧

### 启用调试日志

```javascript
// 处理期间监控性能
const grouper = new SentenceGrouper({ enableCache: true });

console.log("开始处理...");
const start = Date.now();

const groups = grouper.groupSentences(sentences);

const processingTime = Date.now() - start;
console.log(`处理在${processingTime}ms内完成`);

// 检查性能统计
const stats = grouper.getPerformanceStats();
console.log("性能统计:", {
  cacheHitRate: stats.cache.hitRate,
  memoryUsage: stats.memory.totalMB,
  optimizations: stats.optimizer.optimizationsApplied,
});
```

### 分析中间结果

```javascript
// 检查词汇提取
const vocabulary = grouper.getVocabulary(sentences);
console.log(`词汇大小: ${vocabulary.length}`);
console.log("样本词汇:", vocabulary.slice(0, 10));

// 检查内存估算
const estimate = grouper.estimateMemoryUsage(sentences);
console.log("内存估算:", estimate);

// 基准测试不同配置
const configs = [
  { name: "默认", config: {} },
  { name: "优化", config: { enableCache: true, enableSparseMatrix: true } },
];

configs.forEach(({ name, config }) => {
  const testGrouper = new SentenceGrouper(config);
  const benchmark = testGrouper.benchmark(sentences.slice(0, 50));
  console.log(`${name}: ${benchmark.withOptimizations.timeMs}ms`);
});
```

### 使用样本数据测试

```javascript
// 使用已知数据测试以验证行为
const testSentences = [
  "猫在垫子上睡觉。",
  "一只猫在地毯上休息。",
  "狗在大声叫。",
  "狗发出很多噪音。",
];

const groups = grouper.groupSentences(testSentences);

console.log("测试结果:");
groups.forEach((group, index) => {
  console.log(
    `组 ${index + 1} (相似度: ${group.similarity_score.toFixed(3)}):`
  );
  group.sentences.forEach((sentence) => {
    console.log(`  - ${sentence.text}`);
  });
});
```

### 性能分析

```javascript
// 分析不同数据集大小
const sizes = [10, 50, 100, 200];

sizes.forEach((size) => {
  const testData = generateTestSentences(size);
  const grouper = new SentenceGrouper();

  const start = Date.now();
  const groups = grouper.groupSentences(testData);
  const time = Date.now() - start;

  console.log(`大小 ${size}: ${time}ms, ${groups.length} 组`);
});
```

## 获取帮助

如果您仍然遇到问题：

1. **检查 GitHub Issues：** [Issues 页面](https://github.com/your-username/sentence-semantic-grouping/issues)
2. **创建最小重现：** 包含能重现问题的最小代码
3. **包含环境详情：**

   - Node.js 版本
   - 操作系统
   - 库版本
   - 样本输入数据（如可能）

4. **提供错误详情：**
   - 完整错误消息
   - 堆栈跟踪
   - 使用的配置
   - 期望与实际行为

## 常见模式

### 生产使用模式

```javascript
class ProductionSentenceGrouper {
  constructor() {
    this.grouper = new SentenceGrouper({
      enableCache: true,
      enableSparseMatrix: true,
      maxMemoryMB: 200,
      memoryThresholdMB: 100,
    });
  }

  async processBatch(sentences) {
    try {
      // 验证输入
      if (!Array.isArray(sentences)) {
        throw new Error("输入必须是数组");
      }

      // 处理前检查内存
      const estimate = this.grouper.estimateMemoryUsage(sentences);
      if (parseFloat(estimate.totalMemoryMB) > 150) {
        console.warn("预期高内存使用");
      }

      // 监控处理
      const start = Date.now();
      const groups = this.grouper.groupSentences(sentences);
      const processingTime = Date.now() - start;

      // 记录性能
      const stats = this.grouper.getPerformanceStats();
      console.log(`在${processingTime}ms内处理了${sentences.length}个句子`);
      console.log(`缓存命中率: ${stats.cache.hitRate}`);

      // 如果内存使用高则清理
      if (parseFloat(stats.memory.totalMB) > 100) {
        this.grouper.clearCache();
      }

      return groups;
    } catch (error) {
      console.error("处理失败:", error.message);
      throw error;
    }
  }

  cleanup() {
    this.grouper.cleanup();
  }
}
```

此故障排除指南应该帮助您解决大多数常见问题。如需更多帮助，请参考 API 文档或在 GitHub 上创建 issue。
