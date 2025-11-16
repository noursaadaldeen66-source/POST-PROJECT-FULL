import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Modal, TextInput, Alert, SafeAreaView, Platform } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

const BlogScreen = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { api, logout, user } = useAuth();
    const navigation = useNavigation();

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
            Alert.alert('Error', 'Could not load posts.');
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
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.delete(`/posts/${postId}`);
                            setPosts(posts.filter(p => p._id !== postId));
                        } catch (err) {
                            Alert.alert('Error', 'Failed to delete post.');
                        }
                    }
                }
            ]
        );
    };

    const renderItem = ({ item }) => {
        const canDelete = user.role === 'admin' || item.user?._id === user.id;

        return (
            <TouchableOpacity onPress={() => navigation.navigate('PostDetail', { postId: item._id })} style={styles.postContainer}>
                <View style={styles.postContent}>
                    <Text style={styles.postTitle}>{item.title}</Text>
                    <Text style={styles.postUser}>by {item.user?.name || 'Unknown'}</Text>
                </View>
                {canDelete && (
                    <TouchableOpacity onPress={() => handlePostDelete(item._id)} style={styles.deleteButton}>
                        <Text style={styles.deleteButtonText}>Delete</Text>
                    </TouchableOpacity>
                )}
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <Modal
                animationType="slide"
                transparent={false}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <SafeAreaView style={styles.modalContainer}>
                    <View style={styles.modalView}>
                        <Text style={styles.modalTitle}>Create a New Post</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Post Title"
                            placeholderTextColor="#A0AEC0"
                            value={newPostTitle}
                            onChangeText={setNewPostTitle}
                        />
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="What's on your mind?"
                            placeholderTextColor="#A0AEC0"
                            value={newPostContent}
                            onChangeText={setNewPostContent}
                            multiline
                        />
                        <TouchableOpacity style={styles.button} onPress={handlePostSubmit} disabled={isSubmitting}>
                            <Text style={styles.buttonText}>{isSubmitting ? "Publishing..." : "Publish Post"}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={() => setModalVisible(false)}>
                            <Text style={[styles.buttonText, styles.cancelButtonText]}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
            </Modal>

            <View style={styles.header}>
                <Text style={styles.headerTitle}>Welcome, {user?.name}</Text>
                <TouchableOpacity onPress={logout}>
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.createPostButton} onPress={() => setModalVisible(true)}>
                <Text style={styles.createPostButtonText}>+ Create New Post</Text>
            </TouchableOpacity>

            {loading ? (
                <ActivityIndicator size="large" color="#2A4D69" style={{ marginTop: 20 }}/>
            ) : (
                <FlatList
                    data={posts}
                    renderItem={renderItem}
                    keyExtractor={(item) => item._id}
                    onRefresh={fetchPosts}
                    refreshing={loading}
                    contentContainerStyle={styles.listContentContainer}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F7F9FA',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'android' ? 20 : 10,
        paddingBottom: 10,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '600',
        color: '#2D3748',
    },
    logoutText: {
        fontSize: 16,
        color: '#2A4D69',
        fontWeight: '500',
    },
    createPostButton: {
        backgroundColor: '#2A4D69',
        marginHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 15,
    },
    createPostButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    listContentContainer: {
        paddingHorizontal: 20,
    },
    postContainer: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 8,
        marginBottom: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 2,
    },
    postContent: {
        flex: 1,
    },
    postTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#2D3748',
    },
    postUser: {
        fontSize: 14,
        color: '#718096',
        marginTop: 4,
    },
    deleteButton: {
        backgroundColor: '#FED7D7',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 5,
    },
    deleteButtonText: {
        color: '#C53030',
        fontWeight: '500',
    },
    modalContainer: {
        flex: 1,
        backgroundColor: '#F7F9FA',
    },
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
        color: '#2D3748',
    },
    input: {
        height: 50,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CBD5E0',
        borderRadius: 8,
        paddingHorizontal: 16,
        marginBottom: 16,
        fontSize: 16,
        color: '#2D3748',
    },
    textArea: {
        height: 120,
        textAlignVertical: 'top',
        paddingTop: 16,
    },
    button: {
        backgroundColor: '#2A4D69',
        paddingVertical: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    cancelButton: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#CBD5E0',
    },
    cancelButtonText: {
        color: '#718096',
    },
});

export default BlogScreen;
