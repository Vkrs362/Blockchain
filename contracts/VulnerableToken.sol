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
