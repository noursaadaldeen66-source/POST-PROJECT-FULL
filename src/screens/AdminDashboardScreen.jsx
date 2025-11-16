import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useAuth } from '../context/AuthContext';

const AdminDashboardScreen = ({ navigation }) => {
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

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" />
                <Text>Loading users...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.center}>
                <Text style={styles.error}>{error}</Text>
            </View>
        );
    }

    const renderItem = ({ item }) => (
        <TouchableOpacity onPress={() => navigation.navigate('UserDetail', { userId: item._id })}>
            <View style={styles.userContainer}>
                <Text style={styles.userName}>{item.name}</Text>
                <Text>Username: {item.username}</Text>
                <Text>Role: {item.role}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <FlatList
            data={users}
            renderItem={renderItem}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.container}
        />
    );
};

const styles = StyleSheet.create({
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    container: {
        padding: 10,
    },
    userContainer: {
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
        backgroundColor: '#f9f9f9',
        marginBottom: 10,
        borderRadius: 5,
    },
    userName: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    error: {
        color: 'red',
        fontSize: 16,
    },
});

export default AdminDashboardScreen;
