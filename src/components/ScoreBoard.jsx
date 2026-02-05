import useGameStore from '../store/gameStore';
import { getPlayerColor } from '../utils/gameHelpers';

/**
 * ScoreBoard Component
 * Displays player scores (number of regions owned)
 */
const ScoreBoard = () => {
  const { players, regions } = useGameStore();

  // Calculate scores
  const scores = players.map((player, index) => {
    const ownedRegions = regions.filter(r => r.ownerIndex === index);
    return {
      player,
      index,
      score: ownedRegions.length,
      percentage: regions.length > 0 ? (ownedRegions.length / regions.length) * 100 : 0
    };
  });

  // Sort by score (descending)
  scores.sort((a, b) => b.score - a.score);

  return (
    <div className="bg-gradient-to-br from-white to-indigo-50 rounded-2xl shadow-2xl p-6 border-2 border-indigo-200">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-3xl">🏆</span>
        <span>Scoreboard</span>
      </h2>
      <div className="space-y-4">
        {scores.map(({ player, index, score, percentage }, rank) => (
          <div 
            key={index} 
            className="bg-white rounded-xl p-4 shadow-md border-2 border-gray-200 hover:border-indigo-300 transition-all duration-300 hover:shadow-lg transform hover:scale-105"
          >
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <div className={`w-12 h-12 rounded-full ${getPlayerColor(index)} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
                  {rank + 1}
                </div>
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-lg text-gray-800">{player.name}</span>
                  <span className="text-xl font-bold text-indigo-600">{score} <span className="text-sm text-gray-500">regions</span></span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden shadow-inner">
                  <div
                    className={`h-3 rounded-full transition-all duration-500 shadow-lg ${getPlayerColor(index)}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <div className="text-xs text-gray-500 mt-1">{percentage.toFixed(1)}% of map</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ScoreBoard;
