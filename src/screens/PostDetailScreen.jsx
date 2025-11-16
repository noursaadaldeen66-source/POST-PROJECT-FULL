import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Button, ActivityIndicator, Alert, Modal } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';

const PostDetailScreen = ({ route }) => {
    const { postId } = route.params;
    const { api, user } = useAuth();
    const navigation = useNavigation();

    const [post, setPost] = useState(null);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);

    // Edit Modal State
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingTitle, setEditingTitle] = useState('');
    const [editingContent, setEditingContent] = useState('');

    const fetchPostAndComments = async () => {
        try {
            setLoading(true);
            const postRes = await api.get(`/posts/${postId}`);
            setPost(postRes.data);
            setEditingTitle(postRes.data.title);
            setEditingContent(postRes.data.content);

            const commentsRes = await api.get(`/comments/post/${postId}`);
            setComments(commentsRes.data);
        } catch (error) {
            Alert.alert('Error', 'Failed to load post details.');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPostAndComments();
    }, [postId, api]);

    const handleCommentSubmit = async () => {
        if (!newComment.trim()) return;
        try {
            const res = await api.post(`/comments/post/${postId}`, { text: newComment });
            const commentWithOwner = { ...res.data, user: { _id: user._id, name: user.name } };
            setComments([commentWithOwner, ...comments]);
            setNewComment('');
        } catch (err) {
            Alert.alert('Error', 'Failed to post comment.');
            console.error(err);
        }
    };

    const handlePostDelete = () => {
        Alert.alert('Delete Post', 'Are you sure you want to delete this post?',
            [{ text: 'Cancel', style: 'cancel' }, {
                text: 'OK', onPress: async () => {
                    try {
                        await api.delete(`/posts/${postId}`);
                        Alert.alert('Success', 'Post deleted.');
                        navigation.goBack();
                    } catch (err) {
                        Alert.alert('Error', 'Failed to delete post.');
                        console.error(err);
                    }
                }
            }]
        );
    };

    const handleCommentDelete = (commentId) => {
        Alert.alert('Delete Comment', 'Are you sure you want to delete this comment?',
            [{ text: 'Cancel', style: 'cancel' }, {
                text: 'OK', onPress: async () => {
                    try {
                        await api.delete(`/comments/${commentId}`);
                        setComments(comments.filter(c => c._id !== commentId));
                    } catch (err) {
                        Alert.alert('Error', 'Failed to delete comment.');
                        console.error(err);
                    }
                }
            }]
        );
    };

    const handleEditSubmit = async () => {
        try {
            const res = await api.put(`/posts/${postId}`, { title: editingTitle, content: editingContent });
            setPost(res.data);
            setIsEditModalOpen(false);
        } catch (err) {
            Alert.alert('Error', 'Failed to update post.');
            console.error(err);
        }
    };

    if (loading) {
        return <ActivityIndicator size="large" style={{ flex: 1, justifyContent: 'center' }} />;
    }

    if (!post) {
        return <Text>Post not found.</Text>;
    }

    const isOwner = post.user?._id === user._id;
    const isAdmin = user.role === 'admin';

    return (
        <ScrollView style={styles.container}>
            {/* Edit Post Modal */}
            <Modal visible={isEditModalOpen} animationType="slide">
                <View style={styles.modalView}>
                    <Text style={styles.modalTitle}>Edit Post</Text>
                    <TextInput style={styles.input} value={editingTitle} onChangeText={setEditingTitle} />
                    <TextInput style={[styles.input, { height: 150 }]} value={editingContent} onChangeText={setEditingContent} multiline />
                    <Button title="Save Changes" onPress={handleEditSubmit} />
                    <View style={{ marginTop: 10 }}><Button title="Cancel" onPress={() => setIsEditModalOpen(false)} color="gray" /></View>
                </View>
            </Modal>

            <View style={styles.postContainer}>
                <Text style={styles.title}>{post.title}</Text>
                <Text style={styles.author}>By {post.user?.name || 'Unknown'}</Text>
                <Text style={styles.content}>{post.content}</Text>
                <View style={styles.actionButtons}>
                    {isOwner && <Button title="Edit Post" onPress={() => setIsEditModalOpen(true)} />}
                    {(isAdmin || isOwner) && <Button title="Delete Post" color="red" onPress={handlePostDelete} />}
                </View>
            </View>

            <View style={styles.commentsSection}>
                <Text style={styles.commentsTitle}>Comments</Text>
                <View style={styles.commentForm}>
                    <TextInput style={styles.input} placeholder="Write a comment..." value={newComment} onChangeText={setNewComment} multiline />
                    <Button title="Post" onPress={handleCommentSubmit} />
                </View>

                {comments.map(comment => {
                    const canDeleteComment = isAdmin || comment.user?._id === user._id;
                    return (
                        <View key={comment._id} style={styles.comment}>
                            <Text>{comment.text}</Text>
                            <View style={styles.commentFooter}>
                                <Text style={styles.commentAuthor}>- {comment.user?.name || 'Unknown'}</Text>
                                {canDeleteComment && <Button title="Delete" color="red" onPress={() => handleCommentDelete(comment._id)} />}
                            </View>
                        </View>
                    );
                })}
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    postContainer: { padding: 15, borderBottomWidth: 1, borderBottomColor: '#eee' },
    title: { fontSize: 24, fontWeight: 'bold' },
    author: { fontStyle: 'italic', color: '#555', marginVertical: 5 },
    content: { fontSize: 16, lineHeight: 24 },
    actionButtons: { marginTop: 15, flexDirection: 'row', justifyContent: 'space-around' },
    commentsSection: { padding: 15 },
    commentsTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
    commentForm: { marginBottom: 20 },
    input: { borderWidth: 1, borderColor: '#ddd', padding: 10, borderRadius: 5, marginBottom: 10, minHeight: 60 },
    comment: { padding: 10, borderWidth: 1, borderColor: '#ddd', borderRadius: 5, marginBottom: 10 },
    commentFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 5 },
    commentAuthor: { fontSize: 12, color: '#777', fontStyle: 'italic' },
    modalView: { flex: 1, justifyContent: 'center', padding: 20 },
    modalTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
});

export default PostDetailScreen;
