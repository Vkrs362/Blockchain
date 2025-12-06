# Assignment: Integer Overflow / Underflow Vulnerability in Solidity Smart Contracts

## 1. Introduction to Smart Contract Security

- **Definition:** Smart contract vulnerabilities are flaws in the contract code or assumptions that allow an attacker to deviate contract execution from its intended behavior. Vulnerabilities can lead to theft, denial of service, or broken invariants.
- **Why security is critical:**
  - **Immutability:** Deployed contracts are usually immutable; bugs cannot be patched without migration.
  - **Irreversibility:** Blockchain transactions are final; exploited funds are often unrecoverable.
  - **High value:** Contracts frequently manage tokens and financial instruments, magnifying risk.
  - **Automation and composability:** Bugs can be exploited programmatically and propagate across DeFi stacks.

---

## 2. Overview of Integer Overflow and Underflow Vulnerability

- **What is integer overflow?**
  - An overflow happens when an arithmetic operation produces a value larger than the type's maximum (e.g., `uint256` > 2**256 - 1). In wrapping arithmetic, the result reduces modulo 2**256 producing an unexpected small value.

- **What is integer underflow?**
  - An underflow occurs when an operation produces a negative result for an unsigned integer (e.g., `0 - 1`), which under wrapping arithmetic becomes a very large positive value (2**256 - 1, etc.).

- **How these issues existed in Solidity < 0.8.0:**
  - Older Solidity versions performed arithmetic without automatic runtime checks. Add, sub, and mul operations silently wrapped on overflow/underflow. Developers needed to use external guards or libraries (like `SafeMath`) to detect faults.

- **Why they are dangerous (impact & examples):**
  - **Token manipulation:** An attacker can underflow a balance to obtain `MaxUint256` tokens and then move them — causing loss and supply distortion.
  - **Logic corruption:** Counters, loop bounds, and collateral ratios can be corrupted, leading to drained funds or incorrect behavior.
  - **Real-world exploitation:** Historic token and DeFi incidents exploited wraparound to mint tokens, bypass checks, or drain contracts, often causing multi-million-dollar losses.

---

## 3. Vulnerable Code Example (Solidity 0.6.x)

This intentionally simplified contract demonstrates both underflow and overflow in `solidity ^0.6.0`.

```solidity
pragma solidity ^0.6.0;

contract VulnerableToken {
    // simple balances mapping (uint256 is unsigned)
    mapping(address => uint256) public balanceOf;
    uint256 public totalSupply;

    constructor() public {
        // initialize deployer with a small supply
        balanceOf[msg.sender] = 1000;
        totalSupply = 1000;
    }

    // Insecure transfer: no checks, uses unchecked arithmetic in Solidity 0.6.x
    function transfer(address to, uint256 value) public {
        // NOTE: no require(balanceOf[msg.sender] >= value)
        // Subtracting when value > balance causes UNDERFLOW (wraps to 2^256 - n)
        balanceOf[msg.sender] -= value;

        // Adding a very large value (e.g., from previous underflow) can cause OVERFLOW (wrap)
        balanceOf[to] += value;
    }

    // Insecure mint that can overflow totalSupply if large amount added
    function mint(uint256 amount) public {
        // anyone can mint in this illustrative example
        // totalSupply + amount can overflow in pre-0.8.0 Solidity
        totalSupply += amount;
        balanceOf[msg.sender] += amount;
    }
}
```

Inline explanation:
- `transfer` lacks `require(balanceOf[msg.sender] >= value)` so an attempt to subtract more than the sender's balance causes an underflow, wrapping to a very large number.
- After the underflow, the attacker holds an effectively unlimited balance and can transfer tokens or manipulate other logic.
- `mint` demonstrates how adding large `amount` values to `totalSupply` causes wrapping and breaks supply invariants.

Exploit scenario (concise):
- Attacker with 0 tokens calls `transfer(recipient, 1)`; `balanceOf[attacker]` underflows to `2**256 - 1`.
- Attacker then moves tokens or interacts with other contracts, causing financial loss.

---

## 4. Fix 1: Using Solidity 0.8.x Built-in Overflow Checks

Solidity 0.8.0+ reintroduced checked arithmetic: operations revert on overflow/underflow.

```solidity
pragma solidity ^0.8.0;

contract SafeTokenV8 {
    mapping(address => uint256) public balanceOf;
    uint256 public totalSupply;

    constructor() {
        balanceOf[msg.sender] = 1000;
        totalSupply = 1000;
    }

    function transfer(address to, uint256 value) public {
        // Defensive check — still good practice to explicitly validate inputs.
        require(balanceOf[msg.sender] >= value, "Insufficient balance");

        // In Solidity >=0.8.0, these operations automatically revert on underflow/overflow.
        balanceOf[msg.sender] -= value;
        balanceOf[to] += value;
    }

    function mint(uint256 amount) public {
        // totalSupply + amount will revert on overflow automatically.
        totalSupply += amount;
        balanceOf[msg.sender] += amount;
    }
}
```

- **Why it works:** The compiler inserts runtime checks that cause `revert()` if arithmetic would overflow/underflow. This prevents silent wraparound.
- **Why recommended:** Built-in safety, no external libraries required, and fewer mistakes for new code.

---

## 5. Fix 2: Using SafeMath Library (Solidity 0.6.x)

For legacy code that must remain on Solidity 0.6.x, use an audited library such as OpenZeppelin `SafeMath`.

```solidity
pragma solidity ^0.6.0;

import "@openzeppelin/contracts/math/SafeMath.sol";

contract SafeTokenV6 {
    using SafeMath for uint256;

    mapping(address => uint256) public balanceOf;
    uint256 public totalSupply;

    constructor() public {
        balanceOf[msg.sender] = 1000;
        totalSupply = 1000;
    }

    function transfer(address to, uint256 value) public {
        // SafeMath.sub reverts on underflow
        balanceOf[msg.sender] = balanceOf[msg.sender].sub(value);

        // SafeMath.add reverts on overflow
        balanceOf[to] = balanceOf[to].add(value);
    }

    function mint(uint256 amount) public {
        // SafeMath.add prevents overflow of totalSupply
        totalSupply = totalSupply.add(amount);
        balanceOf[msg.sender] = balanceOf[msg.sender].add(amount);
    }
}
```

- **How SafeMath helps:** `add`/`sub` detect wraparound and `revert()` on error, mimicking Solidity 0.8 behavior.
- **When to use:** Use when maintaining or extending older code compiled with Solidity < 0.8.0; less needed for new projects targeting 0.8+.

---

## 6. Comparison Table

- **Safety:**
  - Vulnerable (pre-0.8, no SafeMath): High risk — silent wraparound.
  - Solidity 0.8.x built-in checks: High safety — arithmetic reverts.
  - SafeMath on 0.6.x: High safety — library reverts on wrap.

- **Gas cost:**
  - Vulnerable (no checks): Lower per-op gas but unsafe.
  - Solidity 0.8.x: Slight overhead for runtime checks; compiler optimizations mitigate some cost.
  - SafeMath: Additional gas for library checks; historically slightly more than compiler checks but acceptable for safety.

- **Version compatibility:**
  - Vulnerable: Works across older compilers but unsafe.
  - Solidity 0.8.x: Requires `>=0.8.0`.
  - SafeMath: Compatible with older compilers (0.6.x / 0.7.x).

- **Ease of use:**
  - Vulnerable: Easy but insecure.
  - Solidity 0.8.x: Simple — native checks.
  - SafeMath: Easy to adopt for legacy code; `using SafeMath for uint256;` required.

---

## 7. Conclusion & Best Practices

- **Summary:** Integer overflow and underflow permit dangerous wraparound behavior that can be trivially exploited when arithmetic is unchecked. These exploits can produce arbitrarily large balances or corrupt supply numbers, enabling theft and severe financial loss.

- **Best practices:**
  - Use Solidity `>= 0.8.0` for new projects to benefit from built-in checked arithmetic.
  - For legacy contracts on older Solidity versions, use audited libraries such as OpenZeppelin `SafeMath`.
  - Add explicit `require` guards to enforce business rules (e.g., balance checks).
  - Unit test boundary cases (`0`, `1`, `max uint`, large values) and fuzz unusual inputs.
  - Use static analysis tools (`Slither`, `MythX`) and audits for high-value contracts.
  - Prefer well-audited libraries and standard token implementations instead of custom, hand-rolled logic.

---

## 8. Additional resources

- OpenZeppelin Contracts: https://openzeppelin.com/contracts/
- Solidity documentation: https://docs.soliditylang.org
- Slither static analyzer: https://github.com/crytic/slither


---

*End of assignment.*
