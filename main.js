// Cambridge IGCSE Hindi 0549 Application JavaScript

function scrollToGenerator() {
    const genCard = document.getElementById('generator-card');
    if (genCard) {
        genCard.scrollIntoView({ behavior: 'smooth' });
    } else {
        window.location.href = '/#generator-card';
    }
}

async function triggerAIGeneration() {
    const diffRadio = document.querySelector('input[name="difficulty"]:checked');
    const difficulty = diffRadio ? diffRadio.value : 'standard';

    const btn = document.getElementById('generate-btn');
    const loading = document.getElementById('gen-loading');
    
    if (btn) btn.disabled = true;
    if (loading) loading.classList.remove('hidden');

    try {
        const response = await fetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ difficulty })
        });
        
        const data = await response.json();
        if (data.status === 'success' && data.paper_id) {
            window.location.href = `/paper/${data.paper_id}?mode=interactive`;
        } else {
            alert('Error generating paper. Please try again.');
        }
    } catch (err) {
        console.error(err);
        alert('Server connection error. Please retry.');
    } finally {
        if (btn) btn.disabled = false;
        if (loading) loading.classList.add('hidden');
    }
}

// 100% Reliable PDF & Booklet Print/Download (Instant, zero timeout, zero server crash)
function downloadPaperPDF(paperId, btnElement) {
    window.open(`/paper/${paperId}/official_booklet`, '_blank');
}

// 100% Reliable Mark Scheme (अंक योजना) Direct Download/Print
function downloadMarkSchemePDF(paperId, btnElement) {
    window.open(`/paper/${paperId}/mark_scheme`, '_blank');
}

function updateWordCount(textarea, counterId) {
    const text = textarea.value.trim();
    const count = text.length > 0 ? text.split(/\s+/).length : 0;
    const counterElem = document.getElementById(counterId);
    if (counterElem) {
        counterElem.textContent = count;
        if (count < 120) {
            counterElem.style.color = '#822727';
        } else if (count > 160) {
            counterElem.style.color = '#822727';
        } else {
            counterElem.style.color = '#1b5e20';
        }
    }
}

async function submitExam(paperId) {
    const form = document.getElementById('interactive-exam-form');
    if (!form) return;

    const formData = new FormData(form);
    const responses = {};
    for (let [key, val] of formData.entries()) {
        responses[key] = val;
    }

    try {
        const res = await fetch('/api/submit_evaluation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ paper_id: paperId, responses })
        });
        const data = await res.json();
        if (data.status === 'success') {
            displayEvaluationResults(data.result, paperId);
        }
    } catch (e) {
        console.error(e);
        alert('Failed to submit exam for scoring.');
    }
}

function displayEvaluationResults(result, paperId) {
    const modal = document.getElementById('results-modal');
    const banner = document.getElementById('score-banner');
    const details = document.getElementById('score-details');

    if (!modal || !banner || !details) return;

    const autoScore = result.auto_score;
    const autoTotal = result.auto_total;
    const percentage = Math.round((autoScore / autoTotal) * 100);

    banner.innerHTML = `
        <h4 style="font-size: 15px; margin-bottom: 6px; color: #1c1917;">Objective Score (Ex 2 &amp; Ex 4)</h4>
        <div class="score-number">${autoScore} / ${autoTotal}</div>
        <p style="color: #44403c; font-size: 14px;">You scored <strong>${percentage}%</strong> on multiple matching and reading comprehension.</p>
        <p style="font-size: 12.5px; color: #78716c; margin-top: 6px;">
            Written tasks (Ex 1 [8m], Ex 3 [7m], Ex 5 [15m], Ex 6 [15m]) are marked against Cambridge Criteria Tables A &amp; B in the Mark Scheme.
        </p>
    `;

    let html = `
        <div class="score-details-section">
            <h4 style="margin-bottom: 8px; color: #1c1917; font-size: 15px;">Exercise 2: Multiple Matching [9 Marks] &mdash; Score: ${result.details.ex2.score} / 9</h4>
            <div style="background: #fdfbf7; border: 1px solid #e7e2da; padding: 12px; border-radius: 6px; font-size: 13.5px;">
    `;
    result.details.ex2.questions.forEach(q => {
        const iconSpan = q.is_correct 
            ? '<span class="eval-result-badge badge-correct"><span class="material-symbols-outlined" style="font-size: 14px;">check</span> Correct</span>' 
            : '<span class="eval-result-badge badge-incorrect"><span class="material-symbols-outlined" style="font-size: 14px;">close</span> Incorrect</span>';
        html += `
            <div style="margin-bottom: 8px; border-bottom: 1px dotted #e7e2da; padding-bottom: 6px;">
                ${iconSpan} <strong>Question 7(${q.qid.replace('7', '')}):</strong> Candidate Choice: <code>${q.user_ans || 'None'}</code> &bull; Correct Key: <code>${q.correct_ans}</code>
                ${!q.is_correct ? `<br><small style="color: #78716c; margin-top: 2px; display: inline-block;">Rationale: ${q.explanation}</small>` : ''}
            </div>
        `;
    });

    html += `
            </div>
            <h4 style="margin-top: 14px; margin-bottom: 8px; color: #1c1917; font-size: 15px;">Exercise 4: Reading Comprehension MCQs [6 Marks] &mdash; Score: ${result.details.ex4.score} / 6</h4>
            <div style="background: #fdfbf7; border: 1px solid #e7e2da; padding: 12px; border-radius: 6px; font-size: 13.5px;">
    `;
    result.details.ex4.questions.forEach(q => {
        const iconSpan = q.is_correct 
            ? '<span class="eval-result-badge badge-correct"><span class="material-symbols-outlined" style="font-size: 14px;">check</span> Correct</span>' 
            : '<span class="eval-result-badge badge-incorrect"><span class="material-symbols-outlined" style="font-size: 14px;">close</span> Incorrect</span>';
        html += `
            <div style="margin-bottom: 8px; border-bottom: 1px dotted #e7e2da; padding-bottom: 6px;">
                ${iconSpan} <strong>Question ${q.q_num}:</strong> Candidate Choice: <code>${q.user_ans || 'None'}</code> &bull; Correct Key: <code>${q.correct_ans}</code>
                ${!q.is_correct ? `<br><small style="color: #78716c; margin-top: 2px; display: inline-block;">Rationale: ${q.explanation}</small>` : ''}
            </div>
        `;
    });

    html += `
            </div>
        </div>
    `;

    details.innerHTML = html;
    modal.classList.remove('hidden');
}

function closeResultsModal() {
    const modal = document.getElementById('results-modal');
    if (modal) modal.classList.add('hidden');
}

function openUploadModal(exerciseId) {
    const modal = document.getElementById('upload-modal');
    const input = document.getElementById('upload-exercise-id');
    if (modal && input) {
        input.value = exerciseId;
        modal.classList.remove('hidden');
    }
}

function closeUploadModal() {
    const modal = document.getElementById('upload-modal');
    if (modal) modal.classList.add('hidden');
}

async function uploadAnswerPhoto(paperId) {
    const form = document.getElementById('upload-photo-form');
    if (!form) return;

    const fileInput = document.getElementById('answer-photo-input');
    if (!fileInput || !fileInput.files[0]) {
        alert('Please choose an image file first.');
        return;
    }

    const exerciseId = document.getElementById('upload-exercise-id').value || 'ex5';
    const notes = document.getElementById('upload-notes').value || '';

    const formData = new FormData();
    formData.append('answer_photo', fileInput.files[0]);
    formData.append('paper_id', paperId);
    formData.append('exercise_id', exerciseId);
    formData.append('notes', notes);

    const btn = document.getElementById('upload-submit-btn');
    if (btn) btn.disabled = true;

    try {
        const res = await fetch('/api/upload_answer_image', {
            method: 'POST',
            body: formData
        });
        const data = await res.json();
        if (data.status === 'success') {
            alert('Handwritten answer uploaded successfully!');
            closeUploadModal();
            const previewArea = document.getElementById(`${exerciseId}-attachment-preview`);
            if (previewArea) {
                previewArea.innerHTML = `
                    <div class="uploaded-image-preview">
                        <img src="${data.file_url}" alt="Uploaded handwritten script" style="max-width: 100%; border-radius: 4px; border: 1px solid #d6d3d1; margin-top: 10px;">
                    </div>
                `;
            }
        } else {
            alert('Upload failed: ' + (data.message || 'Unknown error'));
        }
    } catch (e) {
        console.error(e);
        alert('Network error while uploading photo.');
    } finally {
        if (btn) btn.disabled = false;
    }
}
