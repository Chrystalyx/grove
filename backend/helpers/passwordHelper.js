const bcrypt = require("bcryptjs");

const passwordHelper = {
  "hash-UserPassword": async (plainPassword, saltRounds = 10) => {
    return await bcrypt.hash(plainPassword, saltRounds);
  },

  "compare-UserPassword": async (plainPassword, hashedPassword) => {
    return await bcrypt.compare(plainPassword, hashedPassword);
  },
};

module.exports = passwordHelper;
