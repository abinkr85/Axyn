import { Message, ToolCallRequest } from '../../domain/agent/agent.types.js';

export interface PromptOptions {
  temperature?: number;
  maxTokens?: number;
  tools?: unknown[];
}

export interface ModelCompletionResponse {
  text: string;
  toolCalls?: ToolCallRequest[];
  finishReason: 'stop' | 'tool_calls' | 'length';
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface IModelRunnerPort {
  generateCompletion(messages: Message[], options?: PromptOptions): Promise<ModelCompletionResponse>;
  streamCompletion(messages: Message[], onToken: (token: string) => void, options?: PromptOptions): Promise<ModelCompletionResponse>;
}
