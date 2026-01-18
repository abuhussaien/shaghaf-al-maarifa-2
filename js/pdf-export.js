/**
 * وظائف تصدير PDF
 * PDF Export Functions
 */

// Current lesson being viewed (for export)
let currentLessonNumber = null;

/**
 * Generate HTML content for a lesson (for PDF export)
 */
function generateLessonHTML(lesson, subjectName) {
    let html = `
        <div style="font-family: 'Tajawal', Arial, sans-serif; direction: rtl; padding: 20px; max-width: 800px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #1a5f4a, #0d4030); color: white; padding: 20px; border-radius: 12px; margin-bottom: 20px;">
                <div style="display: flex; align-items: center; gap: 15px;">
                    <div style="background: #c9a227; color: #1a1a1a; width: 50px; height: 50px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 1.5rem;">${lesson.n}</div>
                    <div>
                        <h1 style="margin: 0; font-size: 1.5rem;">${lesson.t}</h1>
                        <p style="margin: 5px 0 0 0; opacity: 0.9;">${subjectName} - ${lesson.u}</p>
                    </div>
                </div>
            </div>
    `;

    // Content sections
    for (const [key, value] of Object.entries(lesson.c)) {
        html += `<div style="margin-bottom: 20px;">`;
        html += `<h3 style="color: #1a5f4a; border-bottom: 2px solid #c9a227; padding-bottom: 5px; display: inline-block;">${key}</h3>`;

        if (value && value.v) {
            // Quran verse
            html += `
                <div style="background: linear-gradient(135deg, #f8f4e8, #fff9e6); padding: 15px; border-radius: 8px; border-right: 4px solid #c9a227; margin: 10px 0; font-family: 'Amiri', serif; font-size: 1.1rem; line-height: 2;">
                    ${value.v}
                    <div style="text-align: left; font-size: 0.85rem; color: #666; margin-top: 8px; font-family: 'Tajawal', sans-serif;">${value.s}</div>
                </div>
            `;
        } else if (value && value.h) {
            // Hadith
            html += `
                <div style="background: linear-gradient(135deg, #e8f4f0, #f0faf6); padding: 15px; border-radius: 8px; border-right: 4px solid #1a5f4a; margin: 10px 0;">
                    <div style="font-family: 'Amiri', serif; font-size: 1.05rem; line-height: 2;">${value.h}</div>
                    <div style="margin-top: 8px; font-size: 0.85rem; color: #666;">${value.s}</div>
                </div>
            `;
        } else if (Array.isArray(value)) {
            // List
            html += `<ul style="padding-right: 20px; margin: 10px 0;">`;
            value.forEach(item => {
                html += `<li style="margin-bottom: 8px; line-height: 1.8;">${item}</li>`;
            });
            html += `</ul>`;
        } else if (typeof value === 'string') {
            // Plain text
            html += `<p style="line-height: 2; margin: 10px 0;">${value}</p>`;
        }

        html += `</div>`;
    }

    // Evaluation section
    if (lesson.e && lesson.e.length > 0) {
        html += `
            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-top: 30px;">
                <h3 style="color: #1a5f4a; margin-bottom: 15px;">📝 التقويم</h3>
                <ol style="padding-right: 20px;">
        `;
        lesson.e.forEach(q => {
            html += `<li style="margin-bottom: 10px; line-height: 1.8;">${q}</li>`;
        });
        html += `</ol></div>`;
    }

    // Footer
    html += `
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 0.85rem;">
                منصة الدراسات الإسلامية | الصف السادس الابتدائي | الفصل الدراسي الثاني 1447هـ
            </div>
        </div>
    `;

    return html;
}

/**
 * Export current lesson to PDF
 */
function exportCurrentLesson() {
    if (!currentLessonNumber) {
        alert('لا يوجد درس محدد للتصدير');
        return;
    }

    const lesson = findLessonByNumber(currentLessonNumber);
    if (!lesson) {
        alert('لم يتم العثور على الدرس');
        return;
    }

    const subjectName = getSubjectNameByLessonNumber(currentLessonNumber);
    showLoading();

    const html = generateLessonHTML(lesson, subjectName);
    const element = document.createElement('div');
    element.innerHTML = html;
    document.body.appendChild(element);

    const opt = {
        margin: [10, 10, 10, 10],
        filename: `درس_${lesson.n}_${lesson.t}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { 
            scale: 2, 
            useCORS: true,
            letterRendering: true
        },
        jsPDF: { 
            unit: 'mm', 
            format: 'a4', 
            orientation: 'portrait'
        },
        pagebreak: { mode: 'avoid-all' }
    };

    html2pdf().set(opt).from(element).save().then(() => {
        document.body.removeChild(element);
        hideLoading();
    }).catch(err => {
        console.error('PDF Export Error:', err);
        document.body.removeChild(element);
        hideLoading();
        alert('حدث خطأ أثناء تصدير الملف');
    });
}

/**
 * Export all lessons of a subject to PDF
 */
function exportSubject(subject) {
    const lessons = lessonsData[subject];
    if (!lessons || lessons.length === 0) {
        alert('لا توجد دروس للتصدير');
        return;
    }

    showLoading();

    let html = `
        <div style="font-family: 'Tajawal', Arial, sans-serif; direction: rtl;">
            <div style="text-align: center; padding: 40px 20px; background: linear-gradient(135deg, #1a5f4a, #0d4030); color: white; margin-bottom: 30px;">
                <h1 style="font-size: 2rem; margin-bottom: 10px;">${subjectNames[subject]}</h1>
                <p style="opacity: 0.9;">الدراسات الإسلامية - الصف السادس الابتدائي</p>
                <p style="opacity: 0.8; font-size: 0.9rem;">الفصل الدراسي الثاني 1447هـ</p>
            </div>
    `;

    lessons.forEach((lesson, index) => {
        if (index > 0) {
            html += `<div style="page-break-before: always;"></div>`;
        }
        html += generateLessonHTML(lesson, subjectNames[subject]);
    });

    html += `</div>`;

    const element = document.createElement('div');
    element.innerHTML = html;
    document.body.appendChild(element);

    const opt = {
        margin: [10, 10, 10, 10],
        filename: `${subjectNames[subject]}_كاملة.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { 
            scale: 2, 
            useCORS: true,
            letterRendering: true
        },
        jsPDF: { 
            unit: 'mm', 
            format: 'a4', 
            orientation: 'portrait'
        },
        pagebreak: { mode: ['css', 'legacy'] }
    };

    html2pdf().set(opt).from(element).save().then(() => {
        document.body.removeChild(element);
        hideLoading();
    }).catch(err => {
        console.error('PDF Export Error:', err);
        document.body.removeChild(element);
        hideLoading();
        alert('حدث خطأ أثناء تصدير الملف');
    });
}

/**
 * Export all lessons to PDF
 */
function exportAllLessons() {
    showLoading();

    let html = `
        <div style="font-family: 'Tajawal', Arial, sans-serif; direction: rtl;">
            <div style="text-align: center; padding: 60px 20px; background: linear-gradient(135deg, #1a5f4a, #0d4030); color: white; margin-bottom: 30px;">
                <div style="font-size: 3rem; margin-bottom: 20px;">📖</div>
                <h1 style="font-size: 2.5rem; margin-bottom: 15px;">مقرر الدراسات الإسلامية</h1>
                <p style="font-size: 1.2rem; opacity: 0.95;">الصف السادس الابتدائي</p>
                <p style="font-size: 1.1rem; opacity: 0.9;">الفصل الدراسي الثاني 1447هـ</p>
                <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.3);">
                    <p style="opacity: 0.8;">وزارة التعليم - المملكة العربية السعودية</p>
                </div>
            </div>
            
            <div style="text-align: center; padding: 30px; background: #f8f9fa; margin-bottom: 30px; border-radius: 12px;">
                <h2 style="color: #1a5f4a; margin-bottom: 20px;">فهرس المحتويات</h2>
                <div style="display: grid; gap: 15px; max-width: 600px; margin: 0 auto; text-align: right;">
                    <div style="padding: 15px; background: white; border-radius: 8px; border-right: 4px solid #1a5f4a;">
                        <strong>التوحيد</strong> - 8 دروس (الدرس 1-8)
                    </div>
                    <div style="padding: 15px; background: white; border-radius: 8px; border-right: 4px solid #c9a227;">
                        <strong>الحديث والسيرة</strong> - 13 درس (الدرس 9-21)
                    </div>
                    <div style="padding: 15px; background: white; border-radius: 8px; border-right: 4px solid #2d8a6e;">
                        <strong>الفقه</strong> - 11 درس (الدرس 22-32)
                    </div>
                </div>
            </div>
    `;

    // Add all subjects
    ['tawheed', 'hadith', 'fiqh'].forEach(subject => {
        html += `<div style="page-break-before: always;"></div>`;
        html += `
            <div style="text-align: center; padding: 40px 20px; background: linear-gradient(135deg, #1a5f4a, #0d4030); color: white; margin-bottom: 30px;">
                <h1 style="font-size: 2rem;">${subjectNames[subject]}</h1>
            </div>
        `;

        lessonsData[subject].forEach((lesson, index) => {
            if (index > 0) {
                html += `<div style="page-break-before: always;"></div>`;
            }
            html += generateLessonHTML(lesson, subjectNames[subject]);
        });
    });

    html += `</div>`;

    const element = document.createElement('div');
    element.innerHTML = html;
    document.body.appendChild(element);

    const opt = {
        margin: [10, 10, 10, 10],
        filename: 'الدراسات_الإسلامية_كاملة.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { 
            scale: 2, 
            useCORS: true,
            letterRendering: true
        },
        jsPDF: { 
            unit: 'mm', 
            format: 'a4', 
            orientation: 'portrait'
        },
        pagebreak: { mode: ['css', 'legacy'] }
    };

    html2pdf().set(opt).from(element).save().then(() => {
        document.body.removeChild(element);
        hideLoading();
    }).catch(err => {
        console.error('PDF Export Error:', err);
        document.body.removeChild(element);
        hideLoading();
        alert('حدث خطأ أثناء تصدير الملف');
    });
}

/**
 * Helper: Find lesson by number
 */
function findLessonByNumber(num) {
    const all = [...lessonsData.tawheed, ...lessonsData.hadith, ...lessonsData.fiqh];
    return all.find(l => l.n === num);
}

/**
 * Helper: Get subject name by lesson number
 */
function getSubjectNameByLessonNumber(num) {
    if (num <= 8) return subjectNames.tawheed;
    if (num <= 21) return subjectNames.hadith;
    return subjectNames.fiqh;
}

/**
 * Show loading overlay
 */
function showLoading() {
    document.getElementById('loading-overlay').classList.add('active');
}

/**
 * Hide loading overlay
 */
function hideLoading() {
    document.getElementById('loading-overlay').classList.remove('active');
}
