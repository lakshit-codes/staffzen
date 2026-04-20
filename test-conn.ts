import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function testConn() {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB;
  
  console.log('Testing connection to:', uri?.split('@')[1] || 'URI MISSING');
  console.log('Database:', dbName || 'DEFAULT');

  try {
    const conn = await mongoose.connect(uri!, {
      serverSelectionTimeoutMS: 5000,
      dbName: dbName
    });
    console.log('SUCCESS: Connected to', conn.connection.name);
    process.exit(0);
  } catch (err: any) {
    console.error('FAILURE:', err.message);
    process.exit(1);
  }
}

testConn();
