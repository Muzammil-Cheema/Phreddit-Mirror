/* server/init.js
** You must write a script that will create documents in your database according
** to the datamodel you have defined for the application.  Remember that you 
** must at least initialize an admin user account whose credentials are derived
** from command-line arguments passed to this script. But, you should also add
** some communities, posts, comments, and link-flairs to fill your application
** some initial content.  You can use the initializeDB.js script from PA03 as 
** inspiration, but you cannot just copy and paste it--you script has to do more
** to handle the addition of users to the data model.
*/

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/user');

const [ , , adminEmail, adminName, adminPassword ] = process.argv;
if(!adminEmail || !adminName || !adminPassword) {
    console.error('Usage: node init.js <email> <displayName> <password>');
    process.exit(1);
}

(async () => {
    await mongoose.connect('mongodb://127.0.0.1:27017/phreddit');
    const hash = await bcrypt.hash(adminPassword, 10);
    await User.create({
        firstName: 'Admin', lastName: '',
        displayName: adminName,
        email: adminEmail,
        passwordHash: hash,
        isAdmin: true,
        reputation: 1000
    }),
    console.log('Admin user created.');
    process.exit(0);
})();