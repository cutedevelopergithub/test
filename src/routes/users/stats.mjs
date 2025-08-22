import express from 'express';
import Download from '../../models/downloads.models.mjs';
import User from '../../models/user.models.mjs'
const router = express.Router();
router.use(express.json());
router.get('/', (req, res) => {
    const user = req.session.user;
    if (!user) {
        return res.redirect('/auth');
    }
    res.render('stats', { user });
});

router.post('/', async (req, res) => {
    const { fromDate, toDate } = req.body;
    console.log(req.body);

    if (!fromDate || !toDate) {
        return res.status(400).json({ error: "Both 'fromDate' and 'toDate' are required." });
    }

    try {
        const startDate = new Date(fromDate);
        const endDate = new Date(toDate);

        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            return res.status(400).json({ error: 'Invalid date format.' });
        }

        endDate.setHours(23, 59, 59, 999);

        const oneHourAgo = new Date();
        oneHourAgo.setHours(oneHourAgo.getHours() - 1);

        // Fetch user
        const user = await User.findOne({ _id: req.session.user._id }).lean();
        if (!user) {
            return res.status(400).json({ error: 'User not found.' });
        }


        const downloads = await Download.find(
            {
                createdAt: { $gte: startDate, $lte: endDate, $lte: oneHourAgo },
                downloadReferrar: user._id
            },
            { createdAt: 1, updatedAt: 1, downloadCount: 1, clickCount: 1, _id: 0 } // Projection
        ).sort({ createdAt: 1 }).lean();

        res.json(downloads); 
    } catch (error) {
        console.error('Error occurred during processing:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});




export default router;
