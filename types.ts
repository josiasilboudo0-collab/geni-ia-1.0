
export type UserPlan = 'free' | 'pro';

export interface User {
  uid: string;
  email?: string;
  firstName: string;
  lastName: string;
  plan: UserPlan;
  created: string;
  ebookCount: number;
  pptCount: number;
  quota: number;
  purchaseIndex: number;
}

export interface AppFile {
  id: string;
  name: string;
  type: 'ebook' | 'ppt';
  subject: string;
  timestamp: string;
}

export interface ChapterStructure {
  title: string;
  brief: string;
  image_prompt: string;
}
