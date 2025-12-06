# Integer Overflow/Underflow Demo

This project demonstrates an integer overflow/underflow vulnerability in a Solidity `^0.6.0` contract and provides two fixes:

- Upgrade to Solidity `^0.8.0` (built-in checked arithmetic)
- Use OpenZeppelin `SafeMath` for `^0.6.0`

Files:
- `contracts/VulnerableToken.sol` — vulnerable contract (Solidity ^0.6.0)
- `contracts/SafeTokenV6.sol` — fixed using `SafeMath` (Solidity ^0.6.0)
- `contracts/SafeTokenV8.sol` — fixed using Solidity 0.8.x checked arithmetic
- `test/overflow.test.js` — Hardhat tests demonstrating exploit and protections

Quick start:

1. Install dependencies

```bash
npm install
```

2. Run tests

```bash
npx hardhat test
```

Notes:
- Tests use the Hardhat network and `ethers` from the Hardhat environment.
- This is an educational demo — contracts intentionally simplify or expose unsafe behavior for demonstration.
