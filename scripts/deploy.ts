import { ethers } from "hardhat";

async function main() {
  console.log("Deploying BaseToken...");

  const BaseToken = await ethers.getContractFactory("BaseToken");
  const token = await BaseToken.deploy();

  await token.waitForDeployment();

  console.log("BaseToken deployed to:", await token.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
