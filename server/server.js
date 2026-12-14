// Some networks block the DNS lookup MongoDB Atlas needs; these public DNS servers avoid that.
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');

const PORT = process.env.PORT || 5000;

console.log('Starting server...');
console.log('MONGO_URI found in .env:', Boolean(process.env.MONGO_URI));

mongoose
  .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 })
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log('Server running on port ' + PORT));
  })
  .catch((err) => {
    console.error('Connection failed:', err.message);
    process.exit(1);
  });