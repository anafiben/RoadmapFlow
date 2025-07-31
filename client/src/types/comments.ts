export type CommentType = 'comment' | 'decision' | 'issue' | 'risk';

export interface IComment {
  id: string;
  projectId: string;
  parentId?: string; // For replies
  type: CommentType;
  content: string;
  author: {
    name: string;
    email?: string;
    avatar?: string;
  };
  createdAt: Date;
  updatedAt?: Date;
  mentions?: string[]; // Array of mentioned user emails
  attachments?: string[]; // File URLs
  reactions?: {
    [emoji: string]: string[]; // emoji -> array of user emails
  };
}

export interface IDecision {
  id: string;
  projectId: string;
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high' | 'critical';
  status: 'proposed' | 'approved' | 'rejected' | 'implemented';
  author: {
    name: string;
    email?: string;
  };
  createdAt: Date;
  implementedAt?: Date;
  tags?: string[];
  relatedCommentId?: string;
}

export interface CommentFilters {
  type?: CommentType | null;
  author?: string | null;
  dateFrom?: Date | null;
  dateTo?: Date | null;
  search?: string | null;
}

export interface DecisionFilters {
  impact?: IDecision['impact'] | null;
  status?: IDecision['status'] | null;
  dateFrom?: Date | null;
  dateTo?: Date | null;
  search?: string | null;
}