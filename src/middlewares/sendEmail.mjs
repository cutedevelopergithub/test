import nodemailer from 'nodemailer';

// Middleware to send email
const sendEmail = async (email, subject, htmlTemplate) => {
    const transporter = nodemailer.createTransport({
        service: 'Gmail', // You can replace with your email provider
        auth: {
            user: 'chemiitfora@gmail.com', 
            pass: 'bcqe gxct dhyg vmbi', 
        },
    });

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: subject,
        html: htmlTemplate,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log('Email sent successfully!');
    } catch (error) {
        console.error('Error sending email:', error);
        throw new Error('Failed to send email.');
    }
};

export default sendEmail