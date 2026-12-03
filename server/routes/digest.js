const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { startDailyDigest } = require('../services/dailyDigestService');

const router = express.Router();
const isoDate = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2}))?$/;

function utcDate(value) {
    if (typeof value !== 'string' || !isoDate.test(value)) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;

    const day = value.slice(0, 10);
    const calendarDate = new Date(day);
    if (Number.isNaN(calendarDate.getTime()) || calendarDate.toISOString().slice(0, 10) !== day) return null;
    return date.toISOString().slice(0, 10);
}

router.post('/send', rateLimit({ windowMs: 60_000, limit: 5, standardHeaders: 'draft-8', legacyHeaders: false }), (req, res) => {
    const { startDate, endDate } = req.body ?? {};
    const firstDay = utcDate(startDate);
    const lastDay = utcDate(endDate);
    if (!firstDay || !lastDay || firstDay > lastDay) {
        return res.status(400).json({ message: 'Select a valid start and end date in order.' });
    }

    const digest = startDailyDigest({ startDate: firstDay, endDate: lastDay });
    if (!digest) {
        return res.status(409).json({ message: 'A digest is already in progress.' });
    }

    digest.catch(error => console.error('Failed to run the manual digest:', error));
    return res.status(202).json({ message: 'Daily digest process has been triggered. Emails will be sent in the background.' });
});

module.exports = router;
