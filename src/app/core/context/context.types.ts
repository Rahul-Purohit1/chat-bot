import { PageId } from './page-id.enum';

export interface ContextFieldDescriptor {
  type: 'string' | 'number' | 'boolean' | 'string[]' | 'number[]' | 'object' | 'object[]';
  sendToPrompt: boolean;
  persist: boolean;
  description?: string;
}

export interface QuickAction {
  label: string;
  prompt: string;
  icon?: string;
}

export interface PageRegistryEntry {
  displayName: string;
  contextSchema: Record<string, ContextFieldDescriptor>;
  quickActions: QuickAction[];
}

export interface PageContext {
  page: PageId;
  [key: string]: unknown;
}
