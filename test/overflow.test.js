const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Integer Overflow/Underflow Demo", function () {
  let deployer, attacker, other;

  beforeEach(async () => {
    [deployer, attacker, other] = await ethers.getSigners();
  });

  it("Exploit: VulnerableToken (0.6) allows underflow to MaxUint256", async function () {
    const Vulnerable = await ethers.getContractFactory("VulnerableToken", deployer);
    const v = await Vulnerable.deploy();
    await v.deployed();

    // attacker starts with 0
    expect(await v.balanceOf(attacker.address)).to.equal(0);

    // attacker triggers underflow by transferring 1 when balance is 0
    await v.connect(attacker).transfer(deployer.address, 1);

    // After underflow, attacker.balance == 2^256 - 1 (MaxUint256)
    const max = ethers.constants.MaxUint256;
    expect(await v.balanceOf(attacker.address)).to.equal(max);

    // Attacker can now move tokens (e.g., transfer 1000 to other)
    await v.connect(attacker).transfer(other.address, 1000);
    expect((await v.balanceOf(other.address)).toNumber()).to.be.greaterThan(0);
  });

  it("SafeTokenV8 (0.8) prevents underflow with require and checked arithmetic", async function () {
    const SafeV8 = await ethers.getContractFactory("SafeTokenV8", deployer);
    const s = await SafeV8.deploy();
    await s.deployed();

    // attacker has 0, attempt to transfer should revert due to require
    await expect(
      s.connect(attacker).transfer(deployer.address, 1)
    ).to.be.revertedWith("Insufficient balance");
  });

  it("SafeTokenV6 (SafeMath) reverts on underflow", async function () {
    const SafeV6 = await ethers.getContractFactory("SafeTokenV6", deployer);
    const s = await SafeV6.deploy();
    await s.deployed();

    // attacker has 0, SafeMath.sub should revert
    await expect(
      s.connect(attacker).transfer(deployer.address, 1)
    ).to.be.reverted;
  });
});
