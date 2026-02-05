/**
 * DuelEngine - Pure logic for real-time timer-based duels
 * Inspired by "The Floor" TV show
 * 
 * This module contains NO React dependencies - pure JavaScript logic
 */

/**
 * DuelEngine Class
 * Manages the state and logic of a timer-based survival duel
 */
export class DuelEngine {
  constructor() {
    this.reset();
  }

  /**
   * Reset engine to initial state
   */
  reset() {
    this.attackerTime = 30; // 30 seconds
    this.defenderTime = 30; // 30 seconds
    this.currentTurn = 'attacker'; // 'attacker' | 'defender'
    this.currentQuestion = null;
    this.domain = null;
    this.attackerId = null;
    this.defenderId = null;
    this.isFinished = false;
    this.winner = null; // 'attacker' | 'defender' | null
    this.usedQuestionIds = new Set(); // Track used questions to avoid duplicates
    this.timerInterval = null;
    this.onStateChange = null; // Callback for state updates
    this.onQuestionChange = null; // Callback for new question
    this.onFinish = null; // Callback when duel finishes
    this.questionGenerator = null; // Function to generate questions
  }

  /**
   * Start a new duel
   * @param {string} domain - Quiz domain
   * @param {number} attackerId - Attacker player index
   * @param {number} defenderId - Defender player index (null for neutral)
   * @param {Function} questionGenerator - Function to generate questions
   * @param {Function} onStateChange - Callback when state changes
   * @param {Function} onQuestionChange - Callback when question changes
   * @param {Function} onFinish - Callback when duel finishes
   */
  async startDuel(domain, attackerId, defenderId, questionGenerator, onStateChange, onQuestionChange, onFinish) {
    this.reset();
    this.domain = domain;
    this.attackerId = attackerId;
    this.defenderId = defenderId;
    this.questionGenerator = questionGenerator;
    this.onStateChange = onStateChange;
    this.onQuestionChange = onQuestionChange;
    this.onFinish = onFinish;

    // Generate first question (async)
    await this.generateNewQuestion();

    // Start timer
    this.startTimer();

    // Initial state update
    if (this.onStateChange) {
      this.onStateChange(this.getState());
    }
  }

  /**
   * Generate a new question (avoid duplicates)
   */
  async generateNewQuestion() {
    if (!this.questionGenerator) return;

    try {
      // Get a pool of questions
      const questions = await this.questionGenerator(this.domain);
      
      // Filter out used questions
      const availableQuestions = questions.filter(q => !this.usedQuestionIds.has(q.id));
      
      // If all questions used, reset the set
      if (availableQuestions.length === 0) {
        this.usedQuestionIds.clear();
        const allQuestions = await this.questionGenerator(this.domain);
        const randomQuestion = allQuestions[Math.floor(Math.random() * allQuestions.length)];
        this.currentQuestion = randomQuestion;
        this.usedQuestionIds.add(randomQuestion.id);
      } else {
        // Pick random question from available
        const randomQuestion = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
        this.currentQuestion = randomQuestion;
        this.usedQuestionIds.add(randomQuestion.id);
      }

      if (this.onQuestionChange) {
        this.onQuestionChange(this.currentQuestion);
      }
    } catch (error) {
      console.error('Error generating question:', error);
      // Fallback question
      this.currentQuestion = {
        id: Date.now(),
        question: `What is a key concept in ${this.domain}?`,
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correct: 0
      };
      if (this.onQuestionChange) {
        this.onQuestionChange(this.currentQuestion);
      }
    }
  }

  /**
   * Start the timer countdown
   */
  startTimer() {
    // Clear any existing timer
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }

    // Tick every 100ms for smooth countdown
    this.timerInterval = setInterval(() => {
      this.tickTimer(0.1); // 100ms = 0.1 seconds
    }, 100);
  }

  /**
   * Stop the timer
   */
  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  /**
   * Tick the timer (decrease time for current player)
   * @param {number} deltaTime - Time elapsed in seconds
   */
  tickTimer(deltaTime) {
    if (this.isFinished) {
      this.stopTimer();
      return;
    }

    // Only decrease timer for current player
    if (this.currentTurn === 'attacker') {
      this.attackerTime = Math.max(0, this.attackerTime - deltaTime);
      if (this.attackerTime <= 0) {
        this.finishDuel('defender');
        return;
      }
    } else {
      this.defenderTime = Math.max(0, this.defenderTime - deltaTime);
      if (this.defenderTime <= 0) {
        this.finishDuel('attacker');
        return;
      }
    }

    // Notify state change
    if (this.onStateChange) {
      this.onStateChange(this.getState());
    }
  }

  /**
   * Handle correct answer
   * Player stays alive, pass turn to opponent
   */
  answerCorrect() {
    if (this.isFinished) return;

    // Switch turn
    this.nextTurn();
  }

  /**
   * Handle wrong answer
   * Immediately pass turn to opponent
   */
  answerWrong() {
    if (this.isFinished) return;

    // Immediately switch turn
    this.nextTurn();
  }

  /**
   * Skip question (get new question, no penalty)
   */
  async skipQuestion() {
    if (this.isFinished) return;

    // Generate new question (don't change turn)
    await this.generateNewQuestion();
  }

  /**
   * Move to next player's turn
   */
  async nextTurn() {
    if (this.isFinished) return;

    // Switch turn
    this.currentTurn = this.currentTurn === 'attacker' ? 'defender' : 'attacker';

    // Generate new question for new turn
    await this.generateNewQuestion();

    // Notify state change
    if (this.onStateChange) {
      this.onStateChange(this.getState());
    }
  }

  /**
   * Finish the duel
   * @param {string} winner - 'attacker' | 'defender'
   */
  finishDuel(winner) {
    if (this.isFinished) return;

    this.isFinished = true;
    this.winner = winner;
    this.stopTimer();

    // Notify finish
    if (this.onFinish) {
      this.onFinish(winner);
    }

    // Final state change
    if (this.onStateChange) {
      this.onStateChange(this.getState());
    }
  }

  /**
   * Get current state
   * @returns {Object} Current duel state
   */
  getState() {
    return {
      attackerTime: this.attackerTime,
      defenderTime: this.defenderTime,
      currentTurn: this.currentTurn,
      currentQuestion: this.currentQuestion,
      domain: this.domain,
      isFinished: this.isFinished,
      winner: this.winner,
      attackerId: this.attackerId,
      defenderId: this.defenderId
    };
  }

  /**
   * Cleanup - call when component unmounts
   */
  cleanup() {
    this.stopTimer();
    this.reset();
  }
}
