import express from 'express';
import Withdrawal from '../../models/withdrawal.mjs';

const router = express.Router();
router.use(express.json());
router.get('/', (req, res) => {
    try {
        const user = req.session.user;
        if (!user) {
            return res.status(401).redirect('/auth');
        }
        res.render('withdrawal-alert', { user });
    } catch (error) {
        console.error('Error in GET /withdrawal:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

router.post('/', async (req, res) => {
    try {
        const user = req.session.user;
        if (!user) {
            return res.status(401).redirect('/auth');
        }

        const WithdrawalDocs = await Withdrawal.find({ status: "Requested" });
        if (!WithdrawalDocs || WithdrawalDocs.length === 0) {
            return res.status(404).json({ message: 'No requested withdrawals found' });
        }

        res.json({ WithdrawalDocs });
    } catch (error) {
        console.error('Error in POST /withdrawal:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

export default router;
