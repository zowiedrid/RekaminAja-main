const crypto = require("crypto");

const ALGO = "aes-256-cbc";
const KEY = crypto
  .createHash("sha256")
  .update(process.env.MEDICAL_SECRET || "default-secret-key")
  .digest(); // 32 bytes

exports.encrypt = (text) => {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGO, KEY, iv);

  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");

  return iv.toString("hex") + ":" + encrypted;
};

exports.decrypt = (encrypted) => {
  try {
    // Check if the data is in expected format (iv:encryptedData)
    if (!encrypted || !encrypted.includes(':')) {
      // Data is not encrypted, try parsing as JSON directly
      try {
        JSON.parse(encrypted);
        return encrypted; // Already plain JSON
      } catch {
        return encrypted; // Return as is
      }
    }
    
    const [ivHex, data] = encrypted.split(":");
    
    // Validate IV hex length (should be 32 chars for 16 bytes)
    if (!ivHex || ivHex.length !== 32 || !data) {
      // Invalid format, try returning as plain JSON
      try {
        JSON.parse(encrypted);
        return encrypted;
      } catch {
        return encrypted;
      }
    }
    
    const iv = Buffer.from(ivHex, "hex");

    const decipher = crypto.createDecipheriv(ALGO, KEY, iv);
    let decrypted = decipher.update(data, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  } catch (error) {
    console.error("Decryption error:", error.message);
    // If decryption fails, return original data
    // This handles cases where data was stored unencrypted
    return encrypted;
  }
};
