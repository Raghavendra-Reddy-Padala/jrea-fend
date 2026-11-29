export interface Tenant {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'client';
}

export interface IgAccountInfo {
  igUserId: string;
  username: string;
  profilePic?: string;
  status: 'connected' | 'token_expiring' | 'disconnected';
  tokenExpiresAt?: string;
}

export interface IgPost {
  id: string;
  caption?: string;
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  media_url?: string;
  thumbnail_url?: string;
  permalink: string;
  timestamp: string;
  hasActiveAutomation?: boolean;
}

export interface RuleFormData {
  id?: string;
  mediaId: string;
  mediaPermalink: string;
  thumbnail?: string;
  keywords: string[];
  matchType: 'contains' | 'exact_word' | 'exact_phrase';
  publicReplies: string[];
  step1: {
    text: string;
    buttonLabel: string;
  };
  step2: {
    text: string;
    whatsappLink: string;
    buttonLabel: string;
  };
  step3: {
    text: string;
    driveLink: string;
  };
  retryText: string;
  active: boolean;
  counters?: {
    commentsMatched: number;
    followersConfirmed: number;
    groupsJoined: number;
    pdfsSent: number;
  };
}

export interface Lead {
  id: string;
  ruleId: string;
  username: string;
  commentText: string;
  stage: 'commented' | 'follow_prompt_sent' | 'follow_confirmed' | 'whatsapp_sent' | 'completed' | 'abandoned';
  followAttempts: number;
  timestamps: {
    commentedAt: any;
    followPromptSentAt?: any;
    followConfirmedAt?: any;
    whatsappSentAt?: any;
    completedAt?: any;
    abandonedAt?: any;
  };
}
