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
