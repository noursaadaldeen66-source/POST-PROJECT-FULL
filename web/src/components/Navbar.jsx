import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { isAuthenticated, user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav style={{ background: '#eee', padding: '1rem', marginBottom: '1rem' }}>
            <Link to="/" style={{ marginRight: '1rem' }}>Home</Link>
            
            {isAuthenticated && user?.role === 'admin' && (
                <Link to="/admin" style={{ marginRight: '1rem' }}>Admin Dashboard</Link>
            )}

            {isAuthenticated ? (
                <button onClick={handleLogout}>Logout</button>
            ) : (
                <>
                    <Link to="/login" style={{ marginRight: '1rem' }}>Login</Link>
                    <Link to="/register">Register</Link>
                </>
            )}
        </nav>
    );
};

export default Navbar;
