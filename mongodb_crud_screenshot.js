// Automated MongoDB CRUD with Screenshot Capture
// Requires: npm install mongodb puppeteer

const { MongoClient, ObjectId } = require('mongodb');
const puppeteer = require('puppeteer');
const fs = require('fs');

const uri = 'mongodb://localhost:27017';
const client = new MongoClient(uri);

async function runCrudAndCapture() {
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

    // Prepare output for screenshots
    let output = [];

    // 1. Display all contacts
    let allContacts = await collection.find().toArray();
    output.push({title: 'All contacts', data: allContacts});

    // 2. Display one person by ID (first one)
    const oneId = allContacts[0]._id;
    const onePerson = await collection.findOne({ _id: oneId });
    output.push({title: 'Contact by ID', data: onePerson});

    // 3. Display contacts with age > 18
    const over18 = await collection.find({ age: { $gt: 18 } }).toArray();
    output.push({title: 'Contacts with age > 18', data: over18});

    // 4. Display contacts with age > 18 and name containing "ah"
    const over18WithAh = await collection.find({
      age: { $gt: 18 },
      'First name': { $regex: 'ah', $options: 'i' }
    }).toArray();
    output.push({title: "Contacts with age > 18 and name contains 'ah'", data: over18WithAh});

    // 5. Change first name from 'Kefi Seif' to 'Kefi Anis'
    await collection.updateOne(
      { 'Last name': 'Kefi', 'First name': 'Seif' },
      { $set: { 'First name': 'Anis' } }
    );

    // 6. Delete contacts aged under 5
    await collection.deleteMany({ age: { $lt: 5 } });

    // 7. Display all contacts after deletion
    const finalContacts = await collection.find().toArray();
    output.push({title: 'All contacts after deletion', data: finalContacts});

    // Write output to HTML for screenshot
    let html = `<html><body style="font-family:monospace;white-space:pre;">
      <h1>MongoDB CRUD Checkpoint Results</h1>`;
    output.forEach((section, i) => {
      html += `<h2>${section.title}</h2><pre>${JSON.stringify(section.data, null, 2)}</pre>`;
    });
    html += '</body></html>';
    fs.writeFileSync('checkpoint_results.html', html);

    // Use Puppeteer to screenshot the HTML
    const browser = await puppeteer.launch({ headless: "new" });
    const page = await browser.newPage();
    await page.goto('file://' + process.cwd() + '/checkpoint_results.html');
    await page.screenshot({ path: 'checkpoint_results.png', fullPage: true });
    await browser.close();
    console.log('Screenshots saved as checkpoint_results.png');
  } catch (err) {
    console.error(err);
  } finally {
    await client.close();
  }
}

runCrudAndCapture();
