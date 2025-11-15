import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, Button, ActivityIndicator, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

const BlogScreen = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { api, logout, user } = useAuth();
    const navigation = useNavigation();

    // Modal and form state
    const [modalVisible, setModalVisible] = useState(false);
    const [newPostTitle, setNewPostTitle] = useState('');
    const [newPostContent, setNewPostContent] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchPosts = async () => {
        try {
            setLoading(true);
            const res = await api.get('/posts');
            setPosts(res.data);
        } catch (error) {
            console.error('Failed to fetch posts:', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchPosts();
        }, [])
    );

    const handlePostSubmit = async () => {
        if (!newPostTitle.trim() || !newPostContent.trim()) {
            Alert.alert('Error', 'Title and content are required.');
            return;
        }
        setIsSubmitting(true);
        try {
            const res = await api.post('/posts', { title: newPostTitle, content: newPostContent });
            const newPostWithOwner = { ...res.data, user: { _id: user._id, name: user.name } };
            setPosts([newPostWithOwner, ...posts]);
            setModalVisible(false);
            setNewPostTitle('');
            setNewPostContent('');
        } catch (err) {
            Alert.alert('Error', 'Failed to create post.');
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handlePostDelete = (postId) => {
        Alert.alert(
            'Delete Post',
            'Are you sure you want to delete this post?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'OK', onPress: async () => {
                        try {
                            await api.delete(`/posts/${postId}`);
                            setPosts(posts.filter(p => p._id !== postId));
                        } catch (err) {
                            Alert.alert('Error', 'Failed to delete post.');
                            console.error(err);
                        }
                    }
                }
            ]
        );
    };

    const renderItem = ({ item }) => {
        const isOwner = item.user?._id === user.id;
        const isAdmin = user.role === 'admin';
        const canDelete = isAdmin || isOwner;

        return (
            <TouchableOpacity onPress={() => navigation.navigate('PostDetail', { postId: item._id })}>
                <View style={styles.postContainer}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.postTitle}>{item.title}</Text>
                        <Text style={styles.postUser}>by {item.user?.name || 'Unknown'}</Text>
                    </View>
                    {canDelete && (
                        <TouchableOpacity onPress={() => handlePostDelete(item._id)} style={styles.deleteButton}>
                            <Text style={styles.deleteButtonText}>Delete</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            {/* Create Post Modal */}
            <Modal
                animationType="slide"
                transparent={false}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalView}>
                    <Text style={styles.modalTitle}>Create a New Post</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Post Title"
                        value={newPostTitle}
                        onChangeText={setNewPostTitle}
                    />
                    <TextInput
                        style={[styles.input, { height: 120 }]}
                        placeholder="What's on your mind?"
                        value={newPostContent}
                        onChangeText={setNewPostContent}
                        multiline
                    />
                    <Button title={isSubmitting ? "Publishing..." : "Publish Post"} onPress={handlePostSubmit} disabled={isSubmitting} />
                    <View style={{ marginTop: 10 }}>
                        <Button title="Cancel" onPress={() => setModalVisible(false)} color="gray" />
                    </View>
                </View>
            </Modal>

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Welcome, {user?.name}</Text>
                <Button title="Logout" onPress={logout} />
            </View>
            <View style={styles.headerActions}>
                <Button title="Create New Post" onPress={() => setModalVisible(true)} />
            </View>

            {/* Posts List */}
            {loading ? (
                <ActivityIndicator size="large" />
            ) : (
                <FlatList
                    data={posts}
                    renderItem={renderItem}
                    keyExtractor={(item) => item._id}
                    onRefresh={fetchPosts}
                    refreshing={loading}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 10,
        paddingTop: 40, // For status bar
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    headerActions: {
        marginBottom: 20,
    },
    headerTitle: {
        fontSize: 18,
    },
    postContainer: {
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    postTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    postUser: {
        fontStyle: 'italic',
        color: 'gray',
        marginBottom: 5,
    },
    deleteButton: {
        backgroundColor: 'red',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5,
    },
    deleteButtonText: {
        color: 'white',
    },
    // Modal Styles
    modalView: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 10,
        borderRadius: 5,
        marginBottom: 15,
        fontSize: 16,
    },
});

export default BlogScreen;
