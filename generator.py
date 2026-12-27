import os
import random

try:
    from paper_bank import PAPERS_DATABASE
except ImportError:
    from data.paper_bank import PAPERS_DATABASE

def get_all_preset_papers():
    return [
        {
            "id": p["id"],
            "title": p["title"],
            "year": p["year"],
            "difficulty_label": p.get("difficulty_label", "Standard Board Level"),
            "description": p.get("description", "Official Cambridge Assessment International Education exemplar."),
            "total_marks": p.get("total_marks", 60)
        }
        for p in PAPERS_DATABASE
    ]

def get_paper_by_id(paper_id):
    for p in PAPERS_DATABASE:
        if p["id"] == paper_id:
            return p
    return None

def generate_custom_paper(difficulty="standard"):
    diff_map = {
        "foundation": ("सरल / Foundation Level (2026–2028)", "mock-paper-3-accessible"),
        "standard": ("मध्यम / Standard Board Level (2026–2028)", "specimen-2027"),
        "challenging": ("कठिन / Challenging Extension (2026–2028)", "mock-paper-2-challenging")
    }
    
    diff_label, base_id = diff_map.get(difficulty, ("मध्यम / Standard Board Level (2026–2028)", "specimen-2027"))
    
    available_papers = [p for p in PAPERS_DATABASE if p["id"] != "specimen-2027"]
    if not available_papers:
        available_papers = PAPERS_DATABASE
    
    selected_paper = random.choice(available_papers)
    random_num = random.randint(1000, 9999)
    new_id = f"mock-{difficulty}-{random_num}"
    
    return {
        "id": new_id,
        "title": f"Cambridge IGCSE Mock Examination ({diff_label.split('/')[0].strip()}) - 0549/01",
        "year": "2026–2028 Examination Series",
        "difficulty": difficulty,
        "difficulty_label": diff_label,
        "description": f"Official Cambridge Assessment International Education aligned mock examination calibrated for {diff_label}. Covers all 6 exercises (60 Marks, 2 Hours).",
        "total_marks": 60,
        "exercises": selected_paper["exercises"]
    }

def evaluate_student_answers(paper_id, student_responses):
    try:
        from app import retrieve_paper
        paper = retrieve_paper(paper_id)
    except Exception:
        paper = get_paper_by_id(paper_id)
        
    if not paper:
        paper = get_paper_by_id("specimen-2027")

    ex2_score = 0
    ex2_details = []
    ex2 = paper["exercises"][1]
    for q in ex2["questions"]:
        user_ans = student_responses.get(f"ex2_{q['id']}", "").strip().upper()
        correct_ans = (q.get("correct") or q.get("key", "")).strip().upper()
        is_correct = (user_ans == correct_ans) if user_ans else False
        if is_correct:
            ex2_score += 1
        ex2_details.append({
            "qid": q["id"],
            "user_ans": user_ans,
            "correct_ans": correct_ans,
            "is_correct": is_correct,
            "explanation": q.get("explanation", "")
        })

    ex4_score = 0
    ex4_details = []
    ex4 = paper["exercises"][3]
    for q in ex4["questions"]:
        user_ans = student_responses.get(f"ex4_q{q['q_num']}", "").strip().upper()
        correct_ans = (q.get("correct") or q.get("key", "")).strip().upper()
        is_correct = (user_ans == correct_ans) if user_ans else False
        if is_correct:
            ex4_score += 1
        ex4_details.append({
            "q_num": q["q_num"],
            "user_ans": user_ans,
            "correct_ans": correct_ans,
            "is_correct": is_correct,
            "explanation": q.get("explanation", "")
        })

    auto_score = ex2_score + ex4_score
    return {
        "auto_score": auto_score,
        "auto_total": 15,
        "details": {
            "ex2": {"score": ex2_score, "total": 9, "questions": ex2_details},
            "ex4": {"score": ex4_score, "total": 6, "questions": ex4_details}
        }
    }
