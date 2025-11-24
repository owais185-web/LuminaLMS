
export type UserRole = 'admin' | 'teacher' | 'student';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatar: string;
  email: string;
  password?: string;
  enrolledCourses?: string[]; // IDs of courses the user has access to
}

export interface Lesson {
  id: string;
  title: string;
  duration: string; // e.g., "10:05"
  type: 'video' | 'quiz' | 'pdf';
  isCompleted: boolean;
  isLocked: boolean;
  videoUrl?: string; // For the player
  content?: string; // For text/notes
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface CourseSecurityConfig {
  drmEnabled: boolean;
  allowedDomains: string[]; // e.g., "lumina.edu"
  watermarkText?: string;
  geoRestriction?: string[];
}

export interface Course {
  id: string;
  title: string;
  instructor: string;
  students: number;
  revenue: number;
  status: 'published' | 'draft';
  thumbnail: string;
  modules: number; // Count for dashboard
  content?: Module[]; // Detailed content for player
  description?: string;
  price?: number;
  nextRelease?: string; // For drip content
  securityConfig?: CourseSecurityConfig;
}

export interface LiveClass {
  id: string;
  title: string;
  startTime: Date;
  durationMinutes: number;
  instructorId: string;
  courseId: string;
  meetingLink?: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: Date;
  isOptimistic?: boolean; // For UI feedback
}

export interface AnalyticsData {
  name: string;
  value: number;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  audience: 'all' | 'students' | 'teachers';
  date: Date;
  author: string;
}
