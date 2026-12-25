import type { ExamSection, ExamTemplate } from '../exams.types';

const advancedListeningSection: ExamSection = {
  id: 'ielts-a1-listening',
  skill: 'listening',
  title: 'Listening Section 4 — Linguistic Relativity & Color Perception',
  subtitle: 'Advanced Academic Symposium · Subtle Qualification & Attitude',
  durationMinutes: 12,
  instructionsVi:
    'Nghe bài tham luận chuyên sâu về giả thuyết tương đối ngôn ngữ (Linguistic Relativity) và nhận thức màu sắc, trả lời câu hỏi 1–6.',
  instructionsEn:
    'Listen to an advanced linguistics symposium talk on linguistic relativity and color perception, then answer questions 1–6.',
  listeningContextVi: 'Hội thảo Ngôn ngữ học Tri nhận — Section 4 nâng cao',
  listeningScript: [
    {
      speaker: 'Dr. Vance',
      voiceRole: 'female',
      text: 'Few hypotheses in cognitive science have swung as dramatically between skepticism and revival as linguistic relativity—the idea that the vocabulary and grammar of our native language subtly steer how we perceive reality.',
    },
    {
      speaker: 'Dr. Vance',
      voiceRole: 'female',
      text: 'Mid-twentieth-century structuralists largely dismissed the strong version of the hypothesis, which claimed language strictly imprisons thought. Clearly, English speakers can tell light blue from dark blue even without separate basic words for them.',
    },
    {
      speaker: 'Dr. Vance',
      voiceRole: 'female',
      text: 'Yet modern psycholinguistics has revived a more nuanced, weaker version. Consider Russian, which mandates an obligatory distinction between lighter blues—goluboy—and darker blues—siniy. In timed discrimination trials, Russian speakers distinguished shades crossing that lexical boundary roughly 10 percent faster than English speakers.',
    },
    {
      speaker: 'Dr. Vance',
      voiceRole: 'female',
      text: 'Crucially, this speed advantage vanished when Russian participants were asked to rehearse a verbal string of digits simultaneously—proving the effect relies on active linguistic processing rather than permanent rewiring of the retina.',
    },
    {
      speaker: 'Dr. Vance',
      voiceRole: 'female',
      text: 'Equally fascinating is spatial orientation among Kuuk Thaayorre speakers in northern Australia. Instead of egocentric terms like left and right, they navigate using cardinal directions—north, south, east, and west—cultivating an extraordinary internal compass even in windowless rooms.',
    },
    {
      speaker: 'Dr. Vance',
      voiceRole: 'female',
      text: 'So language does not lock us inside separate perceptual worlds, but it does act as a habitual spotlight, training attention toward features our grammar requires us to encode repeatedly.',
    },
  ],
  questions: [
    {
      id: 'a1-l-1',
      number: 1,
      type: 'multiple_choice',
      prompt: 'Why did mid-twentieth-century scholars reject the "strong version" of linguistic relativity?',
      options: [
        'Because color experiments had not been invented yet',
        'Because speakers can still perceive distinctions their language lacks basic words for',
        'Because Russian and English share the same root vocabulary',
        'Because cardinal directions proved impossible to translate',
      ],
      correctAnswer:
        'Because speakers can still perceive distinctions their language lacks basic words for',
      explanationVi: 'Dr. Vance giải thích người nói tiếng Anh vẫn phân biệt được xanh nhạt và xanh đậm dù không có hai từ gốc riêng biệt.',
      explanationEn: 'English speakers can clearly distinguish light and dark blue despite lacking separate basic words.',
      evidenceQuote: 'English speakers can tell light blue from dark blue even without separate basic words for them.',
    },
    {
      id: 'a1-l-2',
      number: 2,
      type: 'fill_blank',
      prompt: 'Russian speakers distinguished shades across their blue lexical boundary about ______ percent faster. (ONE NUMBER)',
      correctAnswer: '10',
      acceptedAnswers: ['10', 'ten'],
      explanationVi: 'Bài nói nêu rõ: "roughly 10 percent faster than English speakers."',
      explanationEn: 'Russian speakers were roughly 10 percent faster across the boundary.',
      evidenceQuote: 'roughly 10 percent faster than English speakers.',
    },
    {
      id: 'a1-l-3',
      number: 3,
      type: 'multiple_choice',
      prompt: 'What happened when Russian participants had to repeat numbers verbally during the color task?',
      options: [
        'Their reaction speed improved even further',
        'Their speed advantage disappeared',
        'They confused blue with green shades',
        'They outperformed bilingual speakers',
      ],
      correctAnswer: 'Their speed advantage disappeared',
      explanationVi: 'Khi phải lặp lại chuỗi số bằng lời nói cùng lúc, lợi thế tốc độ biến mất ("this speed advantage vanished"), chứng tỏ nó phụ thuộc xử lý ngôn ngữ tức thời.',
      explanationEn: 'The advantage vanished under verbal interference, proving it depends on active linguistic processing.',
      evidenceQuote: 'this speed advantage vanished when Russian participants were asked to rehearse a verbal string of digits simultaneously',
    },
    {
      id: 'a1-l-4',
      number: 4,
      type: 'true_false_ng',
      prompt: 'Dr. Vance concludes that speaking Russian physically alters the structure of the human retina.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanationVi: 'Sai (FALSE) — cô khẳng định ngược lại: "rather than permanent rewiring of the retina".',
      explanationEn: 'FALSE — she explicitly states it is NOT permanent rewiring of the retina.',
      evidenceQuote: 'rather than permanent rewiring of the retina.',
    },
    {
      id: 'a1-l-5',
      number: 5,
      type: 'fill_blank',
      prompt: 'Kuuk Thaayorre speakers navigate using ______ directions instead of left and right. (ONE WORD)',
      correctAnswer: 'cardinal',
      acceptedAnswers: ['cardinal'],
      explanationVi: 'Họ sử dụng các phương hướng địa lý chính ("cardinal directions—north, south, east, and west").',
      explanationEn: 'They navigate using cardinal directions (north, south, east, west).',
      evidenceQuote: 'they navigate using cardinal directions—north, south, east, and west',
    },
    {
      id: 'a1-l-6',
      number: 6,
      type: 'multiple_choice',
      prompt: 'Which metaphor does Dr. Vance use at the end to summarize how language influences perception?',
      options: [
        'A locked prison wall',
        'A habitual spotlight',
        'A photographic camera',
        'A broken compass',
      ],
      correctAnswer: 'A habitual spotlight',
      explanationVi: 'Câu kết: "it does act as a habitual spotlight, training attention toward features our grammar requires us to encode repeatedly."',
      explanationEn: 'She calls language "a habitual spotlight" directing habitual attention.',
      evidenceQuote: 'it does act as a habitual spotlight',
    },
  ],
};

const advancedReadingSection: ExamSection = {
  id: 'ielts-a1-reading',
  skill: 'reading',
  title: 'Reading Passage 3 — The Jevons Paradox & Clean Energy Transitions',
  subtitle: 'Band 8.0–9.0 Mastery · Nuanced Economics, Paraphrase & Writer Attitude',
  durationMinutes: 20,
  instructionsVi:
    'Đọc đoạn trích kinh tế học môi trường nâng cao về Nghịch lý Jevons (Jevons Paradox) và trả lời 7 câu hỏi ở mức Band 8.0–9.0.',
  instructionsEn:
    'Read the advanced environmental economics passage on the Jevons Paradox and answer 7 Band 8.0–9.0 questions.',
  readingPassage: {
    title: 'When Efficiency Backfires: Revisiting the Jevons Paradox in the Digital Age',
    subtitle: 'Why technological breakthroughs alone rarely shrink aggregate resource consumption.',
    paragraphs: [
      {
        label: 'A',
        text: 'In 1865, English economist William Stanley Jevons startled industrialists with a counterintuitive observation: as James Watt’s steam engine made coal combustion dramatically more efficient, Britain’s total coal consumption did not decline—it surged. By lowering the effective cost of mechanical power, efficiency unlocked entirely new industrial applications, from railways to steel foundries. Economists term this rebound mechanism the Jevons Paradox.',
      },
      {
        label: 'B',
        text: 'A strikingly similar dynamic is unfolding across twenty-first-century computing and lighting. Over the past three decades, light-emitting diodes (LEDs) slashed the electricity needed per lumen by more than 80 percent. Rather than yielding an equivalent drop in global lighting demand, plummeting illumination costs encouraged municipalities and retailers to bathe highways, billboards, and architectural facades in light overnight—eroding much of the anticipated energy savings while intensifying urban light pollution.',
      },
      {
        label: 'C',
        text: 'In artificial intelligence infrastructure, the paradox operates at unprecedented speed. Each generation of specialized silicon delivers far more calculations per watt, yet total data-center electricity consumption continues climbing steeply because cheaper inference makes it commercially viable to embed large models into search bars, customer-service bots, and real-time video tools that previously operated without machine learning.',
      },
      {
        label: 'D',
        text: 'Does this mean pursuing engineering efficiency is futile? Policy scholars argue that such fatalism misses the core lesson. Efficiency gains are indispensable for decarbonization, provided they are paired with binding supply-side constraints—such as carbon pricing, grid-level emissions caps, or clean-energy mandates. Without explicit policy guardrails, efficiency primarily expands economic throughput rather than preserving ecological margins.',
      },
    ],
  },
  questions: [
    {
      id: 'a1-r-1',
      number: 1,
      type: 'multiple_choice',
      prompt: 'According to Paragraph A, why did Britain’s coal consumption rise after Watt’s more efficient steam engine?',
      options: [
        'Coal mines suddenly discovered higher-grade deposits',
        'Cheaper effective power enabled new industries to adopt steam technology',
        'Early steam engines wasted coal when idling overnight',
        'Parliament subsidized coal exports to continental Europe',
      ],
      correctAnswer:
        'Cheaper effective power enabled new industries to adopt steam technology',
      explanationVi: 'Đoạn A giải thích chi phí năng lượng cơ học hiệu dụng giảm đã mở ra hàng loạt ứng dụng mới (đường sắt, lò luyện thép), làm tổng tiêu thụ than tăng vọt.',
      explanationEn: 'Lowering the effective cost of mechanical power unlocked entirely new industrial applications.',
      evidenceQuote: 'By lowering the effective cost of mechanical power, efficiency unlocked entirely new industrial applications',
    },
    {
      id: 'a1-r-2',
      number: 2,
      type: 'true_false_ng',
      prompt: 'Widespread adoption of LEDs reduced worldwide electricity used for lighting by roughly 80 percent.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      explanationVi: 'Bẫy cực tinh vi: LED giảm >80% điện năng *trên mỗi lumen*, nhưng KHÔNG tạo ra mức giảm tương ứng ở tổng cầu chiếu sáng toàn cầu vì chiếu sáng ban đêm tăng mạnh.',
      explanationEn: 'FALSE — LEDs cut electricity *per lumen* by >80%, but global demand did not fall equivalently due to expanded overnight lighting.',
      evidenceQuote: 'Rather than yielding an equivalent drop in global lighting demand, plummeting illumination costs encouraged municipalities...',
    },
    {
      id: 'a1-r-3',
      number: 3,
      type: 'fill_blank',
      prompt: 'Expanded overnight lighting eroded expected energy savings and worsened urban light ______. (ONE WORD)',
      correctAnswer: 'pollution',
      acceptedAnswers: ['pollution'],
      explanationVi: 'Cuối đoạn B: "while intensifying urban light pollution."',
      explanationEn: 'Paragraph B notes it intensified urban light pollution.',
      evidenceQuote: 'while intensifying urban light pollution.',
    },
    {
      id: 'a1-r-4',
      number: 4,
      type: 'multiple_choice',
      prompt: 'Why is total data-center power demand growing despite more energy-efficient AI chips?',
      options: [
        'Older chips cannot be recycled safely',
        'Lower inference costs make AI deployment viable across many new everyday tools',
        'Data centers must illuminate large architectural facades',
        'Governments removed electricity tariffs for tech firms',
      ],
      correctAnswer:
        'Lower inference costs make AI deployment viable across many new everyday tools',
      explanationVi: 'Đoạn C: chi phí suy luận (inference) rẻ hơn khiến doanh nghiệp nhúng AI vào thanh tìm kiếm, bot CSKH, video thời gian thực.',
      explanationEn: 'Paragraph C explains cheaper inference makes embedding models into everyday tools commercially viable.',
      evidenceQuote: 'because cheaper inference makes it commercially viable to embed large models into search bars',
    },
    {
      id: 'a1-r-5',
      number: 5,
      type: 'matching',
      prompt: 'Which paragraph rejects the idea that improving engineering efficiency is pointless?',
      options: ['Paragraph A', 'Paragraph B', 'Paragraph C', 'Paragraph D'],
      correctAnswer: 'Paragraph D',
      explanationVi: 'Đoạn D đặt câu hỏi "Does this mean pursuing engineering efficiency is futile?" và bác bỏ thái độ bi quan đó ("such fatalism misses the core lesson").',
      explanationEn: 'Paragraph D argues that treating efficiency as futile ("fatalism") misses the core lesson.',
      evidenceQuote: 'Does this mean pursuing engineering efficiency is futile? Policy scholars argue that such fatalism misses the core lesson.',
    },
    {
      id: 'a1-r-6',
      number: 6,
      type: 'true_false_ng',
      prompt: 'William Stanley Jevons predicted that computer data centers would eventually consume more power than railways.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'NOT GIVEN',
      explanationVi: 'Jevons sống năm 1865 và chỉ nghiên cứu than/động cơ hơi nước; đoạn văn không hề nói ông dự đoán về trung tâm dữ liệu.',
      explanationEn: 'NOT GIVEN — Jevons wrote in 1865 about coal; no prediction about data centers is mentioned.',
    },
    {
      id: 'a1-r-7',
      number: 7,
      type: 'fill_blank',
      prompt: 'Without explicit policy guardrails, efficiency mostly expands economic ______ rather than saving ecological margins. (ONE WORD)',
      correctAnswer: 'throughput',
      acceptedAnswers: ['throughput'],
      explanationVi: 'Câu kết đoạn D: "efficiency primarily expands economic throughput rather than preserving ecological margins."',
      explanationEn: 'Paragraph D concludes efficiency primarily expands economic throughput.',
      evidenceQuote: 'efficiency primarily expands economic throughput rather than preserving ecological margins.',
    },
  ],
};

const advancedWritingSection: ExamSection = {
  id: 'ielts-a1-writing',
  skill: 'writing',
  title: 'Writing Task 1 & Task 2 — Energy Transition & Cultural Preservation',
  subtitle: 'Band 8.0–9.0 Mastery · Data Synthesis + Analytical Essay',
  durationMinutes: 40,
  instructionsVi:
    'Luyện chuẩn Band 8.0+ với Task 1 (phân tích cơ cấu điện sạch) và Task 2 (toàn cầu hóa & bản sắc văn hóa).',
  instructionsEn:
    'Mastery-level Task 1 (clean electricity mix) and Task 2 (globalization & cultural preservation) with Band 8+ AI feedback.',
  writingTasks: [
    {
      id: 'a1-w-1',
      taskNumber: 1,
      title: 'Task 1: Electricity Generation Mix in Nordland (2005–2025)',
      prompt:
        'The table illustrates changes in the share of electricity generated from four energy sources in Nordland between 2005 and 2025, alongside total annual output in terawatt-hours (TWh). Summarize the information by selecting and reporting the main features, and make comparisons where relevant.',
      instructionVi:
        'Để đạt Band 8.0+, cần kết hợp so sánh tỷ trọng (%) với tổng sản lượng tuyệt đối (TWh) để chỉ ra xu hướng thực tế (chú ý tổng sản lượng cũng tăng mạnh).',
      minWords: 150,
      suggestedMinutes: 15,
      dataTable: {
        caption: 'Nordland Electricity Mix (%) and Total Output (TWh)',
        headers: ['Metric / Source', '2005', '2015', '2025'],
        rows: [
          ['Coal & Natural Gas', '58%', '36%', '14%'],
          ['Hydropower', '29%', '28%', '26%'],
          ['Wind & Solar', '5%', '24%', '49%'],
          ['Nuclear', '8%', '12%', '11%'],
          ['Total Annual Output (TWh)', '120 TWh', '145 TWh', '180 TWh'],
        ],
      },
      outlineHintsVi: [
        'Overview: Tỷ trọng nhiên liệu hóa thạch lao dốc trong khi điện gió & mặt trời bùng nổ gấp gần 10 lần và chiếm gần một nửa nguồn điện năm 2025, ngay cả khi tổng sản lượng tăng 50%.',
        'Body 1: Phân tích sự đảo chiều giữa Coal/Gas (58% -> 14%) và Wind/Solar (5% -> 49%).',
        'Body 2: Phân tích Hydropower & Nuclear giữ tỷ trọng ổn định, nhưng do tổng sản lượng tăng từ 120 lên 180 TWh nên sản lượng tuyệt đối của chúng thực tế vẫn tăng.',
      ],
      modelAnswer:
        'The table details how Nordland’s electricity generation mix shifted across four energy sources between 2005 and 2025, while total annual output expanded significantly.\n\nOverall, Nordland underwent a dramatic decarbonization of its grid: fossil fuels fell from a dominant position to a minor share, whereas wind and solar surged nearly tenfold to supply almost half of all electricity by 2025. Notably, this transition occurred alongside a 50 percent rise in total output, from 120 TWh to 180 TWh.\n\nIn 2005, coal and natural gas accounted for 58% of electricity generation, compared with just 5% from wind and solar. Over the next two decades, however, fossil-fuel dependence plunged to 36% in 2015 and just 14% by 2025. Conversely, wind and solar expanded rapidly to 24% in 2015 before reaching 49% in 2025, overtaking every other category by a wide margin.\n\nBy contrast, hydropower and nuclear energy maintained relatively stable proportions throughout the twenty-year span. Hydropower edged down slightly from 29% to 26%, while nuclear climbed modestly from 8% to 12% before settling at 11%—yet because overall generation grew by 60 TWh, both sources delivered higher absolute output in 2025 than in 2005.',
      keyVocabulary: [
        'underwent a dramatic decarbonization',
        'surged nearly tenfold',
        'by a wide margin',
        'maintained relatively stable proportions',
        'higher absolute output',
      ],
    },
    {
      id: 'a1-w-2',
      taskNumber: 2,
      title: 'Task 2: Global Cultural Homogenization vs. Local Heritage',
      prompt:
        'Global streaming platforms, international retail chains, and English-dominated media are making cities around the world increasingly alike. Is this cultural convergence a positive or negative development?',
      instructionVi:
        'Bài Band 8.0+ cần luận điểm sắc bén (ví dụ: nhìn nhận cả lợi ích kết nối lẫn tổn thất đa dạng văn hóa), tránh lập luận sáo rỗng, dùng từ vựng chính xác và mạch văn tự nhiên.',
      minWords: 250,
      suggestedMinutes: 25,
      outlineHintsVi: [
        'Introduction: Đặt vấn đề đồng nhất văn hóa toàn cầu + thesis: dù tạo thuận tiện và thấu hiểu xuyên biên giới, xu hướng này nhìn chung mang tính tiêu cực nếu không có chính sách bảo tồn chủ động.',
        'Body 1 (Mặt tích cực có giới hạn): Giảm rào cản ngôn ngữ, thúc đẩy hợp tác quốc tế, tiếp cận tri thức/nghệ thuật toàn cầu.',
        'Body 2 (Hệ quả tiêu cực sâu sắc hơn): Mai một ngôn ngữ bản địa, nghề thủ công truyền thống và kiến trúc địa phương; biến các đô thị thành bản sao thiếu chiều sâu bản sắc.',
        'Conclusion: Khẳng định cần sự giao lưu có chọn lọc thay vì đồng hóa một chiều.',
      ],
      modelAnswer:
        'Walk down a commercial boulevard in Tokyo, Warsaw, or Ho Chi Minh City today and you are likely to encounter the same global coffee franchises, algorithmically promoted music, and minimalist architecture. While such cultural convergence lowers barriers to international exchange, I regard the accelerating homogenization of urban life as a predominantly negative trend.\n\nAdmittedly, shared cultural reference points bring tangible conveniences. International travelers and remote professionals adapt far more rapidly to unfamiliar cities when digital services, culinary standards, and English signage feel predictable. Furthermore, global streaming platforms have occasionally amplified regional cinema and music—enabling Korean dramas or Latin American rhythms to reach audiences that traditional broadcasters once ignored.\n\nNevertheless, the deeper cost is the gradual erosion of irreplaceable local heritage. Cultural ecosystems are not merely decorative; indigenous languages, vernacular architecture, and neighborhood craft traditions encode centuries of adaptation to local climates and social values. When global conglomerates outcompete family-run bookstores, street markets, and regional dialects, cities lose the distinctive textures that foster civic pride and creative originality. Ironically, even global tourism suffers when every destination begins to resemble an interchangeable shopping mall.\n\nIn conclusion, although cross-cultural exchange enriches humanity when it operates as a two-way dialogue, unchecked commercial homogenization flattens human diversity. Preserving local languages, independent businesses, and regional arts is therefore vital to ensure globalization broadens horizons rather than erasing them.',
      keyVocabulary: [
        'cultural convergence',
        'accelerating homogenization',
        'tangible conveniences',
        'vernacular architecture',
        'two-way dialogue',
      ],
    },
  ],
};

const advancedSpeakingSection: ExamSection = {
  id: 'ielts-a1-speaking',
  skill: 'speaking',
  title: 'Speaking Part 2 & Part 3 — Architecture, Culture & Progress',
  subtitle: 'Band 8.0–9.0 Mastery · Idiomatic Precision & Abstract Synthesis',
  durationMinutes: 12,
  instructionsVi:
    'Thử thách Speaking mức Band 8.0–9.0 với chủ đề di sản đô thị và đánh đổi kinh tế. Hệ thống chấm cả 4 tiêu chí Fluency, Lexical Resource, Grammar, Pronunciation.',
  instructionsEn:
    'Band 8.0–9.0 Speaking challenge on urban heritage and economic trade-offs across all 4 IELTS Speaking criteria.',
  speakingPrompts: [
    {
      id: 'a1-s-1',
      part: 2,
      title: 'Part 2 — Cue Card: A Historic Building or District You Admire',
      question: 'Describe an older building or historic neighborhood in your country that you find memorable.',
      cueCardPoints: [
        'Where it is and what it looks like',
        'What historical or cultural significance it holds',
        'How local residents and visitors use it today',
        'And explain why you believe it deserves to be preserved',
      ],
      prepSeconds: 60,
      speakSeconds: 120,
      tipsVi: 'Dùng miêu tả giàu hình ảnh (weathered timber, ochre walls, living heritage) và liên kết chặt chẽ giữa quá khứ và hiện tại.',
      modelAnswer:
        'A historic district that has always left a lasting impression on me is the Ancient Town of Hoi An in central Vietnam. Nestled along the Thu Bon River, its narrow lanes are lined with ochre-walled shophouses featuring weathered timber beams, mossy yin-yang tiled roofs, and glowing silk lanterns at dusk. Historically, it flourished between the fifteenth and nineteenth centuries as a cosmopolitan trading port where Vietnamese, Japanese, Chinese, and European merchants exchanged ceramics and spices—a fusion still visible in its iconic Japanese Covered Bridge. What strikes me most today is that it functions as living heritage rather than a sterile museum; tailors, artisans, and local families still inhabit the streets alongside visitors. Preserving it matters immensely because physical architecture anchors collective memory in a way textbooks never can.',
      usefulPhrases: [
        'left a lasting impression on me',
        'weathered timber beams',
        'living heritage rather than a sterile museum',
        'anchors collective memory',
      ],
    },
    {
      id: 'a1-s-2',
      part: 3,
      title: 'Part 3 — Urban Redevelopment vs. Heritage Conservation',
      question:
        'In rapidly growing cities facing severe housing shortages, should historic buildings be demolished to build high-density apartments? How should planners balance these priorities?',
      speakSeconds: 90,
      tipsVi: 'Phân tích sắc bén theo khung trade-off + đưa giải pháp thực tế như "adaptive reuse" (tái sử dụng thích ứng) hoặc bảo tồn có chọn lọc.',
      modelAnswer:
        'That is genuinely one of the thorniest dilemmas in urban planning, because both affordable housing and cultural continuity are legitimate public needs. Demolishing irreplaceable architectural landmarks indiscriminately is shortsighted; once erased, centuries of craftsmanship cannot be reconstructed. At the same time, freezing entire city centers in amber can price out young families and worsen sprawl. The smartest compromise is selective preservation paired with adaptive reuse—retaining buildings of authentic historical merit and repurposing their interiors for modern residential or cultural use, while concentrating high-density transit-oriented housing around underutilized industrial zones.',
      usefulPhrases: [
        'one of the thorniest dilemmas in...',
        'freezing entire city centers in amber',
        'adaptive reuse',
        'transit-oriented housing',
      ],
    },
  ],
};

export const ADVANCED_EXAMS: ExamTemplate[] = [
  {
    id: 'ielts-advanced-full-1',
    cert: 'ielts',
    mode: 'full',
    level: 'advanced',
    bandRange: '8.0 – 9.0',
    cefr: 'C1 – C2',
    skills: ['listening', 'reading', 'writing', 'speaking'],
    title: 'IELTS Advanced Full Mock Test #1',
    titleVi: 'Đề thi thử IELTS Full 4 kỹ năng — Advanced (Band 8.0–9.0)',
    descriptionVi:
      'Đề thi thử độ khó tối đa (Band 8.0–9.0) gồm hội thảo ngôn ngữ học tri nhận, kinh tế học Jevons Paradox, Writing Task 1+2 và Speaking trừu tượng.',
    descriptionEn:
      'Band 8.0–9.0 full mock test featuring cognitive linguistics Section 4, Jevons Paradox Reading, Task 1 & 2 Writing, and Mastery Speaking.',
    topic: 'Linguistics, Environmental Economics & Urban Culture',
    durationMinutes: 84,
    questionCount: 17,
    sections: [
      advancedListeningSection,
      advancedReadingSection,
      advancedWritingSection,
      advancedSpeakingSection,
    ],
  },
  {
    id: 'ielts-advanced-mini-listening',
    cert: 'ielts',
    mode: 'mini',
    level: 'advanced',
    bandRange: '8.0 – 9.0',
    cefr: 'C1 – C2',
    skills: ['listening'],
    title: 'IELTS Listening Mini Test — Linguistic Relativity',
    titleVi: 'Mini Test Listening — Ngôn ngữ & Nhận thức màu sắc (Band 8.0–9.0)',
    descriptionVi:
      'Luyện nghe hội thảo chuyên sâu với lập luận sắc thái tinh tế, mệnh đề phủ định ngầm và ẩn dụ học thuật.',
    descriptionEn:
      'Advanced symposium monologue testing nuanced qualification, implied negation, and academic metaphors.',
    topic: 'Cognitive Linguistics',
    durationMinutes: 12,
    questionCount: 6,
    sections: [advancedListeningSection],
  },
  {
    id: 'ielts-advanced-mini-reading',
    cert: 'ielts',
    mode: 'mini',
    level: 'advanced',
    bandRange: '8.0 – 9.0',
    cefr: 'C1 – C2',
    skills: ['reading'],
    title: 'IELTS Reading Mini Test — The Jevons Paradox',
    titleVi: 'Mini Test Reading — Nghịch lý Jevons & Năng lượng sạch (Band 8.0–9.0)',
    descriptionVi:
      'Bài đọc kinh tế môi trường trình độ C2 kiểm tra khả năng phát hiện bẫy số liệu và thái độ tác giả.',
    descriptionEn:
      'C2 environmental economics passage testing subtle data traps and authorial stance.',
    topic: 'Economics & Energy Policy',
    durationMinutes: 20,
    questionCount: 7,
    sections: [advancedReadingSection],
  },
  {
    id: 'ielts-advanced-mini-writing',
    cert: 'ielts',
    mode: 'mini',
    level: 'advanced',
    bandRange: '8.0 – 9.0',
    cefr: 'C1 – C2',
    skills: ['writing'],
    title: 'IELTS Writing Mini Test — Clean Energy & Cultural Identity',
    titleVi: 'Mini Test Writing — Cơ cấu điện sạch & Bản sắc văn hóa (Band 8.0–9.0)',
    descriptionVi:
      'Thử thách Writing Task 1 (tỷ trọng + tổng sản lượng) và Task 2 (đồng nhất văn hóa toàn cầu) theo chuẩn chấm Band 8.0+.',
    descriptionEn:
      'Mastery Task 1 (shares + absolute totals) and Task 2 (cultural convergence) graded to Band 8.0+ standards.',
    topic: 'Energy Transition & Globalization',
    durationMinutes: 40,
    questionCount: 2,
    sections: [advancedWritingSection],
  },
  {
    id: 'ielts-advanced-mini-speaking',
    cert: 'ielts',
    mode: 'mini',
    level: 'advanced',
    bandRange: '8.0 – 9.0',
    cefr: 'C1 – C2',
    skills: ['speaking'],
    title: 'IELTS Speaking Mini Test — Urban Heritage & Redevelopment',
    titleVi: 'Mini Test Speaking — Di sản đô thị & Quy hoạch (Band 8.0–9.0)',
    descriptionVi:
      'Luyện nói Part 2 & Part 3 mức chuyên gia với cấu trúc phân tích đánh đổi đa chiều và từ vựng học thuật tinh tế.',
    descriptionEn:
      'Expert-level Part 2 & Part 3 speaking focusing on nuanced trade-off analysis and idiomatic precision.',
    topic: 'Architecture & Urban Planning',
    durationMinutes: 12,
    questionCount: 2,
    sections: [advancedSpeakingSection],
  },
];
