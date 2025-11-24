const express = require('express');
// NOTE: Belina removed this line: const appController = require('./appController');

// NOTE: Belina added this line:
const reviewsController = require('./reviewsController');
const path = require("path");

// Load environment variables from .env file
// Ensure your .env file has the required database credentials.
const loadEnvFile = require('../utils/envUtil');
const envVariables = loadEnvFile('./.env');

const app = express();
const PORT = envVariables.PORT || 65534;  // Adjust the PORT if needed (e.g., if you encounter a "port already occupied" error)

// Middleware setup
// app.use(express.static('../frontend'));  // Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, '../frontend')));

app.use(express.json());             // Parse incoming JSON payloads

// If you prefer some other file as default page other than 'index.html',
//      you can adjust and use the bellow line of code to
//      route to send 'DEFAULT_FILE_NAME.html' as default for root URL
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/frontend/homepage.html');
});


// mount the router
// NOTE: Belina removed this line: app.use('/', appController);

// NOTE: Belina added this line:
app.use('/', reviewsController);


// ----------------------------------------------------------
// Starting the server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
    console.log(path.resolve(__dirname, '../frontend'));

});

