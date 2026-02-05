/**
 * World Map Configuration
 * Creates diamond-shaped hexagonal grid
 */

/**
 * Generate diamond-shaped hexagonal grid
 * @param {number} numPlayers - Number of players
 * @returns {Array} Array of regions arranged in diamond shape
 */
const generateDiamondGrid = (numPlayers) => {
  const regionsPerPlayer = 3;
  const neutralCount = 8;
  const totalRegions = numPlayers * regionsPerPlayer + neutralCount;
  
  // Calculate diamond size (radius)
  // For a diamond, we need enough hexagons to form a diamond pattern
  const radius = Math.ceil(Math.sqrt(totalRegions / 3));
  
  const regions = [];
  let id = 0;
  
  // Generate hexagons in diamond pattern
  for (let q = -radius; q <= radius; q++) {
    const r1 = Math.max(-radius, -q - radius);
    const r2 = Math.min(radius, -q + radius);
    for (let r = r1; r <= r2; r++) {
      if (regions.length >= totalRegions) break;
      regions.push({
        id: id++,
        q: q,
        r: r,
        ownerIndex: null, // Will be assigned
        domain: null // Will be assigned
      });
    }
    if (regions.length >= totalRegions) break;
  }
  
  return regions;
};

/**
 * Get regions for a specific number of players
 * Exactly 3 regions per player + exactly 8 neutral regions
 * Arranged in diamond shape, connected
 * @param {number} numPlayers - Number of players
 * @returns {Array} Array of regions with assigned owners
 */
export const getWorldRegionsForPlayers = (numPlayers) => {
  const regionsPerPlayer = 3;
  const neutralCount = 8;
  
  // Generate diamond grid
  let allRegions = generateDiamondGrid(numPlayers);
  
  // Shuffle for random distribution
  const shuffled = [...allRegions].sort(() => Math.random() - 0.5);
  
  const regions = [];
  const assignedRegions = new Set();
  
  // Assign 3 connected regions to each player
  for (let playerIndex = 0; playerIndex < numPlayers; playerIndex++) {
    const playerRegions = [];
    
    // Find first available region for this player
    for (let i = 0; i < shuffled.length && playerRegions.length < regionsPerPlayer; i++) {
      const region = shuffled[i];
      if (assignedRegions.has(region.id)) continue;
      
      // If this is the first region for this player, assign it
      if (playerRegions.length === 0) {
        playerRegions.push({
          ...region,
          ownerIndex: playerIndex,
          domain: null
        });
        assignedRegions.add(region.id);
      } else {
        // Check if this region is adjacent to any of player's existing regions
        const isAdjacent = playerRegions.some(pr => {
          const dq = pr.q - region.q;
          const dr = pr.r - region.r;
          return (
            (dq === 1 && dr === 0) ||
            (dq === 1 && dr === -1) ||
            (dq === 0 && dr === -1) ||
            (dq === -1 && dr === 0) ||
            (dq === -1 && dr === 1) ||
            (dq === 0 && dr === 1)
          );
        });
        
        if (isAdjacent) {
          playerRegions.push({
            ...region,
            ownerIndex: playerIndex,
            domain: null
          });
          assignedRegions.add(region.id);
        }
      }
    }
    
    // If we couldn't find enough connected regions, assign remaining randomly
    while (playerRegions.length < regionsPerPlayer) {
      for (let i = 0; i < shuffled.length; i++) {
        const region = shuffled[i];
        if (!assignedRegions.has(region.id)) {
          playerRegions.push({
            ...region,
            ownerIndex: playerIndex,
            domain: null
          });
          assignedRegions.add(region.id);
          break;
        }
      }
    }
    
    regions.push(...playerRegions);
  }
  
  // Assign exactly 8 neutral regions
  let neutralCountAssigned = 0;
  for (let i = 0; i < shuffled.length && neutralCountAssigned < neutralCount; i++) {
    const region = shuffled[i];
    if (!assignedRegions.has(region.id)) {
      regions.push({
        ...region,
        ownerIndex: null, // Neutral region
        domain: null
      });
      assignedRegions.add(region.id);
      neutralCountAssigned++;
    }
  }
  
  return regions;
};

/**
 * Assign domains to regions
 * Each region gets its own unique domain from available domains
 * @param {Array} regions - Regions with owners
 * @param {Array} players - Players with their domains
 * @returns {Array} Regions with assigned domains
 */
export const assignDomainsToRegions = (regions, players) => {
  // Collect all domains from all players
  const allPlayerDomains = players.flatMap(player => player.domains);
  
  // Common domains for neutral regions
  const commonDomains = ['History', 'Geography', 'Science', 'Culture', 'General Knowledge', 'Sports', 'Movies', 'Technology'];
  const allAvailableDomains = [...allPlayerDomains, ...commonDomains];
  
  // Shuffle domains
  const shuffledDomains = [...allAvailableDomains].sort(() => Math.random() - 0.5);
  
  return regions.map((region, index) => {
    // Assign a domain to each region (cycling through available domains)
    const domain = shuffledDomains[index % shuffledDomains.length];
    return {
      ...region,
      domain: domain
    };
  });
};
