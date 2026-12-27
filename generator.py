"""
Paper Generator Engine for Cambridge IGCSE Hindi 0549
Synthesizes examination papers according to CAIE specifications:
- 6 Exercises
- 60 Total Marks, 2 Hours
- 3 Difficulty Levels: 'accessible' (Foundation), 'standard' (Board Level), 'challenging' (A* Target)
- Automatically randomizes themes and topic variations across the curriculum
- Covers 2026, 2027, 2028 Examination Series
"""

import random
import copy
from data.paper_bank import PAPERS_DATABASE

def get_all_preset_papers():
    return [
        {
            "id": p["id"],
            "title": p["title"],
            "year": p["year"],
            "difficulty": p["difficulty"],
            "difficulty_label": p["difficulty_label"],
            "overview": p["overview"],
            "total_marks": p["paper_info"]["marks"]
        }
        for p in PAPERS_DATABASE
    ]

def get_paper_by_id(paper_id):
    for p in PAPERS_DATABASE:
        if p["id"] == paper_id:
            return copy.deepcopy(p)
    return None

def generate_custom_paper(difficulty="standard"):
    """
    Generates a full Cambridge IGCSE Hindi 0549 board paper based on the requested difficulty.
    The theme is chosen completely at random to test genuine exam preparedness without student choice.
    """
    diff_labels = {
        "accessible": "सरल / Accessible (Foundation & Revision)",
        "standard": "मध्यम / Standard Board Level (2026–2028)",
        "challenging": "कठिन / Challenging (High A* Target)"
    }
    
    # Filter matching difficulty or fallback
    matching_papers = [p for p in PAPERS_DATABASE if p["difficulty"] == difficulty]
    if not matching_papers:
        matching_papers = PAPERS_DATABASE

    # Pick a random paper matching the difficulty
    selected_paper = copy.deepcopy(random.choice(matching_papers))
    
    new_id = f"mock-{difficulty}-{random.randint(1000, 9999)}"
    selected_paper["id"] = new_id
    selected_paper["difficulty"] = difficulty
    selected_paper["difficulty_label"] = diff_labels.get(difficulty, "Standard Board Level")
    selected_paper["title"] = f"Cambridge IGCSE Mock Examination ({selected_paper['difficulty_label']}) - 0549/01"
    selected_paper["year"] = "2026–2028 Examination Series"
    
    selected_paper["paper_info"]["instructions"] = [
        "सभी प्रश्नों के उत्तर दीजिए। (Answer all questions)",
        "काले या गहरे नीले पेन का प्रयोग कीजिए। (Use black or dark blue pen)",
        "उत्तर इसी प्रश्न-पुस्तिका में निर्धारित रिक्त स्थानों में लिखिए।",
        "प्रत्येक प्रश्न के अंक उसके सम्मुख कोष्ठक [ ] में दर्शाए गए हैं।",
        "शब्द-कोश (Dictionary) के उपयोग की अनुमति कदापि नहीं है।"
    ]
    
    return selected_paper

def evaluate_student_answers(paper_id, student_responses):
    paper = get_paper_by_id(paper_id)
    if not paper:
        paper = PAPERS_DATABASE[0]
        
    score_summary = {
        "auto_score": 0,
        "auto_total": 15,
        "details": {}
    }
    
    # Exercise 2 Check
    ex2 = paper["exercises"][1]
    ex2_correct = 0
    ex2_details = []
    for q in ex2["questions"]:
        qid = q["id"]
        user_ans = student_responses.get(f"ex2_{qid}", "").strip().upper()
        is_right = (user_ans == q["correct"])
        if is_right:
            ex2_correct += 1
        ex2_details.append({
            "qid": qid,
            "statement": q["statement"],
            "user_ans": user_ans,
            "correct_ans": q["correct"],
            "is_correct": is_right,
            "explanation": q.get("explanation", "")
        })
    score_summary["details"]["ex2"] = {
        "score": ex2_correct,
        "total": 9,
        "questions": ex2_details
    }
    
    # Exercise 4 Check
    ex4 = paper["exercises"][3]
    ex4_correct = 0
    ex4_details = []
    for q in ex4["questions"]:
        qnum = q["q_num"]
        user_ans = student_responses.get(f"ex4_q{qnum}", "").strip().upper()
        is_right = (user_ans == q["correct"])
        if is_right:
            ex4_correct += 1
        ex4_details.append({
            "q_num": qnum,
            "question": q["question"],
            "user_ans": user_ans,
            "correct_ans": q["correct"],
            "is_correct": is_right,
            "explanation": q.get("explanation", "")
        })
    score_summary["details"]["ex4"] = {
        "score": ex4_correct,
        "total": 6,
        "questions": ex4_details
    }
    
    score_summary["auto_score"] = ex2_correct + ex4_correct
    return score_summary
