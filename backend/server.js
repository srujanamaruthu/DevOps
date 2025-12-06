require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sequelize = require('./config/database');
const User = require('./models/User');
const Event = require('./models/Event');
const Ticket = require('./models/Ticket');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);

// Basic Route
app.get('/', (req, res) => {
    res.send('DevOps Backend Running');
});

// Database Connection and Server Start
const startServer = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');
        // Use { alter: true } to update schema without dropping data
        await sequelize.sync({ alter: true });
        console.log('Models synced.');

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Unable to connect to the database:', error);
        setTimeout(startServer, 5000);
    }
};

startServer();
