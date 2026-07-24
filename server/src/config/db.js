const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { setLocalDbActive } = require('./localDb');
const fs = require('fs');
const path = require('path');

let mongoServer;

const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGO_URI;

    // If MONGO_URI is not set, try to start memory server
    if (!mongoUri) {
      console.log('No MONGO_URI specified in environment. Attempting to start in-memory MongoDB Server...');
      try {
        mongoServer = await MongoMemoryServer.create();
        mongoUri = mongoServer.getUri();
        console.log(`In-memory MongoDB instance started successfully at: ${mongoUri}`);
      } catch (err) {
        console.warn('Failed to start in-memory MongoDB Server. Falling back to Local JSON database.');
        // Enable mock JSON database mode!
        setLocalDbActive(true);
        
        // Check if we need to seed the local database
        const usersFile = path.join(__dirname, '../../data/users.json');
        if (!fs.existsSync(usersFile)) {
          console.log('Seeding mock data for Local JSON database...');
          await require('../seed/seeder')();
        }
        return;
      }
    }

    // Connect to actual or memory MongoDB
    const conn = await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // If memory server is used, seed it
    if (!process.env.MONGO_URI) {
      console.log('Seeding mock data for in-memory database...');
      await require('../seed/seeder')();
    }
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.log('Falling back to Local JSON database mode.');
    
    // Enable local mock JSON database
    setLocalDbActive(true);
    
    // Check if we need to seed the local database
    const usersFile = path.join(__dirname, '../../data/users.json');
    if (!fs.existsSync(usersFile)) {
      console.log('Seeding mock data for Local JSON database...');
      await require('../seed/seeder')();
    }
  }
};

const disconnectDB = async () => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
    console.log('MongoDB Disconnected');
  } catch (error) {
    console.error('Error disconnecting MongoDB:', error);
  }
};

module.exports = { connectDB, disconnectDB };
