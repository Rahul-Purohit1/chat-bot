export interface SidebarSession {
  id: string;
  page: string;
  createdAt: Date;
  updatedAt: Date;
  escalated: boolean;
  messageCount: number;
}
