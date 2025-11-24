
import { User, Course, LiveClass, Message, AnalyticsData, Announcement } from './types';

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Admin Alice', role: 'admin', avatar: 'https://picsum.photos/seed/admin/200', email: 'admin@lumina.com', password: 'password123' },
  { id: 'u2', name: 'Prof. Snape', role: 'teacher', avatar: 'https://picsum.photos/seed/teacher/200', email: 'snape@lumina.com', password: 'password123' },
  { id: 'u3', name: 'Harry P.', role: 'student', avatar: 'https://picsum.photos/seed/student/200', email: 'harry@hogwarts.edu', password: 'password123', enrolledCourses: ['c1'] },
];

const COURSE_CONTENT_MOCK = [
  {
    id: 'm1',
    title: 'Module 1: Fundamentals',
    lessons: [
      { id: 'l1', title: 'Introduction to the Course', duration: '05:20', type: 'video', isCompleted: true, isLocked: false, videoUrl: 'https://example.com/video1' },
      { id: 'l2', title: 'Setting Up Your Environment', duration: '12:45', type: 'video', isCompleted: true, isLocked: false, videoUrl: 'https://example.com/video2' },
      { id: 'l3', title: 'Core Concepts Quiz', duration: '10 mins', type: 'quiz', isCompleted: false, isLocked: false },
    ]
  },
  {
    id: 'm2',
    title: 'Module 2: Advanced Patterns',
    lessons: [
      { id: 'l4', title: 'Higher Order Components', duration: '15:30', type: 'video', isCompleted: false, isLocked: false },
      { id: 'l5', title: 'Custom Hooks Deep Dive', duration: '18:15', type: 'video', isCompleted: false, isLocked: true },
    ]
  }
];

export const MOCK_COURSES: Course[] = [
  { 
    id: 'c1', 
    title: 'Advanced Potions & React Hooks', 
    instructor: 'Prof. Snape', 
    students: 1240, 
    revenue: 124000, 
    status: 'published',
    thumbnail: 'https://picsum.photos/seed/course1/400/200',
    modules: 12,
    price: 150,
    content: COURSE_CONTENT_MOCK as any,
    description: "Master the delicate art of state management and potion brewing. This comprehensive course covers everything from basic useState cauldrons to advanced Redux elixirs.",
    nextRelease: '2023-12-01',
    securityConfig: { drmEnabled: true, allowedDomains: ['lumina.edu'], watermarkText: 'Lumina Student' }
  },
  { 
    id: 'c2', 
    title: 'Defense Against the Dark UX', 
    instructor: 'Prof. Lupin', 
    students: 850, 
    revenue: 85000, 
    status: 'published',
    thumbnail: 'https://picsum.photos/seed/course2/400/200',
    modules: 8,
    price: 120,
    content: COURSE_CONTENT_MOCK as any,
    description: "Learn to identify and banish dark patterns from your user interfaces. Protect your users from cognitive overload and deceptive design."
  },
  { 
    id: 'c3', 
    title: 'History of Magic & CSS', 
    instructor: 'Prof. Binns', 
    students: 300, 
    revenue: 15000, 
    status: 'draft',
    thumbnail: 'https://picsum.photos/seed/course3/400/200',
    modules: 0,
    price: 90
  },
];

// Dynamic date generation for "Upcoming" feel
const now = new Date();
export const MOCK_LIVE_CLASSES: LiveClass[] = [
  {
    id: 'lc1',
    title: 'Live Code Review: Optimization',
    startTime: new Date(now.getTime() + 1000 * 60 * 45), // Starts in 45 mins
    durationMinutes: 60,
    instructorId: 'u2',
    courseId: 'c1',
    meetingLink: 'https://zoom.us/j/mock-meeting-link'
  },
  {
    id: 'lc2',
    title: 'Q&A Session: State Management',
    startTime: new Date(now.getTime() + 1000 * 60 * 60 * 24), // Tomorrow
    durationMinutes: 90,
    instructorId: 'u2',
    courseId: 'c1'
  }
];

export const MOCK_MESSAGES: Message[] = [
  { id: 'm1', senderId: 'u3', senderName: 'Harry P.', content: 'Is the advanced hooks module available yet?', timestamp: new Date(now.getTime() - 1000 * 60 * 60) },
  { id: 'm2', senderId: 'u2', senderName: 'Prof. Snape', content: 'It releases tomorrow at 9 AM sharp. Do not be late.', timestamp: new Date(now.getTime() - 1000 * 60 * 30) },
];

export const ADMIN_STATS: AnalyticsData[] = [
  { name: 'Mon', value: 4000 },
  { name: 'Tue', value: 3000 },
  { name: 'Wed', value: 2000 },
  { name: 'Thu', value: 2780 },
  { name: 'Fri', value: 1890 },
  { name: 'Sat', value: 2390 },
  { name: 'Sun', value: 3490 },
];

export const MOCK_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'a1',
    title: 'Platform Maintenance Scheduled',
    content: 'Lumina will undergo scheduled maintenance this Sunday from 2 AM to 4 AM EST.',
    audience: 'all',
    date: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 2),
    author: 'System Admin'
  },
  {
    id: 'a2',
    title: 'New Grading Policy',
    content: 'Please review the updated grading rubrics in the Teacher Handbook.',
    audience: 'teachers',
    date: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 5),
    author: 'Dean of Studies'
  }
];
