const express = require('express');
const cors = require('cors');
const db = require('./config/db.js');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

(async () => {
  try {
    await db.sync();
    console.log('MySQL Database Connected & Synced...');
  } catch (error) {
    console.error('Connection error:', error);
  }
})();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
