import express from 'express';
import User from '../../models/user.models.mjs';
import bcryptjs from 'bcrypt';
import { body, validationResult } from 'express-validator';
import rateLimit from 'express-rate-limit';
import {env} from '../../../env.config.mjs';

const router = express.Router();

// Middleware to parse JSON
router.use(express.json());

// Rate limiting middleware
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
});
router.use(limiter);

// Centralized error-handling middleware
router.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

// Route to get user profile details
router.get('/', (req, res) => {
    if (!req.session.user) {
        // Redirect to the auth page if the user is not logged in
        return res.redirect('/auth');
    }

    // Render the profile page with the user's session data
    const user = req.session.user;
    res.render('profile', { user });
});

// Route to update user profile details
router.post('/', [
    body('name').notEmpty().withMessage('Name is required'),
    body('number').notEmpty().withMessage('Number is required'),
    body('email').isEmail().withMessage('Invalid email address'),
], async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { name, number, email } = req.body;
    const userId = req.session.user?._id;

    if (!userId) {
        return res.redirect('/auth');
    }

    try {
        const emailExists = await User.findOne({ email, _id: { $ne: userId } });
        if (emailExists) {
            return res.status(400).json({ message: 'Email is already in use by another user' });
        }

        const user = await User.findByIdAndUpdate(
            userId,
            { name, number, email },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        req.session.user = user;

        res.json({ message: 'Profile updated successfully', user, success: true });
    } catch (error) {
        next(error);
    }
});

// Route to change password
router.post('/change-pass', [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters long')
        .matches(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,}$/)
        .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
    body('confirmPassword').notEmpty().withMessage('Confirm password is required'),
], async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { currentPassword, newPassword, confirmPassword } = req.body;
    const userId = req.session.user?._id;

    if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    if (newPassword !== confirmPassword) {
        return res.status(400).json({ message: 'New passwords do not match' });
    }

    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const isMatch = await bcryptjs.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Incorrect current password' });
        }

        user.password = await bcryptjs.hash(newPassword, 10);
        await user.save();

        res.json({ message: 'Password changed successfully', success: true });
    } catch (error) {
        next(error);
    }
});

export default router;