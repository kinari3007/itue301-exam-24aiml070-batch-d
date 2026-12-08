// config/db.js
// Establishes the Mongoose connection to MongoDB Atlas.
// Called once from server.js BEFORE app.listen().
//
// The connection URI is read from process.env.MONGO_URI (set in .env).
// Credentials are never logged or sent to the client.

const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI is not defined in .env');
  }

  // mongoose.connect() returns a promise; we await it so the server
  // only starts accepting requests after the DB is ready.
  await mongoose.connect(uri, {
    dbName: 'swiftparcel', // explicit DB name so the URI trailing slash works
  });

  console.log('[DB] MongoDB Atlas connected successfully.');
}

module.exports = connectDB;
