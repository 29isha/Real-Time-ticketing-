require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { sequelize, Trip, Seat } = require('./models');
const holdsRouter = require('./controllers/holds');
const tripsRouter = require('./controllers/trips');
const purchaseRouter = require('./controllers/purchase');

const app = express();
app.use(bodyParser.json());

app.use('/api/trips', tripsRouter);
app.use('/api/holds', holdsRouter);
app.use('/api/purchase', purchaseRouter);

// serve frontend build if present
const path = require('path');
const buildDir = process.env.FRONTEND_BUILD_DIR || path.join(__dirname,'../../frontend/build');
app.use(express.static(buildDir));
app.get('*', (req,res) => res.sendFile(path.join(buildDir,'index.html')));

module.exports = app;
