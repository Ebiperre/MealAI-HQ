// Quick MongoDB connection test
const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb+srv://iyorop:wlTSZz4ihoSWbeSH@mealhq.xoftoyu.mongodb.net/mealai-hq?retryWrites=true&w=majority';

async function testConnection() {
  try {
    console.log('🔄 Connecting to MongoDB Atlas...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected successfully!');

    // List collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('\n📦 Collections in database:');
    collections.forEach(col => console.log(`  - ${col.name}`));

    await mongoose.connection.close();
    console.log('\n✅ Connection closed');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
  }
}

testConnection();
