import type { ExamSection, ExamTemplate } from '../exams.types';

const intermediateListeningSection: ExamSection = {
  id: 'ielts-i1-listening',
  skill: 'listening',
  title: 'Listening Section 3 — Marine Plastic Research Project',
  subtitle: 'Academic tutorial discussion · Distractors & Specific details',
  durationMinutes: 10,
  instructionsVi:
    'Nghe cuộc trao đổi học thuật giữa hai sinh viên (Clara và Liam) với giảng viên về dự án nghiên cứu rác thải nhựa ven biển, sau đó trả lời câu hỏi 1–6.',
  instructionsEn:
    'Listen to an academic discussion between two students (Clara and Liam) and their tutor about a coastal plastic survey, then answer questions 1–6.',
  listeningContextVi: 'Buổi hướng dẫn đề tài tại Khoa Khoa học Môi trường',
  listeningScript: [
    {
      speaker: 'Tutor',
      voiceRole: 'female',
      text: 'So Clara and Liam, how is your coastal microplastics fieldwork progressing?',
    },
    {
      speaker: 'Clara',
      voiceRole: 'female',
      text: 'Pretty well! Originally we planned to sample five beaches along the bay, but the ferry to the northern island was cancelled due to high winds, so we collected samples from four sites instead.',
    },
    {
      speaker: 'Liam',
      voiceRole: 'male',
      text: 'What surprised us most was the main source of pollution. Before we started, we assumed food wrappers from tourists would be number one. Actually, nearly 55 percent of the fragments came from worn-out fishing nets.',
    },
    {
      speaker: 'Tutor',
      voiceRole: 'female',
      text: 'That is a compelling finding. How did you separate the microplastics from wet sand in the lab?',
    },
    {
      speaker: 'Clara',
      voiceRole: 'female',
      text: 'We tried using fine metal sieves at first, which was far too slow. Then we switched to a saltwater flotation method, where plastic pieces float to the surface while heavier sand sinks.',
    },
    {
      speaker: 'Tutor',
      voiceRole: 'female',
      text: 'Smart choice. Now for your final presentation next Thursday, make sure you include clear recommendations for local authorities—not just raw statistics.',
    },
    {
      speaker: 'Liam',
      voiceRole: 'male',
      text: 'Definitely. We are proposing free net-recycling bins at every harbor and a small deposit refund when crews return damaged gear.',
    },
    {
      speaker: 'Tutor',
      voiceRole: 'female',
      text: 'Excellent. Please email me your draft slides by Tuesday at 4:00 PM so I can review the methodology chart.',
    },
  ],
  questions: [
    {
      id: 'i1-l-1',
      number: 1,
      type: 'multiple_choice',
      prompt: 'How many beaches did Clara and Liam actually collect samples from?',
      options: ['Three', 'Four', 'Five', 'Six'],
      correctAnswer: 'Four',
      explanationVi: 'Bẫy distractor: ban đầu họ định lấy mẫu ở 5 bãi biển nhưng phà bị hủy nên chỉ lấy ở 4 địa điểm ("four sites instead").',
      explanationEn: 'Distractor alert: they planned five, but due to cancelled ferries they sampled four sites.',
      evidenceQuote: 'so we collected samples from four sites instead.',
    },
    {
      id: 'i1-l-2',
      number: 2,
      type: 'multiple_choice',
      prompt: 'What turned out to be the largest source of plastic fragments?',
      options: [
        'Tourist food wrappers',
        'Single-use drink bottles',
        'Worn-out fishing nets',
        'Industrial packaging',
      ],
      correctAnswer: 'Worn-out fishing nets',
      explanationVi: 'Họ từng đoán là bao bì đồ ăn, nhưng thực tế gần 55% đến từ lưới đánh cá cũ hỏng ("worn-out fishing nets").',
      explanationEn: 'Nearly 55% of fragments came from worn-out fishing nets, not tourist wrappers.',
      evidenceQuote: 'nearly 55 percent of the fragments came from worn-out fishing nets.',
    },
    {
      id: 'i1-l-3',
      number: 3,
      type: 'fill_blank',
      prompt: 'The students finally used a ______ flotation method to separate plastics from sand. (ONE WORD)',
      correctAnswer: 'saltwater',
      acceptedAnswers: ['saltwater', 'salt water'],
      explanationVi: 'Clara giải thích họ bỏ rây kim loại và chuyển sang phương pháp nổi bằng nước muối ("saltwater flotation method").',
      explanationEn: 'Clara switched from metal sieves to a saltwater flotation method.',
      evidenceQuote: 'Then we switched to a saltwater flotation method',
    },
    {
      id: 'i1-l-4',
      number: 4,
      type: 'true_false_ng',
      prompt: 'The tutor thinks the presentation should focus exclusively on statistical charts.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanationVi: 'Giảng viên dặn phải thêm các đề xuất thực tế cho chính quyền địa phương, không chỉ mỗi số liệu thô.',
      explanationEn: 'FALSE — the tutor asks for clear recommendations, not just raw statistics.',
      evidenceQuote: 'include clear recommendations for local authorities—not just raw statistics.',
    },
    {
      id: 'i1-l-5',
      number: 5,
      type: 'fill_blank',
      prompt: 'Liam proposes placing free net-recycling bins at every ______. (ONE WORD)',
      correctAnswer: 'harbor',
      acceptedAnswers: ['harbor', 'harbour'],
      explanationVi: 'Liam đề xuất đặt thùng tái chế lưới miễn phí tại mọi bến cảng ("every harbor").',
      explanationEn: 'Liam proposes free net-recycling bins at every harbor.',
      evidenceQuote: 'free net-recycling bins at every harbor',
    },
    {
      id: 'i1-l-6',
      number: 6,
      type: 'multiple_choice',
      prompt: 'When must the students email their draft slides to the tutor?',
      options: ['Monday at 4:00 PM', 'Tuesday at 4:00 PM', 'Wednesday at 4:00 PM', 'Thursday at 4:00 PM'],
      correctAnswer: 'Tuesday at 4:00 PM',
      explanationVi: 'Bài thuyết trình vào thứ Năm, nhưng bản nháp slide phải gửi trước 4 giờ chiều thứ Ba.',
      explanationEn: 'The presentation is Thursday, while draft slides are due Tuesday at 4:00 PM.',
      evidenceQuote: 'Please email me your draft slides by Tuesday at 4:00 PM',
    },
  ],
};

const intermediateReadingSection: ExamSection = {
  id: 'ielts-i1-reading',
  skill: 'reading',
  title: 'Reading Passage 2 — The Four-Day Workweek Experiment',
  subtitle: 'Academic Reading · Heading Match, True/False/NG & Summary Completion',
  durationMinutes: 15,
  instructionsVi:
    'Đọc bài báo học thuật về thử nghiệm tuần làm việc 4 ngày và trả lời các câu hỏi từ 1 đến 7.',
  instructionsEn:
    'Read the academic passage about the four-day workweek trial and answer questions 1 to 7.',
  readingPassage: {
    title: 'Rethinking Productivity: Lessons from the Four-Day Workweek',
    subtitle: 'Can companies cut working hours by 20 percent without reducing output?',
    paragraphs: [
      {
        label: 'A',
        text: 'For nearly a century, the five-day, forty-hour workweek has been treated as the universal benchmark of full-time employment. Yet a wave of large-scale pilots across the United Kingdom, Iceland, and Japan has challenged the assumption that longer office hours automatically translate into stronger business performance. In the largest UK trial, 61 organizations allowed employees to work 80 percent of their usual hours while keeping 100 percent of their pay, provided they maintained full output.',
      },
      {
        label: 'B',
        text: 'To achieve the same results in four days, participating firms had to redesign how work was organized. Unnecessary status meetings were replaced with concise written updates, and teams introduced daily "deep focus" blocks during which email notifications and chat messages were paused. Managers reported that eliminating fragmented attention often recovered up to six hours of productive time per employee each week.',
      },
      {
        label: 'C',
        text: 'The human impact was striking. Seventy-one percent of workers in the UK study reported lower burnout levels, and sick-day absences fell by nearly two-thirds compared with the previous year. Staff turnover also declined sharply, saving human-resources departments considerable recruitment expenses. Ninety-two percent of the participating companies decided to keep the shorter schedule after the six-month trial concluded.',
      },
      {
        label: 'D',
        text: 'Nevertheless, economists caution that a compressed week is not universally feasible. Customer-facing industries such as hospitals, retail stores, and public transit must stay open continuously, meaning shorter individual schedules require hiring additional staff—an expense small operators may struggle to absorb. Even within office-based firms, some employees felt heightened pressure to squeeze five days of urgent tasks into four.',
      },
    ],
  },
  questions: [
    {
      id: 'i1-r-1',
      number: 1,
      type: 'true_false_ng',
      prompt: 'Employees in the UK four-day trial accepted a 20 percent salary reduction.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanationVi: 'Đoạn A ghi rõ nhân viên làm 80% số giờ nhưng vẫn giữ nguyên 100% lương ("keeping 100 percent of their pay").',
      explanationEn: 'FALSE — Paragraph A states workers kept 100% of their pay while working 80% of hours.',
      evidenceQuote: 'allowed employees to work 80 percent of their usual hours while keeping 100 percent of their pay',
    },
    {
      id: 'i1-r-2',
      number: 2,
      type: 'multiple_choice',
      prompt: 'How did companies protect employees’ concentration during the trial?',
      options: [
        'By banning remote work completely',
        'By scheduling focus periods with paused notifications',
        'By extending daily lunch breaks',
        'By outsourcing all administrative emails',
      ],
      correctAnswer: 'By scheduling focus periods with paused notifications',
      explanationVi: 'Đoạn B: các nhóm áp dụng khung giờ "deep focus" tạm tắt thông báo email và tin nhắn.',
      explanationEn: 'Paragraph B describes daily "deep focus" blocks where email and chat notifications were paused.',
      evidenceQuote: 'daily "deep focus" blocks during which email notifications and chat messages were paused.',
    },
    {
      id: 'i1-r-3',
      number: 3,
      type: 'fill_blank',
      prompt: 'Cutting fragmented attention helped recover up to ______ hours of productive work per person each week. (ONE NUMBER OR WORD)',
      correctAnswer: 'six',
      acceptedAnswers: ['six', '6'],
      explanationVi: 'Đoạn B: "recovered up to six hours of productive time per employee each week."',
      explanationEn: 'Paragraph B states up to six hours per employee per week.',
      evidenceQuote: 'recovered up to six hours of productive time per employee each week.',
    },
    {
      id: 'i1-r-4',
      number: 4,
      type: 'multiple_choice',
      prompt: 'What percentage of participating UK firms continued the four-day schedule after the trial?',
      options: ['61%', '71%', '80%', '92%'],
      correctAnswer: '92%',
      explanationVi: 'Đoạn C: 92% công ty tham gia quyết định duy trì lịch làm việc ngắn hơn sau 6 tháng thử nghiệm.',
      explanationEn: 'Ninety-two percent of participating companies kept the shorter schedule.',
      evidenceQuote: 'Ninety-two percent of the participating companies decided to keep the shorter schedule',
    },
    {
      id: 'i1-r-5',
      number: 5,
      type: 'matching',
      prompt: 'Which paragraph mentions financial savings from retaining experienced employees?',
      options: ['Paragraph A', 'Paragraph B', 'Paragraph C', 'Paragraph D'],
      correctAnswer: 'Paragraph C',
      explanationVi: 'Đoạn C nhắc tỷ lệ nghỉ việc giảm mạnh, giúp phòng nhân sự tiết kiệm đáng kể chi phí tuyển dụng.',
      explanationEn: 'Paragraph C mentions reduced staff turnover saving recruitment expenses.',
      evidenceQuote: 'Staff turnover also declined sharply, saving human-resources departments considerable recruitment expenses.',
    },
    {
      id: 'i1-r-6',
      number: 6,
      type: 'true_false_ng',
      prompt: 'Japanese companies in the trial experienced higher revenue growth than UK companies.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'NOT GIVEN',
      explanationVi: 'Bài viết chỉ nhắc Nhật Bản có tổ chức thử nghiệm, không hề so sánh tăng trưởng doanh thu giữa Nhật và Anh.',
      explanationEn: 'NOT GIVEN — revenue growth between Japan and the UK is never compared.',
    },
    {
      id: 'i1-r-7',
      number: 7,
      type: 'multiple_choice',
      prompt: 'Why is the four-day week harder to adopt in hospitals and public transit?',
      options: [
        'Workers in those sectors prefer five-day contracts',
        'Continuous service requires hiring more staff at extra cost',
        'Government regulations forbid shift changes',
        'Customers complain about online updates',
      ],
      correctAnswer: 'Continuous service requires hiring more staff at extra cost',
      explanationVi: 'Đoạn D: các ngành dịch vụ liên tục phải mở cửa suốt tuần nên phải tuyển thêm nhân sự, gây áp lực chi phí.',
      explanationEn: 'Paragraph D explains continuous operations require hiring extra staff, adding costs.',
      evidenceQuote: 'must stay open continuously, meaning shorter individual schedules require hiring additional staff',
    },
  ],
};

const intermediateWritingSection: ExamSection = {
  id: 'ielts-i1-writing',
  skill: 'writing',
  title: 'Writing Task 1 & Task 2 — Remote Work & Commuting Data',
  subtitle: 'Academic Task 1 (Table) + Task 2 Essay (Target Band 5.5–6.5)',
  durationMinutes: 35,
  instructionsVi:
    'Hoàn thành Task 1 (mô tả bảng số liệu tối thiểu 150 từ) và Task 2 (bài luận tối thiểu 250 từ). Bạn có thể làm 1 hoặc cả 2 task, AI sẽ chấm điểm chi tiết từng bài.',
  instructionsEn:
    'Complete Task 1 (data table summary, min 150 words) and Task 2 (essay, min 250 words). AI grades each task against official IELTS criteria.',
  writingTasks: [
    {
      id: 'i1-w-1',
      taskNumber: 1,
      title: 'Task 1 (Academic): Weekly Commuting Modes in Metro City (2015–2025)',
      prompt:
        'The table below shows the percentage of commuters in Metro City using four different modes of transport between 2015 and 2025. Summarize the information by selecting and reporting the main features, and make comparisons where relevant.',
      instructionVi:
        'Cấu trúc chuẩn Task 1: Introduction (paraphrase đề) -> Overview (xu hướng nổi bật nhất) -> 2 đoạn Body so sánh số liệu cụ thể.',
      minWords: 150,
      suggestedMinutes: 15,
      dataTable: {
        caption: 'Share of Daily Commuters in Metro City (%)',
        headers: ['Transport Mode', '2015', '2020', '2025'],
        rows: [
          ['Private Car', '52%', '44%', '34%'],
          ['Public Bus & Metro', '28%', '33%', '41%'],
          ['Bicycle / E-bike', '12%', '16%', '19%'],
          ['Walking', '8%', '7%', '6%'],
        ],
      },
      outlineHintsVi: [
        'Overview: Xe hơi cá nhân giảm mạnh nhất, trong khi tàu điện/xe buýt công cộng tăng mạnh và vượt xe cá nhân vào năm 2025.',
        'Body 1: So sánh hai phương tiện lớn nhất (Private Car giảm từ 52% -> 34%; Public Bus & Metro tăng từ 28% -> 41%).',
        'Body 2: So sánh Bicycle/E-bike tăng đều (12% -> 19%) và Walking giảm nhẹ (8% -> 6%).',
      ],
      modelAnswer:
        'The table compares the proportions of daily commuters in Metro City choosing four transport methods in 2015, 2020, and 2025.\n\nOverall, reliance on private cars declined substantially over the decade, whereas public transit and cycling grew steadily. By 2025, public buses and metro trains had overtaken private vehicles to become the most popular way to commute.\n\nIn 2015, more than half of all commuters (52%) drove private cars, almost double the figure for public transit (28%). However, car usage dropped steadily to 44% in 2020 and fell further to 34% in 2025. Over the same period, public bus and metro ridership climbed consistently from 28% to 33% in 2020 before reaching a peak of 41% in 2025.\n\nMeanwhile, bicycles and e-bikes experienced steady growth, rising from 12% in 2015 to 19% ten years later. In contrast, walking remained the least common option and edged downward slightly from 8% to 6% across the period.',
      keyVocabulary: [
        'proportions of daily commuters',
        'declined substantially',
        'overtaken ... to become',
        'climbed consistently',
        'edged downward slightly',
      ],
    },
    {
      id: 'i1-w-2',
      taskNumber: 2,
      title: 'Task 2: Remote Work vs. Office Collaboration',
      prompt:
        'Some employers now allow staff to work from home several days a week. Do the advantages of this development outweigh the disadvantages?',
      instructionVi:
        'Nêu rõ lợi ích hay bất lợi lớn hơn ngay từ mở bài; phân tích cân bằng cả hai mặt với ví dụ thực tế.',
      minWords: 250,
      suggestedMinutes: 20,
      outlineHintsVi: [
        'Mở bài: Nêu xu hướng hybrid/remote work + khẳng định lợi ích vượt trội hơn nếu quản lý tốt.',
        'Body 1 (Bất lợi): Giảm giao tiếp tự nhiên, khó hòa nhập với nhân viên mới, ranh giới công việc - đời sống mờ nhạt.',
        'Body 2 (Lợi ích lớn hơn): Tiết kiệm 1–2 giờ di chuyển mỗi ngày, giảm ùn tắc/khí thải, tăng tập trung và giữ chân nhân tài.',
        'Kết bài: Khẳng định lại quan điểm và nhấn mạnh mô hình linh hoạt mang lại lợi ích lâu dài.',
      ],
      modelAnswer:
        'In recent years, hybrid working arrangements that permit employees to work from home part of the week have become widespread. Although remote work introduces certain communication challenges, I believe its advantages clearly outweigh its drawbacks.\n\nAdmittedly, working away from the office can weaken spontaneous teamwork. Junior staff, in particular, may find it harder to learn from experienced colleagues when quick desk-side conversations are replaced by scheduled video calls. Furthermore, without clear boundaries, some employees struggle to disconnect after working hours, which can gradually lead to fatigue.\n\nNevertheless, the benefits for both workers and companies are far more significant. Eliminating daily commutes several times a week saves hours of travel time, reduces urban traffic congestion, and cuts carbon emissions. Employees can reinvest that time into rest, family life, or uninterrupted deep work, often resulting in higher job satisfaction and productivity. From an organizational perspective, offering flexible schedules widens the talent pool beyond a single city and lowers office overhead costs.\n\nIn conclusion, while remote work requires deliberate communication habits to avoid isolation, the gains in time efficiency, employee well-being, and environmental sustainability easily outweigh the disadvantages.',
      keyVocabulary: [
        'hybrid working arrangements',
        'spontaneous teamwork',
        'clear boundaries',
        'uninterrupted deep work',
        'widens the talent pool',
      ],
    },
  ],
};

const intermediateSpeakingSection: ExamSection = {
  id: 'ielts-i1-speaking',
  skill: 'speaking',
  title: 'Speaking Part 2 & Part 3 — Learning a Useful Skill',
  subtitle: 'Intermediate Cue Card & Abstract Follow-up (Target Band 5.5–6.5)',
  durationMinutes: 10,
  instructionsVi:
    'Luyện Speaking Part 2 (nói liên tục 1.5–2 phút) và Part 3 (trả lời câu hỏi phân tích mở rộng).',
  instructionsEn:
    'Practice Speaking Part 2 (1.5–2 min long turn) and Part 3 (analytical follow-up discussion).',
  speakingPrompts: [
    {
      id: 'i1-s-1',
      part: 2,
      title: 'Part 2 — Cue Card: A Practical Skill You Learned Recently',
      question: 'Describe a practical skill you learned that has been useful in your daily life.',
      cueCardPoints: [
        'What the skill is',
        'How and where you learned it',
        'What difficulties you faced at the beginning',
        'And explain how this skill helps you today',
      ],
      prepSeconds: 60,
      speakSeconds: 120,
      tipsVi: 'Dùng cấu trúc kể chuyện: bối cảnh -> quá trình học -> khó khăn ban đầu -> kết quả hiện tại.',
      modelAnswer:
        'One practical skill I picked up recently is cooking balanced meals at home using simple meal-prep techniques. I learned it about a year ago by watching step-by-step videos from a nutritionist on YouTube and asking my mother for advice whenever I got stuck. At the beginning, time management was my biggest struggle—I used to spend almost two hours preparing a single dinner and often overcooked vegetables. However, after practicing every Sunday for a month, I learned how to batch-cook proteins and chop ingredients efficiently. Nowadays, this skill saves me a substantial amount of money compared with ordering takeout, and I feel far more energetic during workdays.',
      usefulPhrases: [
        'One practical skill I picked up is...',
        'At the beginning, my biggest struggle was...',
        'After sticking with it for a month...',
        'It has made a noticeable difference to...',
      ],
    },
    {
      id: 'i1-s-2',
      part: 3,
      title: 'Part 3 — Lifelong Learning & Technology',
      question:
        'Do you think online courses will eventually replace traditional classrooms for learning practical skills? Why or why not?',
      speakSeconds: 75,
      tipsVi: 'Trả lời theo công thức OREO: Opinion (Quan điểm) -> Reason (Lý do) -> Example (Ví dụ) -> Opposite view/Conclusion.',
      modelAnswer:
        'I think online courses will certainly complement traditional classrooms, but they are unlikely to replace them completely. On the one hand, digital platforms are unbeatable for convenience and affordability; learners can pause tutorials and learn coding or languages from anywhere. On the other hand, hands-on fields like medicine, carpentry, or public speaking require real-time physical feedback and peer interaction that screens cannot fully replicate. Therefore, a blended model combining online theory with in-person practice seems like the most realistic future.',
      usefulPhrases: [
        'On the one hand... On the other hand...',
        'unbeatable for convenience',
        'hands-on fields',
        'a blended model',
      ],
    },
  ],
};

export const INTERMEDIATE_EXAMS: ExamTemplate[] = [
  {
    id: 'ielts-intermediate-full-1',
    cert: 'ielts',
    mode: 'full',
    level: 'intermediate',
    bandRange: '5.5 – 6.5',
    cefr: 'B1 – B2',
    skills: ['listening', 'reading', 'writing', 'speaking'],
    title: 'IELTS Intermediate Full Mock Test #1',
    titleVi: 'Đề thi thử IELTS Full 4 kỹ năng — Intermediate (Band 5.5–6.5)',
    descriptionVi:
      'Đề thi chuẩn mức mục tiêu 6.0–6.5 gồm Section 3 Listening, Academic Reading, Writing Task 1 (bảng biểu) + Task 2 và Speaking Part 2–3.',
    descriptionEn:
      'Target Band 5.5–6.5 full mock test featuring Listening Section 3, Academic Reading, Task 1 & 2 Writing, and Speaking Parts 2–3.',
    topic: 'Environment, Future of Work & Lifelong Learning',
    durationMinutes: 70,
    questionCount: 17,
    sections: [
      intermediateListeningSection,
      intermediateReadingSection,
      intermediateWritingSection,
      intermediateSpeakingSection,
    ],
  },
  {
    id: 'ielts-intermediate-mini-listening',
    cert: 'ielts',
    mode: 'mini',
    level: 'intermediate',
    bandRange: '5.5 – 6.5',
    cefr: 'B1 – B2',
    skills: ['listening'],
    title: 'IELTS Listening Mini Test — Marine Plastic Research',
    titleVi: 'Mini Test Listening — Dự án nghiên cứu vi nhựa (Band 5.5–6.5)',
    descriptionVi:
      'Luyện nghe hội thoại học thuật Section 3 với nhiều bẫy distractor quen thuộc trong đề IELTS thật.',
    descriptionEn:
      'Academic Section 3 tutorial discussion packed with classic IELTS distractors.',
    topic: 'Marine Science & Fieldwork',
    durationMinutes: 10,
    questionCount: 6,
    sections: [intermediateListeningSection],
  },
  {
    id: 'ielts-intermediate-mini-reading',
    cert: 'ielts',
    mode: 'mini',
    level: 'intermediate',
    bandRange: '5.5 – 6.5',
    cefr: 'B1 – B2',
    skills: ['reading'],
    title: 'IELTS Reading Mini Test — Four-Day Workweek',
    titleVi: 'Mini Test Reading — Thử nghiệm tuần làm việc 4 ngày (Band 5.5–6.5)',
    descriptionVi:
      'Luyện đọc hiểu Academic Passage 2 với Matching Paragraph, True/False/NG và Summary Completion.',
    descriptionEn:
      'Academic Reading Passage 2 with paragraph matching, True/False/NG, and gap fill.',
    topic: 'Workplace Productivity & Economics',
    durationMinutes: 15,
    questionCount: 7,
    sections: [intermediateReadingSection],
  },
  {
    id: 'ielts-intermediate-mini-writing',
    cert: 'ielts',
    mode: 'mini',
    level: 'intermediate',
    bandRange: '5.5 – 6.5',
    cefr: 'B1 – B2',
    skills: ['writing'],
    title: 'IELTS Writing Mini Test — Commuting Table & Remote Work',
    titleVi: 'Mini Test Writing — Bảng biểu giao thông & Làm việc từ xa (Band 5.5–6.5)',
    descriptionVi:
      'Luyện cả Writing Task 1 (phân tích bảng số liệu) và Task 2 (Advantages/Disadvantages) kèm AI chấm 4 tiêu chí.',
    descriptionEn:
      'Practice both Academic Task 1 data table and Task 2 advantages/disadvantages essay with AI scoring.',
    topic: 'Urban Transport & Hybrid Work',
    durationMinutes: 35,
    questionCount: 2,
    sections: [intermediateWritingSection],
  },
  {
    id: 'ielts-intermediate-mini-speaking',
    cert: 'ielts',
    mode: 'mini',
    level: 'intermediate',
    bandRange: '5.5 – 6.5',
    cefr: 'B1 – B2',
    skills: ['speaking'],
    title: 'IELTS Speaking Mini Test — Practical Skills & EdTech',
    titleVi: 'Mini Test Speaking — Kỹ năng thực tế & Học trực tuyến (Band 5.5–6.5)',
    descriptionVi:
      'Luyện Cue Card Part 2 và câu hỏi thảo luận Part 3 với đồng hồ chuẩn bị 1 phút và chấm band tự động.',
    descriptionEn:
      'Practice Part 2 Cue Card with 1-minute prep timer plus Part 3 discussion.',
    topic: 'Skills & Education Technology',
    durationMinutes: 10,
    questionCount: 2,
    sections: [intermediateSpeakingSection],
  },
];
