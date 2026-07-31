export interface MemoryItem {
  id: string;
  type: 'short_term' | 'episodic' | 'semantic';
  key: string;
  content: string;
  vector?: number[];
  metadata: Record<string, unknown>;
  createdAt: Date;
}

export interface MemoryQuery {
  query: string;
  type?: 'episodic' | 'semantic';
  limit?: number;
  minSimilarity?: number;
}
