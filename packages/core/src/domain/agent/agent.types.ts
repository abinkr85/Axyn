export interface Message {
  id: string;
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  tokenCount?: number;
  createdAt: Date;
}

export interface ToolCallRequest {
  id: string;
  toolName: string;
  arguments: Record<string, unknown>;
}

export interface ToolExecutionResult {
  toolCallId: string;
  toolName: string;
  output: string;
  exitCode: number;
  durationMs: number;
  error?: string;
}

export interface AgentStepState {
  sessionId: string;
  stepNumber: number;
  messages: Message[];
  activeGoal?: string;
  status: 'planning' | 'executing' | 'reflecting' | 'completed' | 'failed';
}
