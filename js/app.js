/**
 * التطبيق الرئيسي
 * Main Application
 */

// State
let completedLessons = JSON.parse(localStorage.getItem('completedLessons') || '[]');

/**
 * Initialize the application
 */
function init() {
    renderLessons('tawheed', 'tawheed-lessons');
    renderLessons('hadith', 'hadith-lessons');
    renderLessons('fiqh', 'fiqh-lessons');
    updateProgress();
    setupEventListeners();
}

/**
 * Render lessons grid for a subject
 */
function renderLessons(subject, containerId) {
    const container = document.getElementById(containerId);
    const lessons = lessonsData[subject];

    container.innerHTML = lessons.map(lesson => `
        <div class="lesson-card" data-lesson="${lesson.n}">
            <div class="lesson-card-header">
                <span>${lesson.u}</span>
                <span class="lesson-number">${lesson.n}</span>
            </div>
            <div class="lesson-card-body">
                <h4>${lesson.t}</h4>
                <p>انقر لعرض المحتوى الكامل</p>
                <div class="lesson-meta">
                    <div class="lesson-status">
                        <span class="status-dot ${completedLessons.includes(lesson.n) ? 'completed' : ''}"></span>
                        <span>${completedLessons.includes(lesson.n) ? 'مكتمل' : 'لم يُدرس'}</span>
                    </div>
                    <button class="view-btn">عرض الدرس</button>
                </div>
            </div>
        </div>
    `).join('');

    // Add click listeners to cards
    container.querySelectorAll('.lesson-card').forEach(card => {
        card.addEventListener('click', () => {
            const lessonNum = parseInt(card.dataset.lesson);
            openLesson(lessonNum);
        });
    });
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Subject tabs
    document.querySelectorAll('.subject-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const subject = tab.dataset.subject;
            selectSubject(subject);
        });
    });

    // Navigation buttons
    document.querySelectorAll('nav button').forEach(btn => {
        btn.addEventListener('click', () => {
            const section = btn.dataset.section;
            showSection(section);
        });
    });

    // Close modal on outside click
    document.getElementById('lesson-modal').addEventListener('click', function(e) {
        if (e.target === this) closeModal();
    });

    // Close modal on Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') closeModal();
    });
}

/**
 * Select a subject tab
 */
function selectSubject(subject) {
    // Update tabs
    document.querySelectorAll('.subject-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.subject === subject) {
            tab.classList.add('active');
        }
    });

    // Update sections
    document.querySelectorAll('.lessons-section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.getElementById(subject + '-section').classList.add('active');
}

/**
 * Show navigation section
 */
function showSection(section) {
    document.querySelectorAll('nav button').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.section === section) {
            btn.classList.add('active');
        }
    });
}

/**
 * Find lesson by number
 */
function findLesson(lessonNum) {
    const all = [...lessonsData.tawheed, ...lessonsData.hadith, ...lessonsData.fiqh];
    return all.find(l => l.n === lessonNum);
}

/**
 * Open lesson modal
 */
function openLesson(lessonNum) {
    const lesson = findLesson(lessonNum);
    if (!lesson) return;

    // Set current lesson for export
    currentLessonNumber = lessonNum;

    // Update modal header
    document.getElementById('modal-lesson-num').textContent = lesson.n;
    document.getElementById('modal-lesson-title').textContent = lesson.t;

    // Build content HTML
    let contentHTML = '';

    for (const [key, value] of Object.entries(lesson.c)) {
        contentHTML += `<div class="content-section">`;
        contentHTML += `<h4>${key}</h4>`;

        if (value && value.v) {
            // Quran verse
            contentHTML += `
                <div class="quran-verse">
                    ${value.v}
                    <div class="verse-source">${value.s}</div>
                </div>
            `;
        } else if (value && value.h) {
            // Hadith
            contentHTML += `
                <div class="hadith">
                    <div class="hadith-text">${value.h}</div>
                    <div class="hadith-source">${value.s}</div>
                </div>
            `;
        } else if (Array.isArray(value)) {
            // List
            contentHTML += '<ul>' + value.map(item => `<li>${item}</li>`).join('') + '</ul>';
        } else if (typeof value === 'string') {
            // Plain text
            contentHTML += `<p>${value}</p>`;
        }

        contentHTML += '</div>';
    }

    // Evaluation section
    if (lesson.e && lesson.e.length > 0) {
        contentHTML += `
            <div class="evaluation-section">
                <h4>📝 التقويم</h4>
                <ol>${lesson.e.map(q => `<li>${q}</li>`).join('')}</ol>
            </div>
        `;
    }

    // Mark complete button
    const isCompleted = completedLessons.includes(lesson.n);
    contentHTML += `
        <div class="mark-complete-section">
            <button class="btn ${isCompleted ? 'btn-outline' : 'btn-gold'}" onclick="toggleComplete(${lesson.n})">
                ${isCompleted ? '✓ تم إكمال الدرس' : '✅ وضع علامة مكتمل'}
            </button>
        </div>
    `;

    // Games Section
    if (typeof addGamesButtons === 'function') {
        contentHTML += addGamesButtons(lesson.n);
    }

    document.getElementById('modal-content').innerHTML = contentHTML;
    document.getElementById('lesson-modal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

/**
 * Close modal
 */
function closeModal() {
    document.getElementById('lesson-modal').classList.remove('active');
    document.body.style.overflow = '';
    currentLessonNumber = null;
}

/**
 * Toggle lesson completion
 */
function toggleComplete(lessonNum) {
    const index = completedLessons.indexOf(lessonNum);
    if (index > -1) {
        completedLessons.splice(index, 1);
    } else {
        completedLessons.push(lessonNum);
    }

    localStorage.setItem('completedLessons', JSON.stringify(completedLessons));
    updateProgress();

    // Re-render lessons
    renderLessons('tawheed', 'tawheed-lessons');
    renderLessons('hadith', 'hadith-lessons');
    renderLessons('fiqh', 'fiqh-lessons');

    // Update modal button
    const lesson = findLesson(lessonNum);
    if (lesson) {
        openLesson(lessonNum);
    }
}

/**
 * Update progress display
 */
function updateProgress() {
    const total = 32;
    const completed = completedLessons.length;
    const percent = Math.round((completed / total) * 100);

    document.getElementById('progress-percent').textContent = percent + '%';
    document.getElementById('completed-count').textContent = completed;
    document.getElementById('completed-lessons').textContent = completed;
}

/**
 * Reset all progress
 */
function resetProgress() {
    if (confirm('هل أنت متأكد من إعادة تعيين جميع التقدم؟')) {
        completedLessons = [];
        localStorage.removeItem('completedLessons');
        updateProgress();
        renderLessons('tawheed', 'tawheed-lessons');
        renderLessons('hadith', 'hadith-lessons');
        renderLessons('fiqh', 'fiqh-lessons');
    }
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', init);
