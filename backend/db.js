const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const connectDB = async () => {
    try {
        let uri = process.env.MONGO_URI;
        
        // Attempt normal connection first, if it fails, fallback to memory server
        try {
            await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
            console.log('MongoDB connection SUCCESS');
            return;
        } catch (e) {
            console.log('Local MongoDB not found, switching to in-memory server...');
        }

        const mongoServer = await MongoMemoryServer.create();
        uri = mongoServer.getUri();
        await mongoose.connect(uri);
        console.log('MongoDB (In-Memory) connection SUCCESS');
    } catch (error) {
        console.error('MongoDB connection FAIL', error);
        process.exit(1);
    }
};

module.exports = connectDB;
