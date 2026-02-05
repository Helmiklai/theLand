import { create } from 'zustand';
import { getWorldRegionsForPlayers, assignDomainsToRegions } from '../utils/worldMap';

/**
 * Game Store - Manages all game state using Zustand
 * 
 * State includes:
 * - players: Array of player objects with name and domains
 * - regions: Array of region objects with owner, domain, and position
 * - currentTurn: Index of current player
 * - gamePhase: 'setup' | 'playing' | 'finished'
 * - selectedRegion: Currently selected region for attack
 */
const useGameStore = create((set, get) => ({
  // Initial state
  players: [],
  regions: [],
  currentTurn: 0,
  gamePhase: 'setup', // 'setup' | 'playing' | 'finished'
  selectedRegion: null,
  quizResult: null, // 'win' | 'lose' | null

  // Actions
  /**
   * Add a new player to the game
   */
  addPlayer: (player) => set((state) => ({
    players: [...state.players, player]
  })),

  /**
   * Remove a player by index
   */
  removePlayer: (index) => set((state) => ({
    players: state.players.filter((_, i) => i !== index)
  })),

  /**
   * Update a player's information
   */
  updatePlayer: (index, updates) => set((state) => ({
    players: state.players.map((player, i) => 
      i === index ? { ...player, ...updates } : player
    )
  })),

  /**
   * Initialize regions based on players
   * Uses world map with real-world region names
   * Distributes regions equally among players
   */
  initializeRegions: () => {
    const { players } = get();
    
    // Get world regions distributed equally among players
    let regions = getWorldRegionsForPlayers(players.length);
    
    // Assign domains to regions
    regions = assignDomainsToRegions(regions, players);

    set({ regions, gamePhase: 'playing', currentTurn: 0 });
  },

  /**
   * Select a region for potential attack
   */
  selectRegion: (regionId) => set({ selectedRegion: regionId }),

  /**
   * Attack a region - changes owner if quiz is won
   * Keeps the domain of the attacked region (doesn't change it)
   */
  attackRegion: (regionId, attackerWon) => {
    if (!attackerWon) return;
    
    const { currentTurn, regions } = get();
    const attackedRegion = regions.find(r => r.id === regionId);
    if (!attackedRegion) return;
    
    set({
      regions: regions.map(region =>
        region.id === regionId
          ? { 
              ...region, 
              ownerIndex: currentTurn, // Change owner
              domain: attackedRegion.domain // Keep the domain of the attacked region
            }
          : region
      ),
      selectedRegion: null,
      quizResult: null
    });
  },

  /**
   * Move to next player's turn
   */
  nextTurn: () => {
    const { players, currentTurn } = get();
    const nextTurn = (currentTurn + 1) % players.length;
    set({ 
      currentTurn: nextTurn,
      selectedRegion: null,
      quizResult: null
    });
  },

  /**
   * Set quiz result
   */
  setQuizResult: (result) => set({ quizResult: result }),

  /**
   * Reset game to setup phase
   */
  resetGame: () => set({
    players: [],
    regions: [],
    currentTurn: 0,
    gamePhase: 'setup',
    selectedRegion: null,
    quizResult: null
  })
}));

export default useGameStore;
