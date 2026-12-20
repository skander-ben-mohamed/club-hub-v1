const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const memberCardRoutes = require('./routes/memberCardRoutes');
const eventRoutes = require('./routes/eventRoutes');
const workshopRoutes = require('./routes/workshopRoutes');
const reviewRoutes = require('./routes/reviewRoutes');

dotenv.config();

const app = express();

// Middlewares globaux : CORS pour le frontend, lecture du JSON dans req.body
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// Route de test
app.get('/', (req, res) => {
  res.status(200).json({ message: 'API Club Hub opérationnelle' });
});

// Routes de l'API
app.use('/api/users', userRoutes);
app.use('/api/member-cards', memberCardRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/workshops', workshopRoutes);
app.use('/api/reviews', reviewRoutes);

const PORT = process.env.PORT || 5000;

// On démarre le serveur seulement une fois la base connectée
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Serveur démarré sur le port ${PORT}`));
});
