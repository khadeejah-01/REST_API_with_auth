const express = require('express');
const morgan = require('morgan');

const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const taskRoutes = require('./routes/taskRoutes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// ---- Global middleware ----
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev')); // request logging
app.use(express.json({ limit: '10kb' })); // parse JSON bodies into req.body

// ---- Routes ----
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);

// ---- Must come last ----
app.use(notFound); // no route matched -> 404
app.use(errorHandler); // any error thrown/passed with next(err)

module.exports = app;
