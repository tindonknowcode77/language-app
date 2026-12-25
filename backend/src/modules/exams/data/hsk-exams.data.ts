import type { ExamLevelId, ExamSection, ExamTemplate } from '../exams.types';

interface HskLevelBundle {
  level: ExamLevelId;
  code: string;
  cefr: string;
  topic: string;
  fullTitleVi: string;
  fullTitleEn: string;
  fullDescVi: string;
  fullDescEn: string;
  listening: ExamSection;
  reading: ExamSection;
  writing: ExamSection;
  speaking: ExamSection;
}

const HSK_BUNDLES: HskLevelBundle[] = [
  // ================= HSK 1-2 =================
  {
    level: 'hsk_1_2',
    code: 'HSK 1–2',
    cefr: 'A1 – A2',
    topic: 'Mua sắm, Thời tiết & Sinh hoạt hằng ngày',
    fullTitleVi: 'Đề thi thử HSK 1–2 Full 4 kỹ năng (Sơ cấp)',
    fullTitleEn: 'HSK 1–2 Full 4-Skill Mock Test (Beginner)',
    fullDescVi:
      'Đề luyện thi HSK 1–2 + HSKK Sơ cấp gồm Nghe hiểu (听力), Đọc hiểu (阅读), Viết câu ngắn (书写) và Nói (口语) với từ vựng cơ bản có hỗ trợ Pinyin.',
    fullDescEn:
      'Complete HSK 1–2 & HSKK Beginner test covering Listening, Reading, Writing, and Speaking.',
    listening: {
      id: 'hsk-12-listening',
      skill: 'listening',
      title: '听力 (Tīnglì) HSK 1–2 — 在水果店买东西 (Mua trái cây ở cửa hàng)',
      subtitle: 'Hội thoại đời sống cơ bản · Giá cả, số lượng & thời gian',
      durationMinutes: 8,
      instructionsVi:
        'Nghe đoạn hội thoại tiếng Trung phổ thông giữa Tiểu Minh và người bán hàng, rồi trả lời 5 câu hỏi.',
      instructionsEn:
        'Listen to the Mandarin dialogue between Xiao Ming and a fruit seller, then answer 5 questions.',
      listeningContextVi: 'Tại cửa hàng trái cây gần khu ký túc xá',
      listeningScript: [
        {
          speaker: '店员 (Nhân viên)',
          voiceRole: 'female',
          text: '你好！请问你想买什么水果？今天的苹果和西瓜都很新鲜。',
        },
        {
          speaker: '小明 (Tiểu Minh)',
          voiceRole: 'male',
          text: '苹果多少钱一斤？',
        },
        {
          speaker: '店员 (Nhân viên)',
          voiceRole: 'female',
          text: '红苹果六块钱一斤。买两斤以上可以便宜一块钱。',
        },
        {
          speaker: '小明 (Tiểu Minh)',
          voiceRole: 'male',
          text: '太好了！请给我三斤苹果，再要一个小西瓜。',
        },
        {
          speaker: '店员 (Nhân viên)',
          voiceRole: 'female',
          text: '小西瓜十五块钱。苹果一共十五块，加起来一共三十块钱。',
        },
        {
          speaker: '小明 (Tiểu Minh)',
          voiceRole: 'male',
          text: '好的，我用手机微信付款。谢谢你！',
        },
      ],
      questions: [
        {
          id: 'h12-l-1',
          number: 1,
          type: 'multiple_choice',
          prompt: '小明在哪儿买东西？(Xiǎomíng zài nǎr mǎi dōngxi?)',
          options: ['在书店 (Hiệu sách)', '在水果店 (Tiệm trái cây)', '在医院 (Bệnh viện)', '在饭店 (Nhà hàng)'],
          correctAnswer: '在水果店 (Tiệm trái cây)',
          explanationVi: 'Nhân viên hỏi 「请问你想买什么水果？」(Bạn muốn mua trái cây gì?) — họ đang ở tiệm trái cây.',
          explanationEn: 'They are at a fruit shop.',
          evidenceQuote: '请问你想买什么水果？',
        },
        {
          id: 'h12-l-2',
          number: 2,
          type: 'multiple_choice',
          prompt: '红苹果原来多少钱一斤？(Táo đỏ giá gốc bao nhiêu tệ 1 cân?)',
          options: ['5块钱', '6块钱', '15块钱', '30块钱'],
          correctAnswer: '6块钱',
          explanationVi: '「红苹果六块钱一斤」(Táo đỏ 6 tệ một cân; mua từ 2 cân mới giảm 1 tệ thành 5 tệ).',
          explanationEn: 'Red apples are normally 6 yuan per jin.',
          evidenceQuote: '红苹果六块钱一斤。',
        },
        {
          id: 'h12-l-3',
          number: 3,
          type: 'multiple_choice',
          prompt: '小明一共买了什么？(Tiểu Minh đã mua những gì?)',
          options: [
            '两斤苹果和一个大西瓜',
            '三斤苹果和一个小西瓜',
            '三斤西瓜和一个苹果',
            '只要了三斤苹果',
          ],
          correctAnswer: '三斤苹果和一个小西瓜',
          explanationVi: 'Tiểu Minh nói: 「请给我三斤苹果，再要一个小西瓜」(3 cân táo và 1 quả dưa hấu nhỏ).',
          explanationEn: 'Three jin of apples and one small watermelon.',
          evidenceQuote: '请给我三斤苹果，再要一个小西瓜。',
        },
        {
          id: 'h12-l-4',
          number: 4,
          type: 'multiple_choice',
          prompt: '小明一共花了多少钱？(Tổng cộng hết bao nhiêu tiền?)',
          options: ['15块', '20块', '30块', '33块'],
          correctAnswer: '30块',
          explanationVi: 'Dưa hấu 15 tệ + 3 cân táo giảm giá 15 tệ = tổng cộng 30 tệ (「一共三十块钱」).',
          explanationEn: '15 yuan + 15 yuan = 30 yuan total.',
          evidenceQuote: '加起来一共三十块钱。',
        },
        {
          id: 'h12-l-5',
          number: 5,
          type: 'multiple_choice',
          prompt: '小明怎么付钱？(Tiểu Minh thanh toán bằng cách nào?)',
          options: ['用现金 (Tiền mặt)', '用银行卡 (Thẻ ngân hàng)', '用手机微信 (WeChat trên điện thoại)', '明天再付 (Ngày mai trả)'],
          correctAnswer: '用手机微信 (WeChat trên điện thoại)',
          explanationVi: 'Câu cuối: 「我用手机微信付款」(Tôi thanh toán bằng WeChat trên điện thoại).',
          explanationEn: 'He pays using WeChat on his phone.',
          evidenceQuote: '我用手机微信付款。',
        },
      ],
    },
    reading: {
      id: 'hsk-12-reading',
      skill: 'reading',
      title: '阅读 (Yuèdú) HSK 1–2 — 我的一天 (Một ngày của tôi)',
      subtitle: 'Đọc hiểu cơ bản & Ngữ pháp HSK 1–2',
      durationMinutes: 12,
      instructionsVi:
        'Đọc đoạn văn ngắn tiếng Trung về lịch sinh hoạt hằng ngày của bạn Anna và trả lời 5 câu hỏi.',
      instructionsEn:
        'Read the short Mandarin passage about Anna’s daily routine and answer 5 questions.',
      readingPassage: {
        title: '安娜的一天 (Ānnà de yì tiān)',
        subtitle: 'Trình độ HSK 1–2 (CEFR A1–A2)',
        paragraphs: [
          {
            label: 'A',
            text: '我叫安娜，是一名大学生。我每天早上七点起床，先喝一杯温水，然后吃早饭。我最喜欢吃鸡蛋和面包。',
          },
          {
            label: 'B',
            text: '八点半我去学校上课。上午有两节汉语课，我们的王老师讲得很清楚，同学们都很喜欢她。',
          },
          {
            label: 'C',
            text: '中午十二点，我和好朋友小兰一起在学校食堂吃午饭。下午如果没有课，我常去图书馆看书或者复习生词。',
          },
          {
            label: 'D',
            text: '晚上七点以后，我在操场跑步半个小时，因为运动让我觉得很舒服，晚上也能睡得更好。',
          },
        ],
      },
      questions: [
        {
          id: 'h12-r-1',
          number: 1,
          type: 'multiple_choice',
          prompt: '安娜每天几点起床？(Mấy giờ Anna thức dậy mỗi ngày?)',
          options: ['六点半', '七点', '七点半', '八点半'],
          correctAnswer: '七点',
          explanationVi: 'Đoạn A: 「我每天早上七点起床」(Mỗi sáng 7 giờ tôi thức dậy).',
          explanationEn: 'Paragraph A says she wakes up at 7:00 AM.',
          evidenceQuote: '我每天早上七点起床',
        },
        {
          id: 'h12-r-2',
          number: 2,
          type: 'multiple_choice',
          prompt: '同学们为什么喜欢王老师？',
          options: [
            '因为她不留作业',
            '因为她讲得很清楚',
            '因为她每天请大家吃饭',
            '因为她教体育课',
          ],
          correctAnswer: '因为她讲得很清楚',
          explanationVi: 'Đoạn B: 「我们的王老师讲得很清楚」(Cô Vương giảng bài rất rõ ràng).',
          explanationEn: 'Teacher Wang explains things very clearly.',
          evidenceQuote: '我们的王老师讲得很清楚，同学们都很喜欢她。',
        },
        {
          id: 'h12-r-3',
          number: 3,
          type: 'multiple_choice',
          prompt: '下午没有课的时候，安娜常去哪儿？',
          options: ['去超市', '去图书馆', '去电影院', '回家睡觉'],
          correctAnswer: '去图书馆',
          explanationVi: 'Đoạn C: 「下午如果没有课，我常去图书馆看书或者复习生词」.',
          explanationEn: 'She often goes to the library to read or review vocabulary.',
          evidenceQuote: '我常去图书馆看书或者复习生词。',
        },
        {
          id: 'h12-r-4',
          number: 4,
          type: 'true_false_ng',
          prompt: '安娜每天晚上跑步一个小时。(Anna chạy bộ 1 tiếng mỗi tối.)',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          explanationVi: 'Sai (FALSE) — Đoạn D ghi 「跑步半个小时」(nửa tiếng = 30 phút), không phải 1 tiếng.',
          explanationEn: 'FALSE — She runs for half an hour (半个小时), not one hour.',
          evidenceQuote: '我在操场跑步半个小时',
        },
        {
          id: 'h12-r-5',
          number: 5,
          type: 'multiple_choice',
          prompt: '安娜为什么喜欢晚上运动？',
          options: [
            '因为操场没有人',
            '因为运动让她舒服、睡得更好',
            '因为王老师要求她跑步',
            '因为她想参加比赛',
          ],
          correctAnswer: '因为运动让她舒服、睡得更好',
          explanationVi: 'Đoạn D: 「因为运动让我觉得很舒服，晚上也能睡得更好」.',
          explanationEn: 'Exercise makes her feel comfortable and sleep better at night.',
          evidenceQuote: '因为运动让我觉得很舒服，晚上也能睡得更好。',
        },
      ],
    },
    writing: {
      id: 'hsk-12-writing',
      skill: 'writing',
      title: '书写 (Shūxiě) HSK 1–2 — 介绍我的家人或朋友',
      subtitle: 'Viết đoạn văn ngắn tiếng Trung sơ cấp (tối thiểu 80 chữ Hán)',
      durationMinutes: 15,
      instructionsVi:
        'Viết một đoạn văn ngắn bằng chữ Hán giản thể (tối thiểu 80 chữ) giới thiệu bản thân và một người bạn thân hoặc thành viên gia đình.',
      instructionsEn:
        'Write a short Simplified Chinese paragraph (min 80 characters) introducing yourself and a close friend or family member.',
      writingTasks: [
        {
          id: 'h12-w-1',
          taskNumber: 2,
          title: '短文写作: 我的好朋友 (Người bạn tốt của tôi)',
          prompt:
            '请用汉语写一段短文（至少80个字），介绍一下你的一位好朋友：他/她叫什么名字？做什么工作或学习什么？你们周末常一起做什么？',
          instructionVi:
            'Sử dụng các cấu trúc cơ bản: 叫..., 很..., 喜欢..., 周末我们常常一起..., 因为...所以...',
          minWords: 80,
          lengthUnit: 'chars',
          suggestedMinutes: 15,
          outlineHintsVi: [
            'Giới thiệu tên, tuổi và nghề nghiệp/ngành học của bạn thân.',
            'Mô tả tính cách hoặc sở thích (他很热情，喜欢听音乐和打篮球).',
            'Kể việc hai bạn hay làm cuối tuần cùng nhau.',
          ],
          modelAnswer:
            '我有一个很好的朋友，他叫阿南，今年二十一岁，和我一样是大学生。阿南性格很热情，也非常喜欢帮助别人。我们都正在学习汉语，所以每天晚上常常一起复习生词、练习对话。周末天气好的时候，我们喜欢去公园跑步，然后一起吃越南河粉或者喝奶茶。因为有阿南这个好朋友，我的大学生活变得非常开心。',
          keyVocabulary: [
            '性格很热情 (tính cách rất nhiệt tình)',
            '复习生词 (ôn tập từ mới)',
            '天气好的时候 (khi thời tiết đẹp)',
            '变得非常开心 (trở nên rất vui vẻ)',
          ],
        },
      ],
    },
    speaking: {
      id: 'hsk-12-speaking',
      skill: 'speaking',
      title: 'HSKK 初级 (Sơ cấp) — 自我介绍 & 喜欢的季节',
      subtitle: 'Luyện nói HSKK Sơ cấp với AI chấm phát âm thanh điệu & ngữ pháp',
      durationMinutes: 8,
      instructionsVi:
        'Nghe câu hỏi tiếng Trung, bấm ghi âm trả lời (chú ý 4 thanh điệu!) hoặc nhập câu trả lời bằng chữ Hán để AI chấm điểm.',
      instructionsEn:
        'Listen to the Mandarin prompts, record your voice (mind the 4 tones!) or type Chinese for AI scoring.',
      speakingPrompts: [
        {
          id: 'h12-s-1',
          part: 1,
          title: 'HSKK Sơ cấp — Mùa bạn yêu thích nhất (你最喜欢哪个季节？)',
          question: '你最喜欢哪个季节？那个季节天气怎么样？你喜欢做什么？',
          speakSeconds: 60,
          tipsVi: 'Trả lời rõ 3 ý: mùa yêu thích (春天/秋天), thời tiết (不冷也不热, 很凉快), và hoạt động thường làm.',
          modelAnswer:
            '我最喜欢秋天。秋天的时候，天气不冷也不热，风很凉快，天空也很蓝。我特别喜欢在秋天和朋友一起去公园散步、拍照。此外，秋天还有很多好吃的水果，比如苹果和葡萄。我觉得秋天是一年中最舒服的季节。',
          usefulPhrases: [
            '我最喜欢…',
            '不冷也不热 (không lạnh cũng không nóng)',
            '是一年中最舒服的季节',
          ],
        },
      ],
    },
  },

  // ================= HSK 3 =================
  {
    level: 'hsk_3',
    code: 'HSK 3',
    cefr: 'B1',
    topic: 'Du lịch, Đặt khách sạn & Thói quen sống khỏe',
    fullTitleVi: 'Đề thi thử HSK 3 Full 4 kỹ năng (Trung cấp nền tảng)',
    fullTitleEn: 'HSK 3 Full 4-Skill Mock Test (Lower-Intermediate)',
    fullDescVi:
      'Luyện trọn bộ 4 kỹ năng HSK 3: hội thoại du lịch, đọc hiểu đời sống, viết đoạn văn dùng từ nối (虽然…但是…, 除了…以外…) và HSKK Trung cấp.',
    fullDescEn:
      'Full 4-skill HSK 3 mock test with travel audio, reading, structured writing, and speaking.',
    listening: {
      id: 'hsk-3-listening',
      skill: 'listening',
      title: '听力 (Tīnglì) HSK 3 — 周末去杭州旅游 (Kế hoạch du lịch Hàng Châu)',
      subtitle: 'Hội thoại hai người · Lịch trình, phương tiện & thay đổi kế hoạch',
      durationMinutes: 10,
      instructionsVi:
        'Nghe đoạn hội thoại giữa Lý Hoa và Tiểu Phương bàn về chuyến đi Hàng Châu cuối tuần, sau đó trả lời 5 câu hỏi.',
      instructionsEn:
        'Listen to Li Hua and Xiao Fang planning a weekend trip to Hangzhou, then answer 5 questions.',
      listeningContextVi: 'Trao đổi kế hoạch du lịch cuối tuần',
      listeningScript: [
        {
          speaker: '李华 (Lý Hoa)',
          voiceRole: 'male',
          text: '小芳，这个周末去杭州旅游的高铁票你买好了吗？',
        },
        {
          speaker: '小芳 (Tiểu Phương)',
          voiceRole: 'female',
          text: '买好了！本来想买早上八点的，可是那趟车已经卖完了，所以我买了九点半的票，大概一个小时就能到。',
        },
        {
          speaker: '李华 (Lý Hoa)',
          voiceRole: 'male',
          text: '九点半也挺好的，不用起得太早。对了，我看了天气预报，星期六下午可能会下小雨。',
        },
        {
          speaker: '小芳 (Tiểu Phương)',
          voiceRole: 'female',
          text: '那我们记得带上雨伞。下雨天在西湖边散步其实也很有意思，如果雨下大了，我们就先去附近的茶馆喝龙井茶。',
        },
        {
          speaker: '李华 (Lý Hoa)',
          voiceRole: 'male',
          text: '好主意！酒店离地铁站远不远？',
        },
        {
          speaker: '小芳 (Tiểu Phương)',
          voiceRole: 'female',
          text: '一点儿也不远，走路只需要五分钟，而且楼下就有很多本地小吃店。',
        },
      ],
      questions: [
        {
          id: 'h3-l-1',
          number: 1,
          type: 'multiple_choice',
          prompt: '他们最后买了几点的高铁票？',
          options: ['早上八点', '早上八点半', '早上九点半', '下午两点'],
          correctAnswer: '早上九点半',
          explanationVi: 'Chuyến 8 giờ đã hết vé nên Tiểu Phương mua chuyến 9 giờ 30 (「所以我买了九点半的票」).',
          explanationEn: 'The 8:00 AM train sold out, so she bought tickets for 9:30 AM.',
          evidenceQuote: '所以我买了九点半的票',
        },
        {
          id: 'h3-l-2',
          number: 2,
          type: 'multiple_choice',
          prompt: '星期六下午杭州的天气可能怎么样？',
          options: ['很热', '下雪', '下小雨', '刮大风'],
          correctAnswer: '下小雨',
          explanationVi: 'Dự báo thời tiết chiều thứ Bảy có thể có mưa nhỏ (「星期六下午可能会下小雨」).',
          explanationEn: 'Light rain is forecast for Saturday afternoon.',
          evidenceQuote: '星期六下午可能会下小雨。',
        },
        {
          id: 'h3-l-3',
          number: 3,
          type: 'multiple_choice',
          prompt: '如果雨下大了，小芳打算做什么？',
          options: [
            '马上坐高铁回家',
            '去附近的茶馆喝龙井茶',
            '一直在酒店看电视',
            '去商场买新衣服',
          ],
          correctAnswer: '去附近的茶馆喝龙井茶',
          explanationVi: 'Nếu mưa to họ sẽ vào quán trà gần đó uống trà Long Tỉnh (「去附近的茶馆喝龙井茶」).',
          explanationEn: 'They plan to visit a nearby teahouse for Longjing tea.',
          evidenceQuote: '如果雨下大了，我们就先去附近的茶馆喝龙井茶。',
        },
        {
          id: 'h3-l-4',
          number: 4,
          type: 'multiple_choice',
          prompt: '从酒店走路到地铁站需要多长时间？',
          options: ['5分钟', '15分钟', '30分钟', '1个小时'],
          correctAnswer: '5分钟',
          explanationVi: '「走路只需要五分钟」(Đi bộ chỉ mất 5 phút).',
          explanationEn: 'Only a 5-minute walk.',
          evidenceQuote: '走路只需要五分钟',
        },
        {
          id: 'h3-l-5',
          number: 5,
          type: 'true_false_ng',
          prompt: '李华觉得九点半出发太晚了，很不满意。',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          explanationVi: 'Sai (FALSE) — Lý Hoa nói 9h30 rất ổn vì không phải dậy quá sớm (「九点半也挺好的，不用起得太早」).',
          explanationEn: 'FALSE — Li Hua thinks 9:30 AM is great because they do not need to wake up too early.',
          evidenceQuote: '九点半也挺好的，不用起得太早。',
        },
      ],
    },
    reading: {
      id: 'hsk-3-reading',
      skill: 'reading',
      title: '阅读 (Yuèdú) HSK 3 — 养成早睡的好习惯 (Hình thành thói quen ngủ sớm)',
      subtitle: 'Đọc hiểu đoạn văn HSK 3 · Liên từ & chi tiết',
      durationMinutes: 14,
      instructionsVi:
        'Đọc đoạn văn trình độ HSK 3 về giấc ngủ và điện thoại trước khi đi ngủ, sau đó trả lời 5 câu hỏi.',
      instructionsEn:
        'Read the HSK 3 passage on sleep habits and smartphone use, then answer 5 questions.',
      readingPassage: {
        title: '睡前放下手机，让睡眠更健康',
        subtitle: 'Trình độ HSK 3 (CEFR B1)',
        paragraphs: [
          {
            label: 'A',
            text: '现在很多年轻人明明白天工作很累，晚上却总是很晚才睡觉。调查发现，主要原因之一就是大家习惯躺在床上刷短视频或者看消息。',
          },
          {
            label: 'B',
            text: '医生指出，手机屏幕发出的亮光会让大脑以为现在还是白天，从而减少帮助睡眠的物质分泌。即使你觉得“再看五分钟就睡”，往往一不小心就过去了一个小时。',
          },
          {
            label: 'C',
            text: '想要改善睡眠质量，其实方法并不复杂。比如，睡前半小时把手机放到离床远一点的书桌上，改用纸质书或者听一段轻音乐来放松心情。',
          },
          {
            label: 'D',
            text: '坚持两周以后，你会发现不仅入睡更快了，第二天早上的精神和工作效率也会明显提高。',
          },
        ],
      },
      questions: [
        {
          id: 'h3-r-1',
          number: 1,
          type: 'multiple_choice',
          prompt: '根据A段，很多年轻人晚上很晚才睡的主要原因是什么？',
          options: [
            '晚上要加班到半夜',
            '习惯躺在床上刷短视频或看消息',
            '晚上喝了太多咖啡',
            '房间里太吵了',
          ],
          correctAnswer: '习惯躺在床上刷短视频或看消息',
          explanationVi: 'Đoạn A: thói quen nằm trên giường lướt video ngắn hoặc xem tin nhắn.',
          explanationEn: 'Scrolling short videos or checking messages in bed.',
          evidenceQuote: '大家习惯躺在床上刷短视频或者看消息。',
        },
        {
          id: 'h3-r-2',
          number: 2,
          type: 'multiple_choice',
          prompt: '手机屏幕的亮光会对大脑产生什么影响？',
          options: [
            '让大脑立刻感到困倦',
            '让大脑以为还是白天，影响助眠物质分泌',
            '提高记忆力',
            '没有任何影响',
          ],
          correctAnswer: '让大脑以为还是白天，影响助眠物质分泌',
          explanationVi: 'Đoạn B: ánh sáng màn hình khiến não lầm tưởng vẫn là ban ngày và giảm tiết chất hỗ trợ giấc ngủ.',
          explanationEn: 'Screen light tricks the brain into thinking it is daytime, reducing sleep-inducing hormones.',
          evidenceQuote: '手机屏幕发出的亮光会让大脑以为现在还是白天',
        },
        {
          id: 'h3-r-3',
          number: 3,
          type: 'multiple_choice',
          prompt: '文章建议睡前半小时怎么做？',
          options: [
            '把手机调成静音放在枕头边',
            '把手机放远一点，看纸质书或听轻音乐',
            '做剧烈运动',
            '吃一顿丰盛的夜宵',
          ],
          correctAnswer: '把手机放远一点，看纸质书或听轻音乐',
          explanationVi: 'Đoạn C: đặt điện thoại lên bàn xa giường, đọc sách giấy hoặc nghe nhạc nhẹ thư giãn.',
          explanationEn: 'Put the phone on a desk away from bed and read a paper book or listen to soft music.',
          evidenceQuote: '把手机放到离床远一点的书桌上，改用纸质书或者听一段轻音乐来放松心情。',
        },
        {
          id: 'h3-r-4',
          number: 4,
          type: 'fill_blank',
          prompt: '坚持 ______ 周以后，入睡更快，第二天的精神也会明显提高。(Điền 1 chữ số hoặc chữ Hán)',
          correctAnswer: '两',
          acceptedAnswers: ['两', '2', '二'],
          explanationVi: 'Đoạn D: 「坚持两周以后」(Sau khi kiên trì 2 tuần).',
          explanationEn: 'After sticking with it for two weeks (两周).',
          evidenceQuote: '坚持两周以后',
        },
        {
          id: 'h3-r-5',
          number: 5,
          type: 'true_false_ng',
          prompt: '文章认为只有吃药才能改善年轻人的睡眠质量。',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          explanationVi: 'Sai (FALSE) — Đoạn C khẳng định cách cải thiện không hề phức tạp, chỉ cần điều chỉnh thói quen dùng điện thoại trước khi ngủ.',
          explanationEn: 'FALSE — Paragraph C says simple habit changes improve sleep.',
        },
      ],
    },
    writing: {
      id: 'hsk-3-writing',
      skill: 'writing',
      title: '书写 (Shūxiě) HSK 3 — 我的学习汉语经验',
      subtitle: 'Viết đoạn văn HSK 3 dùng từ khóa cho sẵn (tối thiểu 120 chữ Hán)',
      durationMinutes: 20,
      instructionsVi:
        'Viết đoạn văn tiếng Trung (tối thiểu 120 chữ Hán) chia sẻ kinh nghiệm học tiếng Trung của bạn, có sử dụng ít nhất 3 từ gợi ý: 坚持、进步、发现、虽然…但是…',
      instructionsEn:
        'Write an HSK 3 paragraph (min 120 characters) sharing your Chinese learning tips using key connectors.',
      writingTasks: [
        {
          id: 'h3-w-1',
          taskNumber: 2,
          title: '短文写作: 学好汉语的好方法',
          prompt:
            '请以“我是怎么学习汉语的”为题写一段短文（至少120字），尽量使用以下词语：坚持、进步、发现、虽然……但是……',
          instructionVi:
            'Nêu khó khăn ban đầu (thanh điệu hoặc chữ Hán), cách khắc phục mỗi ngày và sự tiến bộ bạn nhận thấy.',
          minWords: 120,
          lengthUnit: 'chars',
          suggestedMinutes: 20,
          outlineHintsVi: [
            'Mở đoạn: Bắt đầu học tiếng Trung từ bao giờ, ban đầu thấy điều gì khó.',
            'Giữa đoạn: Cách luyện tập (nghe podcast, chép chữ Hán, nói chuyện với AI).',
            'Kết đoạn: Kiên trì mỗi ngày nên đã tiến bộ rõ rệt.',
          ],
          modelAnswer:
            '虽然刚开始学汉语的时候我觉得声调和汉字都很难，但是我从来没有放弃。后来我发现，每天花二十分钟大声朗读课文，比死记硬背生词有效得多。除了背单词以外，我还会用手机看带字幕的中文视频，并把有用的句子记在笔记本上。只要每天坚持练习，就能慢慢听懂中国人自然说话的速度。现在我的汉语水平有了明显的进步，这让我非常有成就感。',
          keyVocabulary: [
            '虽然……但是…… (tuy... nhưng...)',
            '死记硬背 (học vẹt)',
            '坚持练习 (kiên trì luyện tập)',
            '明显的进步 (tiến bộ rõ rệt)',
          ],
        },
      ],
    },
    speaking: {
      id: 'hsk-3-speaking',
      skill: 'speaking',
      title: 'HSKK 中级 — 描述一次难忘的旅行',
      subtitle: 'Trình bày mạch lạc 1.5 phút bằng tiếng Trung',
      durationMinutes: 10,
      instructionsVi:
        'Kể lại một chuyến du lịch hoặc hoạt động cuối tuần đáng nhớ bằng tiếng Trung (HSK 3 / HSKK Trung cấp).',
      instructionsEn:
        'Describe a memorable trip or weekend outing in Mandarin.',
      speakingPrompts: [
        {
          id: 'h3-s-1',
          part: 2,
          title: 'HSKK Trung cấp — Kể về một chuyến đi đáng nhớ',
          question: '请介绍一下你去过的一个好玩的地方，说说你在那儿做了什么，为什么难忘。',
          cueCardPoints: [
            'Bạn đã đi đâu và vào thời gian nào',
            'Cảnh đẹp và món ăn địa phương có gì đặc biệt',
            'Điều gì khiến bạn nhớ mãi không quên',
          ],
          prepSeconds: 45,
          speakSeconds: 90,
          tipsVi: 'Dùng tốt từ nối thời gian (首先、然后、最后) và cấu trúc cảm xúc (让我印象最深的是…).',
          modelAnswer:
            '去年秋天我和两位好朋友去了岘港旅游，那次旅行让我非常难忘。我们坐飞机只花了一个多小时就到了。第一天我们去了海边散步，那里的海水特别蓝，沙滩也很干净。晚上我们在夜市尝了很多海鲜，不仅新鲜，而且价格很合理。让我印象最深的是当地人非常热情，迷路的时候还主动带我们找路。如果有机会，我一定还会再去一次。',
          usefulPhrases: [
            '让我印象最深的是…',
            '不仅……而且……',
            '如果有机会，我一定还会…',
          ],
        },
      ],
    },
  },

  // ================= HSK 4 =================
  {
    level: 'hsk_4',
    code: 'HSK 4',
    cefr: 'B2',
    topic: 'Sự nghiệp, Công nghệ & Kỹ năng giao tiếp nơi công sở',
    fullTitleVi: 'Đề thi thử HSK 4 Full 4 kỹ năng (Chuẩn Du học ĐH)',
    fullTitleEn: 'HSK 4 Full 4-Skill Mock Test (University Standard)',
    fullDescVi:
      'Đề thi chuẩn HSK 4 (điều kiện đầu vào đại học Trung Quốc): nghe phỏng vấn/trao đổi công việc, đọc hiểu phân tích ý tác giả, viết luận 200+ chữ và HSKK Trung cấp.',
    fullDescEn:
      'University-standard HSK 4 mock test across Listening, Reading, Writing, and Speaking.',
    listening: {
      id: 'hsk-4-listening',
      skill: 'listening',
      title: '听力 (Tīnglì) HSK 4 — 职场沟通与时间管理 (Giao tiếp công sở & quản lý thời gian)',
      subtitle: 'Hội thoại dài & phỏng vấn công việc HSK 4',
      durationMinutes: 10,
      instructionsVi:
        'Nghe cuộc trò chuyện giữa Quản lý Trần và nhân viên mới Lâm Vỹ về bí quyết sắp xếp công việc hiệu quả, rồi trả lời 5 câu hỏi.',
      instructionsEn:
        'Listen to Manager Chen advising new hire Lin Wei on workplace time management, then answer 5 questions.',
      listeningContextVi: 'Buổi trao đổi định hướng tại văn phòng công ty',
      listeningScript: [
        {
          speaker: '林伟 (Lâm Vỹ)',
          voiceRole: 'male',
          text: '陈经理，最近项目特别多，我每天加班到八点多，可还是觉得事情做不完，压力很大。',
        },
        {
          speaker: '陈经理 (Quản lý Trần)',
          voiceRole: 'female',
          text: '小伙子，工作努力是好事，但效率比单纯加班更重要。你每天早上开始工作前，会先列任务清单吗？',
        },
        {
          speaker: '林伟 (Lâm Vỹ)',
          voiceRole: 'male',
          text: '不太会，一般是谁先发消息找我，我就先处理谁的事情。',
        },
        {
          speaker: '陈经理 (Quản lý Trần)',
          voiceRole: 'female',
          text: '难怪你总被打断！我建议你把任务分成“重要且紧急”和“重要但不紧急”两类。每天上午精力最好的两小时，先专心完成最核心的工作，把聊天软件暂时调成静音。',
        },
        {
          speaker: '林伟 (Lâm Vỹ)',
          voiceRole: 'male',
          text: '明白了。那如果同事临时有事找我帮忙，我怕拒绝了不好看。',
        },
        {
          speaker: '陈经理 (Quản lý Trần)',
          voiceRole: 'female',
          text: '礼貌说明进度就好，比如告诉对方“我十一点半把这份报告发出去后，马上帮你看”。大家都很理解，反而会觉得你做事有条理。',
        },
      ],
      questions: [
        {
          id: 'h4-l-1',
          number: 1,
          type: 'multiple_choice',
          prompt: '林伟最近遇到什么问题？',
          options: [
            '和同事吵架了',
            '经常加班但还是做不完工作，压力很大',
            '找不到合适的项目',
            '电脑系统坏了',
          ],
          correctAnswer: '经常加班但还是做不完工作，压力很大',
          explanationVi: 'Lâm Vỹ than rằng tăng ca đến hơn 8 giờ tối mỗi ngày nhưng việc vẫn không xong, áp lực rất lớn.',
          explanationEn: 'He works overtime daily yet still cannot finish tasks and feels stressed.',
          evidenceQuote: '我每天加班到八点多，可还是觉得事情做不完，压力很大。',
        },
        {
          id: 'h4-l-2',
          number: 2,
          type: 'multiple_choice',
          prompt: '林伟以前是怎么安排工作顺序的？',
          options: [
            '先做最难的任务',
            '谁先发消息就先处理谁的事',
            '每天早上先写详细计划',
            '交给实习生处理',
          ],
          correctAnswer: '谁先发消息就先处理谁的事',
          explanationVi: '「一般是谁先发消息找我，我就先处理谁的事情」— vì thế anh luôn bị ngắt quãng.',
          explanationEn: 'He responded to whoever messaged him first.',
          evidenceQuote: '一般是谁先发消息找我，我就先处理谁的事情。',
        },
        {
          id: 'h4-l-3',
          number: 3,
          type: 'multiple_choice',
          prompt: '陈经理建议每天上午精力最好的两小时做什么？',
          options: [
            '回复所有群聊消息',
            '专心完成最核心的工作，暂时静音聊天软件',
            '开两小时总结会',
            '整理办公桌',
          ],
          correctAnswer: '专心完成最核心的工作，暂时静音聊天软件',
          explanationVi: 'Quản lý Trần khuyên dùng 2 tiếng tinh thần tốt nhất buổi sáng để làm việc cốt lõi và tạm tắt thông báo chat.',
          explanationEn: 'Focus on core tasks during the peak 2 morning hours with chat muted.',
          evidenceQuote: '先专心完成最核心的工作，把聊天软件暂时调成静音。',
        },
        {
          id: 'h4-l-4',
          number: 4,
          type: 'multiple_choice',
          prompt: '面对同事临时求助，陈经理建议怎么回应？',
          options: [
            '直接不回消息',
            '立刻停下自己的核心报告去帮忙',
            '礼貌说明当前进度并约定稍后帮忙的时间',
            '让同事去找经理',
          ],
          correctAnswer: '礼貌说明当前进度并约定稍后帮忙的时间',
          explanationVi: 'Nói rõ tiến độ và hẹn giờ cụ thể (ví dụ 11h30 gửi báo cáo xong sẽ hỗ trợ ngay) giúp đồng nghiệp thấy bạn làm việc khoa học.',
          explanationEn: 'Politely share your current timeline and give a specific time when you will help.',
          evidenceQuote: '礼貌说明进度就好，比如告诉对方“我十一点半把这份报告发出去后，马上帮你看”。',
        },
        {
          id: 'h4-l-5',
          number: 5,
          type: 'true_false_ng',
          prompt: '陈经理认为工作时间越长，员工的表现就一定越好。',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          explanationVi: 'Sai (FALSE) — Cô nhấn mạnh hiệu suất quan trọng hơn tăng ca đơn thuần (「效率比单纯加班更重要」).',
          explanationEn: 'FALSE — She explicitly says efficiency matters more than simply working overtime.',
          evidenceQuote: '效率比单纯加班更重要。',
        },
      ],
    },
    reading: {
      id: 'hsk-4-reading',
      skill: 'reading',
      title: '阅读 (Yuèdú) HSK 4 — 共享单车与绿色出行 (Xe đạp chia sẻ & Di chuyển xanh)',
      subtitle: 'Đọc hiểu trung cao HSK 4 · Phân tích ưu nhược điểm & giải pháp',
      durationMinutes: 15,
      instructionsVi:
        'Đọc bài viết HSK 4 về hệ thống xe đạp chia sẻ tại các đô thị Trung Quốc và trả lời 5 câu hỏi.',
      instructionsEn:
        'Read the HSK 4 passage on bike-sharing in Chinese cities and answer 5 questions.',
      readingPassage: {
        title: '共享单车：打通城市出行的“最后一公里”',
        subtitle: 'Trình độ HSK 4 (CEFR B2)',
        paragraphs: [
          {
            label: 'A',
            text: '在许多大城市里，地铁虽然速度快、不堵车，但从地铁站到家或公司往往还有一两公里的距离。走路太费时间，打车又不划算，这被称为城市交通的“最后一公里”难题。',
          },
          {
            label: 'B',
            text: '共享单车的出现很好地解决了这一困扰。乘客只要用手机扫描车身上的二维码，几秒钟就能解锁骑行，费用通常只需一两元人民币。由于骑车既环保又能锻炼身体，它很快成为上班族和学生日常出行的重要选择。',
          },
          {
            label: 'C',
            text: '然而，在发展初期，乱停乱放的现象一度给城市管理带来了不少麻烦。有些单车挤占了盲道和人行道，不仅影响市容，还存在安全隐患。',
          },
          {
            label: 'D',
            text: '如今，借助北斗定位技术和“电子围栏”系统，用户必须把车停在规定区域内才能成功锁车结费。在科技与文明意识的共同推动下，共享单车正让城市交通变得更加有序和绿色。',
          },
        ],
      },
      questions: [
        {
          id: 'h4-r-1',
          number: 1,
          type: 'multiple_choice',
          prompt: '什么是城市交通的“最后一公里”难题？',
          options: [
            '地铁票价太贵',
            '地铁站到家或公司那一段走路嫌远、打车不划算的距离',
            '城市里没有修自行车道',
            '高峰期完全打不到出租车',
          ],
          correctAnswer: '地铁站到家或公司那一段走路嫌远、打车不划算的距离',
          explanationVi: 'Đoạn A giải thích khoảng cách 1–2 km từ ga tàu điện về nhà/công ty: đi bộ tốn thời gian, gọi taxi lại phí tiền.',
          explanationEn: 'The 1–2 km gap between metro stations and home/work—too far to walk quickly, too short for a taxi.',
          evidenceQuote: '从地铁站到家或公司往往还有一两公里的距离。走路太费时间，打车又不划算',
        },
        {
          id: 'h4-r-2',
          number: 2,
          type: 'multiple_choice',
          prompt: '使用共享单车一般怎么解锁？',
          options: [
            '到柜台办纸质会员卡',
            '用手机扫描二维码',
            '投硬币',
            '打电话给客服',
          ],
          correctAnswer: '用手机扫描二维码',
          explanationVi: 'Đoạn B: 「用手机扫描车身上的二维码，几秒钟就能解锁骑行」(Quét mã QR trên thân xe bằng điện thoại).',
          explanationEn: 'Scan the QR code on the bike with a smartphone.',
          evidenceQuote: '只要用手机扫描车身上的二维码，几秒钟就能解锁骑行',
        },
        {
          id: 'h4-r-3',
          number: 3,
          type: 'multiple_choice',
          prompt: '发展初期，共享单车带来的主要管理问题是什么？',
          options: [
            '车子太少不够骑',
            '乱停乱放、挤占人行道和盲道',
            '费用涨得太快',
            '骑行速度超过汽车',
          ],
          correctAnswer: '乱停乱放、挤占人行道和盲道',
          explanationVi: 'Đoạn C nêu tình trạng đỗ xe bừa bãi, chiếm lối đi bộ và làn đường cho người khiếm thị (盲道).',
          explanationEn: 'Disorderly parking blocking sidewalks and tactile paving for visually impaired pedestrians.',
          evidenceQuote: '乱停乱放的现象一度给城市管理带来了不少麻烦。有些单车挤占了盲道和人行道',
        },
        {
          id: 'h4-r-4',
          number: 4,
          type: 'multiple_choice',
          prompt: '“电子围栏”系统是怎么规范停车的？',
          options: [
            '给每辆车配一名管理员',
            '只有停在规定区域内才能成功锁车结费',
            '超过晚上九点自动断电',
            '要求用户先交一千元押金',
          ],
          correctAnswer: '只有停在规定区域内才能成功锁车结费',
          explanationVi: 'Đoạn D: hệ thống hàng rào điện tử (电子围栏) bắt buộc đỗ đúng khu quy định mới khóa xe & kết thúc tính cước được.',
          explanationEn: 'Users can only lock the bike and end billing inside designated geofenced parking zones.',
          evidenceQuote: '用户必须把车停在规定区域内才能成功锁车结费。',
        },
        {
          id: 'h4-r-5',
          number: 5,
          type: 'matching',
          prompt: '哪一段介绍了科技如何帮助解决乱停放问题？',
          options: ['Paragraph A', 'Paragraph B', 'Paragraph C', 'Paragraph D'],
          correctAnswer: 'Paragraph D',
          explanationVi: 'Đoạn D trình bày công nghệ định vị Bắc Đẩu (北斗) và hàng rào điện tử giải quyết tình trạng đỗ bừa bãi.',
          explanationEn: 'Paragraph D explains how positioning tech and geofencing solved the parking issue.',
        },
      ],
    },
    writing: {
      id: 'hsk-4-writing',
      skill: 'writing',
      title: '书写 (Shūxiě) HSK 4 — 网上购物 vs 实体店购物',
      subtitle: 'Viết bài luận so sánh HSK 4 (tối thiểu 200 chữ Hán)',
      durationMinutes: 25,
      instructionsVi:
        'Viết bài luận tiếng Trung (tối thiểu 200 chữ Hán) so sánh mua sắm online và mua tại cửa hàng truyền thống, đồng thời nêu quan điểm của bạn.',
      instructionsEn:
        'Write an HSK 4 comparative essay (min 200 characters) on online vs. in-store shopping.',
      writingTasks: [
        {
          id: 'h4-w-1',
          taskNumber: 2,
          title: '作文: 你更喜欢网上购物还是去实体店买东西？',
          prompt:
            '如今，越来越多的人习惯在网上购物，但也有不少人认为去实体店购物更有保障。请结合自己的生活经验，谈谈这两种购物方式的优缺点以及你的选择（至少200字）。',
          instructionVi:
            'Sử dụng kết cấu chuẩn HSK 4: 如今…, 一方面…, 另一方面…, 相比之下…, 总而言之…',
          minWords: 200,
          lengthUnit: 'chars',
          suggestedMinutes: 25,
          outlineHintsVi: [
            'Mở bài: Đặt vấn đề hai hình thức mua sắm phổ biến + quan điểm chọn linh hoạt theo loại hàng.',
            'Thân bài 1 (Online): Tiện lợi, so giá nhanh, giao tận cửa, nhưng khó kiểm tra chất liệu/kích cỡ.',
            'Thân bài 2 (Cửa hàng trực tiếp): Thử trực tiếp, nhận hàng ngay, trải nghiệm đi dạo cùng bạn bè.',
            'Kết bài: Đồ thiết yếu/sách mua online; quần áo/giày dép/thực phẩm tươi nên chọn tại cửa hàng.',
          ],
          modelAnswer:
            '随着互联网和快递行业的飞速发展，网上购物已经成为现代人生活中不可或缺的一部分。不过，在我看来，网上购物和实体店各有优势，根据商品类型灵活选择才是最明智的做法。\n\n一方面，网购最大的优点是省时省力。无论天气如何，我们只要动动手指就能比较不同商家的价格和评价，买书、日用品或电子产品尤其方便。然而，网购也有局限，比如有时收到的衣服尺码不合，或者实物与图片存在色差，退换货会浪费不少时间。\n\n另一方面，去实体店购物可以亲眼看到、亲手摸到商品，买鞋子和水果时更让人放心。此外，周末和家人朋友一起逛街本身也是一种愉快的社交方式。\n\n总而言之，我平时会在网上购买标准化的日常用品，而挑选需要试穿或注重品质的商品时，还是更愿意走进实体店。',
          keyVocabulary: [
            '不可或缺 (không thể thiếu)',
            '省时省力 (tiết kiệm thời gian công sức)',
            '存在色差 (lệch màu so với ảnh)',
            '总而言之 (tóm lại)',
          ],
        },
      ],
    },
    speaking: {
      id: 'hsk-4-speaking',
      skill: 'speaking',
      title: 'HSKK 中级 — 压力调节与生活平衡',
      subtitle: 'Trả lời câu hỏi bày tỏ quan điểm HSKK Trung cấp',
      durationMinutes: 10,
      instructionsVi:
        'Nghe câu hỏi và trả lời bằng tiếng Trung rõ ràng, có lý do và ví dụ cá nhân.',
      instructionsEn:
        'Answer the HSKK Intermediate opinion question with reasons and a personal example.',
      speakingPrompts: [
        {
          id: 'h4-s-1',
          part: 3,
          title: 'HSKK Trung cấp — Cách giải tỏa áp lực học tập & công việc',
          question: '当你在学习或工作中感到压力很大的时候，你通常会用什么方法来放松自己？为什么？',
          speakSeconds: 90,
          tipsVi: 'Trình bày 2 phương pháp cụ thể (ví dụ: vận động + trò chuyện/nghe nhạc) và giải thích hiệu quả thực tế.',
          modelAnswer:
            '当我感到学习或工作压力特别大的时候，我通常会采取两种方法来调整状态。首先，我会暂时离开电脑，去户外慢跑三十分钟。运动不仅能让我出一身汗，还能把脑子里混乱的思绪清空，跑完之后整个人会轻松很多。其次，我会把接下来要做的事情按重要程度写在纸上，一件一件去完成。其实很多时候焦虑是因为事情太乱，一旦有了清晰的计划，压力自然就小了。',
          usefulPhrases: [
            '调整状态 (điều chỉnh trạng thái)',
            '按重要程度 (theo mức độ quan trọng)',
            '一旦有了清晰的计划…',
          ],
        },
      ],
    },
  },

  // ================= HSK 5 =================
  {
    level: 'hsk_5',
    code: 'HSK 5',
    cefr: 'C1',
    topic: 'Báo chí, Kinh tế số & Phát triển bền vững',
    fullTitleVi: 'Đề thi thử HSK 5 Full 4 kỹ năng (Cao trung cấp)',
    fullTitleEn: 'HSK 5 Full 4-Skill Mock Test (Advanced Intermediate)',
    fullDescVi:
      'Đề thi chuẩn HSK 5 (đọc hiểu báo chí, diễn thuyết và làm việc chuyên nghiệp): nghe phỏng vấn chuyên gia, đọc bình luận kinh tế-xã hội, viết luận 250+ chữ và HSKK Cao cấp.',
    fullDescEn:
      'HSK 5 & HSKK Advanced mock test covering expert interviews, media reading, argumentative essays, and speaking.',
    listening: {
      id: 'hsk-5-listening',
      skill: 'listening',
      title: '听力 (Tīnglì) HSK 5 — 博物馆数字化转型访谈 (Chuyển đổi số bảo tàng)',
      subtitle: 'Phỏng vấn chuyên gia văn hóa · Suy luận thái độ & chi tiết',
      durationMinutes: 10,
      instructionsVi:
        'Nghe buổi phỏng vấn Giám đốc Bảo tàng về việc ứng dụng công nghệ VR/3D trong trưng bày cổ vật, sau đó trả lời 5 câu hỏi.',
      instructionsEn:
        'Listen to an interview with a museum curator on digital exhibitions (3D/VR) and answer 5 questions.',
      listeningContextVi: 'Chương trình Phỏng vấn Văn hóa & Công nghệ',
      listeningScript: [
        {
          speaker: '主持人 (MC)',
          voiceRole: 'female',
          text: '张馆长，近年来不少博物馆推出了“云端看展”和三维数字文物，您觉得这会不会导致线下参观人数减少？',
        },
        {
          speaker: '张馆长 (Giám đốc Trương)',
          voiceRole: 'male',
          text: '恰恰相反！数据显示，自从我们上线高清3D文物库以后，线下年轻观众的数量比三年前增长了将近四成。',
        },
        {
          speaker: '主持人 (MC)',
          voiceRole: 'female',
          text: '真是出乎意料。您认为背后的原因是什么呢？',
        },
        {
          speaker: '张馆长 (Giám đốc Trương)',
          voiceRole: 'male',
          text: '很多珍贵书画因为对光线和湿度极其敏感，平时只能短暂展出。数字技术不仅能保护原件，还能让观众放大观察肉眼看不清的笔触和纹饰，从而激发他们走进现场看真迹的好奇心。',
        },
        {
          speaker: '主持人 (MC)',
          voiceRole: 'female',
          text: '那么，博物馆在推进数字化时最需要注意避免什么误区？',
        },
        {
          speaker: '张馆长 (Giám đốc Trương)',
          voiceRole: 'male',
          text: '千万不能为了炫技而忽视学术内容。技术只是桥梁，能否把文物背后的历史故事讲活，才是留住观众的根本。',
        },
      ],
      questions: [
        {
          id: 'h5-l-1',
          number: 1,
          type: 'multiple_choice',
          prompt: '上线3D数字文物库后，该博物馆的线下年轻观众发生了什么变化？',
          options: [
            '减少了将近四成',
            '增长了将近四成',
            '基本没有变化',
            '只在线上看展不再去现场',
          ],
          correctAnswer: '增长了将近四成',
          explanationVi: 'Ngược lại với lo ngại của MC, lượng khán giả trẻ đến trực tiếp tăng gần 40% (「增长了将近四成」).',
          explanationEn: 'Young in-person visitors increased by nearly 40%.',
          evidenceQuote: '线下年轻观众的数量比三年前增长了将近四成。',
        },
        {
          id: 'h5-l-2',
          number: 2,
          type: 'multiple_choice',
          prompt: '为什么很多珍贵书画平时只能短暂展出？',
          options: [
            '因为展厅面积太小',
            '因为对光线和湿度极其敏感',
            '因为保险费用太高',
            '因为观众兴趣不大',
          ],
          correctAnswer: '因为对光线和湿度极其敏感',
          explanationVi: 'Tranh chữ quý rất nhạy cảm với ánh sáng và độ ẩm (「对光线和湿度极其敏感」).',
          explanationEn: 'They are extremely sensitive to light and humidity.',
          evidenceQuote: '很多珍贵书画因为对光线和湿度极其敏感，平时只能短暂展出。',
        },
        {
          id: 'h5-l-3',
          number: 3,
          type: 'multiple_choice',
          prompt: '数字展示的一个重要优势是什么？',
          options: [
            '可以完全替代真迹',
            '可以放大观察肉眼难以看清的细节，激发看真迹的兴趣',
            '制作成本几乎为零',
            '无需任何专业讲解员',
          ],
          correctAnswer: '可以放大观察肉眼难以看清的细节，激发看真迹的兴趣',
          explanationVi: 'Khán giả có thể phóng to xem từng nét bút, hoa văn mà mắt thường khó thấy, từ đó tò mò muốn đến xem hiện vật thật.',
          explanationEn: 'Viewers can zoom in on fine brushwork/patterns, inspiring them to see the originals in person.',
          evidenceQuote: '让观众放大观察肉眼看不清的笔触和纹饰，从而激发他们走进现场看真迹的好奇心。',
        },
        {
          id: 'h5-l-4',
          number: 4,
          type: 'multiple_choice',
          prompt: '张馆长认为博物馆数字化最应避免的误区是什么？',
          options: [
            '过度追求技术炫酷而忽视学术与历史故事',
            '门票定价过低',
            '让太多年轻人参与互动',
            '在社交媒体上宣传',
          ],
          correctAnswer: '过度追求技术炫酷而忽视学术与历史故事',
          explanationVi: 'Ông cảnh báo: tuyệt đối không phô diễn kỹ thuật mà bỏ quên nội dung học thuật và câu chuyện lịch sử đằng sau hiện vật.',
          explanationEn: 'Showing off technology while neglecting scholarly substance and historical storytelling.',
          evidenceQuote: '千万不能为了炫技而忽视学术内容。',
        },
        {
          id: 'h5-l-5',
          number: 5,
          type: 'true_false_ng',
          prompt: '张馆长认为，数字技术迟早会完全取代线下实体博物馆。',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          explanationVi: 'Sai (FALSE) — Ông coi công nghệ là cây cầu (「技术只是桥梁」) thúc đẩy người xem đến chiêm ngưỡng hiện vật thật.',
          explanationEn: 'FALSE — He views technology as a bridge that boosts in-person visits.',
        },
      ],
    },
    reading: {
      id: 'hsk-5-reading',
      skill: 'reading',
      title: '阅读 (Yuèdú) HSK 5 — “慢旅行”为何受到青睐 (Vì sao "du lịch chậm" được ưa chuộng)',
      subtitle: 'Bài bình luận văn hóa-du lịch HSK 5 · Thành ngữ & suy luận',
      durationMinutes: 16,
      instructionsVi:
        'Đọc bài bình luận HSK 5 về xu hướng "Du lịch chậm" (慢旅行) thay thế kiểu "du lịch chạy sô check-in" (特种兵式旅游) và trả lời 5 câu hỏi.',
      instructionsEn:
        'Read the HSK 5 article on why "slow travel" is rising in popularity and answer 5 questions.',
      readingPassage: {
        title: '从“打卡式旅游”到“慢旅行”的转变',
        subtitle: 'Trình độ HSK 5 (CEFR C1)',
        paragraphs: [
          {
            label: 'A',
            text: '过去，许多游客外出旅行时喜欢把行程排得满满当当：一天跑五六个景点，拍照发完朋友圈就匆匆赶往下一站。这种“走马观花”式的玩法虽然在短时间内收集了不少照片，但旅程结束后往往身心俱疲，对当地的风土人情却印象模糊。',
          },
          {
            label: 'B',
            text: '近年来，“慢旅行”逐渐成为新潮流。选择慢旅行的人不再执着于去遍所有网红地标，而是宁愿在一座小城住上几天，逛逛清晨的菜市场，在街角的小店与老板聊聊天，像当地人一样体验日常节奏。',
          },
          {
            label: 'C',
            text: '旅游学者指出，这一变化反映出当代人消费观念的成熟。当物质需求得到满足后，人们更渴望通过旅行获得情绪价值与深层共鸣，而不是为了向外界证明“我来过”。',
          },
          {
            label: 'D',
            text: '与此同时，慢旅行也为目的地带来了更可持续的经济收益：游客停留时间变长，消费不再局限于景区门票，而是惠及特色民宿、手工作坊和本地餐饮，让文旅产业更具生命力。',
          },
        ],
      },
      questions: [
        {
          id: 'h5-r-1',
          number: 1,
          type: 'multiple_choice',
          prompt: '文中“走马观花”指的是哪种旅行方式？',
          options: [
            '骑着马慢慢欣赏风景',
            '行程紧凑、匆忙拍照打卡却缺乏深入体验',
            '专门在春天去公园赏花',
            '独自一人徒步探险',
          ],
          correctAnswer: '行程紧凑、匆忙拍照打卡却缺乏深入体验',
          explanationVi: 'Thành ngữ 「走马观花」 (cưỡi ngựa xem hoa) mô tả việc đi lướt nhanh qua nhiều điểm, chụp ảnh check-in nhưng không kịp cảm nhận sâu.',
          explanationEn: 'Rushing through many attractions superficially without deep immersion.',
          evidenceQuote: '一天跑五六个景点，拍照发完朋友圈就匆匆赶往下一站。这种“走马观花”式的玩法',
        },
        {
          id: 'h5-r-2',
          number: 2,
          type: 'multiple_choice',
          prompt: '慢旅行者通常更看重什么？',
          options: [
            '用最少时间去遍所有网红景点',
            '深入体验当地人的日常生活与文化节奏',
            '购买大量奢侈品',
            '全程住五星级连锁酒店',
          ],
          correctAnswer: '深入体验当地人的日常生活与文化节奏',
          explanationVi: 'Đoạn B: ở lại một thị trấn nhỏ vài ngày, đi chợ sáng, trò chuyện với chủ tiệm, sống theo nhịp sống người địa phương.',
          explanationEn: 'Experiencing local daily rhythms—visiting morning markets and chatting with shopkeepers.',
          evidenceQuote: '像当地人一样体验日常节奏。',
        },
        {
          id: 'h5-r-3',
          number: 3,
          type: 'multiple_choice',
          prompt: '旅游学者如何解释慢旅行兴起的深层原因？',
          options: [
            '高铁票价大幅上涨',
            '人们消费观念更成熟，更看重情绪价值和深层共鸣',
            '年轻人不再使用社交媒体',
            '热门景区限制游客拍照',
          ],
          correctAnswer: '人们消费观念更成熟，更看重情绪价值和深层共鸣',
          explanationVi: 'Đoạn C: quan điểm tiêu dùng trưởng thành hơn, tìm kiếm giá trị cảm xúc và sự đồng điệu sâu sắc thay vì khoe khoang.',
          explanationEn: 'Maturing consumer mindsets seeking emotional value and genuine resonance rather than status signaling.',
          evidenceQuote: '人们更渴望通过旅行获得情绪价值与深层共鸣，而不是为了向外界证明“我来过”。',
        },
        {
          id: 'h5-r-4',
          number: 4,
          type: 'multiple_choice',
          prompt: '慢旅行对当地经济有什么积极影响？',
          options: [
            '景区门票价格翻倍',
            '消费惠及民宿、手工作坊和本地餐饮，更可持续',
            '减少了对交通基础设施的需求',
            '完全取代了传统制造业',
          ],
          correctAnswer: '消费惠及民宿、手工作坊和本地餐饮，更可持续',
          explanationVi: 'Đoạn D: du khách ở lâu hơn giúp dòng tiền lan tỏa sang homestay, xưởng thủ công và ẩm thực bản địa.',
          explanationEn: 'Longer stays spread spending to guesthouses, craft workshops, and local eateries sustainably.',
          evidenceQuote: '而是惠及特色民宿、手工作坊和本地餐饮，让文旅产业更具生命力。',
        },
        {
          id: 'h5-r-5',
          number: 5,
          type: 'true_false_ng',
          prompt: '文章认为“打卡式旅游”能让人对当地文化留下深刻印象。',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          explanationVi: 'Sai (FALSE) — Đoạn A nói rõ sau chuyến đi vừa mệt mỏi vừa mơ hồ về phong tục tập quán địa phương (「印象模糊」).',
          explanationEn: 'FALSE — Paragraph A says it leaves travelers exhausted with only vague impressions.',
          evidenceQuote: '对当地的风土人情却印象模糊。',
        },
      ],
    },
    writing: {
      id: 'hsk-5-writing',
      skill: 'writing',
      title: '书写 (Shūxiě) HSK 5 — 人工智能与终身学习',
      subtitle: 'Viết bài nghị luận HSK 5 (tối thiểu 260 chữ Hán)',
      durationMinutes: 30,
      instructionsVi:
        'Viết bài nghị luận tiếng Trung trình độ HSK 5 (tối thiểu 260 chữ Hán) bàn về vai trò của học tập suốt đời trong thời đại AI.',
      instructionsEn:
        'Write an HSK 5 argumentative essay (min 260 characters) on lifelong learning in the AI era.',
      writingTasks: [
        {
          id: 'h5-w-1',
          taskNumber: 2,
          title: '议论文: 在变化迅速的时代，为什么终身学习尤为重要？',
          prompt:
            '随着人工智能和数字化浪潮席卷各行各业，过去“一张文凭用一辈子”的观念早已被打破。请结合现实案例，谈谈普通人应如何践行终身学习（至少260字）。',
          instructionVi:
            'Dùng từ vựng học thuật HSK 5: 不可逆转、与时俱进、跨领域、归根结底, lập luận rõ ràng 3–4 đoạn.',
          minWords: 260,
          lengthUnit: 'chars',
          suggestedMinutes: 30,
          outlineHintsVi: [
            'Mở bài: Bối cảnh biến đổi công nghệ nhanh khiến kiến thức đại học nhanh chóng lạc hậu.',
            'Luận điểm 1: Học tập suốt đời giúp thích nghi nghề nghiệp và biến AI thành trợ thủ thay vì đối thủ.',
            'Luận điểm 2: Cách thực hành hiệu quả — duy trì thói quen đọc sâu, học kỹ năng liên ngành và thực hành thực tế.',
            'Kết bài: Khẳng định tinh thần cầu tiến mới là lợi thế cạnh tranh bền vững nhất.',
          ],
          modelAnswer:
            '在科技日新月异的今天，知识更新的速度前所未有，曾经“毕业即停止学习”的时代已一去不复返。面对人工智能带来的职业重塑，终身学习不再是锦上添花的选择，而是每个人保持竞争力的必然要求。\n\n首先，持续学习能够帮助我们化挑战为机遇。虽然自动化工具替代了不少重复性劳动，但也催生了数据分析、人机协作等全新岗位。那些愿意主动掌握新工具、不断更新技能的人，往往能把人工智能转化为提高效率的得力助手，而不是被动淘汰的对象。\n\n其次，践行终身学习并不意味着盲目报班或陷入焦虑，关键在于建立可持续的微习惯。例如，每天抽出半小时精读专业书籍，定期复盘工作中的得失，并尝试跨领域交流，都能在潜移默化中拓宽认知边界。\n\n归根结底，文凭只能证明过去，而持续进化的学习能力才能决定未来。唯有保持好奇心与与时俱进的态度，我们才能在不确定的时代行稳致远。',
          keyVocabulary: [
            '日新月异 (thay đổi từng ngày)',
            '锦上添花 (thêm hoa trên gấm)',
            '潜移默化 (thấm dần một cách tự nhiên)',
            '与时俱进 (tiến bước cùng thời đại)',
          ],
        },
      ],
    },
    speaking: {
      id: 'hsk-5-speaking',
      skill: 'speaking',
      title: 'HSKK 高级 — 传统文化与现代生活',
      subtitle: 'Diễn thuyết ngắn HSKK Cao cấp (1.5–2 phút)',
      durationMinutes: 10,
      instructionsVi:
        'Trình bày quan điểm sâu sắc bằng tiếng Trung (HSK 5 / HSKK Cao cấp) về cách giúp văn hóa truyền thống hấp dẫn giới trẻ.',
      instructionsEn:
        'Present a structured HSKK Advanced response on making traditional culture resonate with young people.',
      speakingPrompts: [
        {
          id: 'h5-s-1',
          part: 3,
          title: 'HSKK Cao cấp — Làm mới văn hóa truyền thống cho thế hệ trẻ',
          question: '有人担心年轻人越来越不关注传统文化。你认为应该怎样让传统文化在现代社会焕发新的活力？',
          speakSeconds: 105,
          tipsVi: 'Kết hợp lập luận bảo tồn giá trị cốt lõi + đổi mới hình thức thể hiện (ẩm thực, thời trang, truyền thông số).',
          modelAnswer:
            '其实我并不认为年轻人对传统文化缺乏兴趣，关键在于我们是否用他们听得懂、看得见的方式去呈现。过去，传统文化常常被局限在枯燥的教科书和玻璃展柜里，让人觉得遥不可及。近年来，很多成功的案例证明，只要把传统工艺、戏曲或历史故事与现代设计、短视频以及国潮文创结合起来，就能迅速赢得年轻人的喜爱。当然，创新不能流于表面，必须在尊重历史内涵的基础上进行表达升级，这样传统文化才能真正融入当代人的日常生活，代代相传。',
          usefulPhrases: [
            '遥不可及 (xa vời khó với tới)',
            '流于表面 (chỉ mang tính hình thức)',
            '代代相传 (truyền từ đời này sang đời khác)',
          ],
        },
      ],
    },
  },

  // ================= HSK 6 =================
  {
    level: 'hsk_6',
    code: 'HSK 6',
    cefr: 'C2',
    topic: 'Triết học công nghệ, Đô thị hóa & Ngôn ngữ học thuật',
    fullTitleVi: 'Đề thi thử HSK 6 Full 4 kỹ năng (Thành thạo C2)',
    fullTitleEn: 'HSK 6 Full 4-Skill Mock Test (Mastery C2)',
    fullDescVi:
      'Cấp độ cao nhất HSK 6: nghe tọa đàm học thuật tốc độ tự nhiên, đọc hiểu bài nghị luận hàn lâm & phát hiện lỗi diễn đạt tinh vi, viết tóm tắt/nghị luận 400+ chữ và biện luận HSKK Cao cấp.',
    fullDescEn:
      'Mastery HSK 6 4-skill mock test with academic symposium listening, C2 reading, scholarly writing, and debate.',
    listening: {
      id: 'hsk-6-listening',
      skill: 'listening',
      title: '听力 (Tīnglì) HSK 6 — 城市生态修复与“海绵城市”理念',
      subtitle: 'Tọa đàm học thuật HSK 6 · Từ vựng chuyên môn & suy luận sâu',
      durationMinutes: 12,
      instructionsVi:
        'Nghe bài tham luận chuyên gia quy hoạch về mô hình "Thành phố bọt biển" (海绵城市 — Sponge City) và trả lời 5 câu hỏi HSK 6.',
      instructionsEn:
        'Listen to an urban-ecology lecture on the "Sponge City" paradigm and answer 5 HSK 6 questions.',
      listeningContextVi: 'Diễn đàn Quy hoạch Đô thị Sinh thái Quốc tế',
      listeningScript: [
        {
          speaker: '林教授 (GS Lâm)',
          voiceRole: 'male',
          text: '长期以来，现代城市应对暴雨的核心思路是“快排”——通过密集的地下混凝土管道，尽可能迅速地把雨水排进江河。然而，随着极端降雨频发以及地表硬化比例居高不下，传统灰色基础设施正频频告急。',
        },
        {
          speaker: '林教授 (GS Lâm)',
          voiceRole: 'male',
          text: '“海绵城市”则提出了截然不同的治水哲学：与其和雨水对抗，不如顺应自然，让城市像海绵一样具备“吸水、蓄水、渗水、净水”的弹性。',
        },
        {
          speaker: '林教授 (GS Lâm)',
          voiceRole: 'male',
          text: '具体而言，我们可以用透水砖替代不透水沥青，在社区低洼处修建下沉式绿地和湿地公园。暴雨来临时，这些生态节点就地滞留并过滤雨水，大幅削减排水管网的峰值压力；到了干旱季节，蓄存下来的净化雨水又可用于道路清扫与园林灌溉。',
        },
        {
          speaker: '林教授 (GS Lâm)',
          voiceRole: 'male',
          text: '当然，海绵城市并非万能药，它并不能取代大型防洪堤坝和主干排水管网，而是与之形成“灰绿结合”的协同防线。只有从规划源头打破部门壁垒，把水文规律纳入每一块土地的开发评估，城市才能真正具备抵御气候风险的韧性。',
        },
      ],
      questions: [
        {
          id: 'h6-l-1',
          number: 1,
          type: 'multiple_choice',
          prompt: '传统城市排水思路的核心特点是什么？',
          options: [
            '尽量在社区内蓄存雨水',
            '依赖混凝土管网将雨水尽快排走（快排）',
            '禁止修建地下管道',
            '完全依靠湿地自然蒸发',
          ],
          correctAnswer: '依赖混凝土管网将雨水尽快排走（快排）',
          explanationVi: 'Tư duy truyền thống là "thoát nhanh" (快排) qua ống bê tông ngầm, nhưng đang quá tải trước mưa cực đoan và bê tông hóa mặt đất.',
          explanationEn: 'Rapid drainage ("kuài pái") through dense underground concrete pipes.',
          evidenceQuote: '现代城市应对暴雨的核心思路是“快排”——通过密集的地下混凝土管道',
        },
        {
          id: 'h6-l-2',
          number: 2,
          type: 'multiple_choice',
          prompt: '干旱季节来临时，海绵城市蓄存的净化雨水有什么用途？',
          options: [
            '直接作为居民饮用水',
            '用于道路清扫和园林灌溉',
            '排回大海防止盐碱化',
            '用于工业发电',
          ],
          correctAnswer: '用于道路清扫和园林灌溉',
          explanationVi: 'Mùa khô nước mưa đã lọc được dùng để rửa đường và tưới cây cảnh quan (「道路清扫与园林灌溉」).',
          explanationEn: 'Used for street cleaning and landscape irrigation.',
          evidenceQuote: '蓄存下来的净化雨水又可用于道路清扫与园林灌溉。',
        },
        {
          id: 'h6-l-3',
          number: 3,
          type: 'true_false_ng',
          prompt: '林教授认为建成海绵城市后，就不再需要大型防洪堤坝和主干排水管网了。',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          explanationVi: 'Sai (FALSE) — GS Lâm nói rõ Sponge City không phải thuốc vạn năng và KHÔNG thể thay thế đê chống lũ/cống chính, mà cần kết hợp "xám + xanh" (灰绿结合).',
          explanationEn: 'FALSE — He explicitly states it complements rather than replaces major levees and trunk sewers.',
          evidenceQuote: '海绵城市并非万能药，它并不能取代大型防洪堤坝和主干排水管网',
        },
        {
          id: 'h6-l-4',
          number: 4,
          type: 'fill_blank',
          prompt: '海绵城市可以大幅削减排水管网的 ______ 压力。(Điền 2 chữ Hán: "đỉnh điểm / cực đại")',
          correctAnswer: '峰值',
          acceptedAnswers: ['峰值'],
          explanationVi: '「大幅削减排水管网的峰值压力」(giảm mạnh áp lực đỉnh điểm lên hệ thống thoát nước).',
          explanationEn: 'Peak pressure (峰值压力).',
          evidenceQuote: '大幅削减排水管网的峰值压力',
        },
        {
          id: 'h6-l-5',
          number: 5,
          type: 'multiple_choice',
          prompt: '林教授在结尾强调，要真正提升城市气候韧性，关键在于什么？',
          options: [
            '全面禁止高层建筑开发',
            '打破部门壁垒，从规划源头将水文规律纳入土地评估',
            '把所有沥青公路改造成泥土路',
            '提高居民用水价格',
          ],
          correctAnswer: '打破部门壁垒，从规划源头将水文规律纳入土地评估',
          explanationVi: 'Câu kết: phá vỡ rào cản liên ngành từ khâu quy hoạch nguồn và đưa quy luật thủy văn vào đánh giá mọi dự án đất đai.',
          explanationEn: 'Break departmental silos at the planning source and integrate hydrology into every land assessment.',
          evidenceQuote: '从规划源头打破部门壁垒，把水文规律纳入每一块土地的开发评估',
        },
      ],
    },
    reading: {
      id: 'hsk-6-reading',
      skill: 'reading',
      title: '阅读 (Yuèdú) HSK 6 — 算法推荐与公共讨论的生态',
      subtitle: 'Bài nghị luận hàn lâm HSK 6 · Sắc thái lập luận & từ ngữ tinh tế',
      durationMinutes: 18,
      instructionsVi:
        'Đọc bài nghiên cứu truyền thông trình độ HSK 6 (C2) về thuật toán đề xuất và không gian thảo luận công cộng, rồi trả lời 5 câu hỏi.',
      instructionsEn:
        'Read the HSK 6 (C2) media-studies passage on recommendation algorithms and public discourse, then answer 5 questions.',
      readingPassage: {
        title: '流量逻辑之外：重建理性多元的公共讨论空间',
        subtitle: 'Trình độ HSK 6 (CEFR C2)',
        paragraphs: [
          {
            label: 'A',
            text: '在注意力高度稀缺的媒介生态中，推荐算法以提升用户停留时长为核心目标。实践表明，平和客观的理性分析往往难以在瞬间抓住眼球，而带有强烈情绪色彩、非黑即白的极端言论却更易引发争论与转发，进而在流量分配机制中占据上风。',
          },
          {
            label: 'B',
            text: '久而久之，这种激励结构悄然扭曲了公共议题的讨论方式。立场相近的人不断聚集在彼此强化的“回音室”里，将原本可以协商探讨的分歧演变为情绪化的对立；而愿意呈现复杂事实、承认问题存在灰色地带的温和声音，反而因缺乏戏剧冲突而被边缘化。',
          },
          {
            label: 'C',
            text: '需要厘清的是，技术本身并无善恶之分，算法的走向本质上取决于设计者赋予它的价值权重。如果平台将“信息可信度”“观点多样性”以及“建设性互动”纳入排序指标，而非唯点击率马首是瞻，算法同样可以成为促进跨群体理解的催化剂。',
          },
          {
            label: 'D',
            text: '与此同时，受众自身的媒介素养亦不可或缺。面对情绪澎湃的热点事件，先核查信源、倾听不同维度的声音，再审慎表达判断，或许无法立刻赢得掌声，却是维系社会共识与公共理性的必由之路。',
          },
        ],
      },
      questions: [
        {
          id: 'h6-r-1',
          number: 1,
          type: 'multiple_choice',
          prompt: '根据A段，为什么极端言论更容易在推荐算法中获得高流量？',
          options: [
            '因为算法工程师偏爱极端立场',
            '因为强烈情绪更容易引发争论与转发，延长用户停留时长',
            '因为理性分析文章字数太少',
            '因为平台禁止发布客观报道',
          ],
          correctAnswer: '因为强烈情绪更容易引发争论与转发，延长用户停留时长',
          explanationVi: 'Đoạn A: thuật toán tối ưu thời lượng ở lại, mà phát ngôn giàu cảm xúc/cực đoan lại dễ gây tranh cãi và chia sẻ hơn.',
          explanationEn: 'Emotionally charged extreme claims trigger arguments and shares, boosting engagement time.',
          evidenceQuote: '带有强烈情绪色彩、非黑即白的极端言论却更易引发争论与转发',
        },
        {
          id: 'h6-r-2',
          number: 2,
          type: 'multiple_choice',
          prompt: '段B中“温和声音被边缘化”的主要原因是什么？',
          options: [
            '温和观点缺乏事实依据',
            '温和观点承认复杂性与灰色地带，缺乏戏剧冲突',
            '温和作者不熟悉网络操作',
            '法律限制温和评论的数量',
          ],
          correctAnswer: '温和观点承认复杂性与灰色地带，缺乏戏剧冲突',
          explanationVi: 'Đoạn B: những tiếng nói ôn hòa thừa nhận tính phức tạp và vùng xám nên thiếu kịch tính xung đột, dẫn tới bị đẩy ra rìa.',
          explanationEn: 'Moderate voices acknowledge nuance and gray areas, lacking dramatic conflict.',
          evidenceQuote: '愿意呈现复杂事实、承认问题存在灰色地带的温和声音，反而因缺乏戏剧冲突而被边缘化。',
        },
        {
          id: 'h6-r-3',
          number: 3,
          type: 'multiple_choice',
          prompt: '作者对“推荐算法技术本身”持怎样的态度？',
          options: [
            '认为技术天生有害，应彻底取缔',
            '认为技术本身中性，关键取决于设计者设定的价值权重',
            '认为算法已经非常完美，无需调整',
            '认为算法只适合用于电商购物',
          ],
          correctAnswer: '认为技术本身中性，关键取决于设计者设定的价值权重',
          explanationVi: 'Đoạn C: 「技术本身并无善恶之分，算法的走向本质上取决于设计者赋予它的价值权重」.',
          explanationEn: 'Technology itself is value-neutral; its direction depends on the weights designers assign.',
          evidenceQuote: '技术本身并无善恶之分，算法的走向本质上取决于设计者赋予它的价值权重。',
        },
        {
          id: 'h6-r-4',
          number: 4,
          type: 'multiple_choice',
          prompt: '“唯点击率马首是瞻”（段落C）在文中的意思最接近：',
          options: [
            '完全以点击率为唯一行动标准',
            '彻底放弃点击率统计',
            '把点击率放在最后考虑',
            '只关注马术相关的热点',
          ],
          correctAnswer: '完全以点击率为唯一行动标准',
          explanationVi: 'Thành ngữ HSK 6 「唯……马首是瞻」 nghĩa là nhất nhất làm theo / lấy một tiêu chí làm chuẩn mực duy nhất.',
          explanationEn: 'Blindly treating click-through rate as the sole guiding standard.',
          evidenceQuote: '而非唯点击率马首是瞻',
        },
        {
          id: 'h6-r-5',
          number: 5,
          type: 'multiple_choice',
          prompt: '本文最恰当的中心论点是：',
          options: [
            '公共讨论的恶化完全应归咎于普通网民',
            '需要平台优化算法价值导向与受众提升媒介素养双向发力，重建理性讨论空间',
            '只要减少上网时间就能解决所有社会分歧',
            '流量逻辑是衡量信息价值的最高标准',
          ],
          correctAnswer: '需要平台优化算法价值导向与受众提升媒介素养双向发力，重建理性讨论空间',
          explanationVi: 'Đoạn C (nền tảng điều chỉnh trọng số thuật toán) + Đoạn D (người dùng nâng cao năng lực tiếp nhận thông tin) phối hợp hai chiều.',
          explanationEn: 'Both platform value re-weighting and audience media literacy are needed to rebuild rational discourse.',
        },
      ],
    },
    writing: {
      id: 'hsk-6-writing',
      skill: 'writing',
      title: '书写 (Shūxiě) HSK 6 — 城市发展与历史文脉保护',
      subtitle: 'Viết luận học thuật cao cấp HSK 6 (tối thiểu 400 chữ Hán)',
      durationMinutes: 35,
      instructionsVi:
        'Viết bài luận học thuật trình độ HSK 6 (tối thiểu 400 chữ Hán) phân tích sự cân bằng giữa hiện đại hóa đô thị và bảo tồn di sản lịch sử.',
      instructionsEn:
        'Write an HSK 6 scholarly essay (min 400 characters) analyzing the balance between urban modernization and heritage conservation.',
      writingTasks: [
        {
          id: 'h6-w-1',
          taskNumber: 2,
          title: '深度议论文: 现代都市扩张与历史街区保护如何兼得？',
          prompt:
            '在高速城市化进程中，许多城市面临“大拆大建”以缓解住房和交通压力的诱惑，却也因此失去了独特的历史风貌。请围绕“发展与保护并非零和博弈”展开论述（至少400字）。',
          instructionVi:
            'Vận dụng cấu trúc lập luận tầng bậc cao, thành ngữ chuẩn xác (相得益彰、千城一面、微更新、活化利用) và dẫn chứng sắc bén.',
          minWords: 400,
          lengthUnit: 'chars',
          suggestedMinutes: 35,
          outlineHintsVi: [
            'Đặt vấn đề: Đô thị hóa thần tốc dễ tạo nên "nghìn thành phố một bộ mặt" (千城一面).',
            'Phản biện nhị nguyên: Phát triển kinh tế và bảo tồn di sản không phải trò chơi tổng bằng không (零和博弈).',
            'Giải pháp trọng tâm: "Vi cập nhật" (微更新) và "hoạt hóa sử dụng" (活化利用) — giữ khung kiến trúc cổ, thổi sức sống sáng tạo hiện đại.',
            'Kết luận: Thành phố có chiều sâu lịch sử mới giữ được sức hút văn hóa và kinh tế bền vững.',
          ],
          modelAnswer:
            '漫步在当今世界许多新兴大都市的商业中心，林立的玻璃幕墙与雷同的连锁品牌往往令人产生“千城一面”的审美疲劳。在土地资源紧缺与经济增长的双重驱动下，一些城市曾将老旧街区视为现代化的绊脚石，选择一拆了之。然而，实践证明，城市发展与历史保护绝非此消彼长的零和博弈，二者完全可以相得益彰。\n\n首先，历史街区承载着一座城市不可复制的集体记忆与文化基因。砖瓦之间的工艺细节、街巷交错的空间尺度，记录着数代人的生活方式。一旦为了短期土地收益将其彻底抹去，纵使日后斥巨资修建仿古建筑，也难以复原那份真实可感的历史厚度。\n\n更为关键的是，保护并非将老城区“冻结”成毫无生气的标本，而应探索“微更新”与“活化利用”的路径。通过完善水电管网、引入独立书店、设计工作室与社区公共空间，既能改善原住民的居住品质，又能将文化遗产转化为高附加值的文旅与创意产业资源，实现文化尊严与经济活力的双赢。\n\n综上所述，真正具备持久魅力的现代都市，必然是既能仰望摩天大楼的未来视野，又能安放历史街区人间烟火的有机体。唯有敬畏文脉、审慎更新，城市现代化才能行之长远。',
          keyVocabulary: [
            '千城一面 (nghìn thành phố như một)',
            '零和博弈 (trò chơi tổng bằng không)',
            '相得益彰 (bổ trợ nhau cùng tỏa sáng)',
            '活化利用 (tái sử dụng sống động)',
            '人间烟火 (hơi thở đời sống bình dị)',
          ],
        },
      ],
    },
    speaking: {
      id: 'hsk-6-speaking',
      skill: 'speaking',
      title: 'HSKK 高级 — 效率、创新与人文关怀',
      subtitle: 'Biện luận chuyên sâu HSKK Cao cấp (C2)',
      durationMinutes: 12,
      instructionsVi:
        'Biện luận chuyên sâu bằng tiếng Trung trình độ C2 với lập luận đa tầng, thành ngữ tự nhiên và kết luận sắc bén.',
      instructionsEn:
        'Deliver a C2-level Mandarin debate response with nuanced counterarguments and precise idioms.',
      speakingPrompts: [
        {
          id: 'h6-s-1',
          part: 3,
          title: 'HSKK Cao cấp — Cân bằng tăng trưởng kinh tế và bảo vệ môi trường',
          question: '有人认为发展中国家应优先追求经济增长，等富裕之后再治理环境。请评析这一观点并阐明你的立场。',
          speakSeconds: 120,
          tipsVi: 'Phản biện sắc bén mô hình "ô nhiễm trước, xử lý sau" (先污染后治理) bằng chi phí dài hạn và cơ hội công nghệ xanh.',
          modelAnswer:
            '“先污染、后治理”的观点在工业化早期曾颇有市场，但放在当今时代，我认为这种发展路径不仅短视，而且代价高昂。首先，生态系统的破坏往往具有不可逆性，水土污染和气候灾害对公共健康及农业生产造成的长期损失，常常远超短期工业扩张带来的账面收益。其次，与过去不同，如今新能源和绿色制造技术日趋成熟、成本持续下降，发展中国家完全有机会实现“跨越式发展”，直接布局低碳产业，既避免重蹈覆辙，又能在未来的全球绿色产业链中抢占先机。因此，经济增长与生态保护并非先后关系，而应同步规划、协同推进。',
          usefulPhrases: [
            '代价高昂 (trả giá đắt)',
            '不可逆性 (tính không thể đảo ngược)',
            '重蹈覆辙 (đi vào vết xe đổ)',
            '抢占先机 (nắm bắt lợi thế đi trước)',
          ],
        },
      ],
    },
  },
];

function buildHskExams(): ExamTemplate[] {
  const result: ExamTemplate[] = [];
  for (const b of HSK_BUNDLES) {
    const baseSlug = b.level.replace(/_/g, '-');
    const totalDuration =
      b.listening.durationMinutes +
      b.reading.durationMinutes +
      b.writing.durationMinutes +
      b.speaking.durationMinutes;
    const totalQ =
      (b.listening.questions?.length ?? 0) +
      (b.reading.questions?.length ?? 0) +
      (b.writing.writingTasks?.length ?? 0) +
      (b.speaking.speakingPrompts?.length ?? 0);

    result.push(
      {
        id: `${baseSlug}-full-1`,
        cert: 'hsk',
        language: 'zh',
        mode: 'full',
        level: b.level,
        bandRange: b.code,
        cefr: b.cefr,
        skills: ['listening', 'reading', 'writing', 'speaking'],
        title: b.fullTitleEn,
        titleVi: b.fullTitleVi,
        descriptionVi: b.fullDescVi,
        descriptionEn: b.fullDescEn,
        topic: b.topic,
        durationMinutes: totalDuration,
        questionCount: totalQ,
        sections: [b.listening, b.reading, b.writing, b.speaking],
      },
      {
        id: `${baseSlug}-mini-listening`,
        cert: 'hsk',
        language: 'zh',
        mode: 'mini',
        level: b.level,
        bandRange: b.code,
        cefr: b.cefr,
        skills: ['listening'],
        title: `${b.code} Listening Mini Test — ${b.listening.title}`,
        titleVi: `Mini Test Nghe hiểu ${b.code} — ${b.listening.title}`,
        descriptionVi: b.listening.instructionsVi,
        descriptionEn: b.listening.instructionsEn,
        topic: b.topic,
        durationMinutes: b.listening.durationMinutes,
        questionCount: b.listening.questions?.length ?? 5,
        sections: [b.listening],
      },
      {
        id: `${baseSlug}-mini-reading`,
        cert: 'hsk',
        language: 'zh',
        mode: 'mini',
        level: b.level,
        bandRange: b.code,
        cefr: b.cefr,
        skills: ['reading'],
        title: `${b.code} Reading Mini Test — ${b.reading.title}`,
        titleVi: `Mini Test Đọc hiểu ${b.code} — ${b.reading.title}`,
        descriptionVi: b.reading.instructionsVi,
        descriptionEn: b.reading.instructionsEn,
        topic: b.topic,
        durationMinutes: b.reading.durationMinutes,
        questionCount: b.reading.questions?.length ?? 5,
        sections: [b.reading],
      },
      {
        id: `${baseSlug}-mini-writing`,
        cert: 'hsk',
        language: 'zh',
        mode: 'mini',
        level: b.level,
        bandRange: b.code,
        cefr: b.cefr,
        skills: ['writing'],
        title: `${b.code} Writing Mini Test — ${b.writing.title}`,
        titleVi: `Mini Test Viết luận ${b.code} — ${b.writing.title}`,
        descriptionVi: b.writing.instructionsVi,
        descriptionEn: b.writing.instructionsEn,
        topic: b.topic,
        durationMinutes: b.writing.durationMinutes,
        questionCount: b.writing.writingTasks?.length ?? 1,
        sections: [b.writing],
      },
      {
        id: `${baseSlug}-mini-speaking`,
        cert: 'hsk',
        language: 'zh',
        mode: 'mini',
        level: b.level,
        bandRange: b.code,
        cefr: b.cefr,
        skills: ['speaking'],
        title: `${b.code} Speaking Mini Test — ${b.speaking.title}`,
        titleVi: `Mini Test Khẩu ngữ ${b.code} — ${b.speaking.title}`,
        descriptionVi: b.speaking.instructionsVi,
        descriptionEn: b.speaking.instructionsEn,
        topic: b.topic,
        durationMinutes: b.speaking.durationMinutes,
        questionCount: b.speaking.speakingPrompts?.length ?? 1,
        sections: [b.speaking],
      },
    );
  }
  return result;
}

export const HSK_EXAMS: ExamTemplate[] = buildHskExams();
