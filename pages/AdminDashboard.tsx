
import React, { useState, useEffect } from 'react';
import { Card, Badge, Skeleton, Button, InputField } from '../components/Common';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { ADMIN_STATS } from '../constants';
import { db } from '../services/db';
import { TrendingUp, Users, DollarSign, AlertCircle, CheckCircle2, XCircle, Search, MoreHorizontal, FileText, MessageCircle, Send, Trash2, Plus } from 'lucide-react';
import { User, Announcement } from '../types';

interface AdminDashboardProps {
  view: string;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ view }) => {
  const [loading, setLoading] = useState(true);
  
  // Persistent State
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '', audience: 'all' });
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [newUserForm, setNewUserForm] = useState({ name: '', email: '', role: 'student', password: '' });

  // Initialize Data from DB
  useEffect(() => {
      setUsers(db.users.getAll());
      setAnnouncements(db.announcements.getAll());
  }, []);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, [view]);

  const handlePostAnnouncement = () => {
    if(!newAnnouncement.title || !newAnnouncement.content) return;
    
    const post: Announcement = {
        id: Date.now().toString(),
        title: newAnnouncement.title,
        content: newAnnouncement.content,
        audience: newAnnouncement.audience as any,
        date: new Date(),
        author: 'Admin Alice'
    };
    
    // Save to DB
    db.announcements.add(post);
    
    // Update Local State
    setAnnouncements(prev => [post, ...prev]);
    setNewAnnouncement({ title: '', content: '', audience: 'all' });
  };

  const handleDeleteAnnouncement = (id: string) => {
      db.announcements.delete(id);
      setAnnouncements(prev => prev.filter(a => a.id !== id));
  };

  const handleCreateUser = () => {
      if (!newUserForm.name || !newUserForm.email || !newUserForm.password) return;
      
      const newUser: User = {
          id: Date.now().toString(),
          name: newUserForm.name,
          email: newUserForm.email,
          role: newUserForm.role as any,
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(newUserForm.name)}&background=random&color=fff`,
          password: newUserForm.password
      };

      // Save to DB
      db.users.add(newUser);

      // Update Local State
      setUsers(prev => [...prev, newUser]);
      setIsCreatingUser(false);
      setNewUserForm({ name: '', email: '', role: 'student', password: '' });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <Skeleton className="h-32" /><Skeleton className="h-32" /><Skeleton className="h-32" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  // --- VIEW: ANNOUNCEMENTS ---
  if (view === 'announcements') {
      return (
          <div className="space-y-6">
              <h2 className="text-2xl font-bold text-slate-900">Platform Announcements</h2>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Composer */}
                  <div className="lg:col-span-1">
                      <Card title="New Announcement" className="sticky top-24">
                          <div className="space-y-4">
                              <InputField 
                                label="Title" 
                                value={newAnnouncement.title}
                                onChange={e => setNewAnnouncement({...newAnnouncement, title: e.target.value})}
                                placeholder="e.g., System Maintenance"
                              />
                              <div>
                                  <label className="block text-sm font-medium text-slate-700 mb-1">Audience</label>
                                  <select 
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none bg-white"
                                    value={newAnnouncement.audience}
                                    onChange={e => setNewAnnouncement({...newAnnouncement, audience: e.target.value})}
                                  >
                                      <option value="all">All Users</option>
                                      <option value="students">Students Only</option>
                                      <option value="teachers">Teachers Only</option>
                                  </select>
                              </div>
                              <div>
                                  <label className="block text-sm font-medium text-slate-700 mb-1">Content</label>
                                  <textarea 
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none h-32" 
                                    placeholder="Write your message..." 
                                    value={newAnnouncement.content}
                                    onChange={e => setNewAnnouncement({...newAnnouncement, content: e.target.value})}
                                  />
                              </div>
                              <Button className="w-full" icon={Send} onClick={handlePostAnnouncement}>Post Announcement</Button>
                          </div>
                      </Card>
                  </div>

                  {/* Feed */}
                  <div className="lg:col-span-2 space-y-4">
                      {announcements.map(item => (
                          <Card key={item.id}>
                              <div className="flex justify-between items-start mb-2">
                                  <div>
                                      <h3 className="font-bold text-lg text-slate-900">{item.title}</h3>
                                      <p className="text-xs text-slate-500">
                                          Posted by {item.author} • {new Date(item.date).toLocaleDateString()}
                                      </p>
                                  </div>
                                  <Badge color="blue" >{item.audience}</Badge>
                              </div>
                              <p className="text-slate-600 mb-4">{item.content}</p>
                              <div className="flex justify-end border-t border-slate-100 pt-2">
                                  <button onClick={() => handleDeleteAnnouncement(item.id)} className="text-red-500 hover:text-red-700 p-2 rounded hover:bg-red-50">
                                      <Trash2 size={16} />
                                  </button>
                              </div>
                          </Card>
                      ))}
                  </div>
              </div>
          </div>
      );
  }

  // --- VIEW: USER MANAGEMENT ---
  if (view === 'users') {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-slate-900">User Management</h2>
          <div className="flex gap-3">
            <Button icon={Search} variant="secondary">Search Users</Button>
            <Button icon={Plus} onClick={() => setIsCreatingUser(true)}>Create User</Button>
          </div>
        </div>

        {/* Create User Modal */}
        {isCreatingUser && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-in fade-in duration-200">
                <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-2xl">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-slate-800">Create New User</h3>
                        <button onClick={() => setIsCreatingUser(false)} className="text-slate-400 hover:text-slate-600">
                            <XCircle size={24} />
                        </button>
                    </div>
                    <div className="space-y-4">
                        <InputField 
                            label="Full Name" 
                            placeholder="e.g. Hermione Granger" 
                            value={newUserForm.name}
                            onChange={(e) => setNewUserForm({...newUserForm, name: e.target.value})}
                        />
                        <InputField 
                            label="Email Address" 
                            type="email"
                            placeholder="e.g. h.granger@hogwarts.edu" 
                            value={newUserForm.email}
                            onChange={(e) => setNewUserForm({...newUserForm, email: e.target.value})}
                        />
                         <InputField 
                            label="Temporary Password" 
                            type="password"
                            placeholder="Create a strong password" 
                            value={newUserForm.password}
                            onChange={(e) => setNewUserForm({...newUserForm, password: e.target.value})}
                        />
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                            <select 
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none bg-white focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                                value={newUserForm.role}
                                onChange={(e) => setNewUserForm({...newUserForm, role: e.target.value})}
                            >
                                <option value="student">Student</option>
                                <option value="teacher">Teacher</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                        
                        <div className="pt-4 flex gap-3">
                             <Button variant="secondary" className="flex-1" onClick={() => setIsCreatingUser(false)}>Cancel</Button>
                             <Button className="flex-1" onClick={handleCreateUser} disabled={!newUserForm.password}>Create Account</Button>
                        </div>
                    </div>
                </div>
            </div>
        )}

        <Card>
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Joined</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={user.avatar} className="w-8 h-8 rounded-full" alt="" />
                      <span className="font-medium text-slate-900">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 capitalize">{user.role}</td>
                  <td className="px-6 py-4"><Badge color="green">Active</Badge></td>
                  <td className="px-6 py-4 text-slate-500">Oct 24, 2023</td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-slate-400 hover:text-slate-600"><MoreHorizontal size={20}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    );
  }

  // --- VIEW: FINANCIALS ---
  if (view === 'financials') {
    return (
       <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-slate-900">Financial Overview</h2>
          <Button variant="secondary" icon={FileText}>Download Report</Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6">
                <p className="text-sm text-slate-500 mb-1">Gross Revenue</p>
                <h3 className="text-3xl font-bold text-slate-900">$224,000</h3>
            </Card>
            <Card className="p-6">
                <p className="text-sm text-slate-500 mb-1">Teacher Payouts</p>
                <h3 className="text-3xl font-bold text-slate-900">$180,000</h3>
            </Card>
             <Card className="p-6">
                <p className="text-sm text-slate-500 mb-1">Net Platform Profit</p>
                <h3 className="text-3xl font-bold text-green-600">$44,000</h3>
            </Card>
        </div>

        <Card title="Recent Transactions">
           <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                <tr>
                    <td className="px-6 py-4 font-mono text-slate-500">#TRX-9921</td>
                    <td className="px-6 py-4 font-medium text-slate-900">Course Enrollment: Potions 101</td>
                    <td className="px-6 py-4 text-slate-500">Today, 10:23 AM</td>
                    <td className="px-6 py-4 font-medium text-green-600">+$150.00</td>
                    <td className="px-6 py-4"><Badge color="green">Succeeded</Badge></td>
                </tr>
                 <tr>
                    <td className="px-6 py-4 font-mono text-slate-500">#TRX-9920</td>
                    <td className="px-6 py-4 font-medium text-slate-900">Course Enrollment: Defense Arts</td>
                    <td className="px-6 py-4 text-slate-500">Today, 09:15 AM</td>
                    <td className="px-6 py-4 font-medium text-green-600">+$150.00</td>
                    <td className="px-6 py-4"><Badge color="green">Succeeded</Badge></td>
                </tr>
                 <tr>
                    <td className="px-6 py-4 font-mono text-slate-500">#REF-3321</td>
                    <td className="px-6 py-4 font-medium text-slate-900">Refund: User #u3</td>
                    <td className="px-6 py-4 text-slate-500">Yesterday</td>
                    <td className="px-6 py-4 font-medium text-red-600">-$150.00</td>
                    <td className="px-6 py-4"><Badge color="yellow">Pending</Badge></td>
                </tr>
            </tbody>
           </table>
        </Card>
       </div>
    );
  }

  // --- VIEW: SUPPORT ---
  if (view === 'support') {
      return (
        <div className="space-y-6">
             <h2 className="text-2xl font-bold text-slate-900">Support Tickets</h2>
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                    {[1,2,3].map(i => (
                        <Card key={i} className="cursor-pointer hover:border-blue-300 transition-colors">
                            <div className="flex justify-between items-start">
                                <div className="flex gap-4">
                                    <div className="p-3 bg-blue-50 text-blue-600 rounded-lg h-fit">
                                        <MessageCircle size={20} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-900">Cannot access Week 4 Quiz</h4>
                                        <p className="text-sm text-slate-500 mb-2">Opened by Ron W. • 2 hours ago</p>
                                        <Badge color="red">High Priority</Badge>
                                    </div>
                                </div>
                                <Button variant="secondary" className="text-xs">View</Button>
                            </div>
                        </Card>
                    ))}
                </div>
                <div className="space-y-6">
                    <Card title="Support Stats">
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-slate-600">Open Tickets</span>
                                <span className="font-bold text-slate-900">12</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-600">Avg Response</span>
                                <span className="font-bold text-slate-900">2.4h</span>
                            </div>
                        </div>
                    </Card>
                </div>
             </div>
        </div>
      );
  }

  // --- VIEW: DEFAULT (OVERVIEW) ---
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
            <h2 className="text-2xl font-bold text-slate-900">Platform Overview</h2>
            <p className="text-slate-500">Real-time monitor of enrollment, revenue, and critical alerts.</p>
        </div>
        <div className="text-right">
            <Badge color="green">System Operational</Badge>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
              <DollarSign size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Total Revenue</p>
              <h4 className="text-2xl font-bold text-slate-900">$224,000</h4>
              <p className="text-xs text-green-600 flex items-center gap-1 font-medium">
                <TrendingUp size={12} /> +12.5% this week
              </p>
            </div>
          </div>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
              <Users size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Active Students</p>
              <h4 className="text-2xl font-bold text-slate-900">{users.filter(u => u.role === 'student').length}</h4>
              <p className="text-xs text-green-600 flex items-center gap-1 font-medium">
                <TrendingUp size={12} /> +5.2% this week
              </p>
            </div>
          </div>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-orange-100 text-orange-600 rounded-lg">
              <AlertCircle size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Pending Actions</p>
              <h4 className="text-2xl font-bold text-slate-900">5</h4>
              <p className="text-xs text-slate-400 font-medium">
                Refunds & Tickets
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Action Items Table */}
      <Card title="Required Actions">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium">
              <tr>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Details</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-4 py-3"><Badge color="yellow">Refund Request</Badge></td>
                <td className="px-4 py-3 font-medium text-slate-900">Harry P.</td>
                <td className="px-4 py-3 text-slate-600">$150.00 - Course Incompatibility</td>
                <td className="px-4 py-3 text-slate-500">Today, 10:00 AM</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="secondary" className="h-8 px-2 text-xs">Review</Button>
                    <button className="text-green-600 hover:bg-green-50 p-1 rounded"><CheckCircle2 size={18}/></button>
                    <button className="text-red-600 hover:bg-red-50 p-1 rounded"><XCircle size={18}/></button>
                  </div>
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3"><Badge color="red">Support Ticket</Badge></td>
                <td className="px-4 py-3 font-medium text-slate-900">Ron W.</td>
                <td className="px-4 py-3 text-slate-600">Unable to access Week 4 Quiz</td>
                <td className="px-4 py-3 text-slate-500">Yesterday</td>
                <td className="px-4 py-3 text-right">
                  <Button variant="secondary" className="h-8 px-2 text-xs">Resolve</Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Revenue Trend">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ADMIN_STATS}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    cursor={{ stroke: '#cbd5e1', strokeWidth: 2 }}
                />
                <Line type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={3} dot={{ r: 4, fill: '#2563eb', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Weekly Enrollments">
           <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ADMIN_STATS}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    cursor={{ fill: '#f1f5f9' }}
                />
                <Bar dataKey="value" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};
