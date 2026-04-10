/* Generates a short human-readable order token like CLG-4823 */
function generateToken() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `CLG-${num}`;
}

module.exports = { generateToken };
