import express from 'express';
import DownloadCount from '../../models/downloads.models.mjs';
import Withdrawal from '../../models/withdrawal.mjs';
import User from '../../models/user.models.mjs';

const router = express.Router();

router.get('/', (req, res) => {
    const user = req.session.user;
    if (!user) {
        return res.redirect('/auth');
    }
    res.render('dashboard', { user });
});

router.post('/', async (req, res) => {
    const user = req.session.user;

    if (!user) {
        console.log('User not found in session. Redirecting to /auth.');
        return res.redirect('/auth');
    }

    try {
	console.log(user)
	if (user.role == 'admin') {
            const startOfDay = new Date();
            startOfDay.setHours(0, 0, 0, 0);

            const endOfDay = new Date();
            endOfDay.setHours(23, 59, 59, 999);

            const downloads = await DownloadCount.find({
                createdAt: { $gte: startOfDay, $lte: endOfDay }
            }).sort({ createdAt: -1 }).lean();

            return res.status(200).json( downloads );
        }

        const userDoc = await User.findOne({ _id: user._id }).lean();

        let downloads = await DownloadCount.findOne({ downloadReferrar: user._id })
            .sort({ createdAt: -1 })
            .lean();

        if (downloads) {
            next()
        } else {
            downloads = null;
        }

        const withdrawalDoc = await Withdrawal.findOne({ UserId: user._id, status: "Requsted" }).lean();


        res.status(200).json({ downloads });
    } catch (error) {
        console.error('Error fetching data for dashboard:', error);
        res.status(500).send('Internal Server Error');
    }
});

export default router;
