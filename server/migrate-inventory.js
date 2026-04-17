require('dotenv').config();
const mongoose = require('mongoose');

async function migrate() {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/bmt';
    console.log('Connecting to', mongoURI);
    await mongoose.connect(mongoURI);
    console.log('Connected.');
    
    const db = mongoose.connection.db;
    const inventoryCollection = db.collection('inventories');
    if (!inventoryCollection) {
      console.log('No inventories collection found.');
      process.exit(0);
    }
    
    // Some documents might have both currentStock and quantity if polluted by findOneAndUpdate.
    // However, the real stock value was previously stored in currentStock.
    // If we just do $rename: { currentStock: quantity }, MongoDB might fail if quantity already exists?
    // Wait, $rename will overwrite the new field if it already exists in modern MongoDB.
    // Just to be safe, let's remove any stray quantity fields first, THEN rename currentStock.
    // Wait, let's do it manually just to be perfectly safe.
    
    const items = await inventoryCollection.find().toArray();
    let updatedCount = 0;
    
    for (const item of items) {
      // The reliable source of truth was currentStock.
      // If currentStock doesn't exist but quantity does, maybe it's fine.
      const realQuantity = item.currentStock !== undefined ? item.currentStock : (item.quantity !== undefined ? item.quantity : 0);
      
      await inventoryCollection.updateOne(
        { _id: item._id },
        { 
          $set: { quantity: realQuantity },
          $unset: { currentStock: "" }
        }
      );
      updatedCount++;
    }
    
    console.log(`Successfully migrated ${updatedCount} inventory items!`);
    process.exit(0);
  } catch (e) {
    console.error('Migration failed', e);
    process.exit(1);
  }
}

migrate();
