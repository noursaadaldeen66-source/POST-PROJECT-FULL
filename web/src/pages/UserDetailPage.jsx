import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const UserDetailPage = () => {
    const { userId } = useParams();
    const navigate = useNavigate();
    const { api } = useAuth();

    const [user, setUser] = useState(null);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const userRes = await api.get(`/users/${userId}`);
                setUser(userRes.data);

                const postsRes = await api.get(`/posts/user/${userId}`);
                setPosts(postsRes.data);
            } catch (err) {
                setError('Failed to fetch user data.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [api, userId]);

    const handleUserDelete = async () => {
        if (window.confirm(`Are you sure you want to delete the user ${user.name}? This will also delete all their posts and comments.`)) {
            try {
                await api.delete(`/users/${userId}`);
                alert('User deleted successfully.');
                navigate('/admin');
            } catch (err) {
                alert('Failed to delete user.');
                console.error(err);
            }
        }
    };

    const handlePostDelete = async (postId) => {
        if (window.confirm('Are you sure you want to delete this post?')) {
            try {
                await api.delete(`/posts/${postId}`);
                setPosts(posts.filter(p => p._id !== postId));
            } catch (err) {
                alert('Failed to delete post.');
                console.error(err);
            }
        }
    };

    if (loading) return <p>Loading user details...</p>;
    if (error) return <p style={{ color: 'red' }}>{error}</p>;
    if (!user) return <p>User not found.</p>;

    return (
        <div>
            <div style={{ background: '#f4f4f4', padding: '1rem', borderRadius: '8px' }}>
                <h1>{user.name}</h1>
                <p>Username: {user.username}</p>
                <p>Role: {user.role}</p>
                <button onClick={handleUserDelete} style={{ background: 'darkred', color: 'white', border: 'none', padding: '10px 15px', borderRadius: '5px', cursor: 'pointer' }}>
                    Delete This User
                </button>
            </div>

            <div style={{ marginTop: '2rem' }}>
                <h2>Posts by {user.name} ({posts.length})</h2>
                {posts.map(post => (
                    <div key={post._id} style={{ border: '1px solid #ccc', padding: '15px', margin: '10px 0', borderRadius: '5px', position: 'relative' }}>
                        <h3 style={{ marginTop: 0 }}>{post.title}</h3>
                        <p>{post.content.substring(0, 100)}...</p>
                        <button
                            onClick={() => handlePostDelete(post._id)}
                            style={{ position: 'absolute', top: '10px', right: '10px', background: 'red', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', padding: '5px 10px' }}
                        >
                            Delete Post
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default UserDetailPage;
