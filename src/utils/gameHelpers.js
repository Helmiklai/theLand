/**
 * Game Helper Functions
 * Utility functions for game logic
 */

/**
 * Check if two regions are adjacent on a hexagonal grid
 * @param {Object} region1 - First region (with q, r coordinates)
 * @param {Object} region2 - Second region (with q, r coordinates)
 * @returns {boolean} True if adjacent
 */
export const areAdjacent = (region1, region2) => {
  // Hexagonal adjacency in axial coordinates (q, r)
  // A hexagon at (q, r) has 6 neighbors:
  // (q+1, r), (q+1, r-1), (q, r-1), (q-1, r), (q-1, r+1), (q, r+1)
  const dq = region1.q - region2.q;
  const dr = region1.r - region2.r;
  
  // Check if the difference matches one of the 6 neighbor patterns
  return (
    (dq === 1 && dr === 0) ||
    (dq === 1 && dr === -1) ||
    (dq === 0 && dr === -1) ||
    (dq === -1 && dr === 0) ||
    (dq === -1 && dr === 1) ||
    (dq === 0 && dr === 1)
  );
};

/**
 * Get all regions adjacent to a given region
 * @param {Object} targetRegion - The region to check
 * @param {Array} allRegions - All regions in the game
 * @returns {Array} Array of adjacent regions
 */
export const getAdjacentRegions = (targetRegion, allRegions) => {
  return allRegions.filter(region => 
    region.id !== targetRegion.id && areAdjacent(region, targetRegion)
  );
};

/**
 * Check if a region can be attacked by the current player
 * @param {Object} region - The region to check
 * @param {number} currentPlayerIndex - Index of current player
 * @param {Object} selectedRegion - Currently selected region (if any)
 * @param {Array} allRegions - All regions in the game
 * @returns {boolean} True if can be attacked
 */
export const canAttackRegion = (region, currentPlayerIndex, selectedRegion, allRegions) => {
  // Can't attack own region
  if (region.ownerIndex === currentPlayerIndex) {
    return false;
  }

  // If no region selected, cannot attack (can only select own regions)
  if (!selectedRegion) {
    return false;
  }

  // If region selected, can only attack adjacent regions
  const selected = allRegions.find(r => r.id === selectedRegion);
  if (!selected) return false;
  
  // Selected region must be owned by current player
  if (selected.ownerIndex !== currentPlayerIndex) {
    return false;
  }

  // Can attack enemy regions or neutral regions (ownerIndex === null)
  // Target must be adjacent to selected region
  return areAdjacent(selected, region);
};

/**
 * Convert hexagonal coordinates (q, r) to pixel coordinates
 * @param {number} q - Axial q coordinate
 * @param {number} r - Axial r coordinate
 * @param {number} size - Size of hexagon (radius)
 * @returns {Object} Object with x, y pixel coordinates
 */
export const hexToPixel = (q, r, size = 50) => {
  const x = size * (Math.sqrt(3) * q + (Math.sqrt(3) / 2) * r);
  const y = size * ((3 / 2) * r);
  return { x, y };
};

/**
 * Calculate bounds for hexagonal grid
 * @param {Array} regions - Array of regions with q, r coordinates
 * @returns {Object} Object with min/max q, r and pixel bounds
 */
export const calculateHexGridBounds = (regions) => {
  if (regions.length === 0) {
    return { minQ: 0, maxQ: 0, minR: 0, maxR: 0, width: 0, height: 0 };
  }

  const qs = regions.map(r => r.q);
  const rs = regions.map(r => r.r);
  
  const minQ = Math.min(...qs);
  const maxQ = Math.max(...qs);
  const minR = Math.min(...rs);
  const maxR = Math.max(...rs);

  const size = 60; // Match hexSize in MapGrid
  const sqrt3 = Math.sqrt(3);
  // Calculate proper width and height for hexagonal grid
  // Width accounts for hexagon width (sqrt3 * size) and offset rows
  const qRange = maxQ - minQ + 1;
  const rRange = maxR - minR + 1;
  const width = Math.max(qRange * size * sqrt3, 800);
  const height = Math.max(rRange * size * 1.5, 600);

  return { minQ, maxQ, minR, maxR, width, height };
};

/**
 * Get player color for visualization
 * @param {number} playerIndex - Index of the player
 * @returns {string} Tailwind color class
 */
export const getPlayerColor = (playerIndex) => {
  const colors = [
    'bg-blue-500',
    'bg-red-500',
    'bg-green-500',
    'bg-yellow-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-indigo-500',
    'bg-orange-500',
    'bg-teal-500',
    'bg-cyan-500'
  ];
  return colors[playerIndex % colors.length];
};

/**
 * Get player border color for visualization
 * @param {number} playerIndex - Index of the player
 * @returns {string} Tailwind color class
 */
export const getPlayerBorderColor = (playerIndex) => {
  const colors = [
    'border-blue-600',
    'border-red-600',
    'border-green-600',
    'border-yellow-600',
    'border-purple-600',
    'border-pink-600',
    'border-indigo-600',
    'border-orange-600',
    'border-teal-600',
    'border-cyan-600'
  ];
  return colors[playerIndex % colors.length];
};

/**
 * Get player fill color as hex for SVG
 * @param {number} playerIndex - Index of the player
 * @returns {string} Hex color code
 */
export const getPlayerFillColor = (playerIndex) => {
  const colors = [
    '#3b82f6', // blue-500
    '#ef4444', // red-500
    '#22c55e', // green-500
    '#eab308', // yellow-500
    '#a855f7', // purple-500
    '#ec4899', // pink-500
    '#6366f1', // indigo-500
    '#f97316', // orange-500
    '#14b8a6', // teal-500
    '#06b6d4'  // cyan-500
  ];
  return colors[playerIndex % colors.length];
};

/**
 * Get player stroke color as hex for SVG
 * @param {number} playerIndex - Index of the player
 * @returns {string} Hex color code
 */
export const getPlayerStrokeColor = (playerIndex) => {
  const colors = [
    '#2563eb', // blue-600
    '#dc2626', // red-600
    '#16a34a', // green-600
    '#ca8a04', // yellow-600
    '#9333ea', // purple-600
    '#db2777', // pink-600
    '#4f46e5', // indigo-600
    '#ea580c', // orange-600
    '#0d9488', // teal-600
    '#0891b2'  // cyan-600
  ];
  return colors[playerIndex % colors.length];
};
