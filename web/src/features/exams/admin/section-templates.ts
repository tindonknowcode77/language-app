import type {
  AdminExamSection,
  ExamCertType,
  ExamSkill,
} from '@/lib/exam-types';

/** Creates a ready-to-edit starter section when Admin clicks "+ Add Skill Section". */
export function createStarterSection(
  skill: ExamSkill,
  cert: ExamCertType,
): AdminExamSection {
  const uid = `${skill}-${Date.now().toString(36)}`;
  const unit: 'words' | 'chars' = cert === 'ielts' ? 'words' : 'chars';

  if (skill === 'vocabulary') {
    return {
      id: uid,
      skill: 'vocabulary',
      title: `${cert.toUpperCase()} 文字・語彙 (Từ vựng & Kanji)`,
      subtitle: 'Kanji Reading, Kanji Writing & Context Vocabulary',
      durationMinutes: 10,
      instructionsVi:
        'Chọn cách đọc Kanji, chữ Kanji hoặc từ vựng thích hợp nhất cho mỗi câu.',
      instructionsEn:
        'Choose the correct Kanji reading, Kanji writing, or contextual vocabulary.',
      questions: [
        {
          id: `${uid}-q1`,
          number: 1,
          type: 'multiple_choice',
          prompt: 'あした ともだちと 【約束】が あります。(Chọn cách đọc đúng của 「約束」)',
          options: ['やくそく', 'やすそく', 'やくぞく', 'やそく'],
          correctAnswer: 'やくそく',
          explanationVi: '約束 (やくそく) nghĩa là cuộc hẹn / lời hứa.',
          explanationEn: '約束 is read やくそく (promise / appointment).',
        },
      ],
    };
  }

  if (skill === 'grammar') {
    return {
      id: uid,
      skill: 'grammar',
      title: `${cert.toUpperCase()} 文法 (Ngữ pháp)`,
      subtitle: 'Particles, Sentence Patterns & Conjugation',
      durationMinutes: 10,
      instructionsVi:
        'Chọn trợ từ hoặc mẫu ngữ pháp chính xác nhất để hoàn thành câu.',
      instructionsEn:
        'Select the most accurate particle or grammar pattern to complete each sentence.',
      questions: [
        {
          id: `${uid}-q1`,
          number: 1,
          type: 'multiple_choice',
          prompt: 'まいにち 日本語を べんきょうした（　　）、少しずつ 話せるように なりました。',
          options: ['おかげで', 'せいで', 'ばかりに', 'くせに'],
          correctAnswer: 'おかげで',
          explanationVi: '～おかげで dùng cho nguyên nhân dẫn đến kết quả tích cực ("nhờ có...").',
          explanationEn: '～おかげで expresses a positive cause ("thanks to...").',
        },
      ],
    };
  }

  if (skill === 'listening') {
    return {
      id: uid,
      skill: 'listening',
      title: `${cert.toUpperCase()} Listening Section`,
      subtitle: 'Dialogue · Multiple Choice & Gap Fill',
      durationMinutes: 10,
      instructionsVi: 'Nghe đoạn hội thoại và trả lời các câu hỏi bên dưới.',
      instructionsEn: 'Listen to the conversation and answer the questions below.',
      listeningContextVi: 'Ngữ cảnh hội thoại',
      listeningScript: [
        { speaker: 'Speaker A', voiceRole: 'female', text: 'Hello! How can I help you today?' },
        { speaker: 'Speaker B', voiceRole: 'male', text: 'I would like to ask about the schedule.' },
      ],
      questions: [
        {
          id: `${uid}-q1`,
          number: 1,
          type: 'multiple_choice',
          prompt: 'What does Speaker B want to ask about?',
          options: ['The schedule', 'The weather', 'The price', 'The location'],
          correctAnswer: 'The schedule',
          explanationVi: 'Người B nói rõ muốn hỏi về lịch trình (the schedule).',
          explanationEn: 'Speaker B asks about the schedule.',
        },
      ],
    };
  }

  if (skill === 'reading') {
    return {
      id: uid,
      skill: 'reading',
      title: `${cert.toUpperCase()} Reading Passage`,
      subtitle: 'Reading Comprehension',
      durationMinutes: 15,
      instructionsVi: 'Đọc kỹ đoạn văn bên trái và trả lời câu hỏi bên phải.',
      instructionsEn: 'Read the passage carefully and answer the questions.',
      readingPassage: {
        title: 'Sample Reading Title',
        subtitle: 'Short subtitle',
        paragraphs: [
          { label: 'A', text: 'Enter paragraph A content here...' },
          { label: 'B', text: 'Enter paragraph B content here...' },
        ],
      },
      questions: [
        {
          id: `${uid}-q1`,
          number: 1,
          type: 'true_false_ng',
          prompt: 'Sample statement to evaluate against the passage.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'TRUE',
          explanationVi: 'Giải thích đáp án bằng tiếng Việt.',
          explanationEn: 'Explanation in English.',
        },
      ],
    };
  }

  if (skill === 'writing') {
    return {
      id: uid,
      skill: 'writing',
      title: `${cert.toUpperCase()} Writing Task`,
      subtitle: 'Essay / Composition',
      durationMinutes: 25,
      instructionsVi: 'Viết bài luận đầy đủ bố cục theo yêu cầu đề bài.',
      instructionsEn: 'Write a structured response addressing the prompt.',
      writingTasks: [
        {
          id: `${uid}-w1`,
          taskNumber: 2,
          title: 'Writing Prompt Title',
          prompt: 'Enter the full writing prompt here...',
          instructionVi: 'Hướng dẫn ngắn bằng tiếng Việt.',
          minWords: unit === 'chars' ? 180 : 200,
          lengthUnit: unit,
          suggestedMinutes: 25,
          outlineHintsVi: ['Mở bài: Giới thiệu chủ đề', 'Thân bài: 2 luận điểm chính', 'Kết bài: Tóm tắt'],
          keyVocabulary: ['key phrase 1', 'key phrase 2'],
          modelAnswer: 'Enter a high-scoring model answer here...',
        },
      ],
    };
  }

  return {
    id: uid,
    skill: 'speaking',
    title: `${cert.toUpperCase()} Speaking Practice`,
    subtitle: 'Interview & Discussion',
    durationMinutes: 10,
    instructionsVi: 'Nghe câu hỏi và ghi âm câu trả lời của bạn.',
    instructionsEn: 'Listen to the prompt and record your spoken answer.',
    speakingPrompts: [
      {
        id: `${uid}-s1`,
        part: 2,
        title: 'Speaking Prompt',
        question: 'Enter the speaking question here...',
        cueCardPoints: ['Point 1', 'Point 2', 'Point 3'],
        prepSeconds: 60,
        speakSeconds: 90,
        tipsVi: 'Gợi ý chiến thuật trả lời bằng tiếng Việt.',
        usefulPhrases: ['Useful phrase 1', 'Useful phrase 2'],
        modelAnswer: 'Enter a high-scoring model speaking answer here...',
      },
    ],
  };
}
