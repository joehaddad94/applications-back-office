const crypto = require("crypto");

const iv = crypto.randomBytes(16);
const key = crypto.randomBytes(32);

function encrypt(text) {
  var cipher = crypto.createCipheriv('aes-256-cbc', key, iv)
  var crypted = cipher.update(text, 'utf8', 'hex')
  crypted += cipher.final('hex');
  return crypted;
}

function decrypt(text) {
  var decipher = crypto.createDecipheriv('aes-256-cbc', key, iv)
  var dec = decipher.update(text, 'hex', 'utf8')
  dec += decipher.final('utf8');
  return dec;
}

module.exports = { encrypt, decrypt }