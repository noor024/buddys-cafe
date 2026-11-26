const toPaise = (amount) => {
  const match = /^(\d+)(?:\.(\d*))?$/.exec(String(amount).trim());

  if (!match) {
    throw new TypeError("Amount must be a non-negative decimal value.");
  }

  const wholeRupees = BigInt(match[1]);
  const fraction = match[2] || "";
  let paise = wholeRupees * 100n + BigInt(fraction.slice(0, 2).padEnd(2, "0") || "0");

  if ((fraction[2] || "0") >= "5") {
    paise += 1n;
  }

  return paise;
};

const fromPaise = (paise) => {
  if (typeof paise !== "bigint" || paise < 0n) {
    throw new TypeError("Amount must be a non-negative integer number of paise.");
  }

  return `${paise / 100n}.${String(paise % 100n).padStart(2, "0")}`;
};

const calculateTaxPaise = (subtotalPaise) => {
  if (typeof subtotalPaise !== "bigint" || subtotalPaise < 0n) {
    throw new TypeError("Subtotal must be a non-negative integer number of paise.");
  }

  return (subtotalPaise * 5n + 50n) / 100n;
};

module.exports = {
  toPaise,
  fromPaise,
  calculateTaxPaise,
};
