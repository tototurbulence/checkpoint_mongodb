// MongoDB CRUD Checkpoint in JavaScript
// Run this script with: node mongodb_crud_checkpoint.js
// Requires: npm install mongodb

const { MongoClient, ObjectId } = require('mongodb');

const uri = 'mongodb://localhost:27017';
const client = new MongoClient(uri);

async function main() {
  try {
    await client.connect();
    const db = client.db('contact');
    const collection = db.collection('contactlist');

    // Clean up for repeatable runs
    await collection.deleteMany({});
    await collection.insertMany([
      { 'Last name': 'Ben', 'First name': 'Moris', Email: 'ben@gmail.com', age: 26 },
      { 'Last name': 'Kefi', 'First name': 'Seif', Email: 'kefi@gmail.com', age: 15 },
      { 'Last name': 'Emilie', 'First name': 'brouge', Email: 'emilie.b@gmail.com', age: 40 },
      { 'Last name': 'Alex', 'First name': 'brown', age: 4 },
      { 'Last name': 'Denzel', 'First name': 'Washington', age: 3 }
    ]);

    // 1. Display all contacts
    console.log('All contacts:');
    let allContacts = await collection.find().toArray();
    console.log(allContacts);

    // 2. Display one person by ID (first one)
    const oneId = allContacts[0]._id;
    const onePerson = await collection.findOne({ _id: oneId });
    console.log('\nContact by ID:');
    console.log(onePerson);

    // 3. Display contacts with age > 18
    console.log('\nContacts with age > 18:');
    const over18 = await collection.find({ age: { $gt: 18 } }).toArray();
    console.log(over18);

    // 4. Display contacts with age > 18 and name containing "ah"
    console.log("\nContacts with age > 18 and name contains 'ah':");
    const over18WithAh = await collection.find({
      age: { $gt: 18 },
      'First name': { $regex: 'ah', $options: 'i' }
    }).toArray();
    console.log(over18WithAh);

    // 5. Change first name from 'Kefi Seif' to 'Kefi Anis'
    await collection.updateOne(
      { 'Last name': 'Kefi', 'First name': 'Seif' },
      { $set: { 'First name': 'Anis' } }
    );

    // 6. Delete contacts aged under 5
    await collection.deleteMany({ age: { $lt: 5 } });

    // 7. Display all contacts after deletion
    console.log('\nAll contacts after deletion:');
    const finalContacts = await collection.find().toArray();
    console.log(finalContacts);
  } catch (err) {
    console.error(err);
  } finally {
    await client.close();
  }
}

main();
