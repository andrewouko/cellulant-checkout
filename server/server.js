require('dotenv').config();
const cors = require("cors")

const express = require('express');
const Encryption = require('./Encryption')
const winston = require('winston');

const app = express();
const port = 4000;

app.use(cors())
// enable parsing application/json
app.use(express.json());
app.use(express.urlencoded({ extended: true }))

const logger = winston.createLogger({
    transports: [
      new winston.transports.Console(),
      new winston.transports.File({ filename: 'combined.log' })
    ]
  });

app.post('/checkout', (req, res) => {
    const { ACCESS_KEY: accessKey, IV_KEY: IVKey, SECRET_KEY: secretKey } = process.env;
    const algorithm = "aes-256-cbc";

    // get the request body
    const requestBody = req.body;
    logger.info(`CHECKOUT [Data]: ${JSON.stringify(req.body)}`);
    
    let encryption = new Encryption(IVKey, secretKey, algorithm)

    const payload = JSON
        .stringify(requestBody)
        .replace(/\//g, '\\/');

    // return a JSON response
    res.json({
        encrypted_payload: encryption.encrypt(payload),
        accessKey,
        countryCode: requestBody.countryCode
    });
});
const handleRedirect = (message) => (req, res) => {
    // console.log(message, req.body)
    logger.info(`[Message]: ${message} [Data]: ${JSON.stringify(req.body)}`);
    res.send(message)
}
app.post('/success', handleRedirect('Handled request successfully'))
app.post('/failed', handleRedirect('Payment request failed'))
app.post('/pending', handleRedirect('Payment request is pending'))
app.get('/sample-api', (req, res) => {
    res.json({
        payment: false
    })
})

app.post('/webhook', (req, res) => {
    // console.log("Payment callback", req.body)
    const message = 'Payment callback';
    logger.info(`[Message]: ${message} [Data]: ${JSON.stringify(req.body)}`);
    res.sendStatus(200);
})

if (!process.env.ACCESS_KEY || !process.env.IV_KEY || !process.env.SECRET_KEY) {
    throw new Error('Set ACCESS_KEY, IV_KEY and SECRET_KEY in server/.env');
}

app.listen(
    port,
    () => console.log(`Listening on port ${port}!`)
);