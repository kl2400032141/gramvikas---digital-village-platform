
export enum UserRole {
  BDO = 'BDO',
  SECRETARY = 'SECRETARY',
  VILLAGER = 'VILLAGER'
}

export enum ProjectStatus {
  PLANNED = 'Planned',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed',
  HALTED = 'Halted'
}

export interface Task {
  id: string;
  description: string;
  budgetAllocated: number;
  isCompleted: boolean;
  proofImage?: string;
  proofLocation?: { lat: number; lng: number };
}

export interface Project {
  id: string;
  title: string;
  villageId: string;
  bdoId: string;
  totalBudget: number;
  tasks: Task[];
  status: ProjectStatus;
  progress: number;
  createdAt: string;
}

export interface Issue {
  id: string;
  projectId?: string;
  villageId: string;
  reportedBy: string;
  description: string;
  resolved: boolean;
  createdAt: string;
  repostCount: number;
  repostedBy: string[];
}

export interface SuccessStory {
  id: string;
  projectId: string;
  description: string;
  descriptionHi?: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  createdAt: string;
}

export interface EventFeedback {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  address: string;
  date: string;
  totalSpots: number;
  villageId: string;
  organizerId: string;
  attendees: string[];
  feedback?: EventFeedback[];
}

export interface Village {
  id: string;
  name: string;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  villageId?: string;
}
