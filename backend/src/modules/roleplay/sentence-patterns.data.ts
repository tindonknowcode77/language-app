import { RoleplayLanguage } from './roleplay-scenarios.data';

export type PatternCategory =
  | 'starters'
  | 'requests'
  | 'opinions'
  | 'fillers'
  | 'work'
  | 'travel_food'
  | 'connectors'
  | 'social';

export type PatternTone = 'casual' | 'polite' | 'native';

export interface PatternCategoryMeta {
  key: PatternCategory;
  emoji: string;
  labelVi: string;
  labelEn: string;
  descVi: string;
}

export interface SentencePatternExample {
  sentence: string;
  phonetic: string;
  translationVi: string;
}

export interface SentencePatternItem {
  id: string;
  language: RoleplayLanguage;
  category: PatternCategory;
  level: string;
  tone: PatternTone;
  pattern: string;
  patternPhonetic: string;
  meaningVi: string;
  whenToUseVi: string;
  examples: SentencePatternExample[];
  applyPromptVi: string;
  applyHint: string;
}

export const PATTERN_CATEGORIES: PatternCategoryMeta[] = [
  {
    key: 'starters',
    emoji: '👋',
    labelVi: 'Mở lời & Bắt chuyện',
    labelEn: 'Conversation Starters',
    descVi: 'Mở đầu tự nhiên không bị ngại hay đơ',
  },
  {
    key: 'requests',
    emoji: '🙏',
    labelVi: 'Nhờ vả & Đề nghị',
    labelEn: 'Polite Requests',
    descVi: 'Nhờ giúp đỡ, hỏi thông tin, đề nghị lịch sự',
  },
  {
    key: 'opinions',
    emoji: '💬',
    labelVi: 'Nêu ý kiến & Từ chối',
    labelEn: 'Opinions & Declining',
    descVi: 'Đồng ý, nêu quan điểm, từ chối khéo không mất lòng',
  },
  {
    key: 'fillers',
    emoji: '🆘',
    labelVi: 'Câu giờ & Chữa cháy',
    labelEn: 'Fillers & Clarifying',
    descVi: 'Xin nhắc lại, câu giờ khi đang nghĩ từ',
  },
  {
    key: 'work',
    emoji: '💼',
    labelVi: 'Công sở & Phỏng vấn',
    labelEn: 'Work & Interviews',
    descVi: 'Họp hành, báo tiến độ, xin dời lịch, phỏng vấn',
  },
  {
    key: 'travel_food',
    emoji: '✈️',
    labelVi: 'Du lịch & Ăn uống',
    labelEn: 'Travel & Dining',
    descVi: 'Gọi món, hỏi đường, mua sắm, check-in',
  },
  {
    key: 'connectors',
    emoji: '🔗',
    labelVi: 'Nối ý nói câu dài',
    labelEn: 'Natural Connectors',
    descVi: 'Biến câu ngắn cụt thành lời nói trôi chảy mạch lạc',
  },
  {
    key: 'social',
    emoji: '❤️',
    labelVi: 'Khen, Cảm ơn & Xin lỗi',
    labelEn: 'Social & Empathy',
    descVi: 'Phản hồi ấm áp tự nhiên như người bản xứ',
  },
];

export const BUILTIN_SENTENCE_PATTERNS: SentencePatternItem[] = [
  // ===================== ENGLISH (EN) =====================
  {
    id: 'en-start-1',
    language: 'en',
    category: 'starters',
    level: 'A2',
    tone: 'casual',
    pattern: "How's [something / your day] going?",
    patternPhonetic: '/haʊz ... ˈɡoʊ.ɪŋ/',
    meaningVi: '... dạo này / hôm nay sao rồi?',
    whenToUseVi:
      'Dùng thay cho "How are you?" quá sách giáo khoa — cực tự nhiên khi gặp đồng nghiệp, bạn bè hoặc nhân viên quán cà phê.',
    examples: [
      {
        sentence: "Hey! How's your day going so far?",
        phonetic: '/heɪ haʊz jʊr deɪ ˈɡoʊ.ɪŋ soʊ fɑːr/',
        translationVi: 'Này! Hôm nay của bạn nãy giờ ổn chứ?',
      },
      {
        sentence: "How's the new project going?",
        phonetic: '/haʊz ðə nuː ˈprɑː.dʒekt ˈɡoʊ.ɪŋ/',
        translationVi: 'Dự án mới tiến triển sao rồi?',
      },
    ],
    applyPromptVi:
      'Bạn vừa gặp lại một đồng nghiệp vào sáng thứ Hai. Hãy dùng mẫu "How\'s ... going?" để hỏi thăm cuối tuần hoặc công việc của họ.',
    applyHint: "How's your week going so far?",
  },
  {
    id: 'en-start-2',
    language: 'en',
    category: 'starters',
    level: 'B1',
    tone: 'native',
    pattern: 'I was wondering if [clause]...',
    patternPhonetic: '/aɪ wəz ˈwʌn.dər.ɪŋ ɪf/',
    meaningVi: 'Mình đang tự hỏi / không biết liệu ... có được không?',
    whenToUseVi:
      'Mở lời cực kỳ mềm mại và lịch sự khi muốn hỏi nhờ ai đó hoặc bắt đầu một đề nghị tế nhị.',
    examples: [
      {
        sentence: 'I was wondering if you have a minute to chat.',
        phonetic: '/aɪ wəz ˈwʌn.dər.ɪŋ ɪf juː hæv ə ˈmɪn.ɪt tə tʃæt/',
        translationVi: 'Không biết bạn có rảnh 1 phút nói chuyện không nhỉ?',
      },
      {
        sentence: 'I was wondering if this seat is taken.',
        phonetic: '/aɪ wəz ˈwʌn.dər.ɪŋ ɪf ðɪs siːt ɪz ˈteɪ.kən/',
        translationVi: 'Cho mình hỏi ghế này có ai ngồi chưa ạ?',
      },
    ],
    applyPromptVi:
      'Bạn muốn hỏi sếp hoặc đồng nghiệp xem họ có thể xem giúp file báo cáo chiều nay không. Hãy mở lời bằng "I was wondering if...".',
    applyHint: 'I was wondering if you could review my report this afternoon.',
  },
  {
    id: 'en-req-1',
    language: 'en',
    category: 'requests',
    level: 'A2',
    tone: 'polite',
    pattern: 'Would you mind [V-ing] / if I [V]?',
    patternPhonetic: '/wʊd juː maɪnd .../',
    meaningVi: 'Bạn có phiền [làm gì] / nếu mình [làm gì] không?',
    whenToUseVi:
      'Mẫu câu "thần thánh" giúp câu nhờ vả nghe rất lịch sự và có thiện cảm ngoài đời (chú ý: nếu đồng ý người bản xứ sẽ đáp "Not at all!" = Không phiền đâu!).',
    examples: [
      {
        sentence: 'Would you mind speaking a bit more slowly?',
        phonetic: '/wʊd juː maɪnd ˈspiː.kɪŋ ə bɪt mɔːr ˈsloʊ.li/',
        translationVi: 'Bạn có phiền nói chậm lại một chút được không?',
      },
      {
        sentence: 'Would you mind if I opened the window?',
        phonetic: '/wʊd juː maɪnd ɪf aɪ ˈoʊ.pənd ðə ˈwɪn.doʊ/',
        translationVi: 'Bạn có phiền nếu mình mở cửa sổ không?',
      },
    ],
    applyPromptVi:
      'Bạn đang ở quán cà phê và muốn nhờ người bên cạnh trông giùm laptop 1 phút để đi vệ sinh. Hãy dùng "Would you mind...".',
    applyHint: 'Would you mind keeping an eye on my laptop for a minute?',
  },
  {
    id: 'en-req-2',
    language: 'en',
    category: 'requests',
    level: 'A2',
    tone: 'casual',
    pattern: 'Could you do me a favor and [V]?',
    patternPhonetic: '/kʊd juː duː miː ə ˈfeɪ.vər ænd/',
    meaningVi: 'Bạn giúp mình một việc là [làm gì] được không?',
    whenToUseVi:
      'Dùng khi nhờ bạn bè, người thân hoặc đồng nghiệp thân thiết làm giúp một việc cụ thể.',
    examples: [
      {
        sentence: 'Could you do me a favor and send me that link?',
        phonetic: '/kʊd juː duː miː ə ˈfeɪ.vər ænd send miː ðæt lɪŋk/',
        translationVi: 'Bạn giúp mình gửi lại cái link đó với được không?',
      },
      {
        sentence: 'Could you do me a quick favor and take a photo of us?',
        phonetic: '/kʊd juː duː miː ə kwɪk ˈfeɪ.vər ænd teɪk ə ˈfoʊ.toʊ əv ʌs/',
        translationVi: 'Bạn giúp tụi mình chụp nhanh một tấm hình được không?',
      },
    ],
    applyPromptVi:
      'Bạn quên mang sạc điện thoại và muốn nhờ bạn cùng phòng gửi hoặc cho mượn sạc. Hãy đặt câu dùng "Could you do me a favor...".',
    applyHint: 'Could you do me a favor and lend me your phone charger?',
  },
  {
    id: 'en-op-1',
    language: 'en',
    category: 'opinions',
    level: 'B1',
    tone: 'native',
    pattern: 'To be honest, [clause]...',
    patternPhonetic: '/tə biː ˈɑː.nɪst/',
    meaningVi: 'Thật lòng mà nói thì...',
    whenToUseVi:
      'Mở đầu khi muốn chia sẻ suy nghĩ thật lòng hoặc chuẩn bị nói một ý kiến hơi khác số đông một cách nhẹ nhàng.',
    examples: [
      {
        sentence: "To be honest, I haven't tried that restaurant yet.",
        phonetic: '/tə biː ˈɑː.nɪst aɪ ˈhæv.ənt traɪd ðæt ˈres.tə.rɑːnt jet/',
        translationVi: 'Thật lòng là mình vẫn chưa thử nhà hàng đó bao giờ.',
      },
      {
        sentence: "To be honest, I'm still on the fence about this plan.",
        phonetic: '/tə biː ˈɑː.nɪst aɪm stɪl ɑːn ðə fens əˈbaʊt ðɪs plæn/',
        translationVi: 'Nói thật thì mình vẫn đang phân vân về kế hoạch này.',
      },
    ],
    applyPromptVi:
      'Bạn bè hỏi bạn thấy bộ phim vừa xem thế nào, nhưng thật ra bạn thấy nó hơi dài. Hãy trả lời khéo bằng "To be honest,...".',
    applyHint: 'To be honest, I thought the movie was a bit too long.',
  },
  {
    id: 'en-op-2',
    language: 'en',
    category: 'opinions',
    level: 'B1',
    tone: 'polite',
    pattern: "I'd love to, [but / except]...",
    patternPhonetic: '/aɪd lʌv tuː bʌt/',
    meaningVi: 'Mình rất muốn đi/làm, nhưng tiếc là...',
    whenToUseVi:
      'Cách từ chối lời mời lịch sự số 1 của người bản xứ — luôn thể hiện thiện chí trước rồi mới nêu lý do từ chối.',
    examples: [
      {
        sentence: "I'd love to join you guys, but I have an early meeting tomorrow.",
        phonetic: '/aɪd lʌv tə dʒɔɪn juː ɡaɪz bʌt aɪ hæv ən ˈɜːr.li ˈmiː.tɪŋ təˈmɔːr.oʊ/',
        translationVi: 'Mình thích đi cùng mọi người lắm, nhưng sáng mai có cuộc họp sớm mất rồi.',
      },
      {
        sentence: "I'd love to help, but my hands are pretty full right now.",
        phonetic: '/aɪd lʌv tə help bʌt maɪ hændz ɑːr ˈprɪt.i fʊl raɪt naʊ/',
        translationVi: 'Mình muốn phụ lắm mà giờ đang ngập đầu việc mất rồi.',
      },
    ],
    applyPromptVi:
      'Đồng nghiệp rủ bạn đi uống bia tối nay nhưng bạn đã hẹn ăn tối với gia đình. Hãy từ chối khéo bằng "I\'d love to, but...".',
    applyHint: "I'd love to, but I already have dinner plans with my family tonight.",
  },
  {
    id: 'en-fill-1',
    language: 'en',
    category: 'fillers',
    level: 'A2',
    tone: 'native',
    pattern: 'Sorry, I missed that — could you say that again?',
    patternPhonetic: '/ˈsɔːr.i aɪ mɪst ðæt kʊd juː seɪ ðæt əˈɡen/',
    meaningVi: 'Xin lỗi mình nghe không kịp — bạn nói lại giúp mình được không?',
    whenToUseVi:
      'Cứu cánh khi người nước ngoài nói nhanh quá hoặc bị ồn — tự nhiên hơn rất nhiều so với nói "What?" hay "Repeat please!".',
    examples: [
      {
        sentence: "Sorry, I didn't catch the last part. Could you repeat that?",
        phonetic: '/ˈsɔːr.i aɪ ˈdɪd.ənt kætʃ ðə læst pɑːrt kʊd juː rɪˈpiːt ðæt/',
        translationVi: 'Xin lỗi mình chưa nghe rõ đoạn cuối. Bạn nhắc lại giúp mình nhé?',
      },
      {
        sentence: 'Wait, how do you say [word] in English again?',
        phonetic: '/weɪt haʊ duː juː seɪ ... ɪn ˈɪŋ.ɡlɪʃ əˈɡen/',
        translationVi: 'Khoan đã, từ này trong tiếng Anh nói sao ấy nhỉ?',
      },
    ],
    applyPromptVi:
      'Trong cuộc gọi online mạng bị giật khiến bạn nghe không rõ con số đối tác vừa đọc. Hãy nhờ họ nhắc lại thật tự nhiên.',
    applyHint: "Sorry, I missed that number — could you say it again?",
  },
  {
    id: 'en-fill-2',
    language: 'en',
    category: 'fillers',
    level: 'B1',
    tone: 'native',
    pattern: 'Let me think for a second... / How should I put this?',
    patternPhonetic: '/let miː θɪŋk fɔːr ə ˈsek.ənd/',
    meaningVi: 'Để mình nghĩ 1 giây nhé... / Diễn đạt sao cho dễ hiểu ta?',
    whenToUseVi:
      'Dùng để câu giờ tự nhiên thay vì "ờm... à..." im lặng khi bạn đang sắp xếp ý trong đầu (đặc biệt hữu ích lúc phỏng vấn!).',
    examples: [
      {
        sentence: "That's a great question — let me think for a second.",
        phonetic: '/ðæts ə ɡreɪt ˈkwes.tʃən let miː θɪŋk fɔːr ə ˈsek.ənd/',
        translationVi: 'Câu hỏi hay đấy — để mình suy nghĩ 1 giây nhé.',
      },
      {
        sentence: 'How should I put this? It works, just not very fast.',
        phonetic: '/haʊ ʃʊd aɪ pʊt ðɪs ɪt wɜːrks dʒʌst nɑːt ˈver.i fæst/',
        translationVi: 'Nói sao cho dễ hiểu nhỉ? Nó chạy được, chỉ là không nhanh lắm thôi.',
      },
    ],
    applyPromptVi:
      'Nhà tuyển dụng hỏi điểm yếu lớn nhất của bạn là gì. Hãy dùng mẫu câu giờ tự nhiên rồi trả lời 1 câu ngắn.',
    applyHint: "Let me think for a second — sometimes I spend too much time on small details.",
  },
  {
    id: 'en-work-1',
    language: 'en',
    category: 'work',
    level: 'B1',
    tone: 'polite',
    pattern: 'Just a quick heads-up: [update]...',
    patternPhonetic: '/dʒʌst ə kwɪk ˈhedz.ʌp/',
    meaningVi: 'Báo nhanh cho bạn biết trước nhé: ...',
    whenToUseVi:
      'Câu cửa miệng cực chuyên nghiệp ở môi trường công sở quốc tế khi báo trước sự thay đổi lịch, tiến độ hoặc rủi ro.',
    examples: [
      {
        sentence: "Just a quick heads-up, I'll be 10 minutes late to the stand-up.",
        phonetic: '/dʒʌst ə kwɪk ˈhedz.ʌp aɪl biː ten ˈmɪn.ɪts leɪt tə ðə ˈstænd.ʌp/',
        translationVi: 'Báo nhanh mọi người là mình sẽ vào họp stand-up trễ 10 phút nhé.',
      },
      {
        sentence: 'Just a quick heads-up, the client moved the deadline to Friday.',
        phonetic: '/dʒʌst ə kwɪk ˈhedz.ʌp ðə ˈklaɪ.ənt muːvd ðə ˈded.laɪn tə ˈfraɪ.deɪ/',
        translationVi: 'Nhắn nhanh bạn biết là khách hàng vừa dời hạn sang thứ Sáu rồi nha.',
      },
    ],
    applyPromptVi:
      'Bạn sắp xin nghỉ phép chiều mai để đi khám bệnh. Hãy báo nhanh cho đồng nghiệp/sếp bằng "Just a quick heads-up...".',
    applyHint: "Just a quick heads-up, I'll be off tomorrow afternoon for a doctor's appointment.",
  },
  {
    id: 'en-travel-1',
    language: 'en',
    category: 'travel_food',
    level: 'A2',
    tone: 'polite',
    pattern: 'Can I get [item] with [customization], please?',
    patternPhonetic: '/kæn aɪ ɡet ... wɪð ... pliːz/',
    meaningVi: 'Cho mình gọi [món] kèm/thêm [tùy chỉnh] với ạ.',
    whenToUseVi:
      'Người bản xứ hầu như luôn dùng "Can I get..." hoặc "I\'ll have..." khi gọi đồ ăn/uống thay vì "I want..." (nghe hơi cộc).',
    examples: [
      {
        sentence: 'Can I get an iced latte with less ice and oat milk, please?',
        phonetic: '/kæn aɪ ɡet ən aɪst ˈlɑː.teɪ wɪð les aɪs ænd oʊt mɪlk pliːz/',
        translationVi: 'Cho mình 1 ly latte đá, ít đá và đổi sang sữa yến mạch nhé.',
      },
      {
        sentence: 'Can I get this to go, please?',
        phonetic: '/kæn aɪ ɡet ðɪs tə ɡoʊ pliːz/',
        translationVi: 'Cho mình gói món này mang về nhé.',
      },
    ],
    applyPromptVi:
      'Bạn đang đứng trước quầy trà sữa/cà phê. Hãy gọi món yêu thích của bạn với ít đường và ít đá bằng "Can I get...".',
    applyHint: 'Can I get a milk tea with less sugar and less ice, please?',
  },
  {
    id: 'en-conn-1',
    language: 'en',
    category: 'connectors',
    level: 'B1',
    tone: 'native',
    pattern: 'The thing is, [explanation]... That is why [result].',
    patternPhonetic: '/ðə θɪŋ ɪz ... ðæts waɪ/',
    meaningVi: 'Vấn đề là ở chỗ... Vì vậy nên...',
    whenToUseVi:
      'Giúp bạn giải thích lý do mạch lạc, nghe cực kỳ tự nhiên và có điểm nhấn khi kể chuyện hoặc thuyết phục ai đó.',
    examples: [
      {
        sentence: "The thing is, I didn't sleep well last night. That's why I need coffee.",
        phonetic: '/ðə θɪŋ ɪz aɪ ˈdɪd.ənt sliːp wel læst naɪt ðæts waɪ aɪ niːd ˈkɔː.fi/',
        translationVi: 'Khổ nỗi tối qua mình ngủ không ngon. Thành ra giờ mới cần cà phê đây.',
      },
      {
        sentence: 'The thing is, learning phrases is faster than memorizing single words.',
        phonetic: '/ðə θɪŋ ɪz ˈlɜːr.nɪŋ ˈfreɪ.zɪz ɪz ˈfæs.tər ðæn ˈmem.ə.raɪ.zɪŋ ˈsɪŋ.ɡəl wɜːrdz/',
        translationVi: 'Chuyện là học theo cụm câu sẽ nhanh nói được hơn học từ rời rạc.',
      },
    ],
    applyPromptVi:
      'Giải thích lý do hôm nay bạn đi làm/đi học hơi muộn (tắc đường, mưa, dậy trễ...) bằng cấu trúc "The thing is,...".',
    applyHint: "The thing is, the traffic was terrible this morning. That's why I'm late.",
  },
  {
    id: 'en-soc-1',
    language: 'en',
    category: 'social',
    level: 'A2',
    tone: 'native',
    pattern: 'I really appreciate [noun / you V-ing]!',
    patternPhonetic: '/aɪ ˈrɪə.li əˈpriː.ʃi.eɪt/',
    meaningVi: 'Mình thực sự rất cảm kích / biết ơn vì...',
    whenToUseVi:
      'Nâng cấp lời cảm ơn từ "Thank you" đơn giản thành lời cảm ơn chân thành, ấm áp hơn hẳn trong cả công việc lẫn đời thường.',
    examples: [
      {
        sentence: 'I really appreciate you taking the time to explain this!',
        phonetic: '/aɪ ˈrɪə.li əˈpriː.ʃi.eɪt juː ˈteɪ.kɪŋ ðə taɪm tuː ɪkˈspleɪn ðɪs/',
        translationVi: 'Mình thực sự rất cảm ơn bạn đã dành thời gian giải thích cái này!',
      },
      {
        sentence: 'I really appreciate your help today — you saved me!',
        phonetic: '/aɪ ˈrɪə.li əˈpriː.ʃi.eɪt jʊr help təˈdeɪ juː seɪvd miː/',
        translationVi: 'Cảm ơn bạn hôm nay giúp mình nhiều lắm — cứu mình một bàn thua trông thấy!',
      },
    ],
    applyPromptVi:
      'Một người bạn vừa giúp bạn sửa lỗi máy tính hoặc chở bạn về nhà. Hãy cảm ơn họ thật chân thành bằng "I really appreciate...".',
    applyHint: 'I really appreciate you giving me a ride home today!',
  },

  // ===================== CHINESE (ZH) =====================
  {
    id: 'zh-req-1',
    language: 'zh',
    category: 'requests',
    level: 'HSK 2',
    tone: 'polite',
    pattern: '麻烦帮我 [V] 一下，可以吗？',
    patternPhonetic: 'Máfan bāng wǒ [V] yíxià, kěyǐ ma?',
    meaningVi: 'Phiền bạn giúp mình [làm gì] một chút được không?',
    whenToUseVi:
      'Mẫu câu nhờ vả lịch sự thông dụng nhất ở Trung Quốc/Đài Loan — dùng ở nhà hàng, khách sạn, cửa hàng hay công ty đều ghi điểm.',
    examples: [
      {
        sentence: '麻烦帮我拿一下菜单，可以吗？',
        phonetic: 'Máfan bāng wǒ ná yíxià càidān, kěyǐ ma?',
        translationVi: 'Phiền bạn lấy giúp mình thực đơn một chút được không?',
      },
      {
        sentence: '麻烦帮我拍张照片，可以吗？',
        phonetic: 'Máfan bāng wǒ pāi zhāng zhàopiàn, kěyǐ ma?',
        translationVi: 'Phiền bạn chụp giúp mình một tấm ảnh được không?',
      },
    ],
    applyPromptVi:
      'Bạn đang ở quán ăn Trung Quốc và muốn nhờ nhân viên lấy thêm một đôi đũa hoặc tính tiền. Hãy nói bằng "麻烦帮我...一下".',
    applyHint: '麻烦帮我拿一双筷子，可以吗？',
  },
  {
    id: 'zh-fill-1',
    language: 'zh',
    category: 'fillers',
    level: 'HSK 2',
    tone: 'polite',
    pattern: '不好意思，可以再说一遍吗？',
    patternPhonetic: 'Bù hǎoyìsi, kěyǐ zài shuō yíbiàn ma?',
    meaningVi: 'Ngại quá, bạn có thể nói lại một lần nữa không?',
    whenToUseVi:
      'Dùng "不好意思" mở đầu cực kỳ lịch sự và dễ thương khi bạn nghe không kịp tốc độ người bản xứ.',
    examples: [
      {
        sentence: '不好意思，我没听清楚，可以再说慢一点吗？',
        phonetic: 'Bù hǎoyìsi, wǒ méi tīng qīngchu, kěyǐ zài shuō màn yìdiǎn ma?',
        translationVi: 'Ngại quá, mình nghe chưa rõ, bạn nói chậm hơn chút được không?',
      },
      {
        sentence: '不好意思，这个词是什么意思？',
        phonetic: 'Bù hǎoyìsi, zhège cí shì shénme yìsi?',
        translationVi: 'Xin lỗi cho hỏi, từ này nghĩa là gì vậy ạ?',
      },
    ],
    applyPromptVi:
      'Bạn đang nói chuyện với bạn người Trung nhưng họ nói hơi nhanh. Hãy nhờ họ nói chậm lại bằng "不好意思...".',
    applyHint: '不好意思，你说得有点快，可以慢一点吗？',
  },
  {
    id: 'zh-travel-1',
    language: 'zh',
    category: 'travel_food',
    level: 'HSK 2',
    tone: 'casual',
    pattern: '我要一杯 [đồ uống]，[少冰 / 少糖]',
    patternPhonetic: 'Wǒ yào yì bēi [...], shǎo bīng / shǎo táng',
    meaningVi: 'Cho mình 1 ly [...], ít đá / ít đường.',
    whenToUseVi:
      'Đi quán trà sữa, cà phê ở Trung Quốc hay Đài Loan dùng mẫu này là bật ra miệng ngay!',
    examples: [
      {
        sentence: '你好，我要一杯珍珠奶茶，少冰少糖。',
        phonetic: 'Nǐ hǎo, wǒ yào yì bēi zhēnzhū nǎichá, shǎo bīng shǎo táng.',
        translationVi: 'Chào bạn, cho mình 1 ly trà sữa trân châu, ít đá ít đường nhé.',
      },
      {
        sentence: '我要一杯冰美式，带走。',
        phonetic: 'Wǒ yào yì bēi bīng měishì, dàizǒu.',
        translationVi: 'Cho mình 1 ly Americano đá, mang về nhé.',
      },
    ],
    applyPromptVi:
      'Hãy gọi 1 ly trà sữa hoặc cà phê đá không đường / ít đá bằng tiếng Trung.',
    applyHint: '我要一杯冰拿铁，少冰，不要糖。',
  },
  {
    id: 'zh-op-1',
    language: 'zh',
    category: 'opinions',
    level: 'HSK 3',
    tone: 'native',
    pattern: '说实话，我觉得 [quan điểm]...',
    patternPhonetic: 'Shuō shíhuà, wǒ juéde [...]',
    meaningVi: 'Nói thật thì, mình thấy...',
    whenToUseVi:
      'Tương đương "To be honest" trong tiếng Anh — dùng khi chia sẻ cảm nhận chân thật một cách tự nhiên.',
    examples: [
      {
        sentence: '说实话，我觉得这家店的菜很好吃！',
        phonetic: 'Shuō shíhuà, wǒ juéde zhè jiā diàn de cài hěn hǎochī!',
        translationVi: 'Nói thật là mình thấy đồ ăn quán này ngon lắm luôn!',
      },
      {
        sentence: '说实话，学中文虽然有点难，但是很有趣。',
        phonetic: 'Shuō shíhuà, xué Zhōngwén suīrán yǒudiǎn nán, dànshì hěn yǒuqù.',
        translationVi: 'Nói thật thì học tiếng Trung tuy hơi khó nhưng rất thú vị.',
      },
    ],
    applyPromptVi:
      'Chia sẻ cảm nhận thật của bạn về việc học tiếng Trung hoặc món ăn Trung Quốc bằng "说实话，我觉得...".',
    applyHint: '说实话，我觉得火锅很好吃！',
  },

  // ===================== JAPANESE (JA) =====================
  {
    id: 'ja-req-1',
    language: 'ja',
    category: 'requests',
    level: 'N5',
    tone: 'polite',
    pattern: 'すみません、[N] をお願いできますか？',
    patternPhonetic: 'Sumimasen, [N] o onegai dekimasu ka?',
    meaningVi: 'Xin lỗi, cho mình nhờ / gọi [cái gì] được không ạ?',
    whenToUseVi:
      'Câu lịch sự "đi đâu ở Nhật cũng dùng được" — từ gọi món, xin nước lọc, xin hóa đơn đến hỏi nhờ ở quầy lễ tân.',
    examples: [
      {
        sentence: 'すみません、お水をお願いできますか？',
        phonetic: 'Sumimasen, omizu o onegai dekimasu ka?',
        translationVi: 'Xin lỗi, cho mình xin ly nước lọc được không ạ?',
      },
      {
        sentence: 'すみません、お会計をお願いできますか？',
        phonetic: 'Sumimasen, okaikei o onegai dekimasu ka?',
        translationVi: 'Xin lỗi, cho mình thanh toán được không ạ?',
      },
    ],
    applyPromptVi:
      'Bạn đang ngồi trong quán ramen ở Nhật và muốn gọi thực đơn hoặc xin thanh toán. Hãy nói bằng "すみません、...をお願いできますか？".',
    applyHint: 'すみません、メニューをお願いできますか？',
  },
  {
    id: 'ja-fill-1',
    language: 'ja',
    category: 'fillers',
    level: 'N5',
    tone: 'polite',
    pattern: 'すみません、もう一度ゆっくりお願いします。',
    patternPhonetic: 'Sumimasen, mō ichido yukkuri onegaishimasu.',
    meaningVi: 'Xin lỗi, làm ơn nói chậm lại một lần nữa giúp mình với.',
    whenToUseVi:
      'Cực kỳ hữu ích khi người Nhật nói nhanh ở nhà ga, cửa hàng tiện lợi hoặc công ty.',
    examples: [
      {
        sentence: 'すみません、ちょっと速かったので、もう一度ゆっくりお願いします。',
        phonetic: 'Sumimasen, chotto hayakatta node, mō ichido yukkuri onegaishimasu.',
        translationVi: 'Xin lỗi vì hơi nhanh nên bạn nói chậm lại một lần nữa giúp mình nhé.',
      },
      {
        sentence: 'これは日本語で何と言いますか？',
        phonetic: 'Kore wa Nihongo de nan to iimasu ka?',
        translationVi: 'Cái này tiếng Nhật gọi là gì vậy ạ?',
      },
    ],
    applyPromptVi:
      'Nhân viên nhà ga Nhật chỉ đường hơi nhanh. Hãy lịch sự nhờ họ nói chậm lại một lần nữa.',
    applyHint: 'すみません、もう一度ゆっくりお願いします。',
  },
  {
    id: 'ja-op-1',
    language: 'ja',
    category: 'opinions',
    level: 'N4',
    tone: 'native',
    pattern: '実は、[sự thật / chia sẻ] んです。',
    patternPhonetic: 'Jitsu wa, [...] n desu.',
    meaningVi: 'Thật ra thì, ... đấy ạ.',
    whenToUseVi:
      'Dùng khi muốn chia sẻ một thông tin thú vị, giải thích lý do hoặc mở lòng nhẹ nhàng — cực kỳ giống cách người Nhật nói chuyện hằng ngày.',
    examples: [
      {
        sentence: '実は、日本に来るのは初めてなんです。',
        phonetic: 'Jitsu wa, Nihon ni kuru no wa hajimete nan desu.',
        translationVi: 'Thật ra đây là lần đầu tiên mình đến Nhật đấy.',
      },
      {
        sentence: '実は、アニメが大好きで日本語を勉強しているんです。',
        phonetic: 'Jitsu wa, anime ga daisuki de Nihongo o benkyō shite iru n desu.',
        translationVi: 'Thật ra mình rất thích anime nên mới đang học tiếng Nhật đấy.',
      },
    ],
    applyPromptVi:
      'Hãy chia sẻ lý do bạn học tiếng Nhật hoặc 1 điều thú vị về bản thân bắt đầu bằng "実は、...".',
    applyHint: '実は、日本の料理が大好きなんです。',
  },
  {
    id: 'ja-soc-1',
    language: 'ja',
    category: 'social',
    level: 'N4',
    tone: 'polite',
    pattern: '本当に助かりました！',
    patternPhonetic: 'Hontō ni tasukarimashita!',
    meaningVi: 'Thật sự đã giúp mình nhiều lắm luôn! (Cứu mình một phen!)',
    whenToUseVi:
      'Cách cảm ơn nghe ấm áp và "chuẩn Nhật" hơn hẳn "Arigatou" mỗi khi ai đó giúp bạn giải quyết một rắc rối.',
    examples: [
      {
        sentence: '教えてくれて、本当に助かりました！',
        phonetic: 'Oshiete kurete, hontō ni tasukarimashita!',
        translationVi: 'Cảm ơn bạn đã chỉ giúp, thật sự giúp mình nhiều lắm luôn!',
      },
      {
        sentence: '忙しいのに手伝ってくれて、本当に助かりました。',
        phonetic: 'Isogashii noni tetsudatte kurete, hontō ni tasukarimashita.',
        translationVi: 'Dù bận mà vẫn phụ mình, thật sự cảm ơn bạn rất nhiều.',
      },
    ],
    applyPromptVi:
      'Một người Nhật vừa chỉ đường cho bạn ra đúng ga tàu. Hãy cảm ơn họ thật tự nhiên bằng "本当に助かりました！".',
    applyHint: '道を教えてくれて、本当に助かりました！',
  },
];
