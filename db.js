const { MongoClient } = require('mongodb');
require('dotenv').config();

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'moviestream';

if (!uri) throw new Error('MONGODB_URI is not set');

let client;
let dbPromise;

function getDb() {
  if (!dbPromise) {
    client = new MongoClient(uri);
    dbPromise = client.connect().then(c => c.db(dbName));
  }
  return dbPromise;
}

module.exports = { getDb };
