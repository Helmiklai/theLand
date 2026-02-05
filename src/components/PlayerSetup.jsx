import { useState } from 'react';
import useGameStore from '../store/gameStore';

/**
 * PlayerSetup Component
 * Allows players to add/remove players, enter names and domains
 */
const PlayerSetup = () => {
  const { players, addPlayer, removePlayer, updatePlayer, initializeRegions } = useGameStore();
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerDomains, setNewPlayerDomains] = useState(['', '', '']);

  /**
   * Handle adding a new player
   */
  const handleAddPlayer = () => {
    if (!newPlayerName.trim()) {
      alert('Please enter a player name');
      return;
    }

    const domains = newPlayerDomains.filter(d => d.trim() !== '');
    if (domains.length !== 3) {
      alert('Please enter exactly 3 domains');
      return;
    }

    if (players.length >= 10) {
      alert('Maximum 10 players allowed');
      return;
    }

    addPlayer({
      name: newPlayerName.trim(),
      domains: domains.map(d => d.trim())
    });

    setNewPlayerName('');
    setNewPlayerDomains(['', '', '']);
  };

  /**
   * Handle removing a player
   */
  const handleRemovePlayer = (index) => {
    removePlayer(index);
  };

  /**
   * Handle updating a player's domain
   */
  const handleUpdateDomain = (playerIndex, domainIndex, value) => {
    const player = players[playerIndex];
    const newDomains = [...player.domains];
    newDomains[domainIndex] = value;
    updatePlayer(playerIndex, { domains: newDomains });
  };

  /**
   * Handle starting the game
   */
  const handleStartGame = () => {
    if (players.length < 2) {
      alert('Please add at least 2 players');
      return;
    }

    // Validate all players have 3 domains
    const allValid = players.every(player => 
      player.domains.length === 3 && 
      player.domains.every(d => d.trim() !== '')
    );

    if (!allValid) {
      alert('All players must have exactly 3 domains');
      return;
    }

    initializeRegions();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">World Floor Quiz</h1>
        <p className="text-gray-600 mb-8">Set up your players and their quiz domains</p>

        {/* Current Players List */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Players ({players.length}/10)</h2>
          
          {players.length === 0 ? (
            <p className="text-gray-500 italic">No players added yet. Add your first player below.</p>
          ) : (
            <div className="space-y-4">
              {players.map((player, index) => (
                <div key={index} className="border-2 border-gray-200 rounded-lg p-4 hover:border-indigo-300 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xl font-semibold text-gray-800">{player.name}</h3>
                    <button
                      onClick={() => handleRemovePlayer(index)}
                      className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-600">Domains:</label>
                    <div className="grid grid-cols-3 gap-2">
                      {player.domains.map((domain, domainIndex) => (
                        <input
                          key={domainIndex}
                          type="text"
                          value={domain}
                          onChange={(e) => handleUpdateDomain(index, domainIndex, e.target.value)}
                          placeholder={`Domain ${domainIndex + 1}`}
                          className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add New Player Form */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Add New Player</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Player Name</label>
              <input
                type="text"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                placeholder="Enter player name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                onKeyPress={(e) => e.key === 'Enter' && handleAddPlayer()}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">3 Quiz Domains</label>
              <div className="grid grid-cols-3 gap-2">
                {newPlayerDomains.map((domain, index) => (
                  <input
                    key={index}
                    type="text"
                    value={domain}
                    onChange={(e) => {
                      const newDomains = [...newPlayerDomains];
                      newDomains[index] = e.target.value;
                      setNewPlayerDomains(newDomains);
                    }}
                    placeholder={`Domain ${index + 1}`}
                    className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                ))}
              </div>
              <p className="text-sm text-gray-500 mt-2">Examples: History, Science, Geography, Sports, Movies, Technology</p>
            </div>
            <button
              onClick={handleAddPlayer}
              className="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-semibold"
            >
              Add Player
            </button>
          </div>
        </div>

        {/* Start Game Button */}
        {players.length >= 2 && (
          <button
            onClick={handleStartGame}
            className="w-full px-6 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-bold text-xl shadow-lg"
          >
            Start Game ({players.length} players)
          </button>
        )}
      </div>
    </div>
  );
};

export default PlayerSetup;
