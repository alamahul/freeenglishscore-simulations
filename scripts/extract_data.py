import json
import re
import time
from pathlib import Path
from urllib.parse import unquote_plus

import requests
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[2]
ES_PDF = ROOT / "EnglishScore-practice-questions.pdf"
PRAK_PDF = ROOT / "Praktikum-Bahasa-Inggris.pdf"
APP_DIR = ROOT / "study-app"
OUT_JSON = APP_DIR / "src" / "data" / "englishscore_questions.json"
AUDIO_DIR = APP_DIR / "public" / "audio"
SLIDES_DIR = APP_DIR / "public" / "slides"


def normalize_ws(text: str) -> str:
    text = text.replace("\u2019", "'").replace("\u2018", "'")
    text = text.replace("\u201c", '"').replace("\u201d", '"')
    text = re.sub(r"[ \t]+", " ", text)
    return text.strip()


def normalize_blanks(text: str) -> str:
    # Collapse PDF underscore blanks "_ _ _ _ _ _ _ _" into clean "_____"
    text = re.sub(r"(?:_\s*){3,}", "_____", text)
    text = re.sub(r"([A-Za-z0-9])_____", r"\1 _____", text)
    text = re.sub(r"_____([A-Za-z0-9])", r"_____ \1", text)
    text = re.sub(r"\s+([?.!,;:])", r"\1", text)
    text = re.sub(r" {2,}", " ", text)
    return text.strip()


def normalize_compare(text: str) -> str:
    t = normalize_ws(text).lower()
    t = re.sub(r"[^a-z0-9']+", " ", t)
    return re.sub(r"\s+", " ", t).strip()


def get_sorted_chunks(page):
    chunks = []

    def visitor(text, cm, tm, fontDict, fontSize):
        if text and text.strip():
            y = round(-tm[5], 1)
            x = round(tm[4], 1)
            chunks.append((y, x, len(chunks), text))

    page.extract_text(visitor_text=visitor)
    body = []
    for c in chunks:
        y, x, _, txt = c
        t = txt.strip()
        # Exclude bottom page numbers (y > -90)
        if y > -90:
            continue
        # Exclude top running section banners at y < -2000
        if y < -2000 and (
            t in {"A2", "B1", "B2", "C1"}
            or "practice questions" in t.lower()
            or t in {
                "Transcript",
                "– Complete the text",
                "– Put the sentences in the correct order",
                "– Choose the best heading",
                "– Answer the question",
                "Grammar answers",
                "Vocabulary answers",
                "Reading answers",
                "Listening answers",
            }
        ):
            continue
        body.append(c)
    body.sort(key=lambda c: (c[0], c[1], c[2]))
    return body


def group_lines(chunks, y_tol=5.0):
    if not chunks:
        return []
    lines = []
    cur_y = chunks[0][0]
    cur = [chunks[0]]
    for c in chunks[1:]:
        if abs(c[0] - cur_y) <= y_tol:
            cur.append(c)
        else:
            lines.append(cur)
            cur_y = c[0]
            cur = [c]
    lines.append(cur)
    return lines


def join_line(line_chunks):
    parts = [c[3].replace("\n", " ") for c in line_chunks]
    joined = "".join(parts)
    return re.sub(r"\s+", " ", joined).strip()


def segment_items_by_number(reader: PdfReader, page_start: int, page_end: int):
    """Segment pages (1-indexed inclusive) into numbered items by left-margin question index."""
    items = []
    cur = None
    for p in range(page_start, page_end + 1):
        chunks = get_sorted_chunks(reader.pages[p - 1])
        lines = group_lines(chunks)
        for line in lines:
            # Check if line has a number marker at x < 70
            num_chunks = [c for c in line if c[1] < 70 and c[3].strip().isdigit()]
            if num_chunks:
                qnum = int(num_chunks[0][3].strip())
                rest = [c for c in line if c not in num_chunks]
                if cur is not None:
                    items.append(cur)
                cur = {"num": qnum, "page": p, "lines": []}
                if rest:
                    cur["lines"].append((rest[0][0], rest))
            else:
                if cur is not None:
                    cur["lines"].append((line[0][0], line))
    if cur is not None:
        items.append(cur)
    return items


def parse_answers(reader: PdfReader, page_start: int, page_end: int):
    """Parse answer key pages into {(level): {num: {'key': ..., 'text': ...}}}."""
    answers = {}
    cur_level = None
    for p in range(page_start, page_end + 1):
        chunks = get_sorted_chunks(reader.pages[p - 1])
        lines = group_lines(chunks, y_tol=6.0)
        pending_num = None
        for line in lines:
            full = join_line(line)
            m = re.search(r"Section:\s*(A2|B1|B2|C1)", full)
            if m:
                cur_level = m.group(1)
                answers.setdefault(cur_level, {})
                continue
            if cur_level is None:
                continue
            num_part = [c for c in line if c[1] < 100 and re.match(r"^\d+\s*\.?$", c[3].strip())]
            key_part = [c for c in line if 150 <= c[1] < 240]
            txt_part = [c for c in line if c[1] >= 240]
            if num_part:
                num = int(re.sub(r"\D", "", num_part[0][3]))
                key = join_line(key_part)
                ans_txt = join_line(txt_part)
                answers[cur_level][num] = {"key": key, "text": ans_txt}
                pending_num = num
            elif pending_num is not None and txt_part and not key_part:
                # Continuation line of long answer text (e.g. Reading B2/C1)
                prev = answers[cur_level][pending_num]["text"]
                answers[cur_level][pending_num]["text"] = (prev + " " + join_line(txt_part)).strip()
    return answers


def parse_gv_section(reader: PdfReader, page_start: int, page_end: int, skill: str, level: str):
    raw_items = segment_items_by_number(reader, page_start, page_end)
    parsed = []
    for item in raw_items:
        lines = item["lines"]
        title = join_line(lines[0][1])
        prompt_idx = None
        for idx, (_, lchunks) in enumerate(lines):
            txt = join_line(lchunks)
            if txt.startswith("Choose the correct"):
                prompt_idx = idx
                break
        if prompt_idx is None:
            raise ValueError(f"Prompt not found for {skill} {level} #{item['num']}")

        # Dialogue bubbles before prompt: group lines separated by large y-gap (> 95 units) into speaker turns
        body_lines = lines[1:prompt_idx]
        turns = []
        if body_lines:
            cur_turn = [join_line(body_lines[0][1])]
            prev_y = body_lines[0][0]
            for y, lchunks in body_lines[1:]:
                if abs(y - prev_y) > 95:
                    turns.append(normalize_blanks(" ".join(cur_turn)))
                    cur_turn = [join_line(lchunks)]
                else:
                    cur_turn.append(join_line(lchunks))
                prev_y = y
            turns.append(normalize_blanks(" ".join(cur_turn)))

        # Options start after "conversation."
        opt_start = prompt_idx + 1
        while opt_start < len(lines) and "conversation" in join_line(lines[opt_start][1]).lower():
            opt_start += 1
        options = {}
        cur_opt = None
        for _, lchunks in lines[opt_start:]:
            txt = join_line(lchunks)
            m = re.match(r"^([ABC])\.\s*(.*)$", txt)
            if m:
                cur_opt = m.group(1)
                options[cur_opt] = m.group(2).strip()
            elif cur_opt:
                options[cur_opt] = (options[cur_opt] + " " + txt).strip()

        parsed.append({
            "id": f"es-{skill}-{level.lower()}-{item['num']:02d}",
            "source": "EnglishScore Official Practice",
            "skill": skill,
            "taskType": "gv-dialogue",
            "level": level,
            "num": item["num"],
            "page": item["page"],
            "title": normalize_ws(title),
            "instruction": "Choose the correct word to complete the conversation.",
            "turns": turns,
            "options": options,
        })
    return parsed


def parse_reading_a2(reader: PdfReader, page_start: int, page_end: int):
    raw_items = segment_items_by_number(reader, page_start, page_end)
    parsed = []
    for item in raw_items:
        lines = item["lines"]
        title = join_line(lines[0][1])
        opt_idx = next(
            idx for idx, (_, lc) in enumerate(lines)
            if re.match(r"^A\.\s*", join_line(lc))
        )
        # "Choose the best words to complete the text." can appear before or after passage
        passage_lines = []
        instruction = "Choose the best words to complete the text."
        for _, lc in lines[1:opt_idx]:
            txt = join_line(lc)
            if txt.startswith("Choose the best words"):
                instruction = txt
                continue
            passage_lines.append(txt)
        passage = normalize_blanks(" ".join(passage_lines))

        options = {}
        cur_opt = None
        for _, lc in lines[opt_idx:]:
            txt = join_line(lc)
            m = re.match(r"^([ABC])\.\s*(.*)$", txt)
            if m:
                cur_opt = m.group(1)
                options[cur_opt] = m.group(2).strip()
            elif cur_opt:
                options[cur_opt] = (options[cur_opt] + " " + txt).strip()

        parsed.append({
            "id": f"es-reading-a2-{item['num']:02d}",
            "source": "EnglishScore Official Practice",
            "skill": "reading",
            "taskType": "complete-text",
            "level": "A2",
            "num": item["num"],
            "page": item["page"],
            "title": normalize_ws(title),
            "instruction": instruction,
            "passage": passage,
            "options": options,
        })
    return parsed


def parse_reading_b1(reader: PdfReader, page_start: int, page_end: int):
    raw_items = segment_items_by_number(reader, page_start, page_end)
    parsed = []
    for item in raw_items:
        lines = item["lines"]
        title = join_line(lines[0][1])
        opt_idx = next(
            idx for idx, (_, lc) in enumerate(lines)
            if re.match(r"^A\.\s*", join_line(lc))
        )
        lead_lines = []
        for _, lc in lines[1:opt_idx]:
            txt = join_line(lc)
            if txt.startswith("Put the sentences in the correct order") or txt == "complete the text.":
                continue
            lead_lines.append(txt)

        options = {}
        cur_opt = None
        for _, lc in lines[opt_idx:]:
            txt = join_line(lc)
            m = re.match(r"^([ABC])\.\s*(.*)$", txt)
            if m:
                cur_opt = m.group(1)
                options[cur_opt] = m.group(2).strip()
            elif cur_opt:
                options[cur_opt] = (options[cur_opt] + " " + txt).strip()

        parsed.append({
            "id": f"es-reading-b1-{item['num']:02d}",
            "source": "EnglishScore Official Practice",
            "skill": "reading",
            "taskType": "sentence-order",
            "level": "B1",
            "num": item["num"],
            "page": item["page"],
            "title": normalize_ws(title),
            "instruction": "Put the sentences in the correct order to complete the text.",
            "openingSentence": normalize_ws(" ".join(lead_lines)),
            "sentences": options,
        })
    return parsed


def parse_reading_b2(reader: PdfReader, page_start: int, page_end: int):
    raw_items = segment_items_by_number(reader, page_start, page_end)
    parsed = []
    for item in raw_items:
        lines = item["lines"]
        prompt_idx = next(
            idx for idx, (_, lc) in enumerate(lines)
            if join_line(lc).startswith("Choose the best heading")
        )
        passage_lines = []
        for _, lc in lines[:prompt_idx]:
            txt = join_line(lc)
            if re.fullmatch(r"[_\s]+", txt):
                continue
            passage_lines.append(txt)

        options = {}
        cur_opt = None
        for _, lc in lines[prompt_idx + 1:]:
            txt = join_line(lc)
            m = re.match(r"^([ABC])\.\s*(.*)$", txt)
            if m:
                cur_opt = m.group(1)
                options[cur_opt] = m.group(2).strip()
            elif cur_opt:
                options[cur_opt] = (options[cur_opt] + " " + txt).strip()

        parsed.append({
            "id": f"es-reading-b2-{item['num']:02d}",
            "source": "EnglishScore Official Practice",
            "skill": "reading",
            "taskType": "choose-heading",
            "level": "B2",
            "num": item["num"],
            "page": item["page"],
            "title": f"Heading Passage {item['num']}",
            "instruction": "Choose the best heading for the text.",
            "passage": normalize_ws(" ".join(passage_lines)),
            "options": options,
        })
    return parsed


def parse_reading_c1(reader: PdfReader, page_start: int, page_end: int):
    raw_items = segment_items_by_number(reader, page_start, page_end)
    parsed = []
    for item in raw_items:
        lines = item["lines"]
        title = join_line(lines[0][1])
        opt_idx = next(
            idx for idx, (_, lc) in enumerate(lines)
            if re.match(r"^A\.\s*", join_line(lc))
        )
        # Question line sits immediately above Option A with a larger y-gap (~100 units) from passage
        pre_opt = lines[1:opt_idx]
        q_start = len(pre_opt) - 1
        while q_start > 0 and abs(pre_opt[q_start][0] - pre_opt[q_start - 1][0]) < 80:
            q_start -= 1
        passage_lines = [join_line(lc) for _, lc in pre_opt[:q_start]]
        question_lines = [join_line(lc) for _, lc in pre_opt[q_start:]]

        options = {}
        cur_opt = None
        for _, lc in lines[opt_idx:]:
            txt = join_line(lc)
            m = re.match(r"^([ABC])\.\s*(.*)$", txt)
            if m:
                cur_opt = m.group(1)
                options[cur_opt] = m.group(2).strip()
            elif cur_opt:
                options[cur_opt] = (options[cur_opt] + " " + txt).strip()

        parsed.append({
            "id": f"es-reading-c1-{item['num']:02d}",
            "source": "EnglishScore Official Practice",
            "skill": "reading",
            "taskType": "comprehension",
            "level": "C1",
            "num": item["num"],
            "page": item["page"],
            "title": normalize_ws(title),
            "instruction": "Read the text and answer the question.",
            "passage": normalize_ws(" ".join(passage_lines)),
            "question": normalize_ws(" ".join(question_lines)),
            "options": options,
        })
    return parsed


def get_page_mp3_uris(page):
    uris = []
    for annot_ref in page.get("/Annots") or []:
        obj = annot_ref.get_object()
        uri = obj.get("/A", {}).get("/URI")
        if uri and ".mp3" in uri:
            rect = obj.get("/Rect")
            y_top = float(rect[3]) if rect else 0.0
            uris.append((-y_top, uri))
    uris.sort()
    return [u for _, u in uris]


def parse_listening_section(reader: PdfReader, q_start: int, q_end: int, t_start: int, t_end: int, level: str):
    raw_items = segment_items_by_number(reader, q_start, q_end)
    # Collect URIs page-by-page matching item pages
    page_uris = {p: get_page_mp3_uris(reader.pages[p - 1]) for p in range(q_start, q_end + 1)}
    page_uri_idx = {p: 0 for p in range(q_start, q_end + 1)}

    raw_transcripts = segment_items_by_number(reader, t_start, t_end)
    transcript_map = {}
    for tr in raw_transcripts:
        turns = []
        for _, lc in tr["lines"]:
            txt = join_line(lc)
            if re.match(r"^(Male|Female|Speaker\s*\d*|Man|Woman|Narrator|Presenter|Interviewer)\s*:", txt, re.I):
                turns.append(normalize_ws(txt))
            elif turns:
                turns[-1] = normalize_ws(turns[-1] + " " + txt)
            else:
                turns.append(normalize_ws(txt))
        transcript_map[tr["num"]] = turns

    parsed = []
    for item in raw_items:
        p = item["page"]
        uri_list = page_uris[p]
        idx_on_page = page_uri_idx[p]
        mp3_url = uri_list[idx_on_page] if idx_on_page < len(uri_list) else ""
        page_uri_idx[p] += 1

        lines = item["lines"]
        title = join_line(lines[0][1])
        opt_idx = next(
            idx for idx, (_, lc) in enumerate(lines)
            if re.match(r"^A\.\s*", join_line(lc))
        )
        question_lines = []
        for _, lc in lines[1:opt_idx]:
            txt = join_line(lc)
            if txt == "Listen to the audio" or txt.startswith("https://") or txt.startswith("com/"):
                continue
            question_lines.append(txt)

        options = {}
        cur_opt = None
        for _, lc in lines[opt_idx:]:
            txt = join_line(lc)
            m = re.match(r"^([ABC])\.\s*(.*)$", txt)
            if m:
                cur_opt = m.group(1)
                options[cur_opt] = m.group(2).strip()
            elif cur_opt:
                options[cur_opt] = (options[cur_opt] + " " + txt).strip()

        raw_name = mp3_url.rsplit("/", 1)[-1] if mp3_url else f"{item['num']}_L_{level}.mp3"
        local_name = re.sub(r"[^A-Za-z0-9._-]+", "_", unquote_plus(raw_name))

        parsed.append({
            "id": f"es-listening-{level.lower()}-{item['num']:02d}",
            "source": "EnglishScore Official Practice",
            "skill": "listening",
            "taskType": "listening-mcq",
            "level": level,
            "num": item["num"],
            "page": item["page"],
            "title": normalize_ws(title),
            "instruction": "Listen to the audio and answer the question.",
            "question": normalize_ws(" ".join(question_lines)),
            "options": options,
            "audioUrl": mp3_url,
            "localAudio": f"/audio/{local_name}",
            "audioFile": local_name,
            "transcript": transcript_map.get(item["num"], []),
        })
    return parsed


def download_audio(questions):
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    listening = [q for q in questions if q["skill"] == "listening"]
    ok = 0
    failed = []
    for q in listening:
        dest = AUDIO_DIR / q["audioFile"]
        if dest.exists() and dest.stat().st_size > 1000:
            ok += 1
            continue
        url = q["audioUrl"]
        success = False
        for attempt in range(3):
            try:
                resp = requests.get(url, timeout=20)
                if resp.status_code == 200 and len(resp.content) > 1000:
                    dest.write_bytes(resp.content)
                    ok += 1
                    success = True
                    break
            except Exception as exc:
                last_err = str(exc)
            time.sleep(0.5 * (attempt + 1))
        if not success:
            failed.append((q["id"], url, locals().get("last_err", "HTTP error")))
    return ok, failed


def main():
    reader = PdfReader(str(ES_PDF))

    grammar_ans = parse_answers(reader, 57, 60)
    vocab_ans = parse_answers(reader, 61, 64)
    reading_ans = parse_answers(reader, 112, 115)
    listening_ans = parse_answers(reader, 172, 175)

    questions = []

    gv_specs = [
        ("grammar", "A2", 7, 12, grammar_ans),
        ("grammar", "B1", 13, 18, grammar_ans),
        ("grammar", "B2", 19, 24, grammar_ans),
        ("grammar", "C1", 25, 31, grammar_ans),
        ("vocabulary", "A2", 32, 37, vocab_ans),
        ("vocabulary", "B1", 38, 43, vocab_ans),
        ("vocabulary", "B2", 44, 49, vocab_ans),
        ("vocabulary", "C1", 50, 56, vocab_ans),
    ]
    for skill, lvl, p1, p2, ans_map in gv_specs:
        items = parse_gv_section(reader, p1, p2, skill, lvl)
        for q in items:
            ans = ans_map[lvl][q["num"]]
            q["correctKey"] = ans["key"]
            q["answerText"] = normalize_ws(ans["text"])
            assert normalize_compare(q["options"][ans["key"]]) == normalize_compare(ans["text"]), (
                f"Mismatch {q['id']}: opt={q['options'][ans['key']]} vs ans={ans['text']}"
            )
        questions.extend(items)

    # Reading
    r_a2 = parse_reading_a2(reader, 68, 74)
    for q in r_a2:
        ans = reading_ans["A2"][q["num"]]
        q["correctKey"] = ans["key"]
        q["answerText"] = normalize_ws(ans["text"])
        assert normalize_compare(q["options"][ans["key"]]) == normalize_compare(ans["text"]), (
            f"Mismatch {q['id']}: opt={q['options'][ans['key']]} vs ans={ans['text']}"
        )
    questions.extend(r_a2)

    r_b1 = parse_reading_b1(reader, 76, 84)
    for q in r_b1:
        ans = reading_ans["B1"][q["num"]]
        assert set(ans["key"]) == {"A", "B", "C"} and len(ans["key"]) == 3, f"Bad B1 key {q['id']}: {ans}"
        q["correctKey"] = ans["key"]
    questions.extend(r_b1)

    r_b2 = parse_reading_b2(reader, 86, 98)
    for q in r_b2:
        ans = reading_ans["B2"][q["num"]]
        q["correctKey"] = ans["key"]
        q["answerText"] = normalize_ws(ans["text"])
        assert normalize_compare(q["options"][ans["key"]]) == normalize_compare(ans["text"]), (
            f"Mismatch {q['id']}: opt={q['options'][ans['key']]} vs ans={ans['text']}"
        )
    questions.extend(r_b2)

    r_c1 = parse_reading_c1(reader, 100, 111)
    for q in r_c1:
        ans = reading_ans["C1"][q["num"]]
        q["correctKey"] = ans["key"]
        q["answerText"] = normalize_ws(ans["text"])
        assert normalize_compare(q["options"][ans["key"]]) == normalize_compare(ans["text"]), (
            f"Mismatch {q['id']}: opt={q['options'][ans['key']]} vs ans={ans['text']}"
        )
    questions.extend(r_c1)

    # Listening
    l_specs = [
        ("A2", 118, 122, 123, 127),
        ("B1", 128, 132, 133, 139),
        ("B2", 140, 144, 145, 152),
        ("C1", 153, 158, 159, 171),
    ]
    for lvl, q1, q2, t1, t2 in l_specs:
        items = parse_listening_section(reader, q1, q2, t1, t2, lvl)
        for q in items:
            ans = listening_ans[lvl][q["num"]]
            q["correctKey"] = ans["key"]
            q["answerText"] = normalize_ws(ans["text"])
            assert q["audioUrl"].endswith(".mp3"), f"Missing MP3 URL on {q['id']}"
            assert len(q["transcript"]) > 0, f"Empty transcript on {q['id']}"
            assert normalize_compare(q["options"][ans["key"]]) == normalize_compare(ans["text"]), (
                f"Mismatch {q['id']}: opt={q['options'][ans['key']]} vs ans={ans['text']}"
            )
        questions.extend(items)

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(questions, indent=2, ensure_ascii=False), encoding="utf-8")

    # Summary counts
    counts = {}
    for q in questions:
        k = f"{q['skill']}:{q['level']}"
        counts[k] = counts.get(k, 0) + 1
    print(f"Extracted total questions: {len(questions)}")
    print("Breakdown:", counts)

    ok_audio, failed_audio = download_audio(questions)
    print(f"Audio downloaded/verified: {ok_audio}/50")
    if failed_audio:
        print("Failed downloads:", failed_audio)


if __name__ == "__main__":
    main()
