/**
 * الألعاب التفاعلية ونظام الاختبارات
 * Interactive Games & Quiz System
 */

// Quiz State
let currentQuiz = null;
let currentQuestionIndex = 0;
let score = 0;
let answers = [];

/**
 * Start Quiz for a lesson
 */
function startQuiz(lessonNum) {
    const quiz = quizData[lessonNum];
    if (!quiz) {
        alert('لا يوجد اختبار لهذا الدرس');
        return;
    }

    currentQuiz = quiz;
    currentQuestionIndex = 0;
    score = 0;
    answers = [];

    showQuizModal(lessonNum);
}

/**
 * Show Quiz Modal
 */
function showQuizModal(lessonNum) {
    const quiz = quizData[lessonNum];
    
    const modalHTML = `
        <div class="quiz-modal-overlay" id="quiz-modal">
            <div class="quiz-modal">
                <div class="quiz-header">
                    <h3>📝 اختبار ذاتي: ${quiz.title}</h3>
                    <button class="close-quiz" onclick="closeQuizModal()">✕</button>
                </div>
                <div class="quiz-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" id="quiz-progress-fill" style="width: 0%"></div>
                    </div>
                    <span id="quiz-progress-text">السؤال 1 من 10</span>
                </div>
                <div class="quiz-content" id="quiz-content">
                    <!-- Questions will be rendered here -->
                </div>
                <div class="quiz-footer">
                    <button class="btn btn-outline" id="prev-btn" onclick="prevQuestion()" disabled>السابق</button>
                    <button class="btn btn-gold" id="next-btn" onclick="nextQuestion()">التالي</button>
                </div>
            </div>
        </div>
    `;

    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Add styles if not already added
    if (!document.getElementById('quiz-styles')) {
        addQuizStyles();
    }

    renderQuestion();
}

/**
 * Render current question
 */
function renderQuestion() {
    const question = currentQuiz.questions[currentQuestionIndex];
    const content = document.getElementById('quiz-content');
    
    content.innerHTML = `
        <div class="question-container">
            <h4 class="question-text">${currentQuestionIndex + 1}. ${question.q}</h4>
            <div class="options-container">
                ${question.options.map((opt, i) => `
                    <label class="option-label ${answers[currentQuestionIndex] === i ? 'selected' : ''}">
                        <input type="radio" name="answer" value="${i}" 
                            ${answers[currentQuestionIndex] === i ? 'checked' : ''}
                            onchange="selectAnswer(${i})">
                        <span class="option-text">${opt}</span>
                    </label>
                `).join('')}
            </div>
        </div>
    `;

    // Update progress
    const progress = ((currentQuestionIndex + 1) / currentQuiz.questions.length) * 100;
    document.getElementById('quiz-progress-fill').style.width = progress + '%';
    document.getElementById('quiz-progress-text').textContent = `السؤال ${currentQuestionIndex + 1} من ${currentQuiz.questions.length}`;

    // Update buttons
    document.getElementById('prev-btn').disabled = currentQuestionIndex === 0;
    document.getElementById('next-btn').textContent = 
        currentQuestionIndex === currentQuiz.questions.length - 1 ? 'إنهاء الاختبار' : 'التالي';
}

/**
 * Select answer
 */
function selectAnswer(index) {
    answers[currentQuestionIndex] = index;
    document.querySelectorAll('.option-label').forEach((label, i) => {
        label.classList.toggle('selected', i === index);
    });
}

/**
 * Next question
 */
function nextQuestion() {
    if (answers[currentQuestionIndex] === undefined) {
        alert('الرجاء اختيار إجابة');
        return;
    }

    if (currentQuestionIndex < currentQuiz.questions.length - 1) {
        currentQuestionIndex++;
        renderQuestion();
    } else {
        showResults();
    }
}

/**
 * Previous question
 */
function prevQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderQuestion();
    }
}

/**
 * Show results
 */
function showResults() {
    // Calculate score
    score = 0;
    answers.forEach((answer, i) => {
        if (answer === currentQuiz.questions[i].correct) {
            score++;
        }
    });

    const percentage = Math.round((score / currentQuiz.questions.length) * 100);
    const grade = percentage >= 90 ? 'ممتاز' : percentage >= 75 ? 'جيد جداً' : percentage >= 60 ? 'جيد' : percentage >= 50 ? 'مقبول' : 'يحتاج تحسين';
    const emoji = percentage >= 90 ? '🏆' : percentage >= 75 ? '🌟' : percentage >= 60 ? '👍' : percentage >= 50 ? '📚' : '💪';

    const content = document.getElementById('quiz-content');
    content.innerHTML = `
        <div class="results-container">
            <div class="results-emoji">${emoji}</div>
            <h3 class="results-title">نتيجة الاختبار</h3>
            <div class="results-score">${score} / ${currentQuiz.questions.length}</div>
            <div class="results-percentage">${percentage}%</div>
            <div class="results-grade">${grade}</div>
            
            <div class="results-details">
                <h4>مراجعة الإجابات:</h4>
                ${currentQuiz.questions.map((q, i) => `
                    <div class="result-item ${answers[i] === q.correct ? 'correct' : 'wrong'}">
                        <span class="result-icon">${answers[i] === q.correct ? '✓' : '✗'}</span>
                        <span class="result-question">${i + 1}. ${q.q}</span>
                        ${answers[i] !== q.correct ? `<span class="correct-answer">الإجابة الصحيحة: ${q.options[q.correct]}</span>` : ''}
                    </div>
                `).join('')}
            </div>
            
            <div class="results-actions">
                <button class="btn btn-outline" onclick="restartQuiz()">إعادة الاختبار</button>
                <button class="btn btn-gold" onclick="closeQuizModal()">إغلاق</button>
            </div>
        </div>
    `;

    // Hide navigation buttons
    document.getElementById('prev-btn').style.display = 'none';
    document.getElementById('next-btn').style.display = 'none';

    // Save result
    saveQuizResult(currentQuiz.title, score, currentQuiz.questions.length);
}

/**
 * Restart quiz
 */
function restartQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    answers = [];
    document.getElementById('prev-btn').style.display = '';
    document.getElementById('next-btn').style.display = '';
    renderQuestion();
}

/**
 * Close quiz modal
 */
function closeQuizModal() {
    const modal = document.getElementById('quiz-modal');
    if (modal) {
        modal.remove();
    }
    currentQuiz = null;
}

/**
 * Save quiz result to localStorage
 */
function saveQuizResult(title, score, total) {
    const results = JSON.parse(localStorage.getItem('quizResults') || '[]');
    results.push({
        title,
        score,
        total,
        percentage: Math.round((score / total) * 100),
        date: new Date().toISOString()
    });
    localStorage.setItem('quizResults', JSON.stringify(results));
}

/**
 * Start Fill Blanks Game
 */
function startFillBlanks(lessonNum) {
    const quiz = quizData[lessonNum];
    if (!quiz || !quiz.fillBlanks) {
        alert('لا توجد لعبة لهذا الدرس');
        return;
    }

    const modalHTML = `
        <div class="quiz-modal-overlay" id="fill-modal">
            <div class="quiz-modal">
                <div class="quiz-header">
                    <h3>✏️ أكمل الفراغات: ${quiz.title}</h3>
                    <button class="close-quiz" onclick="closeFillModal()">✕</button>
                </div>
                <div class="quiz-content">
                    <div class="fill-blanks-container">
                        ${quiz.fillBlanks.map((item, i) => `
                            <div class="fill-item">
                                <p class="fill-text">${item.text.replace('_____', `<input type="text" class="fill-input" data-answer="${item.answer}" data-index="${i}" placeholder="أكمل...">`)}</p>
                                <div class="fill-feedback" id="feedback-${i}"></div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="quiz-footer">
                    <button class="btn btn-gold" onclick="checkFillBlanks()">تحقق من الإجابات</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    if (!document.getElementById('quiz-styles')) {
        addQuizStyles();
    }
}

/**
 * Check Fill Blanks answers
 */
function checkFillBlanks() {
    const inputs = document.querySelectorAll('.fill-input');
    let correct = 0;

    inputs.forEach(input => {
        const answer = input.dataset.answer.trim().toLowerCase();
        const userAnswer = input.value.trim().toLowerCase();
        const feedback = document.getElementById(`feedback-${input.dataset.index}`);

        if (userAnswer === answer || userAnswer.includes(answer) || answer.includes(userAnswer)) {
            input.classList.add('correct');
            input.classList.remove('wrong');
            feedback.innerHTML = '<span class="correct-text">✓ صحيح!</span>';
            correct++;
        } else {
            input.classList.add('wrong');
            input.classList.remove('correct');
            feedback.innerHTML = `<span class="wrong-text">✗ الإجابة الصحيحة: ${input.dataset.answer}</span>`;
        }
    });

    alert(`النتيجة: ${correct} من ${inputs.length} إجابات صحيحة`);
}

/**
 * Close Fill Modal
 */
function closeFillModal() {
    const modal = document.getElementById('fill-modal');
    if (modal) modal.remove();
}

/**
 * Start Word Search Game
 */
function startWordSearch(lessonNum) {
    const quiz = quizData[lessonNum];
    if (!quiz || !quiz.wordSearch) {
        alert('لا توجد لعبة لهذا الدرس');
        return;
    }

    const words = quiz.wordSearch;
    const gridSize = 10;
    const grid = generateWordSearchGrid(words, gridSize);

    const modalHTML = `
        <div class="quiz-modal-overlay" id="wordsearch-modal">
            <div class="quiz-modal" style="max-width: 600px;">
                <div class="quiz-header">
                    <h3>🔍 البحث عن الكلمات: ${quiz.title}</h3>
                    <button class="close-quiz" onclick="closeWordSearchModal()">✕</button>
                </div>
                <div class="quiz-content">
                    <div class="wordsearch-container">
                        <div class="wordsearch-grid" id="wordsearch-grid">
                            ${grid.map((row, i) => 
                                row.map((cell, j) => 
                                    `<span class="grid-cell" data-row="${i}" data-col="${j}">${cell}</span>`
                                ).join('')
                            ).join('')}
                        </div>
                        <div class="wordsearch-words">
                            <h4>الكلمات المطلوبة:</h4>
                            <div class="words-list">
                                ${words.map(word => `<span class="word-item" id="word-${word}">${word}</span>`).join('')}
                            </div>
                        </div>
                    </div>
                    <p class="wordsearch-hint">💡 انقر على الحروف لتحديد الكلمات (أفقياً أو عمودياً)</p>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    if (!document.getElementById('quiz-styles')) {
        addQuizStyles();
    }
    
    // Add click handlers
    setupWordSearchHandlers(words);
}

/**
 * Generate Word Search Grid
 */
function generateWordSearchGrid(words, size) {
    const arabicLetters = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
    const grid = Array(size).fill(null).map(() => 
        Array(size).fill(null).map(() => 
            arabicLetters[Math.floor(Math.random() * arabicLetters.length)]
        )
    );

    // Place words in grid
    words.forEach(word => {
        const direction = Math.random() > 0.5 ? 'horizontal' : 'vertical';
        let placed = false;
        let attempts = 0;

        while (!placed && attempts < 50) {
            const row = Math.floor(Math.random() * size);
            const col = Math.floor(Math.random() * size);

            if (direction === 'horizontal' && col + word.length <= size) {
                let canPlace = true;
                for (let i = 0; i < word.length; i++) {
                    if (grid[row][col + i] !== arabicLetters[Math.floor(Math.random() * arabicLetters.length)] && 
                        grid[row][col + i] !== word[i]) {
                        canPlace = false;
                        break;
                    }
                }
                if (canPlace) {
                    for (let i = 0; i < word.length; i++) {
                        grid[row][col + i] = word[i];
                    }
                    placed = true;
                }
            } else if (direction === 'vertical' && row + word.length <= size) {
                let canPlace = true;
                for (let i = 0; i < word.length; i++) {
                    if (grid[row + i][col] !== arabicLetters[Math.floor(Math.random() * arabicLetters.length)] && 
                        grid[row + i][col] !== word[i]) {
                        canPlace = false;
                        break;
                    }
                }
                if (canPlace) {
                    for (let i = 0; i < word.length; i++) {
                        grid[row + i][col] = word[i];
                    }
                    placed = true;
                }
            }
            attempts++;
        }
    });

    return grid;
}

/**
 * Setup Word Search Handlers
 */
function setupWordSearchHandlers(words) {
    let selectedCells = [];
    let selectedWord = '';

    document.querySelectorAll('.grid-cell').forEach(cell => {
        cell.addEventListener('click', () => {
            cell.classList.toggle('selected');
            if (cell.classList.contains('selected')) {
                selectedCells.push(cell);
                selectedWord += cell.textContent;
            } else {
                const index = selectedCells.indexOf(cell);
                if (index > -1) {
                    selectedCells.splice(index, 1);
                    selectedWord = selectedCells.map(c => c.textContent).join('');
                }
            }

            // Check if word is found
            const foundWord = words.find(w => selectedWord.includes(w) || selectedWord.split('').reverse().join('').includes(w));
            if (foundWord) {
                selectedCells.forEach(c => {
                    c.classList.add('found');
                    c.classList.remove('selected');
                });
                const wordItem = document.getElementById(`word-${foundWord}`);
                if (wordItem) {
                    wordItem.classList.add('found');
                }
                selectedCells = [];
                selectedWord = '';

                // Check if all words found
                const allFound = words.every(w => {
                    const item = document.getElementById(`word-${w}`);
                    return item && item.classList.contains('found');
                });
                if (allFound) {
                    setTimeout(() => alert('🎉 أحسنت! وجدت جميع الكلمات!'), 300);
                }
            }
        });
    });
}

/**
 * Close Word Search Modal
 */
function closeWordSearchModal() {
    const modal = document.getElementById('wordsearch-modal');
    if (modal) modal.remove();
}

/**
 * Add Quiz Styles
 */
function addQuizStyles() {
    const styles = `
        <style id="quiz-styles">
            .quiz-modal-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0,0,0,0.7);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 3000;
                padding: 1rem;
                overflow-y: auto;
            }
            .quiz-modal {
                background: white;
                border-radius: 16px;
                max-width: 700px;
                width: 100%;
                max-height: 90vh;
                overflow-y: auto;
                animation: modalIn 0.3s ease;
            }
            .quiz-header {
                background: linear-gradient(135deg, #1a5f4a, #0d4030);
                color: white;
                padding: 1.5rem;
                display: flex;
                justify-content: space-between;
                align-items: center;
                position: sticky;
                top: 0;
                z-index: 10;
            }
            .quiz-header h3 { margin: 0; font-size: 1.3rem; }
            .close-quiz {
                background: rgba(255,255,255,0.2);
                border: none;
                color: white;
                width: 36px;
                height: 36px;
                border-radius: 50%;
                cursor: pointer;
                font-size: 1.2rem;
            }
            .quiz-progress {
                padding: 1rem 2rem;
                background: #f8f9fa;
            }
            .progress-bar {
                height: 8px;
                background: #e0e0e0;
                border-radius: 4px;
                overflow: hidden;
                margin-bottom: 0.5rem;
            }
            .progress-fill {
                height: 100%;
                background: linear-gradient(90deg, #1a5f4a, #2d8a6e);
                transition: width 0.3s ease;
            }
            #quiz-progress-text {
                font-size: 0.9rem;
                color: #666;
            }
            .quiz-content {
                padding: 2rem;
            }
            .question-container { }
            .question-text {
                font-size: 1.2rem;
                color: #1a1a1a;
                margin-bottom: 1.5rem;
                line-height: 1.8;
            }
            .options-container {
                display: flex;
                flex-direction: column;
                gap: 0.75rem;
            }
            .option-label {
                display: flex;
                align-items: center;
                padding: 1rem 1.5rem;
                background: #f8f9fa;
                border: 2px solid #e0e0e0;
                border-radius: 12px;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            .option-label:hover {
                border-color: #1a5f4a;
                background: #f0faf6;
            }
            .option-label.selected {
                border-color: #1a5f4a;
                background: #e8f4f0;
            }
            .option-label input {
                margin-left: 1rem;
                width: 20px;
                height: 20px;
                accent-color: #1a5f4a;
            }
            .option-text { font-size: 1rem; }
            .quiz-footer {
                padding: 1.5rem 2rem;
                background: #f8f9fa;
                display: flex;
                justify-content: space-between;
                gap: 1rem;
            }
            .results-container {
                text-align: center;
            }
            .results-emoji { font-size: 4rem; margin-bottom: 1rem; }
            .results-title { color: #1a5f4a; margin-bottom: 1rem; }
            .results-score { font-size: 3rem; font-weight: 800; color: #1a5f4a; }
            .results-percentage { font-size: 1.5rem; color: #666; margin-bottom: 0.5rem; }
            .results-grade {
                font-size: 1.2rem;
                color: white;
                background: #c9a227;
                padding: 0.5rem 2rem;
                border-radius: 20px;
                display: inline-block;
                margin-bottom: 2rem;
            }
            .results-details {
                text-align: right;
                background: #f8f9fa;
                padding: 1.5rem;
                border-radius: 12px;
                margin: 1.5rem 0;
                max-height: 300px;
                overflow-y: auto;
            }
            .results-details h4 { margin-bottom: 1rem; color: #1a5f4a; }
            .result-item {
                padding: 0.75rem;
                margin-bottom: 0.5rem;
                border-radius: 8px;
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 0.5rem;
            }
            .result-item.correct { background: #e8f5e9; }
            .result-item.wrong { background: #ffebee; }
            .result-icon { font-size: 1.2rem; }
            .result-item.correct .result-icon { color: #27ae60; }
            .result-item.wrong .result-icon { color: #e74c3c; }
            .result-question { flex: 1; }
            .correct-answer {
                width: 100%;
                font-size: 0.85rem;
                color: #27ae60;
                margin-top: 0.25rem;
            }
            .results-actions {
                display: flex;
                justify-content: center;
                gap: 1rem;
                flex-wrap: wrap;
            }
            .fill-blanks-container { }
            .fill-item {
                margin-bottom: 1.5rem;
                padding: 1rem;
                background: #f8f9fa;
                border-radius: 12px;
            }
            .fill-text { font-size: 1.1rem; line-height: 2; }
            .fill-input {
                border: 2px solid #1a5f4a;
                border-radius: 8px;
                padding: 0.5rem 1rem;
                font-size: 1rem;
                font-family: inherit;
                width: 150px;
                text-align: center;
            }
            .fill-input.correct { background: #e8f5e9; border-color: #27ae60; }
            .fill-input.wrong { background: #ffebee; border-color: #e74c3c; }
            .fill-feedback { margin-top: 0.5rem; }
            .correct-text { color: #27ae60; }
            .wrong-text { color: #e74c3c; }
            .wordsearch-container {
                display: flex;
                flex-direction: column;
                gap: 1.5rem;
                align-items: center;
            }
            .wordsearch-grid {
                display: grid;
                grid-template-columns: repeat(10, 1fr);
                gap: 4px;
                background: #1a5f4a;
                padding: 8px;
                border-radius: 12px;
            }
            .grid-cell {
                width: 35px;
                height: 35px;
                background: white;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.1rem;
                font-weight: 600;
                cursor: pointer;
                border-radius: 4px;
                transition: all 0.2s;
            }
            .grid-cell:hover { background: #f0faf6; }
            .grid-cell.selected { background: #c9a227; color: white; }
            .grid-cell.found { background: #27ae60; color: white; }
            .wordsearch-words { text-align: center; }
            .wordsearch-words h4 { margin-bottom: 1rem; color: #1a5f4a; }
            .words-list {
                display: flex;
                flex-wrap: wrap;
                justify-content: center;
                gap: 0.75rem;
            }
            .word-item {
                background: #f0f0f0;
                padding: 0.5rem 1rem;
                border-radius: 20px;
                font-size: 0.95rem;
            }
            .word-item.found {
                background: #27ae60;
                color: white;
                text-decoration: line-through;
            }
            .wordsearch-hint {
                color: #666;
                font-size: 0.9rem;
                margin-top: 1rem;
            }
            @media (max-width: 600px) {
                .quiz-content { padding: 1rem; }
                .quiz-footer { flex-direction: column; }
                .grid-cell { width: 28px; height: 28px; font-size: 0.9rem; }
            }
        </style>
    `;
    document.head.insertAdjacentHTML('beforeend', styles);
}

/**
 * Add games buttons to lesson modal
 */
function addGamesButtons(lessonNum) {
    return `
        <div class="games-section">
            <h4>🎮 الألعاب التفاعلية</h4>
            <div class="games-buttons">
                <button class="btn" onclick="startQuiz(${lessonNum})">📝 اختبار ذاتي (10 أسئلة)</button>
                <button class="btn btn-outline" onclick="startFillBlanks(${lessonNum})">✏️ أكمل الفراغات</button>
                <button class="btn btn-outline" onclick="startWordSearch(${lessonNum})">🔍 البحث عن الكلمات</button>
            </div>
        </div>
    `;
}
