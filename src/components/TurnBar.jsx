import useGameStore from '../store/gameStore';
import { getPlayerColor } from '../utils/gameHelpers';

/**
 * TurnBar Component
 * Displays current player's turn and game status
 */
const TurnBar = () => {
  const { players, currentTurn, gamePhase, nextTurn } = useGameStore();
  
  if (gamePhase !== 'playing' || players.length === 0) return null;

  const currentPlayer = players[currentTurn];
  const colorClass = getPlayerColor(currentTurn);

  return (
    <div className={`${colorClass} text-white rounded-xl shadow-2xl p-6 mb-6 border-4 border-white border-opacity-30 animate-slideUp`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="text-4xl animate-pulse">🎯</div>
          <div>
            <div className="text-sm font-semibold opacity-90 mb-1">CURRENT TURN</div>
            <div className="text-3xl font-bold flex items-center gap-2">
              <span>{currentPlayer.name}</span>
              <span className="text-2xl animate-bounce">→</span>
            </div>
          </div>
        </div>
        <button
          onClick={nextTurn}
          className="px-6 py-3 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-xl transition-all duration-200 font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 border-2 border-white border-opacity-40"
        >
          ⏭️ Skip Turn
        </button>
      </div>
      <p className="text-sm mt-3 opacity-95 flex items-center gap-2">
        <span>💡</span>
        <span>Select one of your regions, then click an adjacent enemy region to attack</span>
      </p>
    </div>
  );
};

export default TurnBar;
