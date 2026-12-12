const express = require('express');
const cookieParser = require('cookie-parser');

const authRouter = require('./routes/auth.routes')
const accountRouter = require('./routes/account.routes')

const app = express()

app.use((req, res, next) => {
    console.log("HIT:", req.method, JSON.stringify(req.originalUrl));
    next();
});

app.use(express.json())
app.use(cookieParser())

app.use('/api/auth', authRouter)
app.use('/api/accounts', accountRouter)


module.exports = app
