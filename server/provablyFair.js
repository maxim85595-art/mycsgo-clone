const crypto = require('crypto');
function generateServerSeed() {
  const serverSeed = crypto.randomBytes(32).toString('hex');
  const serverSeedHash = crypto.createHash('sha256').update(serverSeed).digest('hex');
  return { serverSeed, serverSeedHash };
}
function prngFraction(serverSeed, clientSeed, nonce=0) {
  const hmac = crypto.createHmac('sha256', serverSeed);
  hmac.update(`${clientSeed}:${nonce}`);
  const digest = hmac.digest('hex');
  const slice = digest.slice(0, 13);
  const num = parseInt(slice, 16);
  const denom = Math.pow(16, slice.length);
  return num / denom;
}
module.exports = { generateServerSeed, prngFraction };