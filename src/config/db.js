module.exports = {
    connectDB: async () => {
        const mongoose = require('mongoose');
        const dbURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/studentdb';

        try {
            await mongoose.connect(dbURI, {
                useNewUrlParser: true,
                useUnifiedTopology: true,
            });
            console.log('Database connected successfully');
        } catch (error) {
            console.error('Database connection failed:', error.message);
            process.exit(1);
        }
    }
};