import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [filteredEmployees, setFilteredEmployees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // UI State
    const [search, setSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        first_name: '', last_name: '', email: '', phone: '', position: '', department_id: ''
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const empRes = await fetch('/api/employees');
            const empData = await empRes.json();
            setEmployees(empData);
            setFilteredEmployees(empData);

            const depRes = await fetch('/api/departments');
            const depData = await depRes.json();
            setDepartments(depData);
        } catch (error) {
            toast.error('Failed to load data');
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        const result = employees.filter(emp => 
            emp.first_name.toLowerCase().includes(search.toLowerCase()) ||
            emp.last_name.toLowerCase().includes(search.toLowerCase()) ||
            emp.email.toLowerCase().includes(search.toLowerCase()) ||
            emp.position.toLowerCase().includes(search.toLowerCase())
        );
        setFilteredEmployees(result);
        setCurrentPage(1);
    }, [search, employees]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const url = editingId ? `/api/employees/${editingId}` : '/api/employees';
        const method = editingId ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                toast.success(editingId ? 'Employee updated!' : 'Employee added!');
                setShowModal(false);
                fetchData();
            } else toast.error('Failed to save employee.');
        } catch (error) { toast.error('Error saving.'); }
    };

    const handleEdit = (emp) => {
        setFormData({ ...emp, phone: emp.phone || '' });
        setEditingId(emp.id);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (confirm('Are you sure you want to delete this employee?')) {
            const res = await fetch(`/api/employees/${id}`, { method: 'DELETE' });
            if (res.ok) { toast.success('Employee deleted'); fetchData(); }
        }
    };

    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentItems = filteredEmployees.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);

    return (
        <div>
            <div className="header-flex">
                <h1>Employees</h1>
                <button className="btn btn-primary" onClick={() => { setShowModal(true); setEditingId(null); setFormData({ first_name: '', last_name: '', email: '', phone: '', position: '', department_id: '' }); }}>
                    + Add Employee
                </button>
            </div>

            <div className="glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <input type="text" placeholder="Search employees..." className="form-control" style={{ width: '300px' }} value={search} onChange={(e) => setSearch(e.target.value)} />
                    <div style={{ color: '#94a3b8', alignSelf: 'center' }}>Total: {filteredEmployees.length}</div>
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
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Position</th>
                                        <th>Department</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentItems.map((emp) => (
                                        <tr key={emp.id}>
                                            <td>{emp.first_name} {emp.last_name}</td>
                                            <td>{emp.email}</td>
                                            <td>{emp.position}</td>
                                            <td>{emp.department?.name}</td>
                                            <td>
                                                <button className="btn btn-primary" style={{ marginRight: '0.5rem', padding: '0.25rem 0.5rem', fontSize:'0.8rem' }} onClick={() => handleEdit(emp)}>Edit</button>
                                                <button className="btn btn-danger" style={{ padding: '0.25rem 0.5rem', fontSize:'0.8rem' }} onClick={() => handleDelete(emp.id)}>Del</button>
                                            </td>
                                        </tr>
                                    ))}
                                    {currentItems.length === 0 && <tr><td colSpan="5" style={{textAlign: 'center', color: '#94a3b8'}}>No employees found.</td></tr>}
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

            {/* Modal Logic Remains the same */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="glass-card modal-content">
                        <div className="modal-header">
                            <h3>{editingId ? 'Edit Employee' : 'Add Employee'}</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group"><label>First Name</label><input type="text" className="form-control" value={formData.first_name} onChange={e => setFormData({ ...formData, first_name: e.target.value })} required /></div>
                                <div className="form-group"><label>Last Name</label><input type="text" className="form-control" value={formData.last_name} onChange={e => setFormData({ ...formData, last_name: e.target.value })} required /></div>
                            </div>
                            <div className="form-group"><label>Email</label><input type="email" className="form-control" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required /></div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group"><label>Phone</label><input type="text" className="form-control" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} /></div>
                                <div className="form-group"><label>Position</label><input type="text" className="form-control" value={formData.position} onChange={e => setFormData({ ...formData, position: e.target.value })} required /></div>
                            </div>
                            <div className="form-group">
                                <label>Department</label>
                                <select className="form-control" value={formData.department_id} onChange={e => setFormData({ ...formData, department_id: e.target.value })} required>
                                    <option value="">Select Department</option>
                                    {departments.map((dept) => <option key={dept.id} value={dept.id}>{dept.name}</option>)}
                                </select>
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>Save Employee</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Employees;
