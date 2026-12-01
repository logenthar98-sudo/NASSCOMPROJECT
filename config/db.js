const mongoose = require('mongoose');
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

let mongoProcess = null;

const startLocalMongoServer = () => {
  const possiblePaths = [
    'C:\\Program Files\\MongoDB\\Server\\8.3\\bin\\mongod.exe',
    'C:\\Program Files\\MongoDB\\Server\\7.0\\bin\\mongod.exe',
    'C:\\Program Files\\MongoDB\\Server\\6.0\\bin\\mongod.exe'
  ];

  let mongodBinary = possiblePaths.find(p => fs.existsSync(p));

  if (!mongodBinary) {
    try {
      const whereOutput = execSync('where mongod', { encoding: 'utf-8' }).trim();
      if (whereOutput) {
        mongodBinary = whereOutput.split('\r\n')[0];
      }
    } catch (e) {
      // not found in PATH
    }
  }

  if (mongodBinary) {
    const dbDir = path.join(__dirname, '..', 'data', 'db');
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    console.log(`Starting embedded mongod from: ${mongodBinary}`);
    console.log(`Data directory: ${dbDir}`);

    mongoProcess = spawn(mongodBinary, ['--dbpath', dbDir, '--port', '27017'], {
      detached: false,
      stdio: 'ignore'
    });

    mongoProcess.on('error', (err) => {
      console.error('Failed to spawn mongod:', err.message);
    });

    // Cleanup when main process exits
    process.on('exit', () => {
      if (mongoProcess) {
        try { mongoProcess.kill(); } catch (e) {}
      }
    });

    return true;
  }
  return false;
};

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/book_a_doctor';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000
    });
    console.log(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (initialErr) {
    console.warn(`Initial MongoDB connection failed (${initialErr.message}). Attempting auto-start of local mongod...`);

    const started = startLocalMongoServer();
    if (started) {
      // Wait 3 seconds for mongod to initialize
      await new Promise(resolve => setTimeout(resolve, 3000));
      try {
        const conn = await mongoose.connect(uri, {
          serverSelectionTimeoutMS: 5000
        });
        console.log(`MongoDB Connected after auto-start: ${conn.connection.host}/${conn.connection.name}`);
        return conn;
      } catch (retryErr) {
        console.error(`MongoDB Connection Error after auto-start: ${retryErr.message}`);
        throw retryErr;
      }
    } else {
      console.error(`MongoDB Connection Error: ${initialErr.message}`);
      throw initialErr;
    }
  }
};

module.exports = connectDB;

