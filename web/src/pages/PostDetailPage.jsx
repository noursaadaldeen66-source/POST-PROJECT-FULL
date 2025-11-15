import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Basic Modal Style
const modalStyles = {
    overlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        background: 'white',
        padding: '2rem',
        borderRadius: '8px',
        width: '500px',
        maxWidth: '90%',
    }
};

const PostDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { api, user } = useAuth();

    const [post, setPost] = useState(null);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Edit Modal State
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingTitle, setEditingTitle] = useState('');
    const [editingContent, setEditingContent] = useState('');


    useEffect(() => {
        const fetchPostAndComments = async () => {
            try {
                setLoading(true);
                const postRes = await api.get(`/posts/${id}`);
                setPost(postRes.data);
                setEditingTitle(postRes.data.title);
                setEditingContent(postRes.data.content);

                const commentsRes = await api.get(`/comments/post/${id}`);
                setComments(commentsRes.data);
                setError('');
            } catch (err) {
                setError('Failed to load post or comments.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchPostAndComments();
    }, [id, api]);

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;
        try {
            const res = await api.post(`/comments/post/${id}`, { text: newComment });
            const commentWithOwner = { ...res.data, user: { _id: user.id, name: user.name } };
            setComments([commentWithOwner, ...comments]);
            setNewComment('');
        } catch (err) {
            console.error('Failed to post comment:', err);
            alert('Failed to post comment.');
        }
    };

    const handlePostDelete = async () => {
        if (window.confirm('Are you sure you want to delete this post?')) {
            try {
                await api.delete(`/posts/${id}`);
                alert('Post deleted successfully.');
                navigate('/');
            } catch (err) {
                alert('Failed to delete post.');
                console.error(err);
            }
        }
    };

    const handleCommentDelete = async (commentId) => {
        if (window.confirm('Are you sure you want to delete this comment?')) {
            try {
                await api.delete(`/comments/${commentId}`);
                setComments(comments.filter(c => c._id !== commentId));
            } catch (err) {
                alert('Failed to delete comment.');
                console.error(err);
            }
        }
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.put(`/posts/${id}`, { title: editingTitle, content: editingContent });
            setPost(res.data); // Update the post data in the main view
            setIsEditModalOpen(false); // Close modal
        } catch (err) {
            alert('Failed to update post.');
            console.error(err);
        }
    };

    if (loading) return <p>Loading...</p>;
    if (error) return <p style={{ color: 'red' }}>{error}</p>;
    if (!post) return <p>Post not found.</p>;

    const isOwner = post.user?._id === user.id;
    const isAdmin = user.role === 'admin';

    return (
        <div style={{ fontFamily: 'sans-serif' }}>
            {/* Edit Post Modal */}
            {isEditModalOpen && (
                <div style={modalStyles.overlay}>
                    <div style={modalStyles.content}>
                        <h2>Edit Post</h2>
                        <form onSubmit={handleEditSubmit}>
                            <input
                                type="text"
                                value={editingTitle}
                                onChange={(e) => setEditingTitle(e.target.value)}
                                style={{ width: '100%', padding: '10px', boxSizing: 'border-box', marginBottom: '10px' }}
                            />
                            <textarea
                                value={editingContent}
                                onChange={(e) => setEditingContent(e.target.value)}
                                style={{ width: '100%', minHeight: '150px', padding: '10px', boxSizing: 'border-box', marginBottom: '10px' }}
                            />
                            <button type="submit" style={{ marginRight: '10px' }}>Save Changes</button>
                            <button type="button" onClick={() => setIsEditModalOpen(false)}>Cancel</button>
                        </form>
                    </div>
                </div>
            )}

            <div style={{ borderBottom: '2px solid #eee', paddingBottom: '1rem' }}>
                <h1>{post.title}</h1>
                <p style={{ fontStyle: 'italic', color: '#555' }}>By {post.user?.name || 'Unknown'}</p>
                <p style={{ lineHeight: '1.6' }}>{post.content}</p>
                
                <div style={{ marginTop: '1rem' }}>
                    {isOwner && <button style={{ marginRight: '10px' }} onClick={() => setIsEditModalOpen(true)}>Edit Post</button>}
                    {(isOwner || isAdmin) && <button onClick={handlePostDelete}>Delete Post</button>}
                </div>
            </div>

            <div style={{ marginTop: '2rem' }}>
                <h3>Comments</h3>
                <form onSubmit={handleCommentSubmit} style={{ marginBottom: '2rem' }}>
                    <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Write a comment..."
                        style={{ width: '100%', minHeight: '80px', padding: '10px', boxSizing: 'border-box', marginBottom: '10px' }}
                        required
                    />
                    <button type="submit">Post Comment</button>
                </form>

                <div className="comments-list">
                    {comments.length > 0 ? (
                        comments.map(comment => (
                            <div key={comment._id} style={{ border: '1px solid #ddd', padding: '10px', marginBottom: '10px', borderRadius: '5px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <p style={{ margin: 0 }}>{comment.text}</p>
                                    <small style={{ color: '#777' }}>- {comment.user?.name || 'Unknown'}</small>
                                </div>
                                {(user.role === 'admin' || user.id === comment.user?._id) && (
                                    <button onClick={() => handleCommentDelete(comment._id)} style={{ background: 'none', border: 'none', color: 'red', cursor: 'pointer' }}>Delete</button>
                                )}
                            </div>
                        ))
                    ) : (
                        <p>No comments yet. Be the first to comment!</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PostDetailPage;
