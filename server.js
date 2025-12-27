const express = require('express');
const app = express();
const PORT = 3000;
const dbo = require('./db/connection');

app.use(express.json());
app.use(require('./routes/students'));

// Global hata yakalama
app.use(function (err, req, res, next) {
    console.error(err.stack);
    res.status(500).send('An error occurred!');
});

// Veritabanına bağlan ve sunucuyu başlat
dbo.connectToServer().then(() => {
    app.listen(PORT, () => {
        console.log('Server is running on port: ' + PORT);
    });
}).catch(err => {
    console.error(err);
    process.exit();
});