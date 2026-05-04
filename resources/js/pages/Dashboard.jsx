import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'react-toastify';

const COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444']; // Pending, In Progress, Completed, Blocked

const Dashboard = () => {
    const [stats, setStats] = useState({ employees: 0, departments: 0, projects: 0, tasks: 0 });
    const [taskStatus, setTaskStatus] = useState([]);
    const [deptWorkload, setDeptWorkload] = useState([]);
    const [activityFeed, setActivityFeed] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const [statsRes, statusRes, workloadRes, feedRes] = await Promise.all([
                fetch('/api/dashboard/stats'),
                fetch('/api/dashboard/task-status'),
                fetch('/api/dashboard/department-workload'),
                fetch('/api/dashboard/activity-feed')
            ]);
            
            const statsData = await statsRes.json();
            const statusData = await statusRes.json();
            const workloadData = await workloadRes.json();
            const feedData = await feedRes.json();
            
            setStats(statsData);
            
            // Map status for Recharts
            const mappedStatus = statusData.map(item => ({
                name: item.status,
                value: item.count
            }));
            setTaskStatus(mappedStatus);
            
            setDeptWorkload(workloadData);
            setActivityFeed(feedData);
            setLoading(false);
        } catch (error) {
            toast.error('Failed to load dashboard data');
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 30000); // refresh every 30s
        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return <div className="loading">Loading Dashboard...</div>;
    }

    return (
        <div>
            <div className="header-flex">
                <h1>Dashboard</h1>
            </div>
            
            {/* Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="glass-card">
                    <h3 style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Total Tasks</h3>
                    <div style={{ fontSize: '2rem', fontWeight: '700', color: '#f8fafc' }}>{stats.tasks}</div>
                </div>
                <div className="glass-card">
                    <h3 style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Projects</h3>
                    <div style={{ fontSize: '2rem', fontWeight: '700', color: '#60a5fa' }}>{stats.projects}</div>
                </div>
                <div className="glass-card">
                    <h3 style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Employees</h3>
                    <div style={{ fontSize: '2rem', fontWeight: '700', color: '#a78bfa' }}>{stats.employees}</div>
                </div>
                <div className="glass-card">
                    <h3 style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Departments</h3>
                    <div style={{ fontSize: '2rem', fontWeight: '700', color: '#34d399' }}>{stats.departments}</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                {/* Charts Area */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="glass-card" style={{ height: '350px' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Department Workload (Projects)</h3>
                        <ResponsiveContainer width="100%" height="90%">
                            <BarChart data={deptWorkload}>
                                <XAxis dataKey="name" stroke="#94a3b8" />
                                <YAxis stroke="#94a3b8" allowDecimals={false} />
                                <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }} />
                                <Bar dataKey="projects_count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    
                    <div className="glass-card" style={{ height: '350px' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Task Status Distribution</h3>
                        <ResponsiveContainer width="100%" height="90%">
                            <PieChart>
                                <Pie data={taskStatus} cx="50%" cy="50%" innerRadius={80} outerRadius={110} paddingAngle={5} dataKey="value">
                                    {taskStatus.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={
                                            entry.name === 'Pending' ? '#f59e0b' : 
                                            entry.name === 'In Progress' ? '#3b82f6' : 
                                            entry.name === 'Completed' ? '#10b981' : '#ef4444'
                                        } />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '-20px' }}>
                            <span style={{ color: '#f59e0b', fontSize: '0.8rem' }}>● Pending</span>
                            <span style={{ color: '#3b82f6', fontSize: '0.8rem' }}>● In Progress</span>
                            <span style={{ color: '#10b981', fontSize: '0.8rem' }}>● Completed</span>
                            <span style={{ color: '#ef4444', fontSize: '0.8rem' }}>● Blocked</span>
                        </div>
                    </div>
                </div>

                {/* Activity Feed */}
                <div className="glass-card" style={{ height: '715px', overflowY: 'auto' }}>
                    <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>Live Activity Feed</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {activityFeed.map(activity => (
                            <div key={activity.id} style={{ display: 'flex', flexDirection: 'column', padding: '0.75rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                                <span style={{ fontSize: '0.9rem', color: '#e2e8f0', lineHeight: '1.4' }}>{activity.message}</span>
                                <span style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.5rem' }}>{activity.time}</span>
                            </div>
                        ))}
                        {activityFeed.length === 0 && <p style={{ color: '#94a3b8' }}>No recent activity.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
