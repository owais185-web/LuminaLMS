
import React, { useState, useEffect } from 'react';
import { Card, Button, InputField, Badge } from '../components/Common';
import { db } from '../services/db';
import { Plus, Calendar, Video, Lock, Wand2, AlertTriangle, Users, Search, Save, ChevronDown, ChevronRight, FileText, Film, Trash2, Shield, Globe, Eye } from 'lucide-react';
import { generateCourseOutline } from '../services/geminiService';
import { Course, Module, Lesson, CourseSecurityConfig } from '../types';

interface TeacherDashboardProps {
    view: string;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ view }) => {
  const [isScheduling, setIsScheduling] = useState(view === 'schedule');
  const [aiLoading, setAiLoading] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);

  // Editor State
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [activeTab, setActiveTab] = useState<'details' | 'curriculum' | 'security'>('details');

  useEffect(() => {
      setCourses(db.courses.getAll());
  }, []);

  useEffect(() => {
      if(view === 'schedule') setIsScheduling(true);
  }, [view]);

  const handleCreateCourse = () => {
    const newCourse: Course = {
        id: `c${Date.now()}`,
        title: 'New Untitled Course',
        instructor: 'Prof. Snape',
        students: 0,
        revenue: 0,
        status: 'draft',
        thumbnail: 'https://picsum.photos/seed/new/400/200',
        modules: 0,
        price: 0,
        description: '',
        content: [],
        securityConfig: {
            drmEnabled: false,
            allowedDomains: [],
            watermarkText: ''
        }
    };
    setEditingCourse(newCourse);
    setActiveTab('details');
  };

  const handleEditCourse = (course: Course) => {
      setEditingCourse({ ...course });
      setActiveTab('details');
  };

  const handleSaveCourse = () => {
    if (!editingCourse) return;
    // Check if it exists
    const existing = courses.find(c => c.id === editingCourse.id);
    if (existing) {
        db.courses.update(editingCourse);
        setCourses(prev => prev.map(c => c.id === editingCourse.id ? editingCourse : c));
    } else {
        db.courses.add(editingCourse);
        setCourses(prev => [editingCourse, ...prev]);
    }
    setEditingCourse(null);
  };

  const handleAiGenerate = async () => {
    if (!editingCourse?.title) return;
    setAiLoading(true);
    const outline = await generateCourseOutline(editingCourse.title);
    setEditingCourse(prev => prev ? ({ ...prev, description: outline }) : null);
    setAiLoading(false);
  };

  // Editor Sub-components
  const renderEditorTabs = () => (
      <div className="flex gap-1 border-b border-slate-200 mb-6">
          {['details', 'curriculum', 'security'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-6 py-3 font-medium text-sm capitalize border-b-2 transition-colors ${
                    activeTab === tab 
                    ? 'border-blue-600 text-blue-600 bg-blue-50/50' 
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                  {tab}
              </button>
          ))}
      </div>
  );

  const renderCurriculumEditor = () => {
      if (!editingCourse) return null;
      const content = editingCourse.content || [];

      const addModule = () => {
          const newModule: Module = {
              id: `m${Date.now()}`,
              title: `Module ${content.length + 1}`,
              lessons: []
          };
          setEditingCourse({ ...editingCourse, content: [...content, newModule], modules: content.length + 1 });
      };

      const addLesson = (moduleId: string) => {
          const updatedContent = content.map(m => {
              if (m.id === moduleId) {
                  return {
                      ...m,
                      lessons: [...m.lessons, {
                          id: `l${Date.now()}`,
                          title: 'New Lesson',
                          duration: '00:00',
                          type: 'video',
                          isCompleted: false,
                          isLocked: false
                      } as Lesson]
                  };
              }
              return m;
          });
          setEditingCourse({ ...editingCourse, content: updatedContent });
      };

      const updateLesson = (moduleId: string, lessonId: string, field: string, value: any) => {
        const updatedContent = content.map(m => {
            if (m.id === moduleId) {
                return {
                    ...m,
                    lessons: m.lessons.map(l => l.id === lessonId ? { ...l, [field]: value } : l)
                };
            }
            return m;
        });
        setEditingCourse({ ...editingCourse, content: updatedContent });
      };

      return (
          <div className="space-y-6">
              <div className="flex justify-between items-center">
                  <h3 className="font-bold text-lg text-slate-800">Modules & Lessons</h3>
                  <Button onClick={addModule} variant="secondary" icon={Plus} className="text-xs">Add Module</Button>
              </div>

              {content.length === 0 && (
                  <div className="text-center py-10 border-2 border-dashed border-slate-200 rounded-xl">
                      <p className="text-slate-500">No content yet. Start by adding a module.</p>
                  </div>
              )}

              {content.map((module, mIdx) => (
                  <div key={module.id} className="border border-slate-200 rounded-lg bg-white overflow-hidden">
                      <div className="bg-slate-50 px-4 py-3 flex justify-between items-center border-b border-slate-100">
                          <input 
                            className="bg-transparent font-bold text-slate-700 focus:outline-none border-b border-transparent focus:border-blue-400"
                            value={module.title}
                            onChange={e => {
                                const newContent = [...content];
                                newContent[mIdx].title = e.target.value;
                                setEditingCourse({ ...editingCourse, content: newContent });
                            }}
                          />
                          <Button onClick={() => addLesson(module.id)} variant="secondary" className="h-7 text-xs px-2">Add Lesson</Button>
                      </div>
                      <div className="divide-y divide-slate-100">
                          {module.lessons.map(lesson => (
                              <div key={lesson.id} className="p-4 flex flex-col gap-3 hover:bg-slate-50 transition-colors">
                                  <div className="flex items-start gap-3">
                                      <div className="mt-2 text-slate-400 cursor-grab">
                                          {lesson.type === 'video' ? <Film size={16} /> : <FileText size={16} />}
                                      </div>
                                      <div className="flex-1 space-y-2">
                                            <input 
                                                className="w-full font-medium text-sm bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none"
                                                value={lesson.title}
                                                onChange={e => updateLesson(module.id, lesson.id, 'title', e.target.value)}
                                                placeholder="Lesson Title"
                                            />
                                            <div className="flex gap-2">
                                                 <select 
                                                    className="text-xs border border-slate-200 rounded px-2 py-1"
                                                    value={lesson.type}
                                                    onChange={e => updateLesson(module.id, lesson.id, 'type', e.target.value)}
                                                 >
                                                     <option value="video">Video</option>
                                                     <option value="quiz">Quiz</option>
                                                     <option value="pdf">PDF Document</option>
                                                 </select>
                                                 <input 
                                                    className="text-xs border border-slate-200 rounded px-2 py-1 w-20"
                                                    value={lesson.duration}
                                                    onChange={e => updateLesson(module.id, lesson.id, 'duration', e.target.value)}
                                                    placeholder="Duration"
                                                 />
                                            </div>
                                            {lesson.type === 'video' && (
                                                <input 
                                                    className="w-full text-xs border border-slate-200 rounded px-2 py-1 bg-slate-50"
                                                    value={lesson.videoUrl || ''}
                                                    onChange={e => updateLesson(module.id, lesson.id, 'videoUrl', e.target.value)}
                                                    placeholder="Enter Video URL (Vimeo/AWS)..."
                                                />
                                            )}
                                      </div>
                                      <button className="text-red-400 hover:text-red-600 p-1"><Trash2 size={16}/></button>
                                  </div>
                              </div>
                          ))}
                          {module.lessons.length === 0 && <div className="p-4 text-xs text-slate-400 italic">No lessons in this module.</div>}
                      </div>
                  </div>
              ))}
          </div>
      );
  };

  const renderSecurityEditor = () => {
    if (!editingCourse) return null;
    const config = editingCourse.securityConfig || { drmEnabled: false, allowedDomains: [], watermarkText: '' };

    const updateConfig = (field: keyof CourseSecurityConfig, value: any) => {
        setEditingCourse({
            ...editingCourse,
            securityConfig: { ...config, [field]: value }
        });
    };

    return (
        <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg flex gap-3 items-start">
                <Shield className="text-blue-600 mt-1" size={20} />
                <div>
                    <h4 className="font-bold text-blue-900 text-sm">Enterprise Grade Security</h4>
                    <p className="text-xs text-blue-700 mt-1">
                        Lumina integrates with AWS MediaConvert & Vimeo Enterprise to apply DRM (Digital Rights Management) to your content. 
                        This prevents screen recording and unauthorized downloads.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card title="Video Protection">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <label className="font-semibold text-slate-800 block">Enable DRM Encryption</label>
                                <p className="text-xs text-slate-500">Encrypts video stream chunks.</p>
                            </div>
                            <input 
                                type="checkbox" 
                                checked={config.drmEnabled}
                                onChange={e => updateConfig('drmEnabled', e.target.checked)}
                                className="w-5 h-5 text-blue-600 rounded"
                            />
                        </div>
                         <div className="flex items-center justify-between">
                            <div>
                                <label className="font-semibold text-slate-800 block">Dynamic Watermarking</label>
                                <p className="text-xs text-slate-500">Overlays viewer ID on video.</p>
                            </div>
                            <input 
                                type="checkbox" 
                                checked={!!config.watermarkText}
                                onChange={e => updateConfig('watermarkText', e.target.checked ? '{student_id}' : '')}
                                className="w-5 h-5 text-blue-600 rounded"
                            />
                        </div>
                        {config.watermarkText && (
                            <InputField 
                                label="Watermark Pattern" 
                                value={config.watermarkText}
                                onChange={e => updateConfig('watermarkText', e.target.value)}
                            />
                        )}
                    </div>
                </Card>

                <Card title="Access Control">
                     <div className="space-y-4">
                        <label className="font-semibold text-slate-800 flex items-center gap-2">
                            <Globe size={16} /> Domain Restrictions
                        </label>
                        <p className="text-xs text-slate-500 mb-2">Only allow video playback on these domains.</p>
                        <textarea 
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm h-32 font-mono"
                            placeholder="lumina.edu, my-school.org"
                            value={config.allowedDomains.join(', ')}
                            onChange={e => updateConfig('allowedDomains', e.target.value.split(',').map(s => s.trim()))}
                        />
                     </div>
                </Card>
            </div>
        </div>
    );
  };

  // --- COURSE EDITOR VIEW ---
  if (editingCourse) {
      return (
          <div className="h-full flex flex-col">
              {/* Editor Header */}
              <div className="flex justify-between items-center mb-6 sticky top-0 bg-slate-50 z-10 pb-4 border-b border-slate-200">
                  <div className="flex items-center gap-4">
                      <button onClick={() => setEditingCourse(null)} className="text-slate-500 hover:text-slate-800">Cancel</button>
                      <h2 className="text-2xl font-bold text-slate-900">
                        {editingCourse.id.startsWith('c1') ? 'Edit Course' : 'Create Course'}
                      </h2>
                  </div>
                  <div className="flex gap-3">
                      <Button variant="secondary" icon={Eye}>Preview</Button>
                      <Button onClick={handleSaveCourse} icon={Save}>Save Changes</Button>
                  </div>
              </div>

              {renderEditorTabs()}

              <div className="max-w-4xl mx-auto w-full pb-20">
                  {activeTab === 'details' && (
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-2">
                          <div className="space-y-4">
                              <InputField 
                                  label="Course Title" 
                                  value={editingCourse.title}
                                  onChange={e => setEditingCourse({...editingCourse, title: e.target.value})}
                              />
                              <div className="grid grid-cols-2 gap-4">
                                  <InputField 
                                      label="Price ($)" 
                                      type="number"
                                      value={editingCourse.price}
                                      onChange={e => setEditingCourse({...editingCourse, price: Number(e.target.value)})}
                                  />
                                  <div>
                                      <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                                      <select 
                                          className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                                          value={editingCourse.status}
                                          onChange={e => setEditingCourse({...editingCourse, status: e.target.value as any})}
                                      >
                                          <option value="draft">Draft</option>
                                          <option value="published">Published</option>
                                      </select>
                                  </div>
                              </div>
                              <div>
                                  <label className="block text-sm font-medium text-slate-700 mb-1">Thumbnail URL</label>
                                  <input 
                                      className="w-full px-3 py-2 border border-slate-300 rounded-lg mb-2 text-sm"
                                      value={editingCourse.thumbnail}
                                      onChange={e => setEditingCourse({...editingCourse, thumbnail: e.target.value})}
                                  />
                                  {editingCourse.thumbnail && (
                                      <img src={editingCourse.thumbnail} className="w-full h-32 object-cover rounded-lg border border-slate-200" alt="Preview" />
                                  )}
                              </div>
                          </div>
                          <div className="space-y-2">
                              <div className="flex justify-between items-center">
                                  <label className="block text-sm font-medium text-slate-700">Course Description / Syllabus</label>
                                  <Button 
                                      variant="ghost" 
                                      className="text-xs h-6" 
                                      icon={Wand2} 
                                      onClick={handleAiGenerate}
                                      isLoading={aiLoading}
                                  >
                                      AI Outline
                                  </Button>
                              </div>
                              <textarea 
                                  className="w-full px-3 py-2 border border-slate-300 rounded-lg h-[400px] font-mono text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-100"
                                  value={editingCourse.description}
                                  onChange={e => setEditingCourse({...editingCourse, description: e.target.value})}
                                  placeholder="# Week 1..."
                              />
                          </div>
                       </div>
                  )}

                  {activeTab === 'curriculum' && (
                      <div className="animate-in fade-in slide-in-from-bottom-2">
                          {renderCurriculumEditor()}
                      </div>
                  )}

                  {activeTab === 'security' && (
                      <div className="animate-in fade-in slide-in-from-bottom-2">
                          {renderSecurityEditor()}
                      </div>
                  )}
              </div>
          </div>
      );
  }

  // --- VIEW: STUDENT PROGRESS ---
  if (view === 'progress') {
      return (
          <div className="space-y-6">
              <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-slate-900">Student Progress</h2>
                  <div className="flex gap-2">
                      <Button variant="secondary" icon={Search}>Search Student</Button>
                      <Button variant="secondary" icon={Calendar}>Attendance Report</Button>
                  </div>
              </div>
              <Card>
                  <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-slate-500 font-medium">
                          <tr>
                              <th className="px-6 py-4">Student</th>
                              <th className="px-6 py-4">Course</th>
                              <th className="px-6 py-4">Progress</th>
                              <th className="px-6 py-4">Last Active</th>
                              <th className="px-6 py-4">Grade</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                          <tr>
                              <td className="px-6 py-4 font-medium text-slate-900">Harry P.</td>
                              <td className="px-6 py-4">Advanced Potions & React Hooks</td>
                              <td className="px-6 py-4">
                                  <div className="flex items-center gap-2">
                                      <div className="w-24 bg-slate-100 rounded-full h-2">
                                          <div className="bg-green-500 h-2 rounded-full" style={{width: '75%'}}></div>
                                      </div>
                                      <span className="text-xs text-slate-500">75%</span>
                                  </div>
                              </td>
                              <td className="px-6 py-4 text-slate-500">2 hours ago</td>
                              <td className="px-6 py-4"><Badge color="green">A-</Badge></td>
                          </tr>
                      </tbody>
                  </table>
              </Card>
          </div>
      );
  }

  // --- VIEW: DEFAULT (COURSES & OVERVIEW) ---
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-slate-900">Course Management</h2>
           <p className="text-slate-500">Create content and manage your live sessions.</p>
        </div>
        <div className="flex gap-3">
            <Button onClick={() => setIsScheduling(true)} variant="secondary" icon={Calendar}>
                Schedule Live Class
            </Button>
            <Button onClick={handleCreateCourse} icon={Plus} className="shadow-blue-500/20 shadow-lg">
                Create New Course
            </Button>
        </div>
      </div>

      {/* Schedule Modal */}
      {isScheduling && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-slate-800">Schedule Live Session</h3>
                    <button onClick={() => setIsScheduling(false)} className="text-slate-400 hover:text-slate-600">Close</button>
                </div>
                <div className="space-y-4">
                    <InputField label="Session Title" placeholder="e.g., Weekly Q&A" />
                    <div className="grid grid-cols-2 gap-4">
                        <InputField label="Date" type="date" />
                        <InputField label="Time" type="time" />
                    </div>
                    
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex gap-3 items-start">
                        <AlertTriangle className="text-yellow-600 shrink-0 mt-0.5" size={18} />
                        <div>
                            <p className="text-xs font-bold text-yellow-800">Mandatory Policy</p>
                            <p className="text-xs text-yellow-700 mt-1">
                                Cancellations or rescheduling require a minimum <span className="font-bold">4-hour advance notice</span> to students. Admin will be notified of late changes.
                            </p>
                        </div>
                    </div>

                    <div className="pt-2">
                        <Button className="w-full" icon={Video}>Generate Zoom Link & Schedule</Button>
                    </div>
                </div>
            </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(course => (
          <Card key={course.id} className="hover:shadow-md transition-shadow">
            <div className="relative h-32 -mx-6 -mt-6 mb-4 bg-slate-200">
              <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
              <div className="absolute top-2 right-2">
                <Badge color={course.status === 'published' ? 'green' : 'yellow'}>{course.status}</Badge>
              </div>
            </div>
            <h3 className="font-bold text-lg text-slate-900 mb-1 truncate">{course.title}</h3>
            <div className="flex justify-between text-sm text-slate-500 mb-4">
              <span>{course.students} Students</span>
              <span>{course.modules} Modules</span>
            </div>
            <div className="flex gap-2">
               <Button onClick={() => handleEditCourse(course)} variant="secondary" className="flex-1 text-xs">Edit</Button>
               <Button variant="secondary" className="flex-1 text-xs" icon={Calendar}>Schedule</Button>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-12">
         <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Video className="text-blue-500" /> Upcoming Live Sessions
         </h3>
         <Card>
            <div className="divide-y divide-slate-100">
                <div className="py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                            24
                        </div>
                        <div>
                            <h4 className="font-semibold text-slate-900">Advanced React Patterns Q&A</h4>
                            <p className="text-sm text-slate-500">Starting in 45 minutes • 124 registered</p>
                        </div>
                    </div>
                    <Button>Start Class</Button>
                </div>
            </div>
         </Card>
      </div>
    </div>
  );
};
