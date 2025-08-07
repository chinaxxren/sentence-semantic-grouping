/**
 * Clustering and grouping logic for sentences
 */
export class ClusteringEngine {
  /**
   * Find connected components using Union-Find algorithm
   * @param {number} n - Number of nodes
   * @param {number[][]} edges - Array of [i, j] edges
   * @returns {number[][]} Array of connected components (arrays of node indices)
   */
  findConnectedComponents(n, edges) {
    // Initialize Union-Find structure
    const parent = Array.from({ length: n }, (_, i) => i);
    const rank = new Array(n).fill(0);

    // Find with path compression
    const find = (x) => {
      if (parent[x] !== x) {
        parent[x] = find(parent[x]);
      }
      return parent[x];
    };

    // Union by rank
    const union = (x, y) => {
      const rootX = find(x);
      const rootY = find(y);

      if (rootX !== rootY) {
        if (rank[rootX] < rank[rootY]) {
          parent[rootX] = rootY;
        } else if (rank[rootX] > rank[rootY]) {
          parent[rootY] = rootX;
        } else {
          parent[rootY] = rootX;
          rank[rootX]++;
        }
      }
    };

    // Process all edges
    for (const [i, j] of edges) {
      union(i, j);
    }

    // Group nodes by their root parent
    const components = new Map();
    for (let i = 0; i < n; i++) {
      const root = find(i);
      if (!components.has(root)) {
        components.set(root, []);
      }
      components.get(root).push(i);
    }

    return Array.from(components.values());
  }

  /**
   * Create adjacency edges from similarity matrix based on threshold
   * @param {number[][]} similarityMatrix - Similarity matrix
   * @param {number} threshold - Similarity threshold
   * @returns {number[][]} Array of [i, j] edges where similarity >= threshold
   */
  createAdjacencyEdges(similarityMatrix, threshold) {
    const edges = [];
    const n = similarityMatrix.length;

    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (similarityMatrix[i][j] >= threshold) {
          edges.push([i, j]);
        }
      }
    }

    return edges;
  }

  /**
   * Cluster sentences based on similarity matrix and threshold
   * @param {Sentence[]} sentences - Array of sentence objects
   * @param {number[][]} similarityMatrix - Similarity matrix
   * @param {number} threshold - Similarity threshold for grouping
   * @returns {Group[]} Array of grouped sentences
   */
  clusterBySimilarity(sentences, similarityMatrix, threshold) {
    if (!Array.isArray(sentences)) {
      throw new Error("Sentences must be an array");
    }

    if (!Array.isArray(similarityMatrix)) {
      throw new Error("Similarity matrix must be an array");
    }

    if (typeof threshold !== "number" || threshold < 0 || threshold > 1) {
      throw new Error("Threshold must be a number between 0 and 1");
    }

    if (sentences.length === 0) {
      return [];
    }

    if (sentences.length !== similarityMatrix.length) {
      throw new Error(
        "Number of sentences must match similarity matrix dimensions"
      );
    }

    // Create edges based on similarity threshold
    const edges = this.createAdjacencyEdges(similarityMatrix, threshold);

    // Find connected components
    const components = this.findConnectedComponents(sentences.length, edges);

    // Create groups from components
    const groups = components.map((component, groupId) => {
      const groupSentences = component.map((index) => sentences[index]);

      // Calculate average similarity score within the group
      let totalSimilarity = 0;
      let pairCount = 0;

      for (let i = 0; i < component.length; i++) {
        for (let j = i + 1; j < component.length; j++) {
          const idx1 = component[i];
          const idx2 = component[j];
          totalSimilarity += similarityMatrix[idx1][idx2];
          pairCount++;
        }
      }

      const averageSimilarity =
        pairCount > 0 ? totalSimilarity / pairCount : 1.0;

      return {
        id: groupId,
        sentences: groupSentences,
        similarity_score: averageSimilarity,
      };
    });

    return groups;
  }

  /**
   * Optimize groups by handling edge cases and size constraints
   * @param {Group[]} groups - Array of groups to optimize
   * @param {Object} config - Configuration options
   * @param {number} config.min_group_size - Minimum group size
   * @param {number} config.max_group_size - Maximum group size
   * @returns {Group[]} Optimized groups
   */
  optimizeGroups(groups, config = {}) {
    if (!Array.isArray(groups)) {
      throw new Error("Groups must be an array");
    }

    const { min_group_size = 1, max_group_size = 10 } = config;
    let optimizedGroups = [...groups];

    // Handle groups that are too large
    const splitLargeGroups = [];
    for (const group of optimizedGroups) {
      if (group.sentences.length > max_group_size) {
        // Split large groups into smaller chunks
        const sentences = group.sentences;
        for (let i = 0; i < sentences.length; i += max_group_size) {
          const chunk = sentences.slice(i, i + max_group_size);
          splitLargeGroups.push({
            id: splitLargeGroups.length,
            sentences: chunk,
            similarity_score: group.similarity_score,
          });
        }
      } else {
        splitLargeGroups.push(group);
      }
    }

    optimizedGroups = splitLargeGroups;

    // Handle groups that are too small (if min_group_size > 1)
    if (min_group_size > 1) {
      const validGroups = [];
      const orphanSentences = [];

      for (const group of optimizedGroups) {
        if (group.sentences.length >= min_group_size) {
          validGroups.push(group);
        } else {
          orphanSentences.push(...group.sentences);
        }
      }

      // Create a separate group for orphan sentences if any
      if (orphanSentences.length > 0) {
        validGroups.push({
          id: validGroups.length,
          sentences: orphanSentences,
          similarity_score: 0.0, // Low similarity for mixed orphans
        });
      }

      optimizedGroups = validGroups;
    }

    // Reassign group IDs
    optimizedGroups.forEach((group, index) => {
      group.id = index;
    });

    return optimizedGroups;
  }

  /**
   * Maintain original sentence order within groups
   * @param {Sentence[]} originalSentences - Original sentence array
   * @param {Group[]} groups - Groups to reorder
   * @returns {Group[]} Groups with maintained order
   */
  maintainOrder(originalSentences, groups) {
    if (!Array.isArray(originalSentences)) {
      throw new Error("Original sentences must be an array");
    }

    if (!Array.isArray(groups)) {
      throw new Error("Groups must be an array");
    }

    // Create a map of sentence to original index
    const sentenceToIndex = new Map();
    originalSentences.forEach((sentence, index) => {
      sentenceToIndex.set(sentence, index);
    });

    // Sort sentences within each group by original order
    const orderedGroups = groups.map((group) => ({
      ...group,
      sentences: [...group.sentences].sort((a, b) => {
        const indexA = sentenceToIndex.get(a) ?? Infinity;
        const indexB = sentenceToIndex.get(b) ?? Infinity;
        return indexA - indexB;
      }),
    }));

    return orderedGroups;
  }

  /**
   * Complete clustering pipeline
   * @param {Sentence[]} sentences - Array of sentence objects
   * @param {number[][]} similarityMatrix - Similarity matrix
   * @param {number} threshold - Similarity threshold
   * @param {Object} config - Configuration options
   * @returns {Group[]} Final grouped sentences
   */
  cluster(sentences, similarityMatrix, threshold, config = {}) {
    // Step 1: Basic clustering
    let groups = this.clusterBySimilarity(
      sentences,
      similarityMatrix,
      threshold
    );

    // Step 2: Optimize groups
    groups = this.optimizeGroups(groups, config);

    // Step 3: Maintain order
    if (config.preserve_order !== false) {
      groups = this.maintainOrder(sentences, groups);
    }

    return groups;
  }
}
