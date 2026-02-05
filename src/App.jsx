import { useState } from 'react';
import useGameStore from './store/gameStore';
import PlayerSetup from './components/PlayerSetup';
import MapGrid from './components/MapGrid';
import QuizModal from './components/QuizModal';
import ScoreBoard from './components/ScoreBoard';
import TurnBar from './components/TurnBar';
import { canAttackRegion, areAdjacent } from './utils/gameHelpers';

/**
 * Main App Component
 * Orchestrates the game flow and manages component interactions
 */
function App() {
  const { 
    gamePhase, 
    regions, 
    players, 
    currentTurn, 
    selectedRegion,
    selectRegion,
    attackRegion,
    nextTurn,
    setQuizResult
  } = useGameStore();

  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [quizDomain, setQuizDomain] = useState(null);
  const [attackingRegionId, setAttackingRegionId] = useState(null);
  const [isAttackingNeutral, setIsAttackingNeutral] = useState(false);
  const [attackingDefenderIndex, setAttackingDefenderIndex] = useState(null);

  /**
   * Handle region click
   * Logic: 
   * - If no region selected, select own region
   * - If own region selected, select another own region or attack adjacent enemy
   */
  const handleRegionClick = (regionId) => {
    const region = regions.find(r => r.id === regionId);
    if (!region) return;

    // If no region is selected, select this region if it's owned by current player
    if (!selectedRegion) {
      if (region.ownerIndex === currentTurn) {
        selectRegion(regionId);
      }
      return;
    }

    const selected = regions.find(r => r.id === selectedRegion);
    if (!selected) return;

    // If clicking the same region, deselect it
    if (regionId === selectedRegion) {
      selectRegion(null);
      return;
    }

    // If clicking own region, change selection
    if (region.ownerIndex === currentTurn) {
      selectRegion(regionId);
      return;
    }

    // If clicking enemy region or neutral region, check if it's adjacent
    if ((region.ownerIndex !== currentTurn || region.ownerIndex === null) && selected.ownerIndex === currentTurn) {
      if (areAdjacent(selected, region)) {
        // Start quiz - check if neutral region
        const isNeutral = region.ownerIndex === null;
        setAttackingRegionId(regionId);
        
        // Use the ATTACKED REGION's domain (not defender's player domain)
        // The domain is the domain of the case being attacked
        const domainToUse = region.domain;
        
        setQuizDomain(domainToUse);
        setIsAttackingNeutral(isNeutral);
        setAttackingDefenderIndex(isNeutral ? null : region.ownerIndex);
        setQuizModalOpen(true);
      }
    }
  };

  /**
   * Handle quiz completion
   */
  const handleQuizComplete = (won, score) => {
    if (won && attackingRegionId !== null) {
      attackRegion(attackingRegionId, true);
      setQuizResult('win');
    } else {
      setQuizResult('lose');
    }
    
    // Move to next turn after a short delay
    setTimeout(() => {
      nextTurn();
      setAttackingRegionId(null);
    }, 1000);
  };

  // Render setup screen
  if (gamePhase === 'setup') {
    return <PlayerSetup />;
  }

  // Render game screen
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header with gradient and icon */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="text-5xl">🌍</span>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              World Floor Quiz
            </h1>
            <span className="text-5xl">🎯</span>
          </div>
          <p className="text-lg text-gray-600 font-semibold">Conquer regions by winning quizzes!</p>
        </div>

        {/* Turn Bar */}
        <TurnBar />

        {/* Main Game Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Map Grid - Takes 2 columns on large screens */}
          <div className="lg:col-span-2">
            <MapGrid onRegionClick={handleRegionClick} />
          </div>

          {/* Scoreboard - Takes 1 column on large screens */}
          <div className="lg:col-span-1">
            <ScoreBoard />
          </div>
        </div>

        {/* Instructions with better design */}
        <div className="mt-6 bg-gradient-to-br from-white to-indigo-50 rounded-2xl shadow-xl p-6 border-2 border-indigo-200">
          <h3 className="font-bold text-xl text-gray-800 mb-4 flex items-center gap-2">
            <span className="text-2xl">📖</span>
            How to Play
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
              <span className="text-2xl">🎯</span>
              <div>
                <p className="font-semibold text-gray-800">Select Your Region</p>
                <p className="text-sm text-gray-600">Click on one of your colored regions</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
              <span className="text-2xl">⚔️</span>
              <div>
                <p className="font-semibold text-gray-800">Attack Adjacent Region</p>
                <p className="text-sm text-gray-600">Click an adjacent enemy or neutral region</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
              <span className="text-2xl">🧠</span>
              <div>
                <p className="font-semibold text-gray-800">Answer Questions</p>
                <p className="text-sm text-gray-600">Player vs Player: 90s timer each, alternating</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
              <span className="text-2xl">🏆</span>
              <div>
                <p className="font-semibold text-gray-800">Conquer & Win</p>
                <p className="text-sm text-gray-600">Win quizzes to claim regions!</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quiz Modal */}
      <QuizModal
        isOpen={quizModalOpen}
        domain={quizDomain}
        isTimerMode={isAttackingNeutral}
        isPlayerVsPlayer={!isAttackingNeutral && attackingDefenderIndex !== null}
        attackerIndex={currentTurn}
        defenderIndex={attackingDefenderIndex}
        players={players}
        onClose={() => {
          setQuizModalOpen(false);
          setAttackingRegionId(null);
          setIsAttackingNeutral(false);
          setAttackingDefenderIndex(null);
        }}
        onComplete={handleQuizComplete}
      />
    </div>
  );
}

export default App;
