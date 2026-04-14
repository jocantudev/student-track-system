const express = require('express');
const studentRoutes = require('./routes/studentRoutes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// Middleware to parse JSON requests
app.use(express.json());

// Set up student routes
app.use('/api/students', studentRoutes);

// Error handling middleware
app.use(errorHandler);

module.exports = app;