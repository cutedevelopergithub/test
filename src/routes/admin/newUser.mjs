import express from 'express';
import User from '../../models/user.models.mjs';
import bcrypt from 'bcrypt';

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



// Function to hash the password
const hashPassword = async (password) => {
    const saltRounds = 16; // Adjust the salt rounds as needed
    return await bcrypt.hash(password, saltRounds);
};

// Render the "create-user" form
router.get('/', isPartner , (req, res) => {
    const user = req.session.user
    if (!user.role === 'admin') {
        res.redirect('/auth')
    }
    res.render('newUser', { user });
});

// Handle user creation
router.post('/', isPartner , async (req, res) => {
    try {
        const editor = req.session?.user; // Safely access session user


        // Validate input data
        validateInput(req.body);
        const { name, email, password, assignedLink, slug, role, price, offer } = req.body;

        // Check if a user with the same email, or slug already exists
        const existingUser = await User.findOne({ $or: [{ email }, { slug }] });
        if (existingUser) {
            return res.status(400).json({
                message: 'User with this email, or slug already exists.',
            });
        }

        // Hash the password before saving
        const hashedPassword = await hashPassword(password);

        // Create and save the new user
        await User.create({
            name,
            email,
            password: hashedPassword,
            assignedLink,
            conversionRate: 4,
            slug,
            role,
            price,
            offer,
	    childOf:editor._id
        });
        // Send success response
        res.status(201).json({
            message: `User successfully created!`,
        });
    } catch (error) {
        console.error(error);
        res.status(400).json({
            message: error.message,
        });
    }
});


// Function to validate input
const validateInput = (data) => {
    const { name, email, password, assignedLink, slug, role, price, offer } = data

    if (!name || typeof name !== 'string') {
        throw new Error('Name is required and must be a string.');
    }

    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
        throw new Error('Valid email is required.');
    }
    if (!password || typeof password !== 'string' || password.length < 8) {
        throw new Error('Password must be at least 6 characters long.');
    }

    if (!assignedLink || !/^https?:\/\/[^\s$.?#].[^\s]*$/.test(assignedLink)) {
        throw new Error('Assigned link must be a valid URL.');
    }



    if (!slug || typeof slug !== 'string') {
        throw new Error('Slug must be a string.');
    }

    if (!role || (role !== 'user' && role !== 'admin' && role !== 'partner')) {
        throw new Error("Role must be either 'user' or 'admin'.");
    }

    if (price === undefined || typeof price !== 'number' || price < 0) {
        throw new Error('Price must be a non-negative number.');
    }
};

export default router;
