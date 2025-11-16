import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const UserDetailScreen = ({ route }) => {
    const { userId } = route.params;

    return (
        <View style={styles.container}>
            <Text style={styles.title}>User Detail Screen</Text>
            <Text>User ID: {userId}</Text>
            {/* User details will be fetched and displayed here */}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        alignItems: 'center',
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 20,
    },
});

export default UserDetailScreen;
