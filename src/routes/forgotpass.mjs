import express from 'express';
import User from '../models/user.models.mjs';
import TempOtp from '../models/tempOtp.models.mjs';
import sendEmail from '../middlewares/sendEmail.mjs';
import bcrypt from 'bcrypt';

const router = express.Router();
router.use(express.json());

router.post('/', async (req, res) => {
    try {
        validateInput(req.body);

        const { userId, password, otp } = req.body;

        const user = await User.findOne({
            $or: [{ email: userId }, { number: userId }],
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        const tempOtp = await TempOtp.findOne({ UserId: user._id }).sort({ createdAt: -1 });

        if (!tempOtp) {
            return res.status(400).json({ message: 'OTP not found or expired.' });
        }

        if (tempOtp.Otp !== parseInt(otp)) {
            return res.status(400).json({ message: 'Invalid OTP.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        user.password = hashedPassword;
        await user.save();

        await TempOtp.deleteMany({ UserId: user._id });

        res.status(200).json({ message: 'Password updated successfully.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
});

const validateInput = (data) => {
    const { userId, password, otp } = data;

    if (!userId) {
        throw new Error('User ID is required.');
    }

    if (!/^\S+@\S+\.\S+$/.test(userId) && (isNaN(Number(userId)) || userId.trim() === '')) {
        throw new Error('User ID must be a valid email or number.');
    }

    if (!password || typeof password !== 'string' || password.length < 8) {
        throw new Error('Password must be at least 8 characters long.');
    }

    if (!otp || isNaN(Number(otp)) || otp.toString().length !== 6) {
        throw new Error('OTP must be a 6-digit number.');
    }
};

router.post('/send-otp', async (req, res) => {
    const { emailOrNumber } = req.body;

    if (!emailOrNumber) {
        return res.status(400).json({ message: 'Email or number is required.' });
    }

    try {
        let id;
        const emailRegex = /^\S+@\S+\.\S+$/;
        const numberRegex = /^\d+$/;

        if (emailRegex.test(emailOrNumber)) {
            id = emailOrNumber.toLowerCase();
        } else if (numberRegex.test(emailOrNumber)) {
            id = Number(emailOrNumber);
        } else {
            return res.status(400).json({ message: 'Invalid email or number format.' });
        }

        const user = await User.findOne({
            $or: [{ email: id }, { number: id }],
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        const otp = Math.floor(100000 + Math.random() * 900000);
        const otpExpiry = new Date();
        otpExpiry.setMinutes(otpExpiry.getMinutes() + 5);

        const tempOtp = new TempOtp({ UserId: user._id, Otp: otp, expiresAt: otpExpiry });
        await tempOtp.save();

        const emailTemplate = `
            <h1>OTP Verification</h1>
            <p>Your OTP is: <strong>${otp}</strong></p>
            <p>This OTP is valid for 5 minutes.</p>
        `;

        await sendEmail(user.email, 'Your OTP Code', emailTemplate);

        res.status(200).json({ message: 'OTP sent successfully.',success:true });
    } catch (error) {
        console.error('Error in /send-otp:', error);
        res.status(500).json({ message: 'An error occurred while sending the OTP.' });
    }
});



export default router;
