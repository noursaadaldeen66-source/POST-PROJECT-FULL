import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { api } = useAuth();

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                setLoading(true);
                const res = await api.get('/users');
                setUsers(res.data);
            } catch (err) {
                setError('Failed to fetch users. You might not have admin privileges.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, [api]);

    if (loading) return <p>Loading users...</p>;
    if (error) return <p style={{ color: 'red' }}>{error}</p>;

    return (
        <div>
            <h1>Admin Dashboard - User Management</h1>
            <div style={{ marginTop: '2rem' }}>
                {users.map(user => (
                    <Link key={user._id} to={`/admin/user/${user._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                        <div style={{ padding: '1rem', border: '1px solid #ddd', marginBottom: '1rem', borderRadius: '5px' }}>
                            <h2>{user.name}</h2>
                            <p>Username: {user.username}</p>
                            <p>Role: {user.role}</p>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default AdminDashboard;
