const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Déploiement du contrat Token...");
  
  const [deployer] = await ethers.getSigners();
  console.log("📝 Déploiement avec l'adresse:", deployer.address);
  
  // Paramètres du token
  const tokenName = "MonToken";
  const tokenSymbol = "MTK";
  const initialSupply = 1000000; // 1 million de tokens
  
  const Token = await ethers.getContractFactory("Token");
  const token = await Token.deploy(tokenName, tokenSymbol, initialSupply);
  
  await token.waitForDeployment();
  const tokenAddress = await token.getAddress();
  
  console.log("✅ Contrat Token déployé à l'adresse:", tokenAddress);
  console.log("📊 Détails du token:");
  console.log("   Nom:", tokenName);
  console.log("   Symbole:", tokenSymbol);
  console.log("   Supply initial:", initialSupply, "tokens");
  console.log("   Déployeur:", deployer.address);
  
  // Sauvegarder l'adresse pour l'utiliser dans le frontend
  const fs = require('fs');
  const contractAddresses = {
    token: tokenAddress,
    network: (await ethers.provider.getNetwork()).chainId
  };
  
  fs.writeFileSync(
    '../client/src/contracts/contract-address.json',
    JSON.stringify(contractAddresses, null, 2)
  );
  
  console.log("📄 Adresse sauvegardée dans client/src/contracts/contract-address.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Erreur de déploiement:", error);
    process.exit(1);
  });