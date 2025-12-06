const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Event = require('../models/Event');
const Ticket = require('../models/Ticket');
const jwt = require('jsonwebtoken');
const { generateTicketPDF } = require('../utils/pdfGenerator');
const { sendTicketEmail } = require('../utils/email');

// Middleware to verify token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// Middleware to verify admin
const isAdmin = async (req, res, next) => {
    try {
        const user = await User.findByPk(req.user.id);
        if (user && user.role === 'admin') {
            next();
        } else {
            res.status(403).json({ message: 'Access denied. Admins only.' });
        }
    } catch (e) {
        res.status(500).json({ message: 'Server error' });
    }
};

// GET all events (Public)
router.get('/', async (req, res) => {
    try {
        const events = await Event.findAll({
            order: [['date', 'ASC']]
        });
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// CREATE Event (Admin only)
router.post('/', authenticateToken, isAdmin, async (req, res) => {
    try {
        const event = await Event.create(req.body);
        res.status(201).json(event);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE Event (Admin only)
router.delete('/:id', authenticateToken, isAdmin, async (req, res) => {
    try {
        const event = await Event.findByPk(req.params.id);
        if (!event) return res.status(404).json({ message: 'Event not found' });

        // Delete all tickets first (cascade might handle it but being safe)
        await Ticket.destroy({ where: { EventId: event.id } });
        await event.destroy();

        res.json({ message: 'Event deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET My Tickets
router.get('/my-tickets', authenticateToken, async (req, res) => {
    try {
        const tickets = await Ticket.findAll({
            where: { UserId: req.user.id },
            include: [Event]
        });
        res.json(tickets);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// REGISTER for Event (User)
router.post('/:id/register', authenticateToken, async (req, res) => {
    try {
        const eventId = req.params.id;
        const userId = req.user.id;

        const event = await Event.findByPk(eventId);
        if (!event) return res.status(404).json({ message: 'Event not found' });

        // Check Capacity
        if (event.registeredCount >= event.capacity) {
            return res.status(400).json({ message: 'Event is fully booked' });
        }

        // Check already registered
        const existingTicket = await Ticket.findOne({ where: { UserId: userId, EventId: eventId } });
        if (existingTicket) {
            return res.status(400).json({ message: 'Already registered for this event' });
        }

        const user = await User.findByPk(userId);

        // Create Ticket
        const ticket = await Ticket.create({
            UserId: userId,
            EventId: eventId
        });

        // Increment Count
        await event.increment('registeredCount');

        // Generate PDF
        const pdfBuffer = await generateTicketPDF(ticket, user, event);

        // Send Email
        sendTicketEmail(user.email, user.username, event, pdfBuffer);

        res.status(201).json({ message: 'Registered successfully', ticketId: ticket.id });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Registration failed' });
    }
});

// UNREGISTER (User)
router.post('/:id/unregister', authenticateToken, async (req, res) => {
    try {
        const eventId = req.params.id;
        const userId = req.user.id;

        const ticket = await Ticket.findOne({ where: { UserId: userId, EventId: eventId } });
        if (!ticket) {
            return res.status(404).json({ message: 'Not registered for this event' });
        }

        await ticket.destroy();

        const event = await Event.findByPk(eventId);
        if (event) {
            await event.decrement('registeredCount');
        }

        res.json({ message: 'Unregistered successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Unregistration failed' });
    }
});

// RESEND Ticket
router.post('/:id/resend-ticket', authenticateToken, async (req, res) => {
    try {
        const eventId = req.params.id;
        const userId = req.user.id;

        const ticket = await Ticket.findOne({ where: { UserId: userId, EventId: eventId } });
        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found. Please register first.' });
        }

        const event = await Event.findByPk(eventId);
        const user = await User.findByPk(userId);

        // Generate PDF
        const pdfBuffer = await generateTicketPDF(ticket, user, event);

        // Send Email
        sendTicketEmail(user.email, user.username, event, pdfBuffer);

        res.json({ message: 'Ticket resent successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Resend failed' });
    }
});

module.exports = router;
