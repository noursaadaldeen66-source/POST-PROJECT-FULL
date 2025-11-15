import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const BlogPage = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { api, user, logout } = useAuth();

    // New post form state
    const [newPostTitle, setNewPostTitle] = useState('');
    const [newPostContent, setNewPostContent] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchPosts = async () => {
        try {
            setLoading(true);
            const res = await api.get('/posts');
            setPosts(res.data);
        } catch (err) {
            setError('Failed to fetch posts.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    const handlePostSubmit = async (e) => {
        e.preventDefault();
        if (!newPostTitle.trim() || !newPostContent.trim()) {
            alert('Title and content are required.');
            return;
        }
        setIsSubmitting(true);
        try {
            const res = await api.post('/posts', { title: newPostTitle, content: newPostContent });
            const newPostWithOwner = { ...res.data, user: { _id: user.id, name: user.name } };
            setPosts([newPostWithOwner, ...posts]);
            setNewPostTitle('');
            setNewPostContent('');
        } catch (err) {
            alert('Failed to create post.');
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handlePostDelete = async (e, postId) => {
        e.preventDefault(); // Prevent navigation
        e.stopPropagation();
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

    return (
        <div style={{ fontFamily: 'sans-serif' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #eee', paddingBottom: '1rem' }}>
                <h1>Blog</h1>
                <div>
                    <span>Welcome, {user?.name}!</span>
                    <button onClick={logout} style={{ marginLeft: '10px' }}>Logout</button>
                </div>
            </header>

            <div style={{ margin: '2rem 0', padding: '1.5rem', border: '1px solid #ddd', borderRadius: '8px' }}>
                <h2>Create a New Post</h2>
                <form onSubmit={handlePostSubmit}>
                    <input
                        type="text"
                        placeholder="Post Title"
                        value={newPostTitle}
                        onChange={(e) => setNewPostTitle(e.target.value)}
                        style={{ width: '100%', padding: '10px', boxSizing: 'border-box', marginBottom: '10px' }}
                        required
                    />
                    <textarea
                        placeholder="What's on your mind?"
                        value={newPostContent}
                        onChange={(e) => setNewPostContent(e.target.value)}
                        style={{ width: '100%', minHeight: '100px', padding: '10px', boxSizing: 'border-box', marginBottom: '10px' }}
                        required
                    />
                    <button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Publishing...' : 'Publish Post'}
                    </button>
                </form>
            </div>

            {loading && <p>Loading posts...</p>}
            {error && <p style={{ color: 'red' }}>{error}</p>}
            
            <div>
                {posts.map(post => {
                    const isOwner = post.user?._id === user.id;
                    const isAdmin = user.role === 'admin';
                    return (
                        <Link key={post._id} to={`/post/${post._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                            <div style={{ border: '1px solid #ccc', padding: '15px', margin: '10px 0', borderRadius: '5px', position: 'relative' }}>
                                <h2 style={{ marginTop: 0, marginBottom: '5px' }}>{post.title}</h2>
                                <p style={{ fontStyle: 'italic', color: '#555', margin: 0 }}>by {post.user?.name || 'Unknown'}</p>
                                
                                {(isAdmin || isOwner) && (
                                    <button 
                                        onClick={(e) => handlePostDelete(e, post._id)}
                                        style={{ position: 'absolute', top: '10px', right: '10px', background: 'red', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', padding: '5px 10px' }}
                                    >
                                        Delete
                                    </button>
                                )}
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};

export default BlogPage;

