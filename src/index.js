const express = require('express');
const session = require('express-session');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 60000 }
}));

const validateData = (data) => {
    const { name, email, age, comment } = data;
    if (!name || name.length < 2) return "Ім'я має бути не менше 2 символів";
    if (!email || !email.includes('@')) return "Некоректний Email";
    if (!age || age < 0 || age > 120) return "Некоректний вік";
    if (!comment) return "Коментар не може бути порожнім";
    return null; 
};


app.get('/api/user', (req, res) => {
    if (req.session.user) {
        res.json({ authorized: true, user: req.session.user });
    } else {
        res.json({ authorized: false });
    }
});

app.post('/api/submit', (req, res) => {
    const { name, email, age, comment } = req.body;

    const error = validateData(req.body);
    if (error) {
        return res.status(400).json({ message: error });
    }

    req.session.user = { name, email, age, comment };
    console.log('Дані збережено в сесію:', req.session.user);

    res.json({ message: 'Дані успішно отримано та збережено на сервері!' });
});

app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: 'Сесію видалено' });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));