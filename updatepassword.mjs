import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import User from './src/models/user.models.mjs'; // Correct path to the user model

// Your hashPassword function
const hashPassword = async (password) => {
  const saltRounds = 16; // Adjust the salt rounds as needed
  return await bcrypt.hash(password, saltRounds);
};

// MongoDB connection function (using localhost and db name 'madhukar')
async function connectToDatabase() {
  try {
    // MongoDB connection string for localhost with database 'madhukar'
    await mongoose.connect('mongodb://localhost:27017/madhukar', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('Failed to connect to MongoDB', err);
    process.exit(1); // Exit the process if the connection fails
  }
}

// Function to update the user's password
async function updateUserPasswordByNumber() {
  try {
    // Connect to the database
    await connectToDatabase();

    const userNumber = 7061270672; // The user's number as a number

    // Find the user with the number
    const user = await User.findOne({ number: userNumber }).maxTimeMS(20000); // Set timeout to 20 seconds

    if (!user) {
      console.log('User with this number not found');
      return;
    }

    // Hash the new password using the hashPassword function
    const hashedPassword = await hashPassword('Madhukar9@Priyanshu');

    // Update the user's password
    user.password = hashedPassword;

    // Save the updated user
    await user.save();
    
    console.log('Password updated successfully for the user');
  } catch (error) {
    console.error('Error updating password:', error);
  } finally {
    // Close the database connection after the operation
    mongoose.connection.close();
  }
}

// Call the function to update the password
updateUserPasswordByNumber();
