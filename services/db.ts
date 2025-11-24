
import { User, Course, LiveClass, Message, Announcement } from '../types';
import { MOCK_USERS, MOCK_COURSES, MOCK_LIVE_CLASSES, MOCK_ANNOUNCEMENTS, MOCK_MESSAGES } from '../constants';

const KEYS = {
  USERS: 'lumina_users',
  COURSES: 'lumina_courses',
  CLASSES: 'lumina_classes',
  ANNOUNCEMENTS: 'lumina_announcements',
  MESSAGES: 'lumina_messages'
};

// Helper to parse JSON with Dates
const jsonReviver = (key: string, value: any) => {
  // Simple regex for ISO dates coming from JSON.stringify
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    return new Date(value);
  }
  return value;
};

function load<T>(key: string, seed: T[]): T[] {
  try {
    const item = localStorage.getItem(key);
    if (item) {
      return JSON.parse(item, jsonReviver);
    }
    // Seed database if empty
    localStorage.setItem(key, JSON.stringify(seed));
    return seed;
  } catch (e) {
    console.error('DB Load Error', e);
    return seed;
  }
}

function save(key: string, data: any) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('DB Save Error', e);
  }
}

export const db = {
  users: {
    getAll: () => load<User>(KEYS.USERS, MOCK_USERS),
    add: (user: User) => {
      const users = db.users.getAll();
      save(KEYS.USERS, [...users, user]);
      return user;
    },
    update: (user: User) => {
        const users = db.users.getAll().map(u => u.id === user.id ? user : u);
        save(KEYS.USERS, users);
    },
    enroll: (userId: string, courseId: string) => {
        const users = db.users.getAll();
        const updatedUsers = users.map(u => {
            if (u.id === userId) {
                const enrolled = u.enrolledCourses || [];
                if (!enrolled.includes(courseId)) {
                    return { ...u, enrolledCourses: [...enrolled, courseId] };
                }
            }
            return u;
        });
        save(KEYS.USERS, updatedUsers);
        return updatedUsers.find(u => u.id === userId);
    },
    find: (email: string) => db.users.getAll().find(u => u.email.toLowerCase() === email.toLowerCase()),
    findById: (id: string) => db.users.getAll().find(u => u.id === id)
  },
  courses: {
    getAll: () => load<Course>(KEYS.COURSES, MOCK_COURSES),
    add: (course: Course) => {
      const list = db.courses.getAll();
      save(KEYS.COURSES, [course, ...list]); // Add to top
      return course;
    },
    update: (course: Course) => {
        const list = db.courses.getAll().map(c => c.id === course.id ? course : c);
        save(KEYS.COURSES, list);
    }
  },
  announcements: {
    getAll: () => load<Announcement>(KEYS.ANNOUNCEMENTS, MOCK_ANNOUNCEMENTS),
    add: (item: Announcement) => {
      const list = db.announcements.getAll();
      save(KEYS.ANNOUNCEMENTS, [item, ...list]);
      return item;
    },
    delete: (id: string) => {
       const list = db.announcements.getAll().filter(i => i.id !== id);
       save(KEYS.ANNOUNCEMENTS, list);
    }
  },
  classes: {
    getAll: () => load<LiveClass>(KEYS.CLASSES, MOCK_LIVE_CLASSES),
    add: (cls: LiveClass) => {
        const list = db.classes.getAll();
        save(KEYS.CLASSES, [...list, cls]);
        return cls;
    }
  },
  messages: {
    getAll: () => load<Message>(KEYS.MESSAGES, MOCK_MESSAGES),
    add: (msg: Message) => {
       const list = db.messages.getAll();
       save(KEYS.MESSAGES, [...list, msg]);
       return msg;
    }
  }
};
