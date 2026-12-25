import type { ExamSection, ExamTemplate } from '../exams.types';

const upperListeningSection: ExamSection = {
  id: 'ielts-u1-listening',
  skill: 'listening',
  title: 'Listening Section 4 — Bio-Inspired Urban Architecture',
  subtitle: 'University lecture monologue · Note completion & Inference',
  durationMinutes: 10,
  instructionsVi:
    'Nghe bài giảng đại học (Section 4) về kiến trúc mô phỏng sinh học (biomimicry) trong thiết kế đô thị, sau đó trả lời các câu hỏi 1–6.',
  instructionsEn:
    'Listen to a university lecture (Section 4) on bio-inspired architecture and answer questions 1–6.',
  listeningContextVi: 'Giảng đường Kiến trúc Bền vững — Bài giảng Section 4',
  listeningScript: [
    {
      speaker: 'Professor',
      voiceRole: 'male',
      text: 'Welcome to today’s seminar on biomimicry—the practice of borrowing structural solutions refined by millions of years of biological evolution to solve modern engineering problems.',
    },
    {
      speaker: 'Professor',
      voiceRole: 'male',
      text: 'One of the most cited examples in sustainable construction is the Eastgate Centre in Harare, Zimbabwe. Rather than relying on energy-hungry air-conditioning plants, architect Mick Pearce studied how termite mounds maintain a remarkably stable internal temperature despite extreme desert swings.',
    },
    {
      speaker: 'Professor',
      voiceRole: 'male',
      text: 'By building thick concrete thermal chimneys and vents that draw in cool night air, the office complex consumes roughly 35 percent less energy than comparable buildings of the same size.',
    },
    {
      speaker: 'Professor',
      voiceRole: 'male',
      text: 'A second breakthrough comes from studying lotus leaves. Under a microscope, a lotus leaf is covered in tiny waxy ridges that prevent water droplets from spreading. Instead, raindrops roll off instantly, sweeping away dust particles—a phenomenon engineers now replicate in self-cleaning glass facades.',
    },
    {
      speaker: 'Professor',
      voiceRole: 'male',
      text: 'However, critics warn against superficial biomimicry. Simply shaping a skyscraper to resemble a seashell does not make it sustainable unless its material lifecycle and airflow actually mirror ecological efficiency.',
    },
    {
      speaker: 'Professor',
      voiceRole: 'male',
      text: 'For next week’s reading, please compare Pearce’s ventilation system with passive cooling tunnels used in historic Persian windcatchers.',
    },
  ],
  questions: [
    {
      id: 'u1-l-1',
      number: 1,
      type: 'fill_blank',
      prompt: 'Architect Mick Pearce modeled the Eastgate Centre’s cooling system on ______ mounds. (ONE WORD)',
      correctAnswer: 'termite',
      acceptedAnswers: ['termite', 'termites'],
      explanationVi: 'Giáo sư nêu rõ Mick Pearce nghiên cứu gò mối ("termite mounds") để thiết kế hệ thống làm mát tự nhiên.',
      explanationEn: 'Mick Pearce studied termite mounds to design passive temperature regulation.',
      evidenceQuote: 'architect Mick Pearce studied how termite mounds maintain a remarkably stable internal temperature',
    },
    {
      id: 'u1-l-2',
      number: 2,
      type: 'multiple_choice',
      prompt: 'Approximately how much less energy does the Eastgate Centre consume compared with similar buildings?',
      options: ['15 percent', '25 percent', '35 percent', '50 percent'],
      correctAnswer: '35 percent',
      explanationVi: 'Bài giảng nói tòa nhà tiêu thụ ít hơn khoảng 35% năng lượng ("roughly 35 percent less energy").',
      explanationEn: 'The complex consumes roughly 35 percent less energy than comparable buildings.',
      evidenceQuote: 'consumes roughly 35 percent less energy than comparable buildings of the same size.',
    },
    {
      id: 'u1-l-3',
      number: 3,
      type: 'fill_blank',
      prompt: 'Microscopic waxy ridges on lotus leaves inspired engineers to create self-cleaning glass ______. (ONE WORD)',
      correctAnswer: 'facades',
      acceptedAnswers: ['facades', 'facade', 'façades'],
      explanationVi: 'Hiện tượng lá sen được mô phỏng trong mặt dựng kính tự làm sạch ("self-cleaning glass facades").',
      explanationEn: 'Engineers replicate this in self-cleaning glass facades.',
      evidenceQuote: 'a phenomenon engineers now replicate in self-cleaning glass facades.',
    },
    {
      id: 'u1-l-4',
      number: 4,
      type: 'multiple_choice',
      prompt: 'What is the main criticism mentioned regarding "superficial biomimicry"?',
      options: [
        'It costs too much to patent biological designs',
        'Copying natural shapes alone does not guarantee ecological performance',
        'Concrete thermal chimneys fail in humid climates',
        'Self-cleaning glass breaks more easily during storms',
      ],
      correctAnswer: 'Copying natural shapes alone does not guarantee ecological performance',
      explanationVi: 'Các nhà phê bình cảnh báo việc chỉ tạo hình giống vỏ sò không làm tòa nhà bền vững nếu vòng đời vật liệu và luồng khí không tối ưu.',
      explanationEn: 'Shaping a building like a seashell does not make it sustainable without real ecological efficiency.',
      evidenceQuote: 'Simply shaping a skyscraper to resemble a seashell does not make it sustainable',
    },
    {
      id: 'u1-l-5',
      number: 5,
      type: 'true_false_ng',
      prompt: 'The Eastgate Centre completely eliminates the need for electricity throughout the year.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanationVi: 'Sai (FALSE) — tòa nhà giảm khoảng 35% mức tiêu thụ năng lượng, không phải loại bỏ hoàn toàn điện năng.',
      explanationEn: 'FALSE — it reduces energy usage by roughly 35%, rather than eliminating electricity.',
      evidenceQuote: 'consumes roughly 35 percent less energy than comparable buildings',
    },
    {
      id: 'u1-l-6',
      number: 6,
      type: 'fill_blank',
      prompt: 'For next week, students should compare Pearce’s design with historic Persian ______. (ONE WORD)',
      correctAnswer: 'windcatchers',
      acceptedAnswers: ['windcatchers', 'windcatcher'],
      explanationVi: 'Câu cuối: "compare Pearce’s ventilation system with passive cooling tunnels used in historic Persian windcatchers."',
      explanationEn: 'Students must compare it with historic Persian windcatchers.',
      evidenceQuote: 'passive cooling tunnels used in historic Persian windcatchers.',
    },
  ],
};

const upperReadingSection: ExamSection = {
  id: 'ielts-u1-reading',
  skill: 'reading',
  title: 'Reading Passage 3 — Memory, Forgetting & Cognitive Efficiency',
  subtitle: 'Upper-Intermediate Academic · Writer’s Claims, Inference & Matching',
  durationMinutes: 18,
  instructionsVi:
    'Đọc bài nghiên cứu tâm lý nhận thức về vai trò tiến hóa của sự quên (forgetting) và trả lời câu hỏi 1–7.',
  instructionsEn:
    'Read the cognitive psychology passage on the adaptive role of forgetting and answer questions 1–7.',
  readingPassage: {
    title: 'Why Forgetting Is Essential for Intelligent Decision-Making',
    subtitle: 'Neuroscientists increasingly view memory decay not as a flaw, but as a vital filter.',
    paragraphs: [
      {
        label: 'A',
        text: 'Popular culture has long equated a sharp mind with an encyclopedic memory—the ability to recall dates, faces, and quotations effortlessly. Consequently, forgetting is almost universally treated as a frustrating failure of storage. Yet a growing body of neurobiological research suggests the opposite: the brain actively invests metabolic energy in weakening outdated memories so that organisms can adapt to changing environments.',
      },
      {
        label: 'B',
        text: 'In a landmark review published in Neuron, neuroscientists Blake Richards and Paul Frankland proposed that the ultimate goal of memory is not to preserve a literal recording of the past, but to optimize future decisions. When every trivial detail is retained—such as where you parked your car three Tuesdays ago—irrelevant facts compete with current information, slowing down judgment and causing cognitive overload.',
      },
      {
        label: 'C',
        text: 'This adaptive pruning becomes particularly valuable in unpredictable settings. By discarding incidental details while preserving broad patterns, the brain strengthens generalization. For instance, forgetting the exact color of a stray dog’s collar while retaining the general cue that snarling animals signal danger allows faster, safer reactions in novel encounters. Machine-learning researchers have observed a parallel phenomenon: neural networks trained with deliberate "dropout" regularization often outperform systems that memorize every training example.',
      },
      {
        label: 'D',
        text: 'Still, scholars distinguish healthy transience from pathological memory loss. Adaptive forgetting selectively fades low-utility traces while leaving emotionally salient or frequently rehearsed schemas intact. Sleep plays an indispensable regulatory role in this triage: during slow-wave sleep, hippocampal replay reinforces meaningful associations while downscaling weaker synaptic connections to restore neural capacity for the next day.',
      },
    ],
  },
  questions: [
    {
      id: 'u1-r-1',
      number: 1,
      type: 'true_false_ng',
      prompt: 'Neurobiological evidence indicates that forgetting happens purely passively without energy expenditure.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanationVi: 'Đoạn A nói rõ não bộ chủ động tiêu tốn năng lượng chuyển hóa ("actively invests metabolic energy") để làm yếu ký ức lỗi thời.',
      explanationEn: 'FALSE — Paragraph A states the brain actively invests metabolic energy in weakening outdated memories.',
      evidenceQuote: 'the brain actively invests metabolic energy in weakening outdated memories',
    },
    {
      id: 'u1-r-2',
      number: 2,
      type: 'multiple_choice',
      prompt: 'According to Richards and Frankland, what is the primary purpose of memory?',
      options: [
        'To build an exact historical archive of personal events',
        'To improve the quality of future decision-making',
        'To store visual cues rather than verbal facts',
        'To reduce the amount of sleep humans require',
      ],
      correctAnswer: 'To improve the quality of future decision-making',
      explanationVi: 'Đoạn B: mục tiêu tối thượng của trí nhớ không phải lưu bản ghi nguyên văn mà là tối ưu hóa các quyết định trong tương lai.',
      explanationEn: 'Paragraph B states the ultimate goal is to optimize future decisions.',
      evidenceQuote: 'the ultimate goal of memory is not to preserve a literal recording of the past, but to optimize future decisions.',
    },
    {
      id: 'u1-r-3',
      number: 3,
      type: 'multiple_choice',
      prompt: 'Why does the author mention "dropout" regularization in machine learning?',
      options: [
        'To argue that computers have better memories than humans',
        'To illustrate that discarding excess details improves generalization',
        'To criticize artificial intelligence for forgetting user data',
        'To prove that neural networks require slow-wave sleep',
      ],
      correctAnswer: 'To illustrate that discarding excess details improves generalization',
      explanationVi: 'Đoạn C dùng kỹ thuật "dropout" như một ví dụ song song cho thấy bỏ bớt chi tiết thừa giúp khái quát hóa tốt hơn ghi nhớ máy móc.',
      explanationEn: 'Paragraph C uses dropout as a parallel showing that avoiding memorization of every detail improves generalization.',
      evidenceQuote: 'neural networks trained with deliberate "dropout" regularization often outperform systems that memorize every training example.',
    },
    {
      id: 'u1-r-4',
      number: 4,
      type: 'fill_blank',
      prompt: 'During slow-wave sleep, hippocampal ______ strengthens meaningful associations. (ONE WORD)',
      correctAnswer: 'replay',
      acceptedAnswers: ['replay'],
      explanationVi: 'Đoạn D: "during slow-wave sleep, hippocampal replay reinforces meaningful associations".',
      explanationEn: 'Paragraph D refers to hippocampal replay during slow-wave sleep.',
      evidenceQuote: 'during slow-wave sleep, hippocampal replay reinforces meaningful associations',
    },
    {
      id: 'u1-r-5',
      number: 5,
      type: 'matching',
      prompt: 'Which paragraph differentiates normal adaptive forgetting from clinical memory disorders?',
      options: ['Paragraph A', 'Paragraph B', 'Paragraph C', 'Paragraph D'],
      correctAnswer: 'Paragraph D',
      explanationVi: 'Đoạn D mở đầu bằng: "Still, scholars distinguish healthy transience from pathological memory loss."',
      explanationEn: 'Paragraph D distinguishes healthy transience from pathological memory loss.',
      evidenceQuote: 'Still, scholars distinguish healthy transience from pathological memory loss.',
    },
    {
      id: 'u1-r-6',
      number: 6,
      type: 'true_false_ng',
      prompt: 'Individuals who remember every parking spot from past weeks score higher on standardized IQ tests.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'NOT GIVEN',
      explanationVi: 'Bài đọc có ví dụ chỗ đỗ xe 3 tuần trước (Đoạn B) nhưng không hề nhắc đến bài test IQ.',
      explanationEn: 'NOT GIVEN — standardized IQ tests are not mentioned anywhere in the text.',
    },
    {
      id: 'u1-r-7',
      number: 7,
      type: 'fill_blank',
      prompt: 'Retaining irrelevant trivia competes with current facts and can cause cognitive ______. (ONE WORD)',
      correctAnswer: 'overload',
      acceptedAnswers: ['overload'],
      explanationVi: 'Đoạn B: "slowing down judgment and causing cognitive overload."',
      explanationEn: 'Paragraph B states irrelevant facts cause cognitive overload.',
      evidenceQuote: 'slowing down judgment and causing cognitive overload.',
    },
  ],
};

const upperWritingSection: ExamSection = {
  id: 'ielts-u1-writing',
  skill: 'writing',
  title: 'Writing Task 2 — AI Automation & Universal Reskilling',
  subtitle: 'Upper-Intermediate Discussion + Opinion Essay (Target Band 7.0–7.5)',
  durationMinutes: 35,
  instructionsVi:
    'Viết bài luận học thuật Task 2 tối thiểu 250 từ phân tích cả hai luồng quan điểm và trình bày lập trường cá nhân rõ ràng.',
  instructionsEn:
    'Write an academic Task 2 essay (min 250 words) discussing both views and presenting a clear personal stance.',
  writingTasks: [
    {
      id: 'u1-w-1',
      taskNumber: 2,
      title: 'Discussion + Opinion: Responsibility for Reskilling in the AI Era',
      prompt:
        'As artificial intelligence automates a growing share of white-collar jobs, some argue that governments should fund lifelong reskilling programs for all citizens. Others believe private companies that deploy automation should bear the primary financial responsibility. Discuss both views and give your own opinion.',
      instructionVi:
        'Phân tích thuyết phục cả 2 góc nhìn (trách nhiệm của nhà nước vs. doanh nghiệp), sau đó đưa ra quan điểm cá nhân (ví dụ: mô hình đồng tài trợ công–tư) với từ vựng học thuật Band 7.5+.',
      minWords: 250,
      suggestedMinutes: 35,
      outlineHintsVi: [
        'Introduction: Paraphrase làn sóng tự động hóa AI + thesis ủng hộ mô hình chia sẻ trách nhiệm giữa nhà nước và doanh nghiệp.',
        'Body 1 (Lập luận nhà nước tài trợ): Giáo dục/đào tạo nghề là hàng hóa công, bảo vệ lao động ở doanh nghiệp nhỏ và ổn định xã hội.',
        'Body 2 (Lập luận doanh nghiệp chịu trách nhiệm): Công ty hưởng lợi trực tiếp từ cắt giảm chi phí nhờ AI, đồng thời biết rõ kỹ năng thực tế thị trường cần.',
        'Conclusion: Khẳng định hợp tác công–tư (thuế/quỹ đào tạo từ doanh nghiệp + hạ tầng giáo dục của nhà nước) là giải pháp bền vững nhất.',
      ],
      modelAnswer:
        'The rapid integration of artificial intelligence into analytical and administrative roles has sparked intense debate over who should finance workforce retraining. While some contend that governments must fund universal reskilling, others insist that corporations profiting from automation should shoulder the cost. In my view, a co-funded public–private framework is the most equitable and practical solution.\n\nProponents of state-funded reskilling emphasize that workforce stability is a public good. When automation displaces clerks, translators, or junior analysts, the resulting unemployment affects entire communities rather than isolated firms. Moreover, small and medium-sized enterprises rarely possess the capital to run comprehensive retraining academies. Governments, through public universities and vocational networks, are uniquely positioned to guarantee equal access to career transitions regardless of a worker’s previous employer.\n\nOn the other hand, holding private enterprises financially accountable carries strong economic logic. Corporations that deploy AI systems capture substantial productivity dividends and payroll savings; expecting taxpayers alone to absorb the social externalities of disruption is arguably unfair. Furthermore, private employers have immediate visibility into emerging technical competencies, enabling them to design training curricula that remain aligned with real labor-market demand rather than outdated syllabuses.\n\nUltimately, neither sector can solve structural technological displacement alone. A balanced approach—in which large automation-driven firms contribute to a national reskilling levy while governments administer accredited, portable training vouchers—combines corporate accountability with universal fairness.',
      keyVocabulary: [
        'co-funded public–private framework',
        'social externalities',
        'productivity dividends',
        'structural technological displacement',
        'portable training vouchers',
      ],
    },
  ],
};

const upperSpeakingSection: ExamSection = {
  id: 'ielts-u1-speaking',
  skill: 'speaking',
  title: 'Speaking Part 2 & Part 3 — An Innovation That Changed Society',
  subtitle: 'Upper-Intermediate Long Turn & Policy Discussion (Target Band 7.0–7.5)',
  durationMinutes: 12,
  instructionsVi:
    'Trả lời Cue Card Part 2 (2 phút) và câu hỏi phản biện chuyên sâu Part 3. Chú trọng collocations tự nhiên, cấu trúc câu phức và lập luận mạch lạc.',
  instructionsEn:
    'Complete the Part 2 long turn (2 min) and Part 3 analytical prompt focusing on natural collocations and complex structures.',
  speakingPrompts: [
    {
      id: 'u1-s-1',
      part: 2,
      title: 'Part 2 — Cue Card: A Modern Innovation You Rely On',
      question: 'Describe a technological innovation that has significantly changed the way you work or study.',
      cueCardPoints: [
        'What the innovation is',
        'When you first started using it',
        'How it changed your workflow compared to before',
        'And explain whether you think it has any drawbacks',
      ],
      prepSeconds: 60,
      speakSeconds: 120,
      tipsVi: 'Tránh kể chung chung "smartphone"; hãy chọn một công cụ cụ thể (ví dụ: AI speech feedback, spaced-repetition flashcards, cloud collaboration) và phân tích cả mặt trái.',
      modelAnswer:
        'A technological innovation that has fundamentally reshaped how I study is spaced-repetition software combined with AI speech analysis. I started using it roughly two years ago when I was preparing for university exams and struggling to retain academic vocabulary. Before adopting it, I used to highlight textbooks passively and cram the night before tests, which meant I forgot most concepts within a fortnight. Now, the algorithm schedules reviews right before my memory fades, while voice feedback pinpoints subtle pronunciation errors in real time. That said, it does have a minor drawback: it is tempting to chase daily streak numbers instead of applying new vocabulary in authentic conversations.',
      usefulPhrases: [
        'has fundamentally reshaped how I...',
        'within a fortnight',
        'pinpoints subtle errors in real time',
        'That said, it does carry a minor drawback...',
      ],
    },
    {
      id: 'u1-s-2',
      part: 3,
      title: 'Part 3 — Technology, Attention & Critical Thinking',
      question:
        'Some educators worry that relying heavily on AI tools weakens students’ independent critical thinking. To what extent do you agree?',
      speakSeconds: 90,
      tipsVi: 'Thể hiện tư duy đa chiều (nuanced stance): đồng ý có điều kiện (it depends on HOW students use it) + đưa ví dụ đối chiếu cụ thể.',
      modelAnswer:
        'I largely agree that uncritical reliance on AI can erode independent reasoning, though the outcome depends heavily on how learners are taught to engage with these tools. If a student simply pastes an essay prompt into a chatbot and submits the output untouched, they bypass the mental friction required to synthesize arguments and spot logical fallacies. However, when AI is used as a Socratic sparring partner—challenging a student’s thesis or highlighting blind spots in an outline—it can actually sharpen analytical depth. Consequently, assessment methods should evolve toward oral defenses and process-based evaluation rather than banning technology outright.',
      usefulPhrases: [
        'uncritical reliance on...',
        'bypass the mental friction required to...',
        'a Socratic sparring partner',
        'rather than banning ... outright',
      ],
    },
  ],
};

export const UPPER_EXAMS: ExamTemplate[] = [
  {
    id: 'ielts-upper-full-1',
    cert: 'ielts',
    mode: 'full',
    level: 'upper',
    bandRange: '7.0 – 7.5',
    cefr: 'C1',
    skills: ['listening', 'reading', 'writing', 'speaking'],
    title: 'IELTS Upper-Intermediate Full Mock Test #1',
    titleVi: 'Đề thi thử IELTS Full 4 kỹ năng — Upper (Band 7.0–7.5)',
    descriptionVi:
      'Đề thi mức mục tiêu 7.0–7.5 với bài giảng Section 4, bài đọc khoa học thần kinh Passage 3, luận học thuật AI và Speaking Part 2–3.',
    descriptionEn:
      'Target Band 7.0–7.5 full mock test with Section 4 lecture, neuroscience Passage 3, AI policy essay, and Parts 2–3 speaking.',
    topic: 'Biomimicry, Cognitive Science & AI Society',
    durationMinutes: 75,
    questionCount: 16,
    sections: [
      upperListeningSection,
      upperReadingSection,
      upperWritingSection,
      upperSpeakingSection,
    ],
  },
  {
    id: 'ielts-upper-mini-listening',
    cert: 'ielts',
    mode: 'mini',
    level: 'upper',
    bandRange: '7.0 – 7.5',
    cefr: 'C1',
    skills: ['listening'],
    title: 'IELTS Listening Mini Test — Bio-Inspired Architecture',
    titleVi: 'Mini Test Listening — Kiến trúc mô phỏng sinh học (Band 7.0–7.5)',
    descriptionVi:
      'Luyện nghe độc thoại học thuật Section 4 với tốc độ tự nhiên, từ vựng chuyên ngành và câu hỏi suy luận.',
    descriptionEn:
      'Academic Section 4 monologue with specialized terminology and inference questions.',
    topic: 'Architecture & Sustainability',
    durationMinutes: 10,
    questionCount: 6,
    sections: [upperListeningSection],
  },
  {
    id: 'ielts-upper-mini-reading',
    cert: 'ielts',
    mode: 'mini',
    level: 'upper',
    bandRange: '7.0 – 7.5',
    cefr: 'C1',
    skills: ['reading'],
    title: 'IELTS Reading Mini Test — Adaptive Forgetting',
    titleVi: 'Mini Test Reading — Vai trò tiến hóa của sự quên (Band 7.0–7.5)',
    descriptionVi:
      'Luyện đọc Passage 3 học thuật sâu về khoa học thần kinh với câu hỏi suy luận mục đích tác giả và paraphrase cao.',
    descriptionEn:
      'Passage 3 neuroscience reading with author purpose, paraphrase traps, and matching.',
    topic: 'Neuroscience & Psychology',
    durationMinutes: 18,
    questionCount: 7,
    sections: [upperReadingSection],
  },
  {
    id: 'ielts-upper-mini-writing',
    cert: 'ielts',
    mode: 'mini',
    level: 'upper',
    bandRange: '7.0 – 7.5',
    cefr: 'C1',
    skills: ['writing'],
    title: 'IELTS Writing Mini Test — AI Reskilling Responsibility',
    titleVi: 'Mini Test Writing — Trách nhiệm đào tạo lại thời AI (Band 7.0–7.5)',
    descriptionVi:
      'Luyện viết Task 2 dạng Discuss both views & give your opinion với chấm điểm chuẩn 4 tiêu chí IELTS.',
    descriptionEn:
      'Task 2 Discussion + Opinion essay on AI automation with 4-criteria IELTS grading.',
    topic: 'AI Economy & Public Policy',
    durationMinutes: 35,
    questionCount: 1,
    sections: [upperWritingSection],
  },
  {
    id: 'ielts-upper-mini-speaking',
    cert: 'ielts',
    mode: 'mini',
    level: 'upper',
    bandRange: '7.0 – 7.5',
    cefr: 'C1',
    skills: ['speaking'],
    title: 'IELTS Speaking Mini Test — Innovation & Critical Thinking',
    titleVi: 'Mini Test Speaking — Công nghệ & Tư duy phản biện (Band 7.0–7.5)',
    descriptionVi:
      'Luyện nói Part 2 & Part 3 chuyên sâu với tiêu chí Lexical Resource & Coherence ở mức Band 7.0+.',
    descriptionEn:
      'Deep Part 2 & Part 3 speaking practice targeting Band 7.0+ lexical resource and coherence.',
    topic: 'Technology & Education',
    durationMinutes: 12,
    questionCount: 2,
    sections: [upperSpeakingSection],
  },
];
