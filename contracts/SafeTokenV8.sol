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
