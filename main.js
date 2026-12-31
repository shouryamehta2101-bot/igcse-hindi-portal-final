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

// Robust Universal Client-Side PDF Downloader (Blob Fallback)
async function downloadPaperPDF(paperId, btnElement) {
    const originalText = btnElement ? btnElement.innerHTML : '';
    if (btnElement) {
        btnElement.disabled = true;
        btnElement.innerHTML = '<span class="material-symbols-outlined btn-icon" style="animation: spin 1s linear infinite;">sync</span> Preparing PDF...';
    }

    try {
        const response = await fetch(`/api/download_pdf/${paperId}?mode=official_booklet`);
        if (!response.ok) {
            throw new Error(`Server returned status ${response.status}`);
        }

        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = blobUrl;
        a.download = `Cambridge_IGCSE_Hindi_0549_${paperId}_Official_Booklet.pdf`;
        document.body.appendChild(a);
        a.click();
        
        setTimeout(() => {
            document.body.removeChild(a);
            window.URL.revokeObjectURL(blobUrl);
        }, 500);
    } catch (err) {
        console.error('Blob download blocked or failed, opening print booklet view:', err);
        // Fallback: Open print booklet view so candidate can print / save as PDF directly
        window.open(`/paper/${paperId}/official_booklet`, '_blank');
    } finally {
        if (btnElement) {
            btnElement.disabled = false;
            btnElement.innerHTML = originalText;
        }
    }
}

// Download Official Cambridge Mark Scheme (अंक योजना) PDF
async function downloadMarkSchemePDF(paperId, btnElement) {
    const originalText = btnElement ? btnElement.innerHTML : '';
    if (btnElement) {
        btnElement.disabled = true;
        btnElement.innerHTML = '<span class="material-symbols-outlined btn-icon" style="animation: spin 1s linear infinite;">sync</span> Preparing MS...';
    }

    try {
        const response = await fetch(`/api/download_pdf/${paperId}?mode=mark_scheme`);
        if (!response.ok) {
            throw new Error(`Server returned status ${response.status}`);
        }

        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = blobUrl;
        a.download = `Cambridge_IGCSE_Hindi_0549_${paperId}_Mark_Scheme.pdf`;
        document.body.appendChild(a);
        a.click();
        
        setTimeout(() => {
            document.body.removeChild(a);
            window.URL.revokeObjectURL(blobUrl);
        }, 500);
    } catch (err) {
        console.error('Mark scheme download fallback:', err);
        window.open(`/paper/${paperId}/mark_scheme`, '_blank');
    } finally {
        if (btnElement) {
            btnElement.disabled = false;
            btnElement.innerHTML = originalText;
        }
    }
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
            <h4 style="margin: 18px 0 8px 0; color: #1c1917; font-size: 15px;">Exercise 4: Multiple Choice Questions [6 Marks] &mdash; Score: ${result.details.ex4.score} / 6</h4>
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

    html += `</div></div>`;
    details.innerHTML = html;

    modal.classList.remove('hidden');
}

function closeResultsModal() {
    const modal = document.getElementById('results-modal');
    if (modal) modal.classList.add('hidden');
}

function openUploadModal(exerciseId = 'ex5') {
    const modal = document.getElementById('upload-modal');
    const select = document.getElementById('upload-exercise-select');
    if (select && exerciseId) {
        select.value = exerciseId;
    }
    if (modal) modal.classList.remove('hidden');
}

function closeUploadModal() {
    const modal = document.getElementById('upload-modal');
    if (modal) modal.classList.add('hidden');
}

function previewSelectedImage(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const previewWrap = document.getElementById('image-preview-wrap');
            const previewImg = document.getElementById('image-preview-elem');
            const filenameLabel = document.getElementById('image-filename');
            
            if (previewImg) previewImg.src = e.target.result;
            if (filenameLabel) filenameLabel.textContent = input.files[0].name;
            if (previewWrap) previewWrap.classList.remove('hidden');
        };
        reader.readAsDataURL(input.files[0]);
    }
}

async function handleImageUpload(e, paperId) {
    e.preventDefault();
    const form = document.getElementById('upload-image-form');
    if (!form) return;

    const fileInput = document.getElementById('file-input');
    if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
        alert('Please select an image file first.');
        return;
    }

    const formData = new FormData(form);
    formData.append('paper_id', paperId);

    const submitBtn = document.getElementById('upload-submit-btn');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Uploading...';
    }

    try {
        const res = await fetch('/api/upload_answer_image', {
            method: 'POST',
            body: formData
        });
        const data = await res.json();
        if (data.status === 'success') {
            attachUploadedImageToGallery(data.file_url, data.filename, formData.get('exercise_id'), formData.get('notes'));
            closeUploadModal();
            alert('Your answer photo has been successfully attached to this exam paper!');
        } else {
            alert('Upload error: ' + (data.message || 'Unknown error'));
        }
    } catch (err) {
        console.error(err);
        alert('Network error while uploading photo.');
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Upload & Attach to Script';
        }
    }
}

function attachUploadedImageToGallery(url, filename, exerciseId, notes) {
    const gallerySection = document.getElementById('attached-student-work-section');
    const grid = document.getElementById('uploaded-images-grid');

    if (!gallerySection || !grid) return;

    gallerySection.classList.remove('hidden');

    const card = document.createElement('div');
    card.className = 'uploaded-photo-card';
    card.innerHTML = `
        <a href="${url}" target="_blank" title="Click to view full size">
            <img src="${url}" alt="Handwritten Answer Photo">
        </a>
        <div class="uploaded-card-info">
            <strong>Section:</strong> ${exerciseId.toUpperCase()}<br>
            <span style="color: #64748b;">${notes || filename}</span>
        </div>
    `;
    grid.appendChild(card);
}
