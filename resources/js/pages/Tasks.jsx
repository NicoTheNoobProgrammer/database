import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

const Tasks = () => {
    const [tasks, setTasks] = useState([]);
    const [filteredTasks, setFilteredTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // UI State
    const [search, setSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'desc' });
    const itemsPerPage = 15;

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        title: '', description: '', status: 'Pending', project_id: '', employee_id: ''
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [tasksRes, projsRes, empsRes] = await Promise.all([
                fetch('/api/tasks'), fetch('/api/projects'), fetch('/api/employees')
            ]);
            
            const tasksData = await tasksRes.json();
            setTasks(tasksData);
            setFilteredTasks(tasksData);
            setProjects(await projsRes.json());
            setEmployees(await empsRes.json());
        } catch (error) {
            toast.error('Failed to load tasks');
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Search and Sort Effect
    useEffect(() => {
        let result = tasks.filter(t => 
            t.title.toLowerCase().includes(search.toLowerCase()) || 
            (t.employee?.first_name || '').toLowerCase().includes(search.toLowerCase()) ||
            (t.project?.name || '').toLowerCase().includes(search.toLowerCase())
        );

        result.sort((a, b) => {
            if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
            if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });

        setFilteredTasks(result);
        setCurrentPage(1);
    }, [search, tasks, sortConfig]);

    const requestSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
        setSortConfig({ key, direction });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const url = editingId ? `/api/tasks/${editingId}` : '/api/tasks';
        const method = editingId ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method, headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            if (response.ok) {
                toast.success(editingId ? 'Task updated!' : 'Task created!');
                setShowModal(false);
                fetchData();
            } else toast.error('Failed to save task.');
        } catch (e) { toast.error('Error saving task.'); }
    };

    const handleEdit = (task) => {
        setFormData({
            title: task.title, description: task.description || '', status: task.status,
            project_id: task.project_id, employee_id: task.employee_id || ''
        });
        setEditingId(task.id);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (confirm('Delete this task?')) {
            const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
            if (res.ok) { toast.success('Task deleted'); fetchData(); }
        }
    };

    // Pagination Calc
    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentItems = filteredTasks.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filteredTasks.length / itemsPerPage);

    const getStatusBadge = (status) => {
        const colors = {
            'Pending': 'badge-warning',
            'In Progress': 'badge-info',
            'Completed': 'badge-success',
            'Blocked': 'badge-danger'
        };
        return <span className={`badge ${colors[status]}`}>{status}</span>;
    };

    return (
        <div>
            <div className="header-flex">
                <h1>Tasks</h1>
                <button className="btn btn-primary" onClick={() => { 
                    setEditingId(null); 
                    setFormData({title: '', description: '', status: 'Pending', project_id: '', employee_id: ''}); 
                    setShowModal(true); 
                }}>+ New Task</button>
            </div>

            <div className="glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <input 
                        type="text" 
                        placeholder="Search tasks, projects, employees..." 
                        className="form-control" 
                        style={{ width: '300px' }}
                        value={search} 
                        onChange={(e) => setSearch(e.target.value)} 
                    />
                    <div style={{ color: '#94a3b8', alignSelf: 'center' }}>Total: {filteredTasks.length}</div>
                </div>

                {loading ? (
                    <div className="skeleton-container">
                        {[1,2,3,4,5].map(i => <div key={i} className="skeleton-row"></div>)}
                    </div>
                ) : (
                    <>
                        <div className="table-wrapper">
                            <table>
                                <thead>
                                    <tr>
                                        <th onClick={() => requestSort('id')} style={{cursor:'pointer'}}>ID ↕</th>
                                        <th onClick={() => requestSort('title')} style={{cursor:'pointer'}}>Title ↕</th>
                                        <th>Project</th>
                                        <th>Assigned To</th>
                                        <th onClick={() => requestSort('status')} style={{cursor:'pointer'}}>Status ↕</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentItems.map(task => (
                                        <tr key={task.id}>
                                            <td>{task.id}</td>
                                            <td style={{ fontWeight: 500 }}>{task.title}</td>
                                            <td>{task.project?.name}</td>
                                            <td>{task.employee ? `${task.employee.first_name} ${task.employee.last_name}` : <span style={{color: '#64748b'}}>Unassigned</span>}</td>
                                            <td>{getStatusBadge(task.status)}</td>
                                            <td>
                                                <button className="btn btn-primary" style={{ marginRight: '0.5rem', padding: '0.25rem 0.5rem', fontSize: '0.8rem' }} onClick={() => handleEdit(task)}>Edit</button>
                                                <button className="btn btn-danger" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }} onClick={() => handleDelete(task.id)}>Del</button>
                                            </td>
                                        </tr>
                                    ))}
                                    {currentItems.length === 0 && <tr><td colSpan="6" style={{textAlign: 'center', color: '#94a3b8'}}>No tasks found.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                        
                        {totalPages > 1 && (
                            <div className="pagination">
                                <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>Prev</button>
                                <span>Page {currentPage} of {totalPages}</span>
                                <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>Next</button>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Modal Form */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="glass-card modal-content">
                        <div className="modal-header">
                            <h3>{editingId ? 'Edit Task' : 'New Task'}</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Title</label>
                                <input type="text" className="form-control" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea className="form-control" rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label>Project</label>
                                    <select className="form-control" value={formData.project_id} onChange={e => setFormData({...formData, project_id: e.target.value})} required>
                                        <option value="">Select Project</option>
                                        {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Status</label>
                                    <select className="form-control" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} required>
                                        <option value="Pending">Pending</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                        <option value="Blocked">Blocked</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Assign To</label>
                                <select className="form-control" value={formData.employee_id} onChange={e => setFormData({...formData, employee_id: e.target.value})}>
                                    <option value="">Unassigned</option>
                                    {employees.map(e => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
                                </select>
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>Save Task</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Tasks;
