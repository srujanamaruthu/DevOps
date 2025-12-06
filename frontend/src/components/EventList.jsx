import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const EventList = () => {
    const [events, setEvents] = useState([]);
    const [registeredEventIds, setRegisteredEventIds] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            // Fetch Events
            const res = await fetch(`${apiUrl}/api/events`);
            const data = await res.json();
            setEvents(data);

            // Fetch User's Tickets to check status
            const token = localStorage.getItem('token');
            if (token) {
                const ticketRes = await fetch(`${apiUrl}/api/events/my-tickets`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const tickets = await ticketRes.json();
                if (Array.isArray(tickets)) {
                    const ids = new Set(tickets.map(t => t.EventId));
                    setRegisteredEventIds(ids);
                }
            }

            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    const handleRegister = async (eventId) => {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`${apiUrl}/api/events/${eventId}/register`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) {
                alert('Registered successfully!');
                setRegisteredEventIds(prev => new Set([...prev, eventId]));
                setEvents(prevEvents => prevEvents.map(ev =>
                    ev.id === eventId ? { ...ev, registeredCount: (ev.registeredCount || 0) + 1 } : ev
                ));
            } else {
                alert(data.message || 'Registration failed');
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleUnregister = async (eventId) => {
        if (!confirm('Are you sure you want to cancel your registration?')) return;
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`${apiUrl}/api/events/${eventId}/unregister`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                alert('Unregistered successfully.');
                setRegisteredEventIds(prev => {
                    const next = new Set(prev);
                    next.delete(eventId);
                    return next;
                });
                setEvents(prevEvents => prevEvents.map(ev =>
                    ev.id === eventId ? { ...ev, registeredCount: Math.max(0, (ev.registeredCount || 0) - 1) } : ev
                ));
            } else {
                alert('Failed to unregister');
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleResendTicket = async (eventId) => {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`${apiUrl}/api/events/${eventId}/resend-ticket`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                alert('Ticket email resent!');
            } else {
                alert('Failed to resend ticket');
            }
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div style={{ padding: '2rem 0' }}>
            <h2 style={{ marginBottom: '2rem' }}>Upcoming Events</h2>

            {events.length === 0 && (
                <div className="glass-card" style={{ textAlign: 'center', opacity: 0.8, padding: '3rem' }}>
                    <h3>No events scheduled yet.</h3>
                    <p>Login as username <b>'admin'</b> to access the Admin Panel and create events.</p>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
                {events.map(event => {
                    const isRegistered = registeredEventIds.has(event.id);
                    const filled = event.registeredCount || 0;
                    const remaining = event.capacity - filled;
                    const isFull = remaining <= 0;

                    return (
                        <motion.div
                            key={event.id}
                            className="glass-card"
                            style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}
                            whileHover={{ y: -5 }}
                        >
                            <div style={{ background: 'linear-gradient(135deg, var(--primary), var(--secondary))', height: '120px', borderRadius: '16px', marginBottom: '0.5rem' }}></div>
                            <h3>{event.title}</h3>
                            <p style={{ opacity: 0.7, fontSize: '0.9rem' }}>{new Date(event.date).toLocaleDateString()}</p>
                            <p>{event.description}</p>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.3)', padding: '0.5rem 1rem', borderRadius: '8px' }}>
                                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{event.venue}</span>
                                <span style={{ fontSize: '0.9rem', color: isFull ? 'var(--secondary)' : 'var(--success)', fontWeight: 'bold' }}>
                                    {remaining} / {event.capacity} seats left
                                </span>
                            </div>

                            <div style={{ marginTop: 'auto', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {isRegistered ? (
                                    <>
                                        <button className="btn" style={{ width: '100%', background: '#34A853', color: 'white', cursor: 'default' }}>
                                            ✓ Registered
                                        </button>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button onClick={() => handleResendTicket(event.id)} className="btn" style={{ flex: 1, background: 'rgba(255,255,255,0.4)', fontSize: '0.85rem' }}>
                                                Resend Ticket
                                            </button>
                                            <button onClick={() => handleUnregister(event.id)} className="btn" style={{ flex: 1, background: 'rgba(234, 67, 53, 0.1)', color: '#EA4335', border: '1px solid #EA4335', fontSize: '0.85rem' }}>
                                                Unregister
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <button
                                        onClick={() => handleRegister(event.id)}
                                        className="btn btn-primary"
                                        style={{ width: '100%', opacity: isFull ? 0.5 : 1, cursor: isFull ? 'not-allowed' : 'pointer' }}
                                        disabled={isFull}
                                    >
                                        {isFull ? 'Sold Out' : 'Register Now'}
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};

export default EventList;
