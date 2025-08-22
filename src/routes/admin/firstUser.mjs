import User from '../../models/user.models.mjs';
import bcrypt from 'bcrypt';

// Function to hash the password
const hashPassword = async (password) => {
    const saltRounds = 16; // Adjust the salt rounds as needed
    return await bcrypt.hash(password, saltRounds);
};

const FirstUser = async ({
    name,
    email,
    password,
    assignedLink,
    conversionRate,
    slug,
    role,
    price,
    clickDecrease,
    offer
}) => {
    try {
        // Check if any users exist in the database
        const userCount = await User.countDocuments();
        if (userCount > 0) {
            throw new Error('First user can only be created when no users exist in the database.');
        }

        // Check if a user with the same email or number already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            throw new Error('User with this email already exists.');
        }

        // Hash the password before saving
        const hashedPassword = await hashPassword(password);

        // Create and save the new user
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            assignedLink,
            conversionRate,
            slug,
            role,
            price,
            clickDecrease,
            offer
        });

        console.log(`User created successfully! as ${name}`);
    } catch (error) {
        console.error(error.message);
    }
};

// User information for creating the first user
const UserInfo = {
    name: "Priyanshu Anand",
    email: "chemiitfora@gmail.com",
    password: "Priyanshu@123",
    assignedLink: "https://defaultlink.com",
    conversionRate: 20,
    slug: "admin",
    role: "admin",
    price: 0,
    clickDecrease: 0,
    offer: "Telegram plus"
};

// Call the function to create the first user
FirstUser(UserInfo);