import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import EventList from './EventList';
import AdminPanel from './AdminPanel';

const Dashboard = () => {
    const navigate = useNavigate();
    const username = localStorage.getItem('username');
    // Simple check, real app should verify claim from token
    // For demo, we might need a way to mock admin, or just show it if username is admin
    // Let's assume username 'admin' is admin
    const isAdmin = username === 'admin';

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        navigate('/login');
    };

    return (
        <div className="container" style={{ padding: '4rem 2rem' }}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}
            >
                <div>
                    <h1 style={{ fontSize: '2.5rem' }}>Welcome, <span className="text-gradient">{username}</span>!</h1>
                    <p style={{ opacity: 0.7 }}>Browse events and manage your tickets.</p>
                </div>
                <button onClick={handleLogout} className="btn" style={{ background: 'white', color: 'var(--text)', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                    Logout
                </button>
            </motion.div>

            {isAdmin && <AdminPanel />}

            <EventList />
        </div>
    );
};

export default Dashboard;
