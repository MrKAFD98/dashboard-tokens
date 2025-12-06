// client/src/utils/formatters.js

// Convertir wei en tokens (18 décimales)
export const weiToTokens = (wei) => {
  if (!wei) return '0';
  return (parseFloat(wei) / 1e18).toString();
};

// Convertir tokens en wei (18 décimales)
export const tokensToWei = (tokens) => {
  if (!tokens) return '0';
  return (parseFloat(tokens) * 1e18).toString();
};

// Formater un nombre avec séparateurs
export const formatNumber = (num, decimals = 2) => {
  const number = parseFloat(num);
  if (isNaN(number)) return '0';
  
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals
  }).format(number);
};

// Calculer les statistiques mises à jour
export const calculateUpdatedStats = (prevStats, transaction) => {
  const { type, amount } = transaction;
  const amountInTokens = parseFloat(amount);
  
  if (isNaN(amountInTokens) || amountInTokens <= 0) {
    return prevStats;
  }

  const oldSupply = parseFloat(weiToTokens(prevStats.totalSupply)) || 0;
  const oldMinted = parseFloat(weiToTokens(prevStats.totalMinted)) || 0;
  const oldBurned = parseFloat(weiToTokens(prevStats.totalBurned)) || 0;

  if (type === 'mint') {
    const newSupply = oldSupply + amountInTokens;
    const newMinted = oldMinted + amountInTokens;
    
    return {
      ...prevStats,
      totalSupply: tokensToWei(newSupply),
      totalMinted: tokensToWei(newMinted),
      mintCount: (prevStats.mintCount || 0) + 1
    };
  } else if (type === 'burn') {
    const newSupply = Math.max(0, oldSupply - amountInTokens);
    const newBurned = oldBurned + amountInTokens;
    
    return {
      ...prevStats,
      totalSupply: tokensToWei(newSupply),
      totalBurned: tokensToWei(newBurned),
      burnCount: (prevStats.burnCount || 0) + 1
    };
  }
  
  return prevStats;
};