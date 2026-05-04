import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

const Departments = () => {
    const [departments, setDepartments] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ name: '' });
    const [editingId, setEditingId] = useState(null);

    const fetchDepartments = async () => {
        try {
            const res = await fetch('/api/departments');
            const data = await res.json();
            setDepartments(data);
        } catch (error) {
            toast.error('Failed to load departments');
        }
    };

    useEffect(() => {
        fetchDepartments();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const url = editingId ? `/api/departments/${editingId}` : '/api/departments';
        const method = editingId ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            
            if (response.ok) {
                toast.success(editingId ? 'Department updated successfully!' : 'Department added successfully!');
                setShowModal(false);
                setFormData({ name: '' });
                setEditingId(null);
                fetchDepartments();
            } else {
                toast.error('Failed to save department.');
            }
        } catch (error) {
            toast.error('An error occurred while saving.');
        }
    };

    const handleEdit = (dept) => {
        setFormData({ name: dept.name });
        setEditingId(dept.id);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (confirm('Are you sure you want to delete this department?')) {
            try {
                const response = await fetch(`/api/departments/${id}`, { method: 'DELETE' });
                if (response.ok) {
                    toast.success('Department deleted successfully!');
                    fetchDepartments();
                } else {
                    toast.error('Failed to delete department.');
                }
            } catch (error) {
                toast.error('An error occurred while deleting.');
            }
        }
    };

    return (
        <div>
            <div className="header-flex">
                <h1>Departments</h1>
                <button className="btn btn-primary" onClick={() => { setShowModal(true); setEditingId(null); setFormData({ name: '' }); }}>
                    + Add Department
                </button>
            </div>

            <div className="glass-card">
                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {departments.map((dept) => (
                                <tr key={dept.id}>
                                    <td>{dept.id}</td>
                                    <td>{dept.name}</td>
                                    <td>
                                        <button className="btn btn-primary" style={{ marginRight: '0.5rem', padding: '0.25rem 0.75rem' }} onClick={() => handleEdit(dept)}>Edit</button>
                                        <button className="btn btn-danger" style={{ padding: '0.25rem 0.75rem' }} onClick={() => handleDelete(dept.id)}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="glass-card modal-content">
                        <div className="modal-header">
                            <h3>{editingId ? 'Edit Department' : 'Add Department'}</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Department Name</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                                Save Department
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Departments;
