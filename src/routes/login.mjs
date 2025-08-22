import express from 'express';
import bcrypt from 'bcrypt';
import User from '../models/user.models.mjs';
import { body, validationResult } from 'express-validator';

const router = express.Router();
router.use(express.json());

// Render the login page
router.get('/', (req, res) => {
    res.render('login');
});

// Handle login form submission
router.post('/',
    [
        body('id').trim().notEmpty().withMessage('User ID is required.'),
        body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long.')
    ],
    async (req, res) => {
        try {
            // Validate input
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            let { id, password } = req.body;
            id = id.toLowerCase();


            // Find the user by email or number
            const user = await User.findOne({ email: id });

            if (!user) {
                return res.status(400).json({ message: 'User Not Found' });
            }

            // Compare the provided password with the stored hashed password
            const isPasswordValid = await bcrypt.compare(password, user.password);
            if (!isPasswordValid) {
                return res.status(400).json({ message: 'Incorrect UserId or Password' });
            }

            // Calculate user metrics
            const decreaseAmount = Math.round((user.totalClicks * user.clickDecrease) / 100);
            const price = user.totalDownloads * user.price;
            user.totalEarnings = price;

            // Save user information in the session
            req.session.user = {
                _id: user._id,
                email: user.email,
                name: user.name,
                number: user.number,
                slug: user.slug,
                totalDownloads: user.totalDownloads,
		totalClicks: user.totalClicks,
                role: user.role,
                totalEarnings: user.totalEarnings,
                price: user.price,
                profileImgUrl: user.profileImgUrl,
                offer: user.offer
            };

            await user.save();
            // Send success message
            res.status(200).json({ message: 'Login successful', user: req.session.user });
        } catch (error) {
            console.error('Login error:', error.message); // Log error for debugging
            res.status(500).json({ message: 'An error occurred during login.' });
        }
    }
);

export default router;
