const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Parse JSON bodies
app.use(express.json());

// Serve static files from the current directory
app.use(express.static(path.join(__dirname)));

// API endpoint to calculate age
app.post('/api/calculate-age', (req, res) => {
    const { day, month, year } = req.body;

    if (!day || !month || !year) {
        return res.status(400).json({ error: 'Day, Month, and Year are required.' });
    }

    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;
    const currentDay = currentDate.getDate();

    let years = currentYear - year;
    let months = currentMonth - month;
    let days = currentDay - day;

    if (days < 0) {
        months -= 1;
        // Get days in previous month
        const prevMonthDate = new Date(currentYear, currentMonth - 1, 0);
        days += prevMonthDate.getDate();
    }

    if (months < 0) {
        years -= 1;
        months += 12;
    }

    res.json({ years, months, days });
});

// Fallback to index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server is running at http://localhost:${PORT}`);
    });
}
module.exports = app;
