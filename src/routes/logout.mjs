import express from 'express'
const router = express.Router();

router.get('/', (req, res) => {
    // Check if the session exists
    if (req.session) {
        // Destroy the session
        req.session.destroy((err) => {
            if (err) {
                console.error('Failed to destroy session:', err);
                return res.status(500).json({ message: 'Failed to log out. Please try again later.' });
            }

            // Clear the session cookie
            res.clearCookie('connect.sid'); // Default cookie name used by Express sessions
            return res.redirect('/auth')
        });
    } else {
        // No session to destroy
        return res.status(400).json({ message: 'No active session found' });
    }
});

export default router;