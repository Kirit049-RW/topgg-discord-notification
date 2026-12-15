const express = require('express');
const bodyParser = require('body-parser');
const chalk = require('chalk').default;

const config = require('./config.json');

/* Create the server */
const app = express();
const port = config.api.port || 2208;

app
    .use(
        bodyParser.json({
            verify: (req, res, buffer) => {
                req.rawBody = buffer;
            }
        })
    )
    .use(bodyParser.urlencoded({ extended: true }));

/* Add a logger */
app.use((req, res, next) => {
    if (req.method === 'GET') {
        console.log(chalk.green(`[${new Date().toUTCString()}] ${req.method} | ${req.path} | ${req.ip}`));
    }
    else if (req.method === 'POST') {
        console.log(chalk.red(`[${new Date().toUTCString()}] ${req.method} | ${req.path} | ${req.ip}`));
    }
    else if (req.method === 'PATCH') {
        console.log(chalk.yellow(`[${new Date().toUTCString()}] ${req.method} | ${req.path} | ${req.ip}`));
    }
    next();
});

/* Add routers */
app
    .use('/botExample', require('./routers/botExample.js'))

/* Main endpoint */
app.get('/', (req, res) => res.json({"error": "YouTube tutorial explaining how to hack an API https://www.youtube.com/watch?v=dQw4w9WgXcQ"}));

/* Error page */
app.use((req,res) => res.status(404).json({"error": "Not Found", "status": 404}));

/* Start the server */
app.listen(port, config.api.hostname, function (err) {
    if (err) throw err;
    console.log(`Listening on: \x1b[42;30m${config.api.link}${port}\x1b[0m`);
});
