
import React, { useEffect, useState } from 'react';
import { Card, Button, Skeleton, Badge } from '../components/Common';
import { CoursePlayer } from '../components/CoursePlayer';
import { db } from '../services/db';
import { PlayCircle, Clock, Calendar, CheckCircle2, MessageSquare, PauseCircle, XCircle, Sparkles, Download, CreditCard, LifeBuoy, Send, Video, Search, Filter, BookOpen, Lock } from 'lucide-react';
import { generateDailyQuote } from '../services/geminiService';
import { Course, LiveClass, User } from '../types';

interface StudentDashboardProps {
    view: string;
    currentUser: User;
    onUserUpdate: (user: User) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ view, currentUser, onUserUpdate }) => {
  const [nextClass, setNextClass] = useState<LiveClass | null>(null);
  const [classes, setClasses] = useState<LiveClass[]>([]);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [dailyWisdom, setDailyWisdom] = useState<{text: string, source: string} | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [enrollProcessing, setEnrollProcessing] = useState<string | null>(null);

  const teacherAvatar = "https://picsum.photos/seed/teacher/200";

  useEffect(() => {
    const init = async () => {
       setLoading(true);
       // Fetch from DB
       const dbClasses = db.classes.getAll();
       const dbCourses = db.courses.getAll();
       
       setClasses(dbClasses);
       setNextClass(dbClasses[0] || null);
       setAllCourses(dbCourses);

       const quote = await generateDailyQuote();
       setDailyWisdom(quote);
       setLoading(false);
    };
    
    init();

    const timer = setInterval(() => {
        if (!nextClass) return;
        const now = new Date();
        const diff = new Date(nextClass.startTime).getTime() - now.getTime();
        
        if (diff <= 0) {
            setTimeLeft("Live Now");
        } else {
            const minutes = Math.floor((diff / 1000 / 60) % 60);
            const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
            setTimeLeft(`${hours}h ${minutes}m`);
        }
    }, 1000);

    return () => clearInterval(timer);
  }, [nextClass]);

  const handleEnroll = (courseId: string) => {
    setEnrollProcessing(courseId);
    setTimeout(() => {
        const updatedUser = db.users.enroll(currentUser.id, courseId);
        if (updatedUser) {
            onUserUpdate(updatedUser);
        }
        setEnrollProcessing(null);
    }, 800);
  };

  const isEnrolled = (courseId: string) => {
      return currentUser.enrolledCourses?.includes(courseId);
  };

  if (selectedCourse) {
      return <CoursePlayer course={selectedCourse} onBack={() => setSelectedCourse(null)} />;
  }

  if (loading) return <div className="p-8 space-y-6"><Skeleton className="h-64 w-full" /><div className="grid grid-cols-2 gap-6"><Skeleton className="h-40" /><Skeleton className="h-40" /></div></div>;

  // --- VIEW: BROWSE COURSES ---
  if (view === 'browse') {
      return (
          <div className="space-y-6">
              <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-slate-900">Browse Courses</h2>
                  <div className="flex gap-2">
                      <Button variant="secondary" icon={Filter}>Filter</Button>
                      <div className="relative">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                          <input type="text" placeholder="Search topics..." className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100" />
                      </div>
                  </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {allCourses.map(course => {
                      const enrolled = isEnrolled(course.id);
                      return (
                      <Card key={course.id} className="flex flex-col h-full">
                          <div className="relative">
                             <img src={course.thumbnail} alt={course.title} className="w-full h-40 object-cover -mx-6 -mt-6 mb-4 rounded-t-xl" />
                             {enrolled && (
                                 <div className="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-sm flex items-center gap-1">
                                     <CheckCircle2 size={12} /> Enrolled
                                 </div>
                             )}
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between items-start mb-2">
                                <Badge color="blue">Development</Badge>
                                <span className="font-bold text-slate-900">${course.price}</span>
                            </div>
                            <h3 className="font-bold text-lg text-slate-900 mb-1">{course.title}</h3>
                            <p className="text-sm text-slate-500 mb-4 line-clamp-2">{course.description}</p>
                            <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
                                <span className="flex items-center gap-1"><Clock size={14}/> 12h 30m</span>
                                <span>•</span>
                                <span>{course.modules} Modules</span>
                            </div>
                          </div>
                          
                          {enrolled ? (
                               <Button 
                                    className="w-full mt-auto" 
                                    variant="secondary"
                                    onClick={() => setSelectedCourse(course)}
                                >
                                    Go to Course
                                </Button>
                          ) : (
                                <Button 
                                    className="w-full mt-auto" 
                                    onClick={() => handleEnroll(course.id)}
                                    isLoading={enrollProcessing === course.id}
                                >
                                    Enroll Now
                                </Button>
                          )}
                      </Card>
                  )})}
              </div>
          </div>
      );
  }

  // --- VIEW: BILLING ---
  if (view === 'billing') {
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Billing & Invoices</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card title="Current Subscription" className="border-l-4 border-l-green-500">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h3 className="font-bold text-lg">All-Access Pass</h3>
                            <p className="text-slate-500 text-sm">Billed Monthly</p>
                        </div>
                        <Badge color="green">Active</Badge>
                    </div>
                    <div className="flex items-baseline gap-1 mb-4">
                        <span className="text-2xl font-bold">$29.00</span>
                        <span className="text-slate-400">/month</span>
                    </div>
                    <p className="text-sm text-slate-600 mb-4">Next payment due: <span className="font-semibold">Nov 24, 2023</span></p>
                    <div className="flex gap-2">
                        <Button variant="secondary" className="w-full text-sm">Update Method</Button>
                        <Button variant="danger" className="w-full text-sm">Cancel Plan</Button>
                    </div>
                </Card>
                <Card title="Payment Methods">
                     <div className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg mb-3">
                        <CreditCard className="text-blue-600" />
                        <div className="flex-1">
                            <p className="font-semibold text-sm">Visa ending in 4242</p>
                            <p className="text-xs text-slate-500">Expires 12/25</p>
                        </div>
                        <Badge color="blue">Default</Badge>
                     </div>
                     <Button variant="ghost" className="w-full">+ Add New Payment Method</Button>
                </Card>
            </div>

            <Card title="Invoice History">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 font-medium">
                        <tr>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4">Invoice</th>
                            <th className="px-6 py-4">Amount</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-right">Download</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        <tr>
                            <td className="px-6 py-4">Oct 24, 2023</td>
                            <td className="px-6 py-4">INV-2023-001</td>
                            <td className="px-6 py-4">$29.00</td>
                            <td className="px-6 py-4"><Badge color="green">Paid</Badge></td>
                            <td className="px-6 py-4 text-right"><button className="text-blue-600 hover:underline flex items-center gap-1 justify-end"><Download size={14}/> PDF</button></td>
                        </tr>
                         <tr>
                            <td className="px-6 py-4">Sep 24, 2023</td>
                            <td className="px-6 py-4">INV-2023-002</td>
                            <td className="px-6 py-4">$29.00</td>
                            <td className="px-6 py-4"><Badge color="green">Paid</Badge></td>
                            <td className="px-6 py-4 text-right"><button className="text-blue-600 hover:underline flex items-center gap-1 justify-end"><Download size={14}/> PDF</button></td>
                        </tr>
                    </tbody>
                </table>
            </Card>
        </div>
    );
  }

  // --- VIEW: SCHEDULE ---
  if (view === 'schedule') {
      return (
          <div className="space-y-6">
              <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-slate-900">Class Schedule</h2>
                  <Button variant="secondary" icon={Calendar}>Sync to Calendar</Button>
              </div>
              <div className="grid gap-4">
                  {classes.map((cls) => {
                      const startTime = new Date(cls.startTime);
                      return (
                        <Card key={cls.id} className="flex flex-col md:flex-row md:items-center gap-6 p-6 border-l-4 border-l-blue-500">
                            <div className="flex flex-col items-center justify-center bg-blue-50 text-blue-700 rounded-xl p-4 min-w-[100px]">
                                    <span className="text-2xl font-bold">{startTime.getDate()}</span>
                                    <span className="text-xs font-bold uppercase">{startTime.toLocaleDateString('en-US', { month: 'short' })}</span>
                                    <span className="text-xs opacity-75">{startTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-slate-900">{cls.title}</h3>
                                <p className="text-slate-500 flex items-center gap-2 text-sm mt-1">
                                    <Clock size={14} /> {cls.durationMinutes} minutes • Prof. Snape
                                </p>
                            </div>
                            <Button icon={Video}>Join Class</Button>
                        </Card>
                      );
                  })}
              </div>
          </div>
      );
  }

   // --- VIEW: SUPPORT ---
   if (view === 'support') {
    return (
        <div className="space-y-6 max-w-2xl mx-auto">
             <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2"><LifeBuoy className="text-blue-600"/> Help & Support</h2>
             <Card title="Submit a Ticket">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                        <input className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none" placeholder="e.g., Trouble accessing course content" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                        <select className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none bg-white">
                            <option>Technical Issue</option>
                            <option>Billing</option>
                            <option>Course Content</option>
                            <option>Other</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                        <textarea className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none h-32" placeholder="Describe your issue..." />
                    </div>
                    <div className="flex justify-end">
                        <Button icon={Send}>Submit Ticket</Button>
                    </div>
                </div>
             </Card>

             <div className="grid grid-cols-2 gap-4">
                 <Card className="text-center p-6 hover:bg-slate-50 cursor-pointer transition-colors">
                     <MessageSquare className="mx-auto text-green-500 mb-2" size={28} />
                     <h4 className="font-bold text-slate-900">Live Chat</h4>
                     <p className="text-xs text-slate-500">Available 9am - 5pm</p>
                 </Card>
                 <Card className="text-center p-6 hover:bg-slate-50 cursor-pointer transition-colors">
                     <CheckCircle2 className="mx-auto text-blue-500 mb-2" size={28} />
                     <h4 className="font-bold text-slate-900">FAQs</h4>
                     <p className="text-xs text-slate-500">Instant answers</p>
                 </Card>
             </div>
        </div>
    );
}

  // --- VIEW: DEFAULT (LEARNING) ---
  const enrolledCourses = allCourses.filter(c => isEnrolled(c.id));

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Greeting & Wisdom */}
      <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome back, {currentUser.name.split(' ')[0]}!</h1>
          {dailyWisdom && (
              <div className="mt-2 flex items-start gap-2 text-slate-600 bg-white/50 p-3 rounded-lg border border-slate-100 inline-block">
                  <Sparkles size={16} className="text-yellow-500 mt-1 shrink-0" />
                  <p className="italic text-sm">"{dailyWisdom.text}" <span className="font-semibold not-italic text-slate-400 ml-1">— {dailyWisdom.source}</span></p>
              </div>
          )}
      </div>

      {/* Hero Section: Next Action */}
      {nextClass && (
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -mr-20 -mt-20"></div>
            
            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <span className="px-2 py-1 bg-red-500 text-white text-xs font-bold uppercase rounded animate-pulse">Up Next</span>
                        <span className="text-blue-100 text-sm font-medium flex items-center gap-1"><Clock size={14}/> Starts in {timeLeft}</span>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold mb-2">{nextClass.title}</h1>
                    <p className="text-blue-100 text-lg">with Prof. Snape • {nextClass.durationMinutes} mins</p>
                </div>
                <div className="flex-shrink-0">
                    <Button className="bg-white text-blue-600 hover:bg-blue-50 border-none text-lg px-8 py-4 shadow-xl hover:scale-105 transition-transform">
                        Join Class Now
                    </Button>
                    <p className="text-[10px] text-blue-200 text-center mt-2">Attendance marked automatically</p>
                </div>
            </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Personal Feedback */}
        <div className="lg:col-span-2 space-y-6">
             <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                 <BookOpen size={20} className="text-blue-500"/> My Enrolled Courses
             </h3>
             
             {enrolledCourses.length === 0 && (
                 <Card className="text-center py-10 border-dashed">
                     <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                         <BookOpen className="text-slate-400" />
                     </div>
                     <h3 className="text-lg font-semibold text-slate-700">No courses yet</h3>
                     <p className="text-slate-500 mb-4">Browse our catalog to find your next skill.</p>
                     <Button>Browse Catalog</Button>
                 </Card>
             )}

             {enrolledCourses.map((course, idx) => (
                <Card key={course.id} className="flex flex-col md:flex-row gap-6 items-center p-2">
                    <img src={course.thumbnail} className="w-full md:w-40 h-24 object-cover rounded-lg" alt={course.title} />
                    <div className="flex-1 w-full">
                        <div className="flex justify-between mb-1">
                            <h4 className="font-bold text-slate-900">{course.title}</h4>
                            <span className="text-sm text-slate-500">30%</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2 mb-2">
                            <div className="bg-blue-600 h-2 rounded-full" style={{ width: '30%' }}></div>
                        </div>
                        <p className="text-xs text-slate-500">Next: Module 2: Advanced Patterns</p>
                    </div>
                    <Button 
                        variant="secondary" 
                        icon={PlayCircle} 
                        className="shrink-0"
                        onClick={() => setSelectedCourse(course)}
                    >
                        Resume
                    </Button>
                </Card>
             ))}
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
             {/* Teacher Note */}
             <Card className="bg-yellow-50 border-yellow-100">
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-white rounded-full shadow-sm">
                        <MessageSquare size={20} className="text-yellow-600" />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-slate-900 mb-1">Feedback</h4>
                        <p className="text-sm text-slate-800 italic mb-3">
                            "Great job on the last assignment, Harry! Your use of custom hooks was very clean."
                        </p>
                        <div className="flex items-center gap-2">
                             <img src={teacherAvatar} className="w-6 h-6 rounded-full" alt="Prof" />
                             <span className="text-xs font-bold text-slate-600">Prof. Snape</span>
                        </div>
                    </div>
                </div>
             </Card>

             {/* Subscription Settings */}
             <Card title="Subscription">
                <div className="space-y-3">
                    <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-600">Plan</span>
                        <Badge color="green">Active</Badge>
                    </div>
                    <p className="text-xs text-slate-400">Renews on: Dec 12, 2024</p>
                    <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
                        <button className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900">
                            <PauseCircle size={16} /> Pause Classes
                        </button>
                         <button className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700">
                            <XCircle size={16} /> Cancel Subscription
                        </button>
                    </div>
                </div>
             </Card>
        </div>
      </div>
    </div>
  );
};
