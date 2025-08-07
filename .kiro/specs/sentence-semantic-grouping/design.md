# Design Document

## Overview

The sentence semantic grouping library will use a combination of traditional NLP techniques to analyze semantic similarity between sentences without relying on large language models or external APIs. The core approach combines TF-IDF vectorization, cosine similarity calculation, and clustering algorithms to group semantically related sentences.

## Architecture

The library follows a modular architecture with the following main components:

```
SentenceGrouper
├── TextProcessor (preprocessing and tokenization)
├── VectorBuilder (TF-IDF and similarity calculation)
├── ClusteringEngine (grouping algorithm)
└── LanguageDetector (language-specific handling)
```

### Core Flow

1. **Input Processing**: Normalize and preprocess sentences
2. **Language Detection**: Identify primary language for appropriate processing
3. **Tokenization**: Break sentences into tokens with language-specific rules
4. **Vectorization**: Convert sentences to TF-IDF vectors
5. **Similarity Calculation**: Compute pairwise cosine similarities
6. **Clustering**: Group sentences based on similarity thresholds
7. **Output Formatting**: Return grouped sentences maintaining original order

## Components and Interfaces

### SentenceGrouper (Main Class)

```javascript
class SentenceGrouper {
  constructor(options = {})
  groupSentences(sentences)
  setLanguage(language)
  setSimilarityThreshold(threshold)
}
```

### TextProcessor

```javascript
class TextProcessor {
  preprocess(text, language)
  tokenize(text, language)
  removeStopWords(tokens, language)
  stemWords(tokens, language)
}
```

### VectorBuilder

```javascript
class VectorBuilder {
  buildTfIdfVectors(tokenizedSentences)
  calculateCosineSimilarity(vector1, vector2)
  buildSimilarityMatrix(vectors)
}
```

### ClusteringEngine

```javascript
class ClusteringEngine {
  clusterBySimilarity(sentences, similarityMatrix, threshold)
  optimizeGroups(groups)
  maintainOrder(originalSentences, groups)
}
```

### LanguageDetector

```javascript
class LanguageDetector {
  detectLanguage(text)
  isEnglish(text)
  isChinese(text)
}
```

## Data Models

### Sentence Object

```javascript
{
  id: number,
  text: string,
  tokens: string[],
  vector: number[],
  language: string
}
```

### Group Object

```javascript
{
  id: number,
  sentences: Sentence[],
  similarity_score: number
}
```

### Configuration Object

```javascript
{
  similarity_threshold: number, // default: 0.3
  language: string, // 'auto', 'en', 'zh'
  min_group_size: number, // default: 1
  max_group_size: number, // default: 10
  preserve_order: boolean // default: true
}
```

## Algorithm Details

### TF-IDF Calculation

- **Term Frequency**: Count of word occurrences in sentence / total words in sentence
- **Inverse Document Frequency**: log(total sentences / sentences containing the word)
- **TF-IDF Score**: TF × IDF

### Similarity Threshold Strategy

- Use adaptive thresholds based on sentence length and vocabulary diversity
- Default threshold: 0.3 for general use
- Higher thresholds (0.5+) for stricter grouping
- Lower thresholds (0.2-) for looser grouping

### Clustering Algorithm

1. Build similarity matrix for all sentence pairs
2. Apply threshold filtering to create adjacency matrix
3. Use connected components algorithm to find groups
4. Post-process to handle edge cases and optimize groups

## Language-Specific Processing

### English Processing

- Use standard English stop words list
- Apply Porter stemming algorithm
- Handle contractions and punctuation
- Support common English text patterns

### Chinese Processing

- Integrate lightweight Chinese word segmentation (jieba-like algorithm)
- Use Chinese stop words list
- Handle Chinese punctuation and spacing
- Support simplified and traditional Chinese characters

### Language Detection

- Character-based detection for Chinese (Unicode ranges)
- Word pattern analysis for English
- Fallback to English processing for unknown languages

## Error Handling

### Input Validation

- Check for empty or null input arrays
- Validate sentence format and content
- Handle mixed data types gracefully

### Processing Errors

- Catch tokenization failures
- Handle mathematical computation errors (division by zero, etc.)
- Provide fallback grouping when similarity calculation fails

### Memory Management

- Implement efficient sparse matrix representation for large inputs
- Use streaming processing for very large sentence collections
- Clear intermediate data structures after processing

## Testing Strategy

### Unit Tests

- Test each component independently
- Validate mathematical calculations (TF-IDF, cosine similarity)
- Test language detection accuracy
- Verify tokenization for both languages

### Integration Tests

- Test complete grouping workflow
- Validate output format and structure
- Test with various input sizes and types
- Verify performance benchmarks

### Language-Specific Tests

- English sentence grouping accuracy
- Chinese sentence grouping functionality
- Mixed language input handling
- Edge cases (very short/long sentences, special characters)

### Performance Tests

- Benchmark processing time for different input sizes
- Memory usage profiling
- Stress testing with large datasets
- Comparison with baseline implementations

## Dependencies

### Core Dependencies

- No external API dependencies
- Minimal npm dependencies for basic utilities
- Self-contained mathematical operations

### Optional Dependencies

- Lightweight stemming library for English
- Chinese word segmentation utility (embedded or minimal)
- Basic language detection utilities

## Configuration Options

### Similarity Tuning

- Adjustable similarity thresholds
- Configurable clustering parameters
- Language-specific processing options

### Performance Tuning

- Caching options for repeated processing
- Memory usage limits
- Processing timeout settings

### Output Formatting

- Different output formats (arrays, objects, etc.)
- Metadata inclusion options
- Debugging and logging levels
