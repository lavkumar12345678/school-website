const db = require('./database');
db.all("SELECT * FROM admins", (err, rows) => {
    if (err) {
        console.error(err);
    } else {
        console.log("Admins:", rows);
    }
    process.exit();
});
