import type { ExamSection, ExamTemplate } from '../exams.types';

const foundationListeningSection: ExamSection = {
  id: 'ielts-f1-listening',
  skill: 'listening',
  title: 'Listening Section 1 — Library Membership Registration',
  subtitle: 'Everyday social dialogue · Form completion & Multiple choice',
  durationMinutes: 8,
  instructionsVi:
    'Nghe đoạn hội thoại giữa sinh viên và thủ thư tại thư viện thành phố, sau đó trả lời các câu hỏi từ 1 đến 6.',
  instructionsEn:
    'Listen to a conversation between a student and a city librarian, then answer questions 1 to 6.',
  listeningContextVi: 'Tại quầy lễ tân Thư viện Trung tâm Riverside',
  listeningScript: [
    {
      speaker: 'Librarian',
      voiceRole: 'female',
      text: 'Good morning! Welcome to Riverside Central Library. How can I help you today?',
    },
    {
      speaker: 'Minh',
      voiceRole: 'male',
      text: 'Hi, I just moved here for university and I would like to register for a library card.',
    },
    {
      speaker: 'Librarian',
      voiceRole: 'female',
      text: 'Of course! Let me take a few details. Could I have your full name, please?',
    },
    {
      speaker: 'Minh',
      voiceRole: 'male',
      text: 'Sure, it is Minh Nguyen. I am staying on Oakwood Avenue, flat number 14.',
    },
    {
      speaker: 'Librarian',
      voiceRole: 'female',
      text: 'Got it, 14 Oakwood Avenue. Since you are a full-time student, your annual membership is completely free. Normally adult members pay 25 dollars a year.',
    },
    {
      speaker: 'Minh',
      voiceRole: 'male',
      text: 'That is great news! How many books can I borrow at one time?',
    },
    {
      speaker: 'Librarian',
      voiceRole: 'female',
      text: 'Standard members can take up to 8 books, and you can keep them for 3 weeks. If you need extra time, you can renew them online once.',
    },
    {
      speaker: 'Minh',
      voiceRole: 'male',
      text: 'Do you also have quiet study rooms I can book for my group project?',
    },
    {
      speaker: 'Librarian',
      voiceRole: 'female',
      text: 'Yes, we have six study rooms on the second floor. They are open from 8:30 in the morning until 9:00 in the evening on weekdays, and until 6:00 on weekends.',
    },
    {
      speaker: 'Minh',
      voiceRole: 'male',
      text: 'Wonderful. What document do I need to show to activate my card today?',
    },
    {
      speaker: 'Librarian',
      voiceRole: 'female',
      text: 'Just your student ID card and a proof of address, such as a utility bill or housing contract.',
    },
  ],
  questions: [
    {
      id: 'f1-l-1',
      number: 1,
      type: 'fill_blank',
      prompt: 'Applicant’s street address: Flat 14, ______ Avenue. (ONE WORD)',
      correctAnswer: 'Oakwood',
      acceptedAnswers: ['oakwood'],
      explanationVi: 'Minh nói rõ địa chỉ: "I am staying on Oakwood Avenue, flat number 14."',
      explanationEn: 'Minh states: "I am staying on Oakwood Avenue, flat number 14."',
      evidenceQuote: 'I am staying on Oakwood Avenue, flat number 14.',
    },
    {
      id: 'f1-l-2',
      number: 2,
      type: 'multiple_choice',
      prompt: 'How much does Minh have to pay for his annual library membership?',
      options: ['Nothing (Free)', '$14', '$25', '$8'],
      correctAnswer: 'Nothing (Free)',
      explanationVi: 'Thủ thư nói sinh viên toàn thời gian được miễn phí, còn người lớn thông thường mới đóng $25.',
      explanationEn: 'The librarian says full-time student membership is completely free ($25 is for standard adults).',
      evidenceQuote: 'Since you are a full-time student, your annual membership is completely free.',
    },
    {
      id: 'f1-l-3',
      number: 3,
      type: 'fill_blank',
      prompt: 'Maximum number of books a member can borrow at once: ______ books. (ONE NUMBER)',
      correctAnswer: '8',
      acceptedAnswers: ['8', 'eight'],
      explanationVi: 'Thủ thư thông báo có thể mượn tối đa 8 cuốn sách cùng lúc.',
      explanationEn: 'Standard members can borrow up to 8 books at one time.',
      evidenceQuote: 'Standard members can take up to 8 books, and you can keep them for 3 weeks.',
    },
    {
      id: 'f1-l-4',
      number: 4,
      type: 'multiple_choice',
      prompt: 'Where are the quiet study rooms located?',
      options: ['Ground floor', 'First floor', 'Second floor', 'Basement'],
      correctAnswer: 'Second floor',
      explanationVi: 'Thủ thư nói: "we have six study rooms on the second floor."',
      explanationEn: 'There are six study rooms on the second floor.',
      evidenceQuote: 'Yes, we have six study rooms on the second floor.',
    },
    {
      id: 'f1-l-5',
      number: 5,
      type: 'multiple_choice',
      prompt: 'What time do the study rooms close on weekends?',
      options: ['5:00 PM', '6:00 PM', '8:30 PM', '9:00 PM'],
      correctAnswer: '6:00 PM',
      explanationVi: 'Ngày thường mở đến 9:00 tối, còn cuối tuần đóng cửa lúc 6:00 tối.',
      explanationEn: 'They stay open until 9:00 PM on weekdays and until 6:00 PM on weekends.',
      evidenceQuote: 'until 9:00 in the evening on weekdays, and until 6:00 on weekends.',
    },
    {
      id: 'f1-l-6',
      number: 6,
      type: 'true_false_ng',
      prompt: 'Members can renew borrowed books online up to three times.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanationVi: 'Sai (FALSE) vì thủ thư nói chỉ được gia hạn online MỘT lần ("you can renew them online once").',
      explanationEn: 'FALSE — the librarian says books can only be renewed online once.',
      evidenceQuote: 'If you need extra time, you can renew them online once.',
    },
  ],
};

const foundationReadingSection: ExamSection = {
  id: 'ielts-f1-reading',
  skill: 'reading',
  title: 'Reading Passage 1 — Urban Community Gardens',
  subtitle: 'General & Academic Foundation · True/False/NG, Multiple Choice & Completion',
  durationMinutes: 12,
  instructionsVi:
    'Đọc đoạn văn về vườn cộng đồng trong đô thị và trả lời các câu hỏi từ 1 đến 6.',
  instructionsEn:
    'Read the passage about urban community gardens and answer questions 1 to 6.',
  readingPassage: {
    title: 'How Community Gardens Are Changing Modern Cities',
    subtitle: 'Small green spaces bring fresh food, lower temperatures, and stronger neighborhoods.',
    paragraphs: [
      {
        label: 'A',
        text: 'In many rapidly growing cities, empty concrete lots are being transformed into lively community gardens. Started often by local residents or schools, these shared plots allow city dwellers to grow herbs, tomatoes, leafy greens, and seasonal flowers even if they live in apartments without balconies.',
      },
      {
        label: 'B',
        text: 'Beyond fresh produce, community gardens offer measurable health benefits. A 2024 survey conducted across twelve European towns found that residents who spent at least two hours a week gardening reported lower stress levels and walked 30 percent more than neighbors who did not participate.',
      },
      {
        label: 'C',
        text: 'Urban planners also value these spaces for environmental reasons. Soil and plants absorb heavy rainwater, which helps reduce street flooding after summer storms. In addition, green beds cool the surrounding air by up to two degrees Celsius compared with bare asphalt parking areas.',
      },
      {
        label: 'D',
        text: 'However, keeping a garden running is not always simple. The biggest challenge mentioned by organizers is securing long-term land permission from city councils. Without a multi-year lease, volunteers hesitate to invest in rainwater tanks, tool sheds, or fruit trees that take several years to mature.',
      },
    ],
  },
  questions: [
    {
      id: 'f1-r-1',
      number: 1,
      type: 'true_false_ng',
      prompt: 'Apartment residents without balconies can still grow vegetables in community gardens.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'TRUE',
      explanationVi: 'Đoạn A khẳng định cư dân sống ở căn hộ không có ban công vẫn có thể trồng rau củ và hoa tại đây.',
      explanationEn: 'Paragraph A states city dwellers can grow herbs and vegetables even if they live in apartments without balconies.',
      evidenceQuote: 'even if they live in apartments without balconies.',
    },
    {
      id: 'f1-r-2',
      number: 2,
      type: 'multiple_choice',
      prompt: 'According to the 2024 European survey, gardeners walked how much more than non-participants?',
      options: ['12 percent more', '20 percent more', '30 percent more', '50 percent more'],
      correctAnswer: '30 percent more',
      explanationVi: 'Đoạn B nêu rõ: "walked 30 percent more than neighbors who did not participate."',
      explanationEn: 'Paragraph B notes they walked 30 percent more than non-participating neighbors.',
      evidenceQuote: 'walked 30 percent more than neighbors who did not participate.',
    },
    {
      id: 'f1-r-3',
      number: 3,
      type: 'true_false_ng',
      prompt: 'Community gardens completely eliminate flooding in major cities.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanationVi: 'Đoạn C chỉ nói vườn cộng đồng "helps reduce street flooding" (giúp giảm), không phải loại bỏ hoàn toàn.',
      explanationEn: 'FALSE — Paragraph C says they help reduce flooding, not completely eliminate it.',
      evidenceQuote: 'which helps reduce street flooding after summer storms.',
    },
    {
      id: 'f1-r-4',
      number: 4,
      type: 'fill_blank',
      prompt: 'Green beds can cool nearby air by up to ______ degrees Celsius compared to asphalt. (ONE WORD OR NUMBER)',
      correctAnswer: 'two',
      acceptedAnswers: ['two', '2'],
      explanationVi: 'Đoạn C: "cool the surrounding air by up to two degrees Celsius".',
      explanationEn: 'Paragraph C states up to two degrees Celsius.',
      evidenceQuote: 'cool the surrounding air by up to two degrees Celsius',
    },
    {
      id: 'f1-r-5',
      number: 5,
      type: 'true_false_ng',
      prompt: 'Most community gardens sell their extra tomatoes at local weekend markets.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'NOT GIVEN',
      explanationVi: 'Bài đọc không hề đề cập đến việc bán cà chua dư tại chợ cuối tuần.',
      explanationEn: 'NOT GIVEN — selling extra produce at weekend markets is never mentioned.',
    },
    {
      id: 'f1-r-6',
      number: 6,
      type: 'multiple_choice',
      prompt: 'What is the main obstacle reported by garden organizers?',
      options: [
        'Finding enough sunlight in cities',
        'Getting long-term land permission from councils',
        'Buying organic tomato seeds',
        'Training young volunteers to water plants',
      ],
      correctAnswer: 'Getting long-term land permission from councils',
      explanationVi: 'Đoạn D nêu rõ thử thách lớn nhất là xin phép sử dụng đất dài hạn từ hội đồng thành phố.',
      explanationEn: 'Paragraph D identifies securing long-term land permission from city councils as the biggest challenge.',
      evidenceQuote: 'The biggest challenge mentioned by organizers is securing long-term land permission from city councils.',
    },
  ],
};

const foundationWritingSection: ExamSection = {
  id: 'ielts-f1-writing',
  skill: 'writing',
  title: 'Writing Task 2 — Daily Exercise vs. Busy Schedules',
  subtitle: 'Foundation Essay · Opinion & Reasons (Target Band 4.5–5.5)',
  durationMinutes: 20,
  instructionsVi:
    'Viết một bài luận ngắn bằng tiếng Anh (tối thiểu 150 từ ở mức Foundation) trình bày quan điểm của bạn với ví dụ rõ ràng.',
  instructionsEn:
    'Write a structured English essay (minimum 150 words for Foundation level) giving reasons and examples.',
  writingTasks: [
    {
      id: 'f1-w-1',
      taskNumber: 2,
      title: 'Opinion Essay: Daily Exercise for Students and Workers',
      prompt:
        'Many people today say they are too busy with work or study to exercise regularly. Do you think everyone should spend at least 30 minutes a day doing physical activity? Give reasons for your answer and include relevant examples from your own knowledge or experience.',
      instructionVi:
        'Nêu rõ bạn đồng ý hay không đồng ý, đưa ra 2 lý do chính (sức khỏe thể chất & tinh thần/hiệu suất học tập) và kết luận ngắn gọn.',
      minWords: 150,
      suggestedMinutes: 20,
      outlineHintsVi: [
        'Mở bài: Diễn đạt lại đề bài + nêu quan điểm đồng ý (I strongly agree that...).',
        'Thân bài 1: Lợi ích sức khỏe (ngủ ngon hơn, tránh đau lưng do ngồi nhiều, tăng sức đề kháng).',
        'Thân bài 2: Giảm căng thẳng & tăng tập trung học/làm việc; có thể tận dụng đi bộ hoặc đạp xe 30 phút.',
        'Kết bài: Tóm tắt 2 ý chính và khẳng định 30 phút/ngày là hoàn toàn khả thi.',
      ],
      modelAnswer:
        'In modern life, many workers and students complain that their tight schedules leave no time for exercise. However, I strongly agree that everyone should dedicate at least 30 minutes each day to physical activity because it protects long-term health and improves daily productivity.\n\nFirstly, regular movement is essential for keeping the body strong. People who sit in front of computers for eight hours a day often suffer from back pain, weight gain, and poor sleep. A short jog, swimming session, or brisk walk after work helps improve blood circulation and lowers the risk of heart disease.\n\nSecondly, exercise has an immediate positive effect on mental focus. When students take a 30-minute break to play badminton or stretch, they return to their desks feeling refreshed and less stressed. Moreover, fitting half an hour into a busy day is realistic if people choose simple habits such as taking the stairs or cycling to school.\n\nIn conclusion, spending 30 minutes on daily exercise is a small investment that brings lasting physical and mental benefits, so everyone should make it a priority.',
      keyVocabulary: [
        'tight schedules',
        'dedicate ... to',
        'physical activity',
        'blood circulation',
        'mental focus',
        'brisk walk',
      ],
    },
  ],
};

const foundationSpeakingSection: ExamSection = {
  id: 'ielts-f1-speaking',
  skill: 'speaking',
  title: 'Speaking Part 1 & Part 2 — Hometown & Favorite Place',
  subtitle: 'Foundation Interview & Cue Card (Target Band 4.5–5.5)',
  durationMinutes: 10,
  instructionsVi:
    'Nghe câu hỏi của giám khảo, bấm ghi âm để trả lời (hoặc gõ câu trả lời nếu không có micro). AI giám khảo sẽ chấm theo 4 tiêu chí IELTS Speaking.',
  instructionsEn:
    'Listen to the examiner, record your voice response (or type a transcript if no mic is available). The AI examiner scores all 4 IELTS criteria.',
  speakingPrompts: [
    {
      id: 'f1-s-1',
      part: 1,
      title: 'Part 1 — Hometown & Daily Routine',
      question:
        'Can you tell me a little bit about your hometown? What do you like most about living there?',
      speakSeconds: 45,
      tipsVi: 'Trả lời 3–4 câu: tên thành phố/tỉnh, đặc điểm nổi bật (đồ ăn, thời tiết, con người) và lý do bạn thích.',
      modelAnswer:
        'I come from Da Nang, a coastal city in central Vietnam. What I love most about my hometown is the combination of clean beaches and friendly local people. Even though the city is growing quickly, the traffic is still quite manageable and the street food is delicious and affordable.',
      usefulPhrases: [
        'I come from...',
        'What I love most about it is...',
        'It is well-known for...',
        'The atmosphere is very welcoming.',
      ],
    },
    {
      id: 'f1-s-2',
      part: 2,
      title: 'Part 2 — Cue Card: A Quiet Place You Like to Visit',
      question: 'Describe a quiet place where you like to spend time.',
      cueCardPoints: [
        'Where this place is',
        'How often you go there',
        'What you usually do there',
        'And explain why you enjoy spending time in this quiet place',
      ],
      prepSeconds: 60,
      speakSeconds: 90,
      tipsVi: 'Đi lần lượt qua cả 4 gợi ý trên thẻ Cue Card, dùng thì hiện tại đơn và thêm 1 kỷ niệm cụ thể.',
      modelAnswer:
        'A quiet place that I really enjoy visiting is a small neighborhood library near my university. It is located on a peaceful tree-lined street about ten minutes away by motorbike. I usually go there two or three times a week, especially in the late afternoon when my classes finish. Whenever I visit, I choose a seat next to the large window, review my English vocabulary, and read magazines. I love this place because it helps me escape the noise of the main road and focus completely on my goals.',
      usefulPhrases: [
        'It is located in...',
        'Whenever I have free time...',
        'It helps me recharge my batteries',
        'Away from the hustle and bustle',
      ],
    },
  ],
};

export const FOUNDATION_EXAMS: ExamTemplate[] = [
  {
    id: 'ielts-foundation-full-1',
    cert: 'ielts',
    mode: 'full',
    level: 'foundation',
    bandRange: '4.0 – 5.0',
    cefr: 'A2 – B1',
    skills: ['listening', 'reading', 'writing', 'speaking'],
    title: 'IELTS Foundation Full Mock Test #1',
    titleVi: 'Đề thi thử IELTS Full 4 kỹ năng — Foundation (Band 4.0–5.0)',
    descriptionVi:
      'Bài thi tổng hợp đủ 4 kỹ năng Listening, Reading, Writing và Speaking ở mức nền tảng, giúp làm quen cấu trúc đề IELTS và đồng hồ đếm ngược.',
    descriptionEn:
      'Complete 4-skill IELTS mock test at Foundation level covering Listening, Reading, Writing, and Speaking with countdown timing.',
    topic: 'Everyday Life, Urban Green Spaces & Lifestyle',
    durationMinutes: 50,
    questionCount: 15,
    sections: [
      foundationListeningSection,
      foundationReadingSection,
      foundationWritingSection,
      foundationSpeakingSection,
    ],
  },
  {
    id: 'ielts-foundation-mini-listening',
    cert: 'ielts',
    mode: 'mini',
    level: 'foundation',
    bandRange: '4.0 – 5.0',
    cefr: 'A2 – B1',
    skills: ['listening'],
    title: 'IELTS Listening Mini Test — Library Registration',
    titleVi: 'Mini Test Listening — Đăng ký thẻ thư viện (Band 4.0–5.0)',
    descriptionVi:
      'Luyện nghe hội thoại Section 1 về thông tin cá nhân, con số, giờ mở cửa và quy định cơ bản.',
    descriptionEn:
      'Section 1 everyday dialogue focusing on names, numbers, opening hours, and basic rules.',
    topic: 'Library & Campus Services',
    durationMinutes: 8,
    questionCount: 6,
    sections: [foundationListeningSection],
  },
  {
    id: 'ielts-foundation-mini-reading',
    cert: 'ielts',
    mode: 'mini',
    level: 'foundation',
    bandRange: '4.0 – 5.0',
    cefr: 'A2 – B1',
    skills: ['reading'],
    title: 'IELTS Reading Mini Test — Urban Community Gardens',
    titleVi: 'Mini Test Reading — Vườn cộng đồng đô thị (Band 4.0–5.0)',
    descriptionVi:
      'Luyện đọc hiểu với dạng True/False/Not Given, trắc nghiệm và điền từ ngắn ở trình độ nền tảng.',
    descriptionEn:
      'Practice True/False/Not Given, multiple choice, and short gap-fill questions.',
    topic: 'Environment & Community',
    durationMinutes: 12,
    questionCount: 6,
    sections: [foundationReadingSection],
  },
  {
    id: 'ielts-foundation-mini-writing',
    cert: 'ielts',
    mode: 'mini',
    level: 'foundation',
    bandRange: '4.0 – 5.0',
    cefr: 'A2 – B1',
    skills: ['writing'],
    title: 'IELTS Writing Mini Test — Daily Exercise Opinion',
    titleVi: 'Mini Test Writing — Quan điểm về tập thể dục mỗi ngày (Band 4.0–5.0)',
    descriptionVi:
      'Luyện viết bài luận Task 2 căn bản có dàn ý gợi ý và AI chấm điểm theo 4 tiêu chí IELTS.',
    descriptionEn:
      'Practice a foundational Task 2 opinion essay with guided outlines and AI 4-criteria grading.',
    topic: 'Health & Daily Habits',
    durationMinutes: 20,
    questionCount: 1,
    sections: [foundationWritingSection],
  },
  {
    id: 'ielts-foundation-mini-speaking',
    cert: 'ielts',
    mode: 'mini',
    level: 'foundation',
    bandRange: '4.0 – 5.0',
    cefr: 'A2 – B1',
    skills: ['speaking'],
    title: 'IELTS Speaking Mini Test — Hometown & Quiet Place',
    titleVi: 'Mini Test Speaking — Quê hương & Nơi yên tĩnh (Band 4.0–5.0)',
    descriptionVi:
      'Thực hành IELTS Speaking Part 1 và Part 2 (Cue Card) có giọng giám khảo đọc đề và AI chấm band.',
    descriptionEn:
      'Practice IELTS Speaking Part 1 & Part 2 Cue Card with examiner audio and AI band scoring.',
    topic: 'Hometown & Personal Preferences',
    durationMinutes: 10,
    questionCount: 2,
    sections: [foundationSpeakingSection],
  },
];
