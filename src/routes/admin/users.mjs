import express from 'express';
import mongoose from 'mongoose';
import User from '../../models/user.models.mjs';

const router = express.Router();

router.use(express.json());

// Middleware: Check if user is admin
const isAdmin = (req, res, next) => {
    const user = req.session.user;
    if (!user || user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized access' });
    }
    next();
};
const isPartner = (req, res, next) => {
    const user = req.session.user;
    if (!user || !(user.role === 'partner' || user.role === 'admin')) {
        return res.status(403).json({ error: 'Unauthorized access' });
    }
    next();
};


// Route: Render users page
router.get('/', isAdmin, (req, res) => {
    const user = req.session.user;
    res.render('users', { user });
});

router.get('/partner', isPartner, (req, res) => {
    res.render('puser', { user: req.session.user });
});

router.post('/partner', isPartner, async (req, res) => {
    try {
        const { page = 1, limit = 10, query = '' } = req.body;
        const skip = (page - 1) * limit;
        const userId = req.session.user._id;

        const searchQuery = {
            childOf: userId,
            ...(query && { 
                $or: [
                    { email: { $regex: query, $options: 'i' } }, 
                    { name: { $regex: query, $options: 'i' } }
                ] 
            })
        };
        

        const projection = {
            name: 1,
            number: 1,
            role: 1,
            totalClicks: 1,
            totalDownloads: 1,
        };

        const [childUsers, totalChildUsers] = await Promise.all([
            User.find(searchQuery, projection).skip(skip).limit(limit),
            User.countDocuments(searchQuery),
        ]);

        res.json({
            childUsers,
            total: totalChildUsers,
            currentPage: page,
            totalPages: Math.ceil(totalChildUsers / limit),
        });
    } catch (error) {
        console.error('Error fetching child users:', error);
        res.status(500).json({ error: 'Error fetching users' });
    }
});

router.post('/', isAdmin, async (req, res) => {
    try {
        const { page = 1, limit = 10, query = '' } = req.body;
        const skip = (page - 1) * limit;

        // Build the search query
        const searchQuery = query
            ? { $or: [{ email: { $regex: query, $options: 'i' } }, { name: { $regex: query, $options: 'i' } }] }
            : {};

        // Projection fields
        const projection = {
            name: 1,
            email: 1,
            number: 1,
            role: 1,
            totalClicks: 1,
            totalDownloads: 1,
        };

        // Fetch users and count total users
        const [users, totalUsers] = await Promise.all([
            User.find(searchQuery, projection).skip(skip).limit(limit),
            User.countDocuments(searchQuery),
        ]);

        // Send the response
        res.json({
            users,
            total: totalUsers,
            currentPage: page,
            totalPages: Math.ceil(totalUsers / limit),
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Error fetching users' });
    }
});

// Route: Find user for edit
router.post('/findforedit', isAdmin, async (req, res) => {
    const { id } = req.body;

    if (!id) {
        return res.status(400).json({ message: 'User ID is required' });
    }
    try {
        const user = await User.findById(id).select(
            'name email number role slug  conversionRate price offer assignedLink _id '
        );

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        console.error('Error fetching user details:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Route: Delete user
router.delete('/', isAdmin, async (req, res) => {
    try {
        const { id } = req.body;

        if (!id) {
            return res.status(400).json({ message: 'User ID is required' });
        }

        const user = await User.findOneAndDelete({ _id: id });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({ message: 'User successfully deleted' });
    } catch (err) {
        console.error('Error deleting user:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// Route: Edit user
router.post('/edit', isAdmin, async (req, res) => {
    try {
        const {
            userId, // This corresponds to the `_id` in MongoDB
            name,
            email,
            role,
	    slug,
            conversionRate,
            price,
            offer,
            assignedLink,
        } = req.body;

        if (!userId) {
            return res.status(400).json({ message: 'User ID (_id) is required.' });
        }

        // Convert userId to MongoDB ObjectId
        const objectId = new mongoose.Types.ObjectId(userId);

        // Update user document in the database
        await User.findByIdAndUpdate(
            objectId, // Use the MongoDB `_id`
            {
                name,
                email,
                role,
		slug,
                conversionRate,
                price,
                offer,
                assignedLink,
            },
            { runValidators: true } // Only run validators; don't return the updated document
        );

        res.status(200).json({ message: 'User updated successfully.' });
    } catch (error) {
        console.error('Error updating user:', error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: 'An error occurred while updating the user.' });
    }
});

export default router;
