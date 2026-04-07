export type MessageRole = 'user' | 'assistant' | 'system';
export type MessageType = 'text' | 'chart' | 'handoff';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  type: MessageType;
  metadata?: Record<string, any>;
}
