const PLACEHOLDER_SECRETS = new Set([
  "your_long_random_secret",
  "your-secret",
  "change-me",
  "changeme",
  "secret",
]);

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET?.trim();

  if (
    !secret ||
    Buffer.byteLength(secret, "utf8") < 32 ||
    PLACEHOLDER_SECRETS.has(secret.toLowerCase())
  ) {
    throw new Error(
      "JWT_SECRET must be set to a random secret of at least 32 bytes."
    );
  }

  return secret;
};

module.exports = getJwtSecret;
