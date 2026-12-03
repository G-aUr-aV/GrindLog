const express = require('express');
const { rateLimit } = require('express-rate-limit');
const router = express.Router();
const { addProblem, getProblems, deleteProblem } = require('../controllers/problemController');

router.use(rateLimit({ windowMs: 60_000, limit: 300, standardHeaders: 'draft-8', legacyHeaders: false }));

router.post('/', addProblem);
router.get('/', getProblems);
router.delete('/:id', deleteProblem);

module.exports = router;