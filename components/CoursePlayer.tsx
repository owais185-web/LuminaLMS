import React, { useState } from 'react';
import { Course, Module, Lesson } from '../types';
import { PlayCircle, CheckCircle, Lock, FileText, Download, ChevronDown, ChevronRight, ArrowLeft } from 'lucide-react';
import { Button, Badge } from './Common';

interface CoursePlayerProps {
  course: Course;
  onBack: () => void;
}

export const CoursePlayer: React.FC<CoursePlayerProps> = ({ course, onBack }) => {
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(
    course.content?.[0]?.lessons?.[0] || null
  );
  const [expandedModules, setExpandedModules] = useState<string[]>(
    course.content?.map(m => m.id) || []
  );
  const [activeTab, setActiveTab] = useState<'notes' | 'resources' | 'quiz'>('notes');

  const toggleModule = (modId: string) => {
    setExpandedModules(prev => 
      prev.includes(modId) ? prev.filter(id => id !== modId) : [...prev, modId]
    );
  };

  if (!course.content) return <div>No content available for this course.</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] -m-4 md:-m-8 bg-black text-white overflow-hidden">
      {/* Header */}
      <div className="h-16 bg-slate-900 flex items-center px-4 md:px-6 justify-between border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="text-slate-400 hover:text-white transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h2 className="font-semibold truncate max-w-[200px] md:max-w-md">{course.title}</h2>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="hidden md:inline text-slate-400">Progress: 45%</span>
          <div className="w-24 bg-slate-700 h-2 rounded-full hidden md:block">
            <div className="bg-green-500 h-2 rounded-full" style={{ width: '45%' }}></div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Main Content Area (Video) */}
        <div className="flex-1 flex flex-col bg-slate-950 relative overflow-y-auto">
          <div className="aspect-video bg-black relative flex items-center justify-center group">
             {/* Simulated Video Player */}
             <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10 pointer-events-none group-hover:opacity-100 opacity-0 transition-opacity" />
             
             {activeLesson?.type === 'video' ? (
                 <div className="text-center">
                     <PlayCircle size={64} className="text-white opacity-80 mx-auto mb-4" />
                     <p className="text-slate-400 font-mono">Secure Stream: {activeLesson.id}</p>
                     <p className="text-slate-500 text-xs mt-2">DRM Protected • ID: {course.id}</p>
                 </div>
             ) : (
                 <div className="text-center p-8">
                     <FileText size={64} className="text-slate-600 mx-auto mb-4" />
                     <h3 className="text-xl font-bold">{activeLesson?.title}</h3>
                     <Button className="mt-4" variant="secondary">Open Content</Button>
                 </div>
             )}

             {/* Mock Controls */}
             <div className="absolute bottom-0 left-0 right-0 p-4 z-20 flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="text-white cursor-pointer"><PlayCircle size={24}/></div>
                <div className="flex-1 h-1 bg-slate-600 rounded-full overflow-hidden">
                    <div className="w-1/3 h-full bg-red-600"></div>
                </div>
                <div className="text-xs text-white">05:20 / 15:00</div>
             </div>
          </div>

          {/* Lesson Details & Tabs */}
          <div className="p-6 bg-white text-slate-900 flex-1">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-2xl font-bold mb-2">{activeLesson?.title}</h1>
                    <p className="text-slate-500">Lesson {activeLesson?.id.replace('l','')} • {activeLesson?.duration}</p>
                </div>
                <Button variant="primary" icon={CheckCircle} className={activeLesson?.isCompleted ? "bg-green-600 hover:bg-green-700" : ""}>
                    {activeLesson?.isCompleted ? "Completed" : "Mark Complete"}
                </Button>
            </div>

            <div className="border-b border-slate-200 mb-6">
                <div className="flex gap-6">
                    {['notes', 'resources', 'quiz'].map(tab => (
                        <button 
                            key={tab}
                            onClick={() => setActiveTab(tab as any)}
                            className={`pb-3 px-1 capitalize font-medium transition-colors border-b-2 ${
                                activeTab === tab ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            <div className="prose max-w-none text-slate-600">
                {activeTab === 'notes' && (
                    <div className="space-y-4">
                        <h3 className="text-lg font-bold text-slate-800">Key Takeaways</h3>
                        <p>In this lesson, we covered the fundamental structure of the library. Remember that the core entry point is initialized with your API key.</p>
                        <ul className="list-disc pl-5 space-y-2">
                            <li>Initialization patterns</li>
                            <li>Error handling strategies</li>
                            <li>Performance optimization tips</li>
                        </ul>
                    </div>
                )}
                {activeTab === 'resources' && (
                    <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50">
                            <div className="flex items-center gap-3">
                                <FileText className="text-red-500" size={20} />
                                <span>Lecture Slides.pdf</span>
                            </div>
                            <Download size={16} className="text-slate-400" />
                        </div>
                         <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50">
                            <div className="flex items-center gap-3">
                                <FileText className="text-blue-500" size={20} />
                                <span>Source Code.zip</span>
                            </div>
                            <Download size={16} className="text-slate-400" />
                        </div>
                    </div>
                )}
                 {activeTab === 'quiz' && (
                    <div className="text-center py-8 border border-dashed border-slate-300 rounded-lg bg-slate-50">
                        <p className="text-slate-500 mb-4">Test your knowledge of this module.</p>
                        <Button>Start Quiz</Button>
                    </div>
                )}
            </div>
          </div>
        </div>

        {/* Sidebar (Curriculum) */}
        <div className="w-full md:w-80 bg-slate-50 border-l border-slate-200 flex flex-col shrink-0 h-1/2 md:h-auto overflow-y-auto text-slate-900">
           <div className="p-4 border-b border-slate-200 font-bold text-lg">Course Content</div>
           <div className="flex-1 overflow-y-auto">
               {course.content.map((module, idx) => (
                   <div key={module.id} className="border-b border-slate-100">
                       <button 
                         onClick={() => toggleModule(module.id)}
                         className="w-full px-4 py-3 flex items-center justify-between bg-white hover:bg-slate-50 transition-colors"
                       >
                           <span className="font-medium text-sm text-left">{module.title}</span>
                           {expandedModules.includes(module.id) ? <ChevronDown size={16}/> : <ChevronRight size={16}/>}
                       </button>
                       
                       {expandedModules.includes(module.id) && (
                           <div className="bg-slate-50">
                               {module.lessons.map(lesson => {
                                   const isActive = activeLesson?.id === lesson.id;
                                   return (
                                       <button 
                                            key={lesson.id}
                                            onClick={() => !lesson.isLocked && setActiveLesson(lesson)}
                                            disabled={lesson.isLocked}
                                            className={`w-full px-4 py-3 flex items-center gap-3 text-sm transition-colors ${
                                                isActive ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600' : 'text-slate-600 hover:bg-slate-100'
                                            } ${lesson.isLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                                       >
                                           <div className="shrink-0">
                                               {lesson.isCompleted ? (
                                                   <CheckCircle size={16} className="text-green-500" />
                                               ) : lesson.isLocked ? (
                                                   <Lock size={16} className="text-slate-400" />
                                               ) : (
                                                   <PlayCircle size={16} className={isActive ? "text-blue-600" : "text-slate-400"} />
                                               )}
                                           </div>
                                           <div className="flex-1 text-left truncate">
                                               <p className="truncate">{lesson.title}</p>
                                               <p className="text-xs opacity-70 mt-0.5">{lesson.duration}</p>
                                           </div>
                                       </button>
                                   )
                               })}
                           </div>
                       )}
                   </div>
               ))}
           </div>
        </div>
      </div>
    </div>
  );
};