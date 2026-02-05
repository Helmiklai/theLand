import { useState, useEffect, useRef } from 'react';
import { generateQuestions } from '../utils/questionGenerator';
import { DuelEngine } from '../engine/DuelEngine';

/**
 * QuizModal Component
 * Real-time timer-based duel system inspired by "The Floor"
 */
const QuizModal = ({ 
  isOpen, 
  domain, 
  onClose, 
  onComplete, 
  isTimerMode = false,
  isPlayerVsPlayer = false,
  attackerIndex = null,
  defenderIndex = null,
  players = []
}) => {
  const [duelState, setDuelState] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [loading, setLoading] = useState(false);
  const duelEngineRef = useRef(null);

  // Initialize duel engine
  useEffect(() => {
    if (isOpen && domain) {
      // Create new duel engine
      const engine = new DuelEngine();
      duelEngineRef.current = engine;

      // Setup callbacks
      const handleStateChange = (state) => {
        setDuelState(state);
      };

      const handleQuestionChange = (question) => {
        setSelectedAnswer(null);
        setDuelState(prev => {
          if (prev) {
            return { ...prev, currentQuestion: question };
          }
          return null;
        });
      };

      const handleFinish = (winner) => {
        const attackerWon = winner === 'attacker';
        onComplete(attackerWon, 0); // No score in duel system
        onClose();
      };

      // Question generator function
      const questionGen = async (domain) => {
        return await generateQuestions(domain, 20); // Generate pool of 20 questions
      };

      // Start duel
      if (isPlayerVsPlayer && attackerIndex !== null && defenderIndex !== null) {
        // Player vs Player duel
        setLoading(true);
        (async () => {
          await engine.startDuel(
            domain,
            attackerIndex,
            defenderIndex,
            questionGen,
            (state) => {
              handleStateChange(state);
              if (state.currentQuestion) {
                setLoading(false);
              }
            },
            (question) => {
              handleQuestionChange(question);
              setLoading(false);
            },
            handleFinish
          );
        })();
      } else if (isTimerMode) {
        // Neutral region - single player with timer
        // For neutral, we'll use a simplified timer mode
        setLoading(true);
        generateQuestions(domain, 20).then(questions => {
          setLoading(false);
          // Use first question for neutral mode
          setDuelState({
            currentQuestion: questions[0],
            domain: domain,
            isNeutral: true
          });
        });
      }

      // Cleanup on unmount
      return () => {
        if (duelEngineRef.current) {
          duelEngineRef.current.cleanup();
        }
      };
    }
  }, [isOpen, domain, isPlayerVsPlayer, isTimerMode, attackerIndex, defenderIndex]);

  // Reset selected answer when turn changes
  useEffect(() => {
    if (duelState?.currentTurn) {
      setSelectedAnswer(null);
    }
  }, [duelState?.currentTurn]);

  if (!isOpen || !domain) return null;

  const attacker = players[attackerIndex];
  const defender = players[defenderIndex];
  const currentQuestion = duelState?.currentQuestion;

  /**
   * Handle answer selection
   */
  const handleAnswerSelect = (answerIndex) => {
    if (!duelEngineRef.current || duelState?.isFinished || !currentQuestion) return;
    if (selectedAnswer !== null) return; // Already answered

    setSelectedAnswer(answerIndex);
    const isCorrect = answerIndex === currentQuestion.correct;

    // Small delay to show result, then switch turn
    setTimeout(() => {
      if (isCorrect) {
        duelEngineRef.current.answerCorrect();
      } else {
        duelEngineRef.current.answerWrong();
      }
      // Reset selection after turn switch
      setTimeout(() => {
        setSelectedAnswer(null);
      }, 500);
    }, 1000);
  };

  /**
   * Handle skip question
   */
  const handleSkip = () => {
    if (!duelEngineRef.current || duelState?.isFinished) return;
    duelEngineRef.current.skipQuestion();
  };

  /**
   * Handle neutral region timer mode (old system for neutral)
   */
  if (isTimerMode && !isPlayerVsPlayer) {
    // Keep old neutral region system for now
    return (
      <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
        <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border-4 border-indigo-200 animate-slideUp">
          <div className="p-8">
            <div className="flex justify-between items-center mb-6 pb-4 border-b-2 border-indigo-200">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                <span className="flex items-center gap-2">
                  <span className="text-4xl">⏱️</span>
                  <span>Timer Mode - Neutral Region</span>
                </span>
              </h2>
              <button
                onClick={onClose}
                className="text-gray-500 hover:text-red-600 text-3xl font-bold transition-all duration-200 hover:scale-110 w-10 h-10 flex items-center justify-center rounded-full hover:bg-red-50"
              >
                ×
              </button>
            </div>
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg">Neutral region duels coming soon...</p>
              <button
                onClick={onClose}
                className="mt-6 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading || !duelState || !currentQuestion) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
        <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-2xl max-w-3xl w-full border-4 border-indigo-200 animate-slideUp">
          <div className="p-8 text-center">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-indigo-200 border-t-indigo-600 mx-auto mb-4"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl">🎯</span>
              </div>
            </div>
            <p className="text-gray-600 text-lg font-semibold mt-4">Preparing duel...</p>
          </div>
        </div>
      </div>
    );
  }

  const isAttackerTurn = duelState.currentTurn === 'attacker';
  const attackerTime = Math.ceil(duelState.attackerTime);
  const defenderTime = Math.ceil(duelState.defenderTime);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border-4 border-indigo-200 animate-slideUp">
        <div className="p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-6 pb-4 border-b-2 border-indigo-200">
            <div>
              <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                <span className="flex items-center gap-2">
                  <span className="text-4xl">⚔️</span>
                  <span>DUEL: {attacker?.name} vs {defender?.name}</span>
                </span>
              </h2>
              <p className="text-sm text-gray-600 mt-1">Domain: <span className="font-bold">{domain}</span></p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-red-600 text-3xl font-bold transition-all duration-200 hover:scale-110 w-10 h-10 flex items-center justify-center rounded-full hover:bg-red-50"
            >
              ×
            </button>
          </div>

          {/* Timer Display */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Attacker Timer */}
            <div className={`p-6 rounded-xl border-4 transition-all duration-300 ${
              isAttackerTurn 
                ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 shadow-lg scale-105' 
                : 'border-gray-200 bg-gray-50'
            }`}>
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">👤</span>
                  <span className="font-bold text-xl text-gray-800">{attacker?.name}</span>
                  {isAttackerTurn && (
                    <span className="text-2xl animate-pulse">🎯</span>
                  )}
                </div>
                <div className={`text-4xl font-bold transition-all ${
                  attackerTime <= 10 ? 'text-red-600 animate-pulse scale-110' : 
                  attackerTime <= 15 ? 'text-orange-600' : 'text-blue-600'
                }`}>
                  {attackerTime}s
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-blue-600 h-3 rounded-full transition-all duration-100"
                  style={{ width: `${(duelState.attackerTime / 30) * 100}%` }}
                />
              </div>
            </div>

            {/* Defender Timer */}
            <div className={`p-6 rounded-xl border-4 transition-all duration-300 ${
              !isAttackerTurn 
                ? 'border-red-500 bg-gradient-to-br from-red-50 to-red-100 shadow-lg scale-105' 
                : 'border-gray-200 bg-gray-50'
            }`}>
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🛡️</span>
                  <span className="font-bold text-xl text-gray-800">{defender?.name}</span>
                  {!isAttackerTurn && (
                    <span className="text-2xl animate-pulse">🎯</span>
                  )}
                </div>
                <div className={`text-4xl font-bold transition-all ${
                  defenderTime <= 10 ? 'text-red-600 animate-pulse scale-110' : 
                  defenderTime <= 15 ? 'text-orange-600' : 'text-red-600'
                }`}>
                  {defenderTime}s
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-red-600 h-3 rounded-full transition-all duration-100"
                  style={{ width: `${(duelState.defenderTime / 30) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Current Turn Indicator */}
          <div className={`text-center p-4 rounded-xl border-2 mb-6 transition-all duration-300 ${
            isAttackerTurn
              ? 'bg-blue-50 border-blue-300'
              : 'bg-red-50 border-red-300'
          }`}>
            <p className="text-xl font-bold text-gray-800 flex items-center justify-center gap-2">
              <span className="text-3xl animate-pulse">🎯</span>
              <span>{isAttackerTurn ? attacker?.name : defender?.name}'s Turn</span>
            </p>
            <p className="text-sm text-gray-600 mt-2">
              {isAttackerTurn ? 'Answer correctly to survive!' : 'Defend your territory!'}
            </p>
          </div>

          {/* Question */}
          {currentQuestion && (
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border-2 border-indigo-200 mb-6">
              <h3 className="text-2xl font-bold text-gray-800 leading-relaxed">
                {currentQuestion.question}
              </h3>
            </div>
          )}

          {/* Answers */}
          {currentQuestion && (
            <div className="space-y-3 mb-6">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedAnswer === index;
                const isCorrect = index === currentQuestion.correct;
                const showResult = selectedAnswer !== null;

                let buttonClass = "w-full text-left px-6 py-4 rounded-xl border-3 transition-all duration-300 transform font-semibold ";
                
                if (showResult) {
                  if (isCorrect) {
                    buttonClass += "border-green-500 bg-gradient-to-r from-green-100 to-green-50 text-green-800 shadow-lg";
                  } else if (isSelected && !isCorrect) {
                    buttonClass += "border-red-500 bg-gradient-to-r from-red-100 to-red-50 text-red-800";
                  } else {
                    buttonClass += "border-gray-200 bg-gray-50 text-gray-500";
                  }
                } else {
                  buttonClass += "border-gray-300 bg-white hover:border-indigo-500 hover:bg-indigo-50 cursor-pointer shadow-md hover:shadow-lg hover:scale-105";
                }

                return (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(index)}
                    disabled={selectedAnswer !== null || duelState.isFinished}
                    className={buttonClass}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-xl font-bold text-indigo-600 w-8 h-8 flex items-center justify-center bg-indigo-100 rounded-full">
                          {String.fromCharCode(65 + index)}
                        </span>
                        <span>{option}</span>
                      </div>
                      {showResult && isCorrect && (
                        <span className="text-2xl animate-bounce">✓</span>
                      )}
                      {showResult && isSelected && !isCorrect && (
                        <span className="text-2xl">✗</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Skip Button */}
          {!duelState.isFinished && (
            <button
              onClick={handleSkip}
              className="w-full px-6 py-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-xl hover:from-yellow-600 hover:to-orange-600 transition-all duration-200 font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 mb-4"
            >
              ⏭️ Skip Question (New Question, No Penalty)
            </button>
          )}

          {/* Instructions */}
          <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-4 mt-6">
            <p className="text-sm font-semibold text-yellow-800 mb-2">⚡ How the Duel Works:</p>
            <ul className="text-xs text-yellow-700 space-y-1 list-disc list-inside">
              <li>Each player has 30 seconds total</li>
              <li>Timer only counts down during your turn</li>
              <li>Correct answer → pass turn to opponent</li>
              <li>Wrong answer → immediately pass turn</li>
              <li>Skip → get new question, no penalty</li>
              <li>If your timer hits 0, you lose!</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizModal;
