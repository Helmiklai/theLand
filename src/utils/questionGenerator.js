/**
 * Question Generator - Generates quiz questions using OpenRouter API
 */

const OPENROUTER_API_KEY = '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';
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'tngtech/deepseek-r1t2-chimera:free';

/**
 * Generate a pool of quiz questions for a given domain using OpenRouter API
 * @param {string} domain - The quiz domain
 * @param {number} count - Number of questions to generate (default: 20 for duel pool)
 * @returns {Promise<Array>} Array of question objects
 */
export const generateQuestions = async (domain, count = 20) => {
  try {
    const prompt = `Generate exactly ${count} multiple-choice quiz questions about ${domain}. 
Each question should have:
- A clear, concise question
- Exactly 4 answer options with EXPLICIT, MEANINGFUL answers (NOT generic "Option A", "Option B", etc.)
- One correct answer

IMPORTANT: The answer options must be specific, real answers related to the question. For example:
- If question is about a year, options should be actual years like "1945", "1946", "1947", "1948"
- If question is about a person, options should be actual names
- If question is about a place, options should be actual place names
- NEVER use generic placeholders like "Option A", "Option B", "Concept A", etc.

Format your response as a JSON array with this exact structure:
[
  {
    "question": "Question text here?",
    "options": ["Specific Answer 1", "Specific Answer 2", "Specific Answer 3", "Specific Answer 4"],
    "correct": 0
  },
  ...
]

The "correct" field should be the index (0-3) of the correct answer.
Return ONLY the JSON array, no other text.`;

    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': window.location.origin,
        'X-Title': 'World Floor Quiz'
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      })
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('No content in API response');
    }

    // Try to extract JSON from the response
    let jsonContent = content.trim();
    
    // Remove markdown code blocks if present
    if (jsonContent.startsWith('```')) {
      jsonContent = jsonContent.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    }
    
    // Parse JSON
    const questions = JSON.parse(jsonContent);
    
    // Validate and format questions
    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error('Invalid question format');
    }

    // Format questions with unique IDs
    const formattedQuestions = questions.slice(0, count).map((q, index) => ({
      id: `${domain}-${Date.now()}-${index}-${Math.random()}`,
      question: q.question || `Question ${index + 1} about ${domain}?`,
      options: q.options || ['Option A', 'Option B', 'Option C', 'Option D'],
      correct: q.correct !== undefined ? q.correct : 0
    }));

    // If we got fewer questions than requested, pad with fallback
    while (formattedQuestions.length < count) {
      formattedQuestions.push({
        id: `${domain}-fallback-${formattedQuestions.length}-${Date.now()}`,
        question: `What is a key concept in ${domain}?`,
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correct: 0
      });
    }

    return formattedQuestions;
  } catch (error) {
    console.error('Error generating questions:', error);
    
    // Fallback to hardcoded questions if API fails
    return getFallbackQuestions(domain, count);
  }
};

/**
 * Fallback questions if API fails
 * @param {string} domain - The quiz domain
 * @param {number} count - Number of questions needed
 * @returns {Array} Array of fallback questions
 */
const getFallbackQuestions = (domain, count = 20) => {
  const fallbackQuestions = [];
  
  // Domain-specific fallback questions with explicit answers
  const domainQuestions = {
    'History': [
      { q: 'In which year did World War II end?', opts: ['1944', '1945', '1946', '1947'], c: 1 },
      { q: 'Who was the first President of the United States?', opts: ['Thomas Jefferson', 'George Washington', 'John Adams', 'Benjamin Franklin'], c: 1 },
      { q: 'The French Revolution began in which year?', opts: ['1787', '1789', '1791', '1793'], c: 1 }
    ],
    'Science': [
      { q: 'What is the chemical symbol for water?', opts: ['H2O', 'CO2', 'O2', 'NaCl'], c: 0 },
      { q: 'Which planet is known as the Red Planet?', opts: ['Venus', 'Mars', 'Jupiter', 'Saturn'], c: 1 },
      { q: 'What is the speed of light in vacuum?', opts: ['300,000 km/s', '150,000 km/s', '450,000 km/s', '600,000 km/s'], c: 0 }
    ],
    'Geography': [
      { q: 'What is the capital of Australia?', opts: ['Sydney', 'Melbourne', 'Canberra', 'Brisbane'], c: 2 },
      { q: 'Which is the longest river in the world?', opts: ['Amazon', 'Nile', 'Mississippi', 'Yangtze'], c: 1 },
      { q: 'What is the smallest country in the world?', opts: ['Monaco', 'Vatican City', 'San Marino', 'Liechtenstein'], c: 1 }
    ]
  };
  
  const questions = domainQuestions[domain] || [
    { q: `What is a key concept in ${domain}?`, opts: ['Concept 1', 'Concept 2', 'Concept 3', 'Concept 4'], c: 0 },
    { q: `Which is important in ${domain}?`, opts: ['Element 1', 'Element 2', 'Element 3', 'Element 4'], c: 1 },
    { q: `What distinguishes ${domain}?`, opts: ['Feature 1', 'Feature 2', 'Feature 3', 'Feature 4'], c: 2 }
  ];
  
  for (let i = 0; i < count; i++) {
    const questionIndex = i % questions.length;
    const q = questions[questionIndex];
    fallbackQuestions.push({
      id: `${domain}-fallback-${i}-${Date.now()}-${Math.random()}`,
      question: q.q,
      options: q.opts,
      correct: q.c
    });
  }
  
  return fallbackQuestions;
};

/**
 * Get a random question for a domain (for single question use)
 * @param {string} domain - The quiz domain
 * @returns {Promise<Object>} Question object
 */
export const getRandomQuestion = async (domain) => {
  const questions = await generateQuestions(domain);
  return questions[Math.floor(Math.random() * questions.length)];
};
