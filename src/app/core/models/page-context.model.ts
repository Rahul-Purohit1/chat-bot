export interface PageContext {
  page: string;
  [key: string]: any;
}

export interface QuickAction {
  label: string;
  prompt: string;
  icon?: string;
}
