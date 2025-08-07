# 更新日志

句子语义分组库的所有重要更改都将记录在此文件中。

格式基于[Keep a Changelog](https://keepachangelog.com/en/1.0.0/)，
此项目遵循[语义版本控制](https://semver.org/spec/v2.0.0.html)。

## [1.0.0] - 2024-12-07

### 新增功能

#### 核心功能

- **SentenceGrouper**：基于语义相似性对句子进行分组的主类
- **TF-IDF 向量化**：使用词频-逆文档频率将句子转换为数值向量
- **余弦相似度**：计算句子向量间的语义相似性
- **连通分量聚类**：基于相似度阈值对句子进行分组
- **可配置相似度阈值**：调整分组敏感度（0-1 范围）
- **顺序保持**：可选择在组内保持原始句子顺序
- **组大小约束**：设置每组的最小和最大句子数

#### 文本处理

- **TextProcessor**：全面的文本预处理管道
- **分词**：将句子分割为有意义的词元
- **停用词移除**：过滤常见英语停用词
- **Porter 词干提取**：将词汇还原为词根形式
- **大小写标准化**：转换为小写以保持一致性
- **标点符号处理**：清理和标准化标点符号
- **空白字符标准化**：处理多余的空格和制表符

#### 性能优化

- **缓存系统**：为词元、向量和相似度矩阵提供 LRU 缓存
- **稀疏矩阵支持**：为大型相似度矩阵提供内存高效存储
- **批处理**：以可配置的块大小处理大型数据集
- **内存池**：重用对象以减少垃圾回收
- **内存监控**：跟踪和限制内存使用
- **性能统计**：详细的缓存命中率、内存使用和优化指标

#### 错误处理

- **自定义错误类**：针对不同失败模式的特定错误类型
  - `SentenceGroupingError`：基础错误类
  - `InvalidInputError`：输入验证失败
  - `ConfigurationError`：无效配置参数
  - `ProcessingError`：文本处理失败
- **输入验证**：全面验证句子和配置参数
- **错误上下文**：详细的错误信息用于调试
- **优雅降级**：处理失败的回退机制

#### API 功能

- **词汇提取**：从处理的句子中获取唯一词汇
- **内存使用估算**：预测数据集的内存需求
- **性能基准测试**：比较优化与未优化的性能
- **配置管理**：运行时配置更新
- **缓存管理**：清理缓存和监控缓存统计
- **资源清理**：适当的资源和内存清理

#### 语言支持

- **英语文本处理**：针对英语文本优化
- **自动语言检测**：自动语言检测（目前专注于英语）
- **可扩展语言框架**：添加更多语言的架构

#### 测试

- **全面测试套件**：247 个测试覆盖所有功能
- **单元测试**：各个组件测试
- **集成测试**：端到端功能测试
- **性能测试**：基准测试和压力测试
- **边缘情况测试**：异常输入的健壮处理
- **内存泄漏测试**：确保适当的资源管理

#### 文档

- **完整的 API 文档**：详细的方法和参数文档
- **使用示例**：基础和高级使用模式
- **故障排除指南**：常见问题和解决方案
- **性能指南**：优化建议
- **类型定义**：JSDoc 类型定义以支持 IDE

#### 开发工具

- **ES 模块**：现代 JavaScript 模块系统
- **Node.js 16+支持**：与现代 Node.js 版本兼容
- **包配置**：适当的 npm 包设置
- **示例脚本**：用于学习和测试的可运行示例

### 技术规格

#### 性能基准

- **小型数据集（< 50 句）**：~1-5ms 处理时间
- **中型数据集（50-200 句）**：~5-30ms 处理时间
- **大型数据集（200+句）**：~30-100ms 处理时间
- **内存效率**：O(n²)相似度矩阵，带稀疏优化
- **缓存命中率**：重复相似内容 50-90%

#### 配置选项

- `similarity_threshold`：0.0-1.0（默认：0.3）
- `language`：'auto'、'en'（默认：'auto'）
- `min_group_size`：≥1（默认：1）
- `max_group_size`：≥min_group_size（默认：Infinity）
- `preserve_order`：boolean（默认：true）
- `enableCache`：boolean（默认：true）
- `enableSparseMatrix`：boolean（默认：false）
- `enableBatching`：boolean（默认：false）
- `enableMemoryPool`：boolean（默认：false）
- `maxCacheSize`：number（默认：100）
- `maxMemoryMB`：number（默认：100）
- `batchSize`：number（默认：50）
- `memoryThresholdMB`：number（默认：10）

#### 支持的环境

- **Node.js**：16.0.0 或更高版本
- **JavaScript**：ES2020+功能
- **模块系统**：ES 模块（import/export）
- **操作系统**：跨平台（Windows、macOS、Linux）

### 依赖项

- **零运行时依赖**：自包含实现
- **开发依赖**：仅测试和开发工具

### 文件结构

```
lib/
├── SentenceGrouper.js          # 主分组器类
├── TextProcessor.js            # 文本预处理
├── VectorBuilder.js            # TF-IDF向量化
├── ClusteringEngine.js         # 相似度聚类
├── utils/
│   ├── CacheManager.js         # 缓存系统
│   ├── PerformanceOptimizer.js # 性能优化
│   ├── ErrorHandler.js         # 错误处理
│   ├── LRUCache.js            # LRU缓存实现
│   ├── SparseMatrix.js        # 稀疏矩阵操作
│   ├── BatchProcessor.js      # 批处理
│   └── MemoryPool.js          # 内存池
├── data/
│   ├── stopwords.js           # 英语停用词
│   └── stemmer.js             # Porter词干提取器
├── index.js                   # 主入口点
└── types.js                   # 类型定义
```

### 破坏性更改

- 无（初始版本）

### 迁移指南

- 无（初始版本）

### 已知问题

- 此版本的语言支持仅限于英语
- 非常大的数据集（>1000 句）可能需要仔细的内存管理
- 没有优化的情况下，处理时间与输入大小呈二次方缩放

### 未来路线图

- 多语言支持（西班牙语、法语、德语）
- 高级聚类算法（K-means、层次聚类）
- 语义嵌入集成
- 浏览器兼容性
- 超大数据集的流式处理
- 机器学习模型集成选项

---

## 版本历史

### [1.0.0] - 2024-12-07

- 具有完整功能集的初始版本
- 全面测试和文档
- 生产就绪的性能优化
- 具有错误处理和监控的完整 API

---

## 贡献

我们欢迎贡献！请查看我们的[贡献指南](CONTRIBUTING.md)了解以下详情：

- 代码风格和标准
- 测试要求
- 文档更新
- 功能请求流程
- 错误报告指南

## 支持

- **文档**：[API 文档](docs/API_zh.md)
- **故障排除**：[故障排除指南](docs/TROUBLESHOOTING_zh.md)
- **问题**：[GitHub Issues](https://github.com/your-username/sentence-semantic-grouping/issues)
- **讨论**：[GitHub Discussions](https://github.com/your-username/sentence-semantic-grouping/discussions)

## 许可证

此项目采用 MIT 许可证 - 详情请参阅[LICENSE](LICENSE)文件。
