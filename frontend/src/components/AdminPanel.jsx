import { useState, useEffect } from 'react';

const AdminPanel = () => {
    const [formData, setFormData] = useState({ title: '', description: '', date: '', venue: '', capacity: '' });
    const [events, setEvents] = useState([]);
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        try {
            const res = await fetch(`${apiUrl}/api/events`);
            const data = await res.json();
            setEvents(data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`${apiUrl}/api/events`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                alert('Event Created!');
                setFormData({ title: '', description: '', date: '', venue: '', capacity: '' });
                fetchEvents(); // Refresh list
            } else {
                alert('Failed to create event');
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure? This will delete the event and all tickets.')) return;
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`${apiUrl}/api/events/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                fetchEvents();
            } else {
                alert('Failed to delete');
            }
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="glass-card" style={{ padding: '2rem', marginTop: '2rem' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Admin: Manage Events</h2>

            {/* Create Form */}
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem', marginBottom: '3rem' }}>
                <input name="title" placeholder="Event Title" value={formData.title} onChange={handleChange} className="input-field" required />
                <textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} className="input-field" style={{ minHeight: '100px' }} />
                <input name="date" type="datetime-local" value={formData.date} onChange={handleChange} className="input-field" required />
                <input name="venue" placeholder="Venue" value={formData.venue} onChange={handleChange} className="input-field" required />
                <input name="capacity" type="number" placeholder="Capacity" value={formData.capacity} onChange={handleChange} className="input-field" required />
                <button type="submit" className="btn btn-primary">Create Event</button>
            </form>

            {/* List Existing Events */}
            <h3>Existing Events</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                {events.map(ev => (
                    <div key={ev.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.4)', padding: '1rem', borderRadius: '12px' }}>
                        <div>
                            <strong>{ev.title}</strong>
                            <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>{new Date(ev.date).toLocaleDateString()}</div>
                        </div>
                        <button
                            onClick={() => handleDelete(ev.id)}
                            className="btn"
                            style={{ background: '#EA4335', color: 'white', padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                        >
                            Delete
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AdminPanel;
