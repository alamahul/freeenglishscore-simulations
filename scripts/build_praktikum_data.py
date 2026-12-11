import json
from pathlib import Path

APP_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = APP_DIR / "src" / "data"


def build_strategies():
    return {
        "campusTarget": {
            "course": "Praktikum Bahasa Inggris",
            "lecturer": "Reski Ramadhani, S.Pd., M.Hum.",
            "meetings": 14,
            "minAttendancePercent": 75,
            "gradingWeights": [
                {"label": "Attendance", "percent": 10},
                {"label": "Tasks", "percent": 20},
                {"label": "Middle Exam (UTS)", "percent": 35},
                {"label": "Final Exam (UAS)", "percent": 35},
            ],
            "certificationRule": {
                "targetScore": 260,
                "targetCefr": "A2",
                "maxAttempts": 4,
                "requirement": "Wajib sertifikasi EnglishScore pasca-UAS sebagai syarat sidang akhir.",
                "fallback": "Jika belum mencapai A2-260 dalam 4 kesempatan, wajib mengikuti short-course dan Ujian ETP LP2B-MBKM ITG dengan skor minimal 400.",
            },
        },
        "testMechanics": {
            "totalDurationMinutes": 40,
            "scaleMin": 0,
            "scaleMax": 599,
            "cefrBands": [
                {"cefr": "Below A2", "range": "0-199", "min": 0, "max": 199},
                {"cefr": "A2", "range": "200-299", "min": 200, "max": 299},
                {"cefr": "B1", "range": "300-399", "min": 300, "max": 399},
                {"cefr": "B2", "range": "400-499", "min": 400, "max": 499},
                {"cefr": "C1", "range": "500-599", "min": 500, "max": 599},
            ],
            "sections": [
                {
                    "name": "Grammar & Vocabulary",
                    "part": 1,
                    "realQuestions": 48,
                    "breakdown": "8 A2 + 16 B1 + 16 B2 + 8 C1",
                    "recommendedMinutes": 15,
                    "notes": "Menentukan jalur adaptif Reading & Listening serta membatasi skor total maksimum.",
                },
                {
                    "name": "Reading",
                    "part": 2,
                    "realQuestions": 12,
                    "breakdown": "6 item/level pada jalur yang sesuai (A2-C1)",
                    "recommendedMinutes": 25,
                    "notes": "4 tipe tugas: Complete the text (A2), Sentence ordering (B1), Choose heading (B2), Comprehension (C1).",
                },
                {
                    "name": "Listening",
                    "part": 3,
                    "realQuestions": 12,
                    "breakdown": "6 item/level pada jalur yang sesuai (A2-C1)",
                    "recommendedMinutes": 20,
                    "notes": "Audio berkecepatan 150-190 wpm dan maksimal diputar 2 kali per soal.",
                },
            ],
            "adaptiveRules": [
                {"gvScore": "< 150", "pathway": "Lowest / Early stop", "maxTotalScore": 350},
                {"gvScore": "150 - 249", "pathway": "Breakthrough+ (A2/B1)", "maxTotalScore": 450},
                {"gvScore": "250 - 349", "pathway": "Threshold+ (B1/B2)", "maxTotalScore": 599},
                {"gvScore": ">= 350", "pathway": "Vantage+ (B2/C1)", "maxTotalScore": 599},
            ],
        },
        "modules": [
            {
                "id": "reading-a2-mcq",
                "skill": "reading",
                "level": "A2",
                "title": "MCQ: Complete the Text (A2)",
                "source": "Praktikum Bahasa Inggris (Hal. 14)",
                "summary": "Mengisi kalimat rumpang pada teks pendek dengan mencocokkan makna konteks dan hubungan logis.",
                "points": [
                    {
                        "heading": "Read the whole sentence carefully",
                        "detail": "Jangan hanya fokus pada bagian kosong; baca kata sebelum dan sesudah rumpang.",
                    },
                    {
                        "heading": "Predict before looking at the options",
                        "detail": "Tebak jenis ide atau kata yang masuk akal secara logis sebelum membaca pilihan A/B/C.",
                    },
                    {
                        "heading": "Use context clues",
                        "detail": "Cari kata kunci yang memberi petunjuk aktivitas, perasaan, atau alasan.",
                    },
                    {
                        "heading": "Check meaning, not just grammar",
                        "detail": "Semua opsi bisa saja benar secara grammar, tetapi hanya satu yang cocok dengan konteks kalimat.",
                    },
                    {
                        "heading": "Stay alert for logical connections",
                        "detail": "Perhatikan penghubung sebab-akibat (because, so), pertentangan (but, however), atau penambahan (also, and).",
                    },
                ],
            },
            {
                "id": "reading-b1-order",
                "skill": "reading",
                "level": "B1",
                "title": "Sentence Rearrangement (B1)",
                "source": "Praktikum Bahasa Inggris (Hal. 27-29)",
                "summary": "Menyusun 3 kalimat A, B, C setelah kalimat pembuka menjadi paragraf yang runtut.",
                "points": [
                    {
                        "heading": "Look for the Opening Sentence",
                        "detail": "Cari kalimat yang memperkenalkan topik (tempat, orang, atau aktivitas). Kalimat yang diawali But, So, This, Therefore jarang berada di posisi pertama.",
                    },
                    {
                        "heading": "Use Connectors as Clues",
                        "detail": "Gunakan kata sambung (but, so, because, although, however, therefore, then, finally) sesuai fungsinya.",
                    },
                    {
                        "heading": "Pay attention to Reference",
                        "detail": "Perhatikan kata ganti (he, she, it, they) dan demonstrativa (this, that, these, those); cari kalimat yang tidak bisa berdiri sendiri tanpa kalimat sebelumnya.",
                    },
                    {
                        "heading": "Check Chronological Order & Elimination",
                        "detail": "Cek urutan waktu (First, Then, After that, Finally), eliminasi kalimat yang tidak mungkin di awal, lalu baca ulang paragraf utuh.",
                    },
                ],
            },
            {
                "id": "reading-discourse-markers",
                "skill": "reading",
                "level": "B1",
                "title": "Discourse Markers & Connectors",
                "source": "Praktikum Bahasa Inggris (Hal. 30-36)",
                "summary": "7 kelompok penanda wacana untuk menebak arah argumen dan hubungan antarkalimat.",
                "categories": [
                    {
                        "name": "Adding Information",
                        "markers": ["and", "also", "too", "moreover", "in addition", "furthermore", "besides"],
                        "function": "Menambah detail atau memperluas ide.",
                        "example": "The park is beautiful and very clean.",
                    },
                    {
                        "name": "Contrast / Opposition",
                        "markers": ["but", "however", "although", "though", "yet", "whereas", "on the other hand", "nevertheless"],
                        "function": "Menunjukkan perbedaan atau gagasan yang berlawanan.",
                        "example": "I like shopping, but I prefer going to a real store.",
                    },
                    {
                        "name": "Cause and Effect",
                        "markers": ["because", "since", "as", "so", "therefore", "thus", "that's why", "consequently", "as a result"],
                        "function": "Menghubungkan sebab dan akibat.",
                        "example": "He was tired because he didn't sleep well.",
                    },
                    {
                        "name": "Sequence / Order",
                        "markers": ["first", "next", "then", "after that", "finally", "in the end", "at last"],
                        "function": "Menunjukkan urutan waktu atau tahapan proses.",
                        "example": "First, we visited the museum, then we went shopping.",
                    },
                    {
                        "name": "Example / Illustration",
                        "markers": ["for example", "for instance", "such as", "like", "in particular"],
                        "function": "Memperjelas ide dengan contoh konkret.",
                        "example": "Many fruits are rich in vitamin C, such as oranges and kiwis.",
                    },
                    {
                        "name": "Comparison / Similarity",
                        "markers": ["similarly", "likewise", "in the same way"],
                        "function": "Membandingkan dua hal yang serupa.",
                        "example": "She enjoys reading; likewise, her brother loves books.",
                    },
                    {
                        "name": "Conclusion / Summary",
                        "markers": ["in conclusion", "to sum up", "in short", "therefore", "as a result"],
                        "function": "Menutup atau menyimpulkan rangkaian ide.",
                        "example": "The project was successful. As a result, we got more funding.",
                    },
                ],
                "annotatedPassage": {
                    "title": "The Future of Work",
                    "text": "In recent years, technology has changed the way people work. [For example], many companies now allow employees to work from home using online platforms. This has given workers more flexibility. [However], it has also created challenges, especially for those who struggle with self-discipline. [On the one hand], working remotely can save time and money, since people don't have to travel to the office. [On the other hand], it can sometimes make employees feel isolated from their colleagues. [Therefore], managers need to find ways to keep their teams connected. [In addition], technology such as artificial intelligence is starting to take over repetitive tasks. [As a result], workers will need to focus more on creative and problem-solving skills. [Similarly], communication and teamwork are becoming even more important. [Nevertheless], history shows that while some jobs disappear, new ones are usually created. [For instance], the rise of the internet produced jobs in web design, digital marketing, and software development. [In conclusion], the future of work will look very different from today. [To sum up], people who can adapt to new technologies and develop strong interpersonal skills will be the most successful.",
                },
            },
            {
                "id": "reading-referencing-theme",
                "skill": "reading",
                "level": "B1",
                "title": "Referencing, Paragraph Structure & Theme-Rheme",
                "source": "Praktikum Bahasa Inggris (Hal. 39-46)",
                "summary": "Cara melacak rujukan kata ganti, struktur paragraf umum EnglishScore, dan alur Theme-Rheme.",
                "points": [
                    {
                        "heading": "4 Jenis Referencing",
                        "detail": "Pronoun (he, she, it, they, one), Demonstrative (this, that, these, those), Comparative (such, same, more, other, different, better, else), dan Substitution/Ellipsis (one/ones, do, so).",
                    },
                    {
                        "heading": "4 Pola Paragraph Structure",
                        "detail": "1) Topic Sentence -> Supporting Detail -> Closing/Result (paling sering di EnglishScore), 2) General Statement -> Example -> Comment, 3) Problem -> Explanation -> Solution, 4) Chronological (First, Then, Finally).",
                    },
                    {
                        "heading": "Theme-Rheme: Constant & Linear",
                        "detail": "Constant Theme mengulang topik awal yang sama di tiap kalimat. Linear Theme menjadikan Rheme (informasi baru) di kalimat 1 sebagai Theme (awal kalimat) di kalimat 2.",
                    },
                    {
                        "heading": "Theme-Rheme: Split & Derived",
                        "detail": "Split Theme memecah satu topik besar menjadi dua sub-poin berurutan (First advantage... Second advantage...). Derived Theme memakai beberapa subjek berbeda di bawah satu payung topik utama.",
                    },
                ],
            },
            {
                "id": "reading-b2-headings",
                "skill": "reading",
                "level": "B2",
                "title": "Choose the Headings & Main Idea (B2)",
                "source": "Praktikum Bahasa Inggris (Hal. 66-71)",
                "summary": "Membedakan Topic, Topic Sentence, dan Main Idea untuk memilih heading yang merangkum seluruh teks.",
                "points": [
                    {
                        "heading": "Skim for the gist first",
                        "detail": "Baca cepat untuk menangkap ide utama keseluruhan teks; jangan terjebak satu detail di tengah paragraf.",
                    },
                    {
                        "heading": "Focus on Topic Sentence & Conclusion",
                        "detail": "Gabungkan kalimat awal (topik) dengan kalimat akhir (pesan utama atau solusi) untuk menentukan heading.",
                    },
                    {
                        "heading": "Check for distractors",
                        "detail": "Waspadai pengecoh yang Too Specific (hanya membahas 1 contoh kecil) atau Too General (judul benar tapi terlalu luas).",
                    },
                    {
                        "heading": "Topic vs Topic Sentence vs Main Idea",
                        "detail": "Topic = subjek singkat (1 kata/frasa). Topic Sentence = kalimat nyata di paragraf. Main Idea = kalimat ide payung yang merangkum seluruh detail paragraf (sering diparafrase).",
                    },
                ],
            },
            {
                "id": "reading-c1-specific",
                "skill": "reading",
                "level": "C1",
                "title": "Answering Specific Questions (C1)",
                "source": "Praktikum Bahasa Inggris (Hal. 101)",
                "summary": "Teknik membaca soal dulu, memindai sinonim/parafrase, dan menemukan bukti di supporting sentence.",
                "points": [
                    {
                        "heading": "Read the questions first",
                        "detail": "Kenali fokus wh-question (who, what, when, why, how, where) sebelum membaca seluruh teks panjang.",
                    },
                    {
                        "heading": "Underline keywords & scan for paraphrases",
                        "detail": "Jawaban jarang memakai kata yang persis sama dengan teks. Contoh: 'enough proof of harm' = 'more evidence points to the risks'.",
                    },
                    {
                        "heading": "Check supporting sentences",
                        "detail": "Jawaban detail umumnya terletak pada supporting sentence di tengah paragraf.",
                    },
                ],
            },
            {
                "id": "listening-a2-topics",
                "skill": "listening",
                "level": "A2",
                "title": "Strategi Listening & 7 Topik Utama A2",
                "source": "Praktikum Bahasa Inggris (Hal. 114, 118-120, 130-132)",
                "summary": "Teknik membaca opsi lebih dulu, menangkap konteks pembicara, serta topik dan frasa arah (Directions).",
                "points": [
                    {
                        "heading": "Read questions and options first",
                        "detail": "Kenali kata kunci yang dicari (waktu, alasan, tempat, sikap) sebelum audio dimulai.",
                    },
                    {
                        "heading": "Catch context clues quickly",
                        "detail": "Identifikasi siapa yang berbicara (customer-waiter, teacher-student), di mana lokasinya, dan apa tujuannya.",
                    },
                    {
                        "heading": "Focus on paraphrases, not exact words",
                        "detail": "Contoh: audio menyebut 'He missed the deadline', opsi benar tertulis 'He was late handing in the report.'",
                    },
                    {
                        "heading": "7 Topik A2 di Slide Perkuliahan",
                        "detail": "1) Personal & Social, 2) Shopping & Services, 3) Travel & Transport, 4) Health & Emergencies, 5) Work & Study, 6) Leisure & Culture, 7) Functional Listening (angka, tanggal, jam, harga, ekspresi sopan).",
                    },
                    {
                        "heading": "Frasa Kunci Directions",
                        "detail": "Go straight ahead, turn left/right, go past, cross the street, take the first/second left, opposite (berhadapan), next to/beside, between, at the corner of.",
                    },
                ],
            },
            {
                "id": "gv-quick-guide",
                "skill": "grammar",
                "level": "A2",
                "title": "Peta Materi Grammar & Vocabulary (Suplemen Mandiri)",
                "source": "Analisis 100 soal EnglishScore + Validity Report (Suplemen luar slide dosen)",
                "summary": "Slide Praktikum tidak memuat teori G&V, padahal Part 1 G&V mengunci jalur adaptif dan batas skor maksimal.",
                "points": [
                    {
                        "heading": "Mengapa G&V krusial untuk target A2-260",
                        "detail": "Menurut Validity Report, skor G&V <150 membatasi skor total maks 350 dan mengarahkan ke jalur rendah; G&V >=150 membuka jalur Breakthrough+ (A2/B1).",
                    },
                    {
                        "heading": "Pola Grammar yang paling sering muncul di bank 50 soal",
                        "detail": "Verb patterns (need + to-infinitive vs -ing), tense & aspect (present perfect + yet/already, conditionals), passive voice (are made), comparatives/superlatives, relative pronouns, dan modal verbs.",
                    },
                    {
                        "heading": "Pola Vocabulary yang paling sering muncul di bank 50 soal",
                        "detail": "Kolokasi alami (make/do, put in, meet a deadline), preposisi tetap, konjungsi/adverbial, serta nuansa makna dalam dialog kerja dan keseharian.",
                    },
                    {
                        "heading": "Cara cepat berlatih",
                        "detail": "Baca kedua giliran dialog penuh untuk menangkap nada (formal/informal), posisi subjek, dan petunjuk waktu sebelum memilih opsi A/B/C.",
                    },
                ],
            },
        ],
    }


def build_praktikum_drills():
    drills = []

    # 1. 10 custom A2 MCQ drills with verified lecturer explanations (S15-S24)
    a2_mcq = [
        ("A Busy Weekend", "I usually relax on Sundays, but this weekend I can't because I have to finish a project. I'll spend the whole day _____.", {"A": "sleeping late in the morning", "B": "working on my laptop at home", "C": "watching football with my friends"}, "B", "Cocok dengan konteks 'finish a project'."),
        ("At the Supermarket", "When I go to the supermarket, I always make a shopping list first. It helps me _____.", {"A": "remember everything I need to buy", "B": "drive to work faster in the morning", "C": "choose which clothes to wear to school"}, "A", "Shopping list = mengingat daftar barang yang dibeli."),
        ("The New Cafe", "There's a new café near my house. People like going there because they can _____.", {"A": "drink coffee and talk with friends", "B": "play football in the big park", "C": "buy clothes at low prices"}, "A", "Cafe = minum kopi dan bersosialisasi."),
        ("My Favorite Sport", "I enjoy swimming because it makes me feel relaxed. In the summer, I usually go to the pool to _____.", {"A": "read books quietly in the library", "B": "swim for an hour after school", "C": "eat lunch with my colleagues"}, "B", "Aktivitas yang cocok dengan kolam renang (pool)."),
        ("A Family Tradition", "Every Friday evening, my family eats together. It's the only time in the week when we can _____.", {"A": "share stories and enjoy a meal", "B": "practice English with our teacher", "C": "go running around the park"}, "A", "Makan malam keluarga = berbagi cerita dan menikmati hidangan."),
        ("Studying for Exams", "I usually drink coffee in the evening, _____ I can stay awake to study longer.", {"A": "because", "B": "so that", "C": "although"}, "B", "Frasa 'so that I can stay awake' menyatakan tujuan."),
        ("Preparing for a Test", "I have a big exam tomorrow, so tonight I'll be _____.", {"A": "playing video games with my friends", "B": "studying in my room until late", "C": "watching a movie at the cinema"}, "B", "Selaras dengan 'big exam tomorrow'."),
        ("Cooking Dinner", "My parents are coming home late, so I'm _____ for everyone.", {"A": "cooking pasta in the kitchen", "B": "sleeping in my bedroom", "C": "going shopping for new clothes"}, "A", "Sesuai dengan judul Cooking Dinner untuk semua orang."),
        ("Feeling Tired", "After running 10 kilometers this morning, I felt so tired that I just wanted to _____.", {"A": "lie down and rest on the sofa", "B": "go out dancing with my friends", "C": "eat chocolate ice cream at the café"}, "A", "Logis setelah 'felt so tired'."),
        ("A Rainy Day", "It was raining heavily outside, so we decided to _____.", {"A": "play board games at home", "B": "have a picnic in the park", "C": "go swimming at the beach"}, "A", "Masuk akal saat hujan deras di luar."),
    ]
    for i, (title, passage, opts, ans, exp) in enumerate(a2_mcq, 1):
        drills.append({
            "id": f"prak-reading-a2-{i:02d}",
            "source": "Slide Praktikum Dosen",
            "skill": "reading",
            "taskType": "complete-text",
            "level": "A2",
            "num": i,
            "page": 14 + (i + 1) // 2 * 2,
            "title": title,
            "instruction": "Choose the best words to complete the text.",
            "passage": passage,
            "options": opts,
            "correctKey": ans,
            "answerText": opts[ans],
            "answerSource": "verified_slide",
            "explanation": exp,
        })

    # 2. Additional A2/B1 MCQ from S53-S58 and S86-S89 (text-consistent answer noted)
    extra_mcq = [
        ("Social Media Influence", "Social media allows people to share opinions instantly, but it can also be dangerous when _____.", {"A": "information spreads without being checked for accuracy", "B": "users connect with friends from around the world", "C": "companies promote their products and services"}, "A", "verified_slide_pair", "Slide 53-54: menjelaskan sisi berbahaya media sosial."),
        ("Evening Walks", "Every evening, Tom takes his dog for a walk in the park. He enjoys the fresh air and listening to music. After the walk, _____.", {"A": "he feeds his dog and makes dinner", "B": "he goes swimming at the local pool", "C": "he visits his grandmother in another city"}, "A", "inferred_from_passage", "Rutinitas malam harian Tom bersama anjingnya."),
        ("Weekend Plans", "Sarah wanted to spend her weekend hiking in the mountains, but _____. So, she stayed at home and worked on her assignments instead.", {"A": "the weather forecast predicted heavy rain", "B": "she had already bought new hiking shoes", "C": "her friends also enjoy outdoor activities"}, "A", "inferred_from_passage", "Menjadi alasan logis mengapa Sarah batal mendaki dan tinggal di rumah."),
        ("Studying Abroad", "Many students dream of studying abroad because it allows them to learn about different cultures. However, some hesitate because _____.", {"A": "universities abroad have excellent reputations", "B": "they are afraid of living far from home", "C": "it helps them become more independent"}, "B", "inferred_from_passage", "Penghubung 'However, some hesitate' menuntut alasan keraguan."),
        ("Online Learning", "During the pandemic, most universities switched to online classes. This helped students continue their education, _____.", {"A": "so they could communicate with classmates easily", "B": "because digital platforms provided useful resources", "C": "but many missed the interaction of face-to-face learning"}, "C", "inferred_from_passage", "Memperkenalkan kontras kekurangan kelas daring setelah manfaatnya."),
        ("Holiday at the Beach", "Last summer, Daniel spent a week at the beach. He liked swimming and collecting shells. In the evenings, _____.", {"A": "he helped his uncle fix the roof", "B": "he studied hard for his final exams", "C": "he joined his friends for a barbecue"}, "C", "inferred_from_passage", "Aktivitas sore hari yang konsisten dengan suasana liburan pantai."),
        ("Busy at Work", "Laura has been staying late at the office all week. _____ She hopes to finish the report before Friday's deadline.", {"A": "She enjoys spending extra time with her colleagues.", "B": "She has been working on a very demanding project.", "C": "She already submitted the report last week."}, "B", "inferred_from_passage", "Menjelaskan sebab lembur dan selaras dengan target deadline Jumat."),
        ("Study Motivation", "Alex joined an online English course last month. _____ He tries to watch at least one lesson video every evening.", {"A": "He feels tired after work and usually skips the lessons.", "B": "He wants to improve his communication skills for work.", "C": "He already speaks English fluently and doesn't need practice."}, "B", "inferred_from_passage", "Menjelaskan motivasi mengikuti kursus tiap malam."),
        ("Flight Delay", "Our flight to Bangkok was delayed for two hours. _____ We spent the time having coffee and reading magazines at the gate.", {"A": "We didn't have to wait long before boarding.", "B": "The airline gave us free drinks as an apology.", "C": "We arrived at the airport exactly on time."}, "B", "inferred_from_passage", "Konsisten dengan kondisi delay dua jam di gate."),
        ("Group Project", "Our group presentation went very well yesterday. _____ Everyone contributed and worked hard to prepare the slides.", {"A": "We were nervous because we didn't practice at all.", "B": "The teacher said it was one of the best presentations.", "C": "The projector stopped working during our talk."}, "B", "inferred_from_passage", "Mendukung klaim bahwa presentasi berjalan sangat baik."),
        ("Online Shopping (Fit)", "I ordered a new pair of shoes online last week. _____ The color and size are exactly what I wanted.", {"A": "They arrived yesterday and fit me perfectly.", "B": "The shop doesn't deliver to my area.", "C": "I'm still waiting for them to be shipped."}, "A", "inferred_from_passage", "Warna dan ukuran hanya bisa dipastikan setelah barang tiba."),
        ("Team Meeting", "The manager organized a short meeting this morning. _____ Everyone discussed ideas for the new advertising campaign.", {"A": "Some staff members couldn't attend because they were busy.", "B": "It was very productive, and several useful suggestions were made.", "C": "The meeting was cancelled due to a technical problem."}, "B", "inferred_from_passage", "Selaras dengan kalimat lanjutan bahwa semua berdiskusi ide kampanye."),
        ("Traffic", "The traffic was heavy this morning. _____ I still managed to arrive at the office before the meeting started.", {"A": "I left home a bit earlier than usual.", "B": "My car broke down on the way to work.", "C": "I decided to take a day off and stay home."}, "A", "inferred_from_passage", "Menjelaskan bagaimana pembicara tetap tiba sebelum rapat walau macet."),
    ]
    for idx, (title, passage, opts, ans, src_kind, exp) in enumerate(extra_mcq, 11):
        drills.append({
            "id": f"prak-reading-a2-{idx:02d}",
            "source": "Slide Praktikum Dosen",
            "skill": "reading",
            "taskType": "complete-text",
            "level": "A2",
            "num": idx,
            "page": 53 if idx <= 16 else 86,
            "title": title,
            "instruction": "Choose the best sentence or phrase to complete the text.",
            "passage": passage,
            "options": opts,
            "correctKey": ans,
            "answerText": opts[ans],
            "answerSource": src_kind if src_kind == "inferred_from_passage" else "inferred_from_passage",
            "explanation": exp,
        })

    # 3. Verified B1 sentence rearrangement (S37-S38) + extra B1 from S59-62 & S90-92
    b1_drills = [
        ("Learning a New Language", "Many people today are interested in learning foreign languages.", {"A": "However, some learners find it difficult to keep practicing regularly.", "B": "It helps them to communicate better when they travel abroad.", "C": "That's why teachers often suggest joining a language club or practicing with friends."}, "BCA", "verified_slide", "B (alasan umum dengan 'It') -> A (hambatan 'However') -> C (solusi 'That's why')."),
        ("A Day at the Beach", "Last weekend we went to the beach with some friends.", {"A": "Still, it was a wonderful day and we made lots of happy memories.", "B": "Unfortunately, it started raining in the afternoon, so we had to go home early.", "C": "We played volleyball, swam in the sea, and had a picnic together."}, "CBA", "verified_slide", "C (aktivitas awal) -> B (kejadian siang 'Unfortunately') -> A (penutup 'Still')."),
        ("Using Smartphones", "Smartphones are now part of daily life for almost everyone.", {"A": "Doctors recommend taking short breaks to avoid these health issues.", "B": "But, spending too much time on phones can cause eye problems and stress.", "C": "People use them to chat with friends, shop online, or even pay bills."}, "CBA", "verified_slide", "C (manfaat 'People use them') -> B (dampak negatif 'But') -> A (saran dokter merujuk 'these health issues')."),
        ("The Benefits of Volunteering", "Volunteering is not only about helping others but also about personal growth.", {"A": "At the same time, volunteers often develop important skills such as teamwork and leadership.", "B": "Many young people, for example, use volunteering experiences to strengthen their job applications.", "C": "It allows individuals to connect with their community and make a real difference."}, "CAB", "inferred_from_passage", "C (pengembangan 'It allows') -> A ('At the same time') -> B (contoh spesifik 'for example')."),
        ("Climate Change Solutions", "Climate change is one of the biggest challenges humanity faces today.", {"A": "For instance, renewable energy sources like solar and wind can reduce our dependence on fossil fuels.", "B": "Governments, businesses, and individuals must all work together to find solutions.", "C": "Another important step is to encourage sustainable lifestyles, such as reducing waste and conserving water."}, "BAC", "inferred_from_passage", "B (pernyataan umum solusi) -> A (contoh pertama 'For instance') -> C ('Another important step')."),
        ("Learning a New Skill", "Many people want to learn new skills in their free time.", {"A": "For example, some people learn cooking or photography because they find it fun.", "B": "Others take courses that can help them in their future jobs.", "C": "The main reason is that learning something new makes life more interesting."}, "CAB", "inferred_from_passage", "C (alasan utama) -> A ('For example, some people') -> B ('Others...')."),
        ("Using Public Transport", "In big cities, public transport is a good way to move around.", {"A": "It is usually cheaper and faster than driving a car.", "B": "However, sometimes buses and trains can be very crowded.", "C": "Still, many people prefer it because it saves time and money."}, "ABC", "inferred_from_passage", "A (kelebihan) -> B (kekurangan 'However') -> C (simpulan 'Still')."),
        ("Online Shopping", "Today, more and more people are shopping online.", {"A": "They like it because it is easy and they can buy things from home.", "B": "On the other hand, sometimes products look different from the pictures.", "C": "That's why many customers check reviews before they buy."}, "ABC", "inferred_from_passage", "A (kelebihan) -> B (sisi lain 'On the other hand') -> C (tindakan 'That's why')."),
        ("Smartphones (Balance)", "Smartphones have become a big part of modern life.", {"A": "People use them to stay in touch, search for information, and play games.", "B": "However, too much screen time can cause problems like poor sleep.", "C": "Therefore, it is important to use them wisely and take breaks."}, "ABC", "inferred_from_passage", "A (fungsi umum) -> B (masalah 'However') -> C (kesimpulan 'Therefore')."),
        ("Reading Books", "Reading books has many benefits.", {"A": "It helps people improve their vocabulary and writing skills.", "B": "In addition, books can reduce stress and make people more creative.", "C": "For these reasons, many teachers encourage students to read regularly."}, "ABC", "inferred_from_passage", "A (manfaat 1) -> B ('In addition' manfaat 2) -> C (penutup 'For these reasons')."),
        ("Beach Pollution", "The beaches near the city used to be very clean and popular with tourists.", {"A": "So, local authorities have started a campaign to clean the beaches every weekend.", "B": "But now, plastic waste and bottles can be seen almost everywhere.", "C": "They hope this will bring back more visitors in the summer."}, "BAC", "inferred_from_passage", "B (masalah sekarang 'But now') -> A (solusi 'So') -> C (harapan dari 'this')."),
        ("City Tourism", "The city used to receive few international tourists.", {"A": "After the new airport opened, more direct flights became available.", "B": "As a result, local businesses began to grow rapidly.", "C": "However, some hotels were not prepared for the sudden increase in visitors."}, "ABC", "inferred_from_passage", "A (pemicu bandara baru) -> B ('As a result') -> C (dampak tak terduga 'However')."),
        ("Customer Service", "The front desk received several complaints about long waiting times.", {"A": "To address this, the hotel introduced a self-check-in kiosk.", "B": "As a result, guests can now check in within two minutes.", "C": "Still, some visitors prefer speaking directly with the receptionist."}, "ABC", "inferred_from_passage", "A (solusi 'To address this') -> B (hasil 'As a result') -> C (catatan kontras 'Still')."),
        ("Guest Experience", "Several guests mentioned in reviews that the staff seemed unfriendly.", {"A": "Because of this feedback, the hotel organized a new customer service workshop.", "B": "Interestingly, most employees thought their communication was fine.", "C": "After training, guests began to report a better experience."}, "BAC", "inferred_from_passage", "B (fakta awal sikap staf) -> A ('Because of this feedback' mengadakan workshop) -> C (hasil setelah pelatihan)."),
    ]
    for idx, (title, opening, sents, key, src_kind, exp) in enumerate(b1_drills, 1):
        drills.append({
            "id": f"prak-reading-b1-{idx:02d}",
            "source": "Slide Praktikum Dosen",
            "skill": "reading",
            "taskType": "sentence-order",
            "level": "B1",
            "num": idx,
            "page": 37 if idx <= 3 else (59 if idx <= 10 else 90),
            "title": title,
            "instruction": "Put the sentences in the correct order to complete the text.",
            "openingSentence": opening,
            "sentences": sents,
            "correctKey": key,
            "answerSource": src_kind,
            "explanation": exp,
        })

    # 4. B2 Headings / Main Idea from S72-80 & S93-98
    b2_drills = [
        ("Smartphones: Communication & Dependence", "Over the past few decades, smartphones have completely changed the way people communicate. Not only can we call and send messages, but we can also browse the internet, use social media, and even work directly from our phones. Many people now rely on them as their main tool for daily life. However, this dependence has also raised concerns. Some experts warn that excessive smartphone use can reduce face-to-face interaction, harm sleep quality, and increase stress levels. Despite these issues, it is clear that smartphones will remain an essential part of modern society because of their convenience and efficiency.", {"A": "Smartphones are useful for calling and sending messages.", "B": "Smartphones have benefits but also create problems if overused.", "C": "Many people now work directly from their smartphones.", "D": "Experts warn that smartphones can cause stress and poor sleep."}, "B", "Mencakup kedua sisi teks (manfaat luas + risiko penggunaan berlebihan), bukan hanya satu detail."),
        ("Smartphones: Daily Uses vs Screen Time", "Most people today cannot imagine living without their smartphones. These devices are used not only for making calls but also for sending messages, browsing the internet, shopping, and even learning new skills. However, experts warn that too much screen time can harm our eyes and reduce face-to-face communication.", {"A": "Smartphones are dangerous to our health.", "B": "Smartphones have many uses but can also cause problems.", "C": "People prefer shopping online instead of face-to-face.", "D": "Communication has changed completely because of smartphones."}, "B", "Merangkum kegunaan beragam dan peringatan efek sampingnya."),
        ("Recycling for the Environment", "Recycling is one of the easiest ways to protect the environment. By separating paper, plastic, and glass from other waste, people can help reduce the amount of garbage in landfills. Recycling also saves natural resources and reduces pollution.", {"A": "Pollution is the biggest problem in cities.", "B": "Recycling is an effective way to protect the environment.", "C": "People should stop using plastic.", "D": "Landfills are becoming too large."}, "B", "Kalimat utama di awal langsung didukung detail cara dan manfaat daur ulang."),
        ("Healthy Breakfast", "For many people, breakfast is the most important meal of the day. Eating a healthy breakfast gives us energy and helps us concentrate better at school or work. Studies show that those who skip breakfast often feel tired and may overeat later in the day.", {"A": "The dangers of skipping breakfast", "B": "Why breakfast matters", "C": "How to cook a healthy meal"}, "B", "Mencakup manfaat sarapan dan dampak melewatkannya."),
        ("Public Transport in Cities", "Public transport is becoming increasingly popular in large cities. More people are choosing buses and trains instead of cars because they are cheaper, faster, and better for the environment. Governments are also investing in new metro lines and bus routes to reduce traffic jams and pollution.", {"A": "Cars are still the most popular way to travel", "B": "The growth of public transportation in cities", "C": "How governments waste money on transport"}, "B", "Menjelaskan naiknya penggunaan transportasi umum dan dukungan infrastruktur."),
        ("Workplace Stress", "In today's fast-paced world, many employees struggle to balance their professional and personal lives. Longer working hours, constant emails, and pressure to meet deadlines have all contributed to higher levels of stress. While some argue that technology makes work easier, it also means that workers are often expected to be available at all times. Experts suggest that people should set clear boundaries, such as turning off work phones after office hours, to maintain a healthier lifestyle.", {"A": "Why technology is useful for workers", "B": "The growing problem of stress at work", "C": "The importance of meeting deadlines"}, "B", "Topik utama adalah stres kerja dan penyebab serta solusinya."),
        ("Electric Cars", "Governments around the world are encouraging the use of electric cars to fight climate change. Unlike traditional vehicles, electric cars produce no exhaust gases, making them better for the environment. However, they are still more expensive than petrol cars, and charging stations are not yet widely available. Despite these challenges, sales are increasing every year, showing that more people are ready to make the switch to greener transport.", {"A": "The challenges and future of electric cars", "B": "Why petrol cars are cheaper and faster", "C": "How governments build new highways"}, "A", "Membahas keunggulan, hambatan harga/charging, dan pertumbuhan penjualan."),
        ("Travel Photography", "These days, most travelers take hundreds of photos during their trips and share them online. Some even choose their destinations based on how 'Instagrammable' a place looks. Of course, photography can be a great way to remember an experience. But if we spend too much time taking pictures, we might forget to actually enjoy the moment. Sometimes, it's better to put down the phone and simply take in the view.", {"A": "The importance of sharing your trips online", "B": "Enjoying experiences instead of photographing them", "C": "How to take perfect travel photos"}, "B", "Pesan penutup menekankan menikmati momen tanpa terpaku ponsel."),
        ("Social Media Highlight Reel", "It's easy to believe that everyone else's life is perfect when you look at social media. People share their happiest moments, their vacations, and their achievements. What we don't see are the boring days, the failures, and the quiet moments in between. This constant comparison can make people feel like they're not good enough. In reality, most people's lives are far more ordinary than they appear online. It's important to remember that social media is a highlight reel, not a full story.", {"A": "The negative effects of social media comparison", "B": "How to become popular online", "C": "Why people share their vacations"}, "A", "Menyoroti dampak perbandingan diri terhadap gambaran semu media sosial."),
        ("Online Privacy & Digital Traces", "Every time we use the internet, we leave behind digital traces. Companies collect data about our interests, purchases, and even location. This information helps businesses provide personalized ads, but it also raises concerns. Many people don't realize how much of their private life is being recorded and analyzed. Laws about online privacy differ between countries, and users rarely read the 'terms and conditions.' To stay safe, we need to be more aware of what we share and who we share it with.", {"A": "The hidden cost of living online", "B": "Why online shopping is popular", "C": "How to start your own website"}, "A", "Mengulas jejak digital, pengumpulan data pribadi, dan kewaspadaan privasi."),
        ("Working Alongside AI", "Artificial intelligence is no longer science fiction; it's part of our everyday lives. AI helps doctors detect diseases, assists teachers in grading, and powers voice assistants in our homes. Yet, many people worry that machines might replace human workers. While some jobs will disappear, new opportunities will also emerge in technology, design, and data analysis. The key is not to fear AI, but to learn how to work alongside it. Humans and machines can achieve much more together than separately.", {"A": "How AI is changing the way we live and work", "B": "Robots are taking over the world", "C": "The dangers of artificial intelligence"}, "A", "Berimbang antara manfaat keseharian AI dan adaptasi dunia kerja."),
        ("Shared Climate Responsibility", "Climate change is one of the biggest challenges facing humanity. Scientists agree that rising temperatures are linked to human activity. We can already see its impact in stronger storms, melting glaciers, and longer droughts. While governments have a major role in reducing emissions, individuals also make a difference. Simple actions, saving energy, reducing waste, using public transport, can add up. Protecting the planet isn't someone else's job; it's everyone's responsibility.", {"A": "How we can all fight climate change", "B": "Why global warming is unstoppable", "C": "The history of weather patterns"}, "A", "Menekankan peran pemerintah maupun tindakan individu."),
        ("Myth of Multitasking", "Many people pride themselves on their ability to multitask. They check emails during meetings, reply to messages while studying, and juggle multiple projects at once. However, research shows that the brain cannot truly focus on more than one complex task at a time. What feels like efficiency is often just rapid switching between activities, leading to more mistakes and stress. Attention, like energy, is limited. When it's divided, quality suffers. In an age that rewards speed, slowing down may actually be the smarter choice. Concentration allows for depth, creativity, and accuracy, qualities multitasking often destroys. True productivity is not about doing more, but about doing one thing well.", {"A": "The dangers of multitasking in modern life", "B": "How to manage your time efficiently", "C": "Why people enjoy working under pressure"}, "A", "Menguraikan mengapa multitasking menurunkan fokus, kualitas, dan memicu stres."),
    ]
    for idx, (title, passage, opts, ans, exp) in enumerate(b2_drills, 1):
        drills.append({
            "id": f"prak-reading-b2-{idx:02d}",
            "source": "Slide Praktikum Dosen",
            "skill": "reading",
            "taskType": "choose-heading",
            "level": "B2",
            "num": idx,
            "page": 72 if idx <= 7 else 93,
            "title": title,
            "instruction": "Choose the best heading or main idea for the passage.",
            "passage": passage,
            "options": opts,
            "correctKey": ans,
            "answerText": opts[ans],
            "answerSource": "inferred_from_passage",
            "explanation": exp,
        })

    # 5. C1 Specific Questions from S103-108
    c1_drills = [
        (
            "Remote Work and Productivity",
            "In the past, working from home was unusual, but today it has become common in many professions. Employees often enjoy the flexibility, saving time on commuting and being able to manage their own schedules. For parents or people with long travel times, this change can be life-changing. However, not everyone agrees that remote work is perfect. Some managers feel it is difficult to measure productivity when they cannot see employees directly. Others argue that it can harm teamwork, since colleagues may lose the chance to collaborate face to face. Still, research shows that when clear goals and good communication are in place, many remote workers perform better than expected.",
            "What is one concern some managers have about remote work?",
            {"A": "That teamwork becomes more difficult", "B": "That employees travel too far to work", "C": "That employees prefer flexible schedules"},
            "A",
            "Parafrase dari 'it can harm teamwork, since colleagues may lose the chance to collaborate face to face'.",
        ),
        (
            "Artificial Intelligence in Recruitment",
            "In recent years, many companies have started using artificial intelligence (AI) to screen job applicants. Algorithms can quickly analyse thousands of CVs, identifying keywords and filtering out candidates who do not meet basic requirements. Proponents argue that this saves time and reduces human bias, since decisions are based on data rather than personal impressions. However, critics caution that AI can reproduce existing inequalities if the data used to train the system reflects past discrimination. For example, if a company has historically hired more men than women, the algorithm may continue to favour male applicants. Others worry about transparency: when candidates are rejected, they often have no idea why. As a result, regulators are beginning to discuss whether stricter rules are needed to make automated hiring fairer.",
            "What is one criticism of using AI in recruitment mentioned in the text?",
            {"A": "It can reinforce existing biases in hiring", "B": "It completely removes the role of human recruiters", "C": "It guarantees more diversity in the workplace"},
            "A",
            "Parafrase dari 'AI can reproduce existing inequalities if the data used to train the system reflects past discrimination'.",
        ),
        (
            "The Future of Higher Education",
            "Universities around the world are under pressure to adapt to the digital age. Online learning platforms have expanded access to education, allowing students to take courses from prestigious institutions without leaving their homes. Advocates suggest that this democratises knowledge and reduces costs, making higher education available to more people than ever before. Yet, there are concerns that online education cannot fully replace the traditional university experience. Face-to-face interaction with professors and peers is seen as essential for developing critical thinking, teamwork, and professional networks. Moreover, the rise of online platforms may push universities to operate more like businesses, focusing on market demand rather than academic values. The future of higher education may therefore depend on finding a balance between accessibility and quality.",
            "What challenge does online education create for universities?",
            {"A": "It forces them to balance accessibility with maintaining quality", "B": "It completely eliminates the need for professors and staff", "C": "It reduces the importance of critical thinking in the curriculum"},
            "A",
            "Kalimat penutup menegaskan tantangan 'finding a balance between accessibility and quality'.",
        ),
    ]
    for idx, (title, passage, qtxt, opts, ans, exp) in enumerate(c1_drills, 1):
        drills.append({
            "id": f"prak-reading-c1-{idx:02d}",
            "source": "Slide Praktikum Dosen",
            "skill": "reading",
            "taskType": "comprehension",
            "level": "C1",
            "num": idx,
            "page": 101 + idx * 2,
            "title": title,
            "instruction": "Read the text and answer the question.",
            "passage": passage,
            "question": qtxt,
            "options": opts,
            "correctKey": ans,
            "answerText": opts[ans],
            "answerSource": "inferred_from_passage",
            "explanation": exp,
        })

    # 6. Listening classroom activities from S123-144 (visual worksheets + speech-synthesis transcripts)
    listening_labs = [
        {
            "id": "prak-listening-directions",
            "title": "Travel & Transport: Map Directions",
            "page": 128,
            "slideImage": "/slides/slide_128_0.jpg",
            "prompt": "Gunakan peta pada slide perkuliahan dan frasa arah untuk menebak tempat tujuan (Post Office, Underground station, Cinema, Bus Station), serta lengkapi latihan fill-in-the-blank di bawah ini.",
            "gapFills": [
                {"sentence": "The school is _____ the library and the park.", "answer": "between"},
                {"sentence": "Go straight, then _____ left at the supermarket.", "answer": "turn"},
                {"sentence": "The bank is _____ the post office, across the street.", "answer": "opposite"},
                {"sentence": "Turn right at the corner, and the restaurant is _____ your right.", "answer": "on"},
            ],
        },
        {
            "id": "prak-listening-shopping",
            "title": "Shopping & Services Worksheet",
            "page": 123,
            "slideImage": "/slides/slide_123_1.png",
            "answerImage": "/slides/slide_124_1.jpg",
            "prompt": "Latihan Shopping & Service dari slide dosen (dapat dibandingkan langsung dengan kunci jawaban slide 124).",
            "gapFills": [],
        },
        {
            "id": "prak-listening-health",
            "title": "Health & Emergencies: Symptoms & Medicine Labels",
            "page": 138,
            "slideImage": "/slides/slide_138_1.jpg",
            "secondaryImage": "/slides/slide_133_0.png",
            "prompt": "Identifikasi gejala pasien (S136-137) dan lengkapi instruksi dosis label obat (S138-139).",
            "symptomsVerified": ["a. A cough", "b. A headache", "c. Sore eyes"],
            "gapFills": [
                {"sentence": "Gap (b)", "answer": "two"},
                {"sentence": "Gap (c)", "answer": "two"},
                {"sentence": "Gap (d) hours", "answer": "24"},
                {"sentence": "Gap (e) hours", "answer": "eight"},
                {"sentence": "Gap (f) tablets", "answer": "one or two"},
                {"sentence": "Gap (g) a day", "answer": "twice"},
            ],
        },
        {
            "id": "prak-listening-work",
            "title": "Work & Study: Job Matching",
            "page": 142,
            "slideImage": "/slides/slide_142_0.jpg",
            "prompt": "Cocokkan 6 gambar pekerjaan pada slide 142 dengan deskripsi percakapan.",
            "gapFills": [],
        },
    ]

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    (DATA_DIR / "strategies.json").write_text(
        json.dumps(build_strategies(), indent=2, ensure_ascii=False), encoding="utf-8"
    )
    (DATA_DIR / "praktikum_drills.json").write_text(
        json.dumps({"reading": drills, "listeningLabs": listening_labs}, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )
    print(f"Wrote strategies.json and praktikum_drills.json ({len(drills)} reading drills, {len(listening_labs)} listening labs)")


if __name__ == "__main__":
    build_strategies()
    build_praktikum_drills()
