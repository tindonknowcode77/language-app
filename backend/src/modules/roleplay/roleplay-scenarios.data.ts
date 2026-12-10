export type RoleplayLanguage = 'en' | 'zh' | 'ja';

export type RoleplayCategory =
  | 'interview'
  | 'dining'
  | 'travel'
  | 'office'
  | 'shopping'
  | 'health'
  | 'social'
  | 'presentation';

export interface ContextualPhrase {
  phrase: string;
  phonetic: string;
  translationVi: string;
  usageNoteVi: string;
}

export interface ShadowingStep {
  text: string;
  phonetic: string;
  translationVi: string;
  focusTipVi: string;
}

export interface ReflexQuestion {
  question: string;
  phonetic: string;
  translationVi: string;
  hintVi: string;
  sampleAnswer: string;
}

export interface RoleplayScenario {
  id: string;
  language: RoleplayLanguage;
  category: RoleplayCategory;
  level: string;
  emoji: string;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  aiPersona: {
    name: string;
    roleVi: string;
    roleEn: string;
    avatar: string;
  };
  userRoleVi: string;
  userRoleEn: string;
  goalVi: string;
  goalEn: string;
  openingLine: string;
  openingPhonetic: string;
  openingTranslationVi: string;
  starterSuggestions: Array<{ text: string; translationVi: string }>;
  keyPhrases: ContextualPhrase[];
  shadowingDrills: ShadowingStep[];
  reflexPrompts: ReflexQuestion[];
}

export const ROLEPLAY_CATEGORIES: Array<{
  key: RoleplayCategory;
  labelVi: string;
  labelEn: string;
  emoji: string;
}> = [
  { key: 'interview', labelVi: 'Phỏng vấn', labelEn: 'Interview', emoji: '💼' },
  { key: 'dining', labelVi: 'Nhà hàng', labelEn: 'Dining', emoji: '🍽️' },
  { key: 'travel', labelVi: 'Du lịch & Sân bay', labelEn: 'Travel', emoji: '✈️' },
  { key: 'office', labelVi: 'Công sở & Họp', labelEn: 'Workplace', emoji: '🏢' },
  { key: 'shopping', labelVi: 'Mua sắm', labelEn: 'Shopping', emoji: '🛍️' },
  { key: 'health', labelVi: 'Khám bệnh', labelEn: 'Healthcare', emoji: '🏥' },
  { key: 'social', labelVi: 'Giao tiếp hàng ngày', labelEn: 'Daily Social', emoji: '☕' },
  { key: 'presentation', labelVi: 'Thuyết trình', labelEn: 'Presentation', emoji: '📊' },
];

export const BUILTIN_ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  // ===================== ENGLISH =====================
  {
    id: 'en-job-interview',
    language: 'en',
    category: 'interview',
    level: 'B1',
    emoji: '💼',
    titleVi: 'Phỏng vấn xin việc bằng tiếng Anh',
    titleEn: 'Tech & Office Job Interview',
    descriptionVi:
      'Trả lời câu hỏi giới thiệu bản thân, điểm mạnh và lý do ứng tuyển cùng nhà tuyển dụng.',
    descriptionEn:
      'Practice introducing yourself, highlighting strengths, and answering hiring manager questions.',
    aiPersona: {
      name: 'Sarah',
      roleVi: 'Trưởng phòng Tuyển dụng',
      roleEn: 'Hiring Manager',
      avatar: '👩‍💼',
    },
    userRoleVi: 'Ứng viên phỏng vấn',
    userRoleEn: 'Job Candidate',
    goalVi: 'Giới thiệu kinh nghiệm, nêu 1 điểm mạnh nổi bật và đặt câu hỏi ngược cho nhà tuyển dụng.',
    goalEn: 'Introduce your background, share a key strength, and ask a thoughtful question.',
    openingLine:
      "Hi! Thanks so much for coming in today. Could you start by telling me a little bit about yourself and what excites you about this role?",
    openingPhonetic: '',
    openingTranslationVi:
      'Chào bạn! Cảm ơn bạn đã đến hôm nay. Bạn có thể bắt đầu bằng việc giới thiệu đôi chút về bản thân và điều gì khiến bạn hứng thú với vị trí này không?',
    starterSuggestions: [
      {
        text: "Thank you for having me. I have three years of experience in product design, and I'm really excited about your team's mission.",
        translationVi: 'Cảm ơn chị đã mời em. Em có 3 năm kinh nghiệm thiết kế sản phẩm và rất hứng thú với sứ mệnh của đội ngũ.',
      },
      {
        text: "Sure! I'm a software developer who loves solving real user problems, and I'd love to bring those skills to your company.",
        translationVi: 'Dạ được ạ! Em là lập trình viên thích giải quyết vấn đề thực tế của người dùng và muốn đóng góp kỹ năng đó cho công ty.',
      },
    ],
    keyPhrases: [
      {
        phrase: 'Thank you for having me today.',
        phonetic: '/θæŋk juː fɔːr ˈhævɪŋ miː təˈdeɪ/',
        translationVi: 'Cảm ơn anh/chị đã dành thời gian phỏng vấn em hôm nay.',
        usageNoteVi: 'Câu mở đầu lịch sự, rất tự nhiên ngay khi bước vào buổi phỏng vấn.',
      },
      {
        phrase: 'One of my core strengths is...',
        phonetic: '/wʌn əv maɪ kɔːr streŋθs ɪz/',
        translationVi: 'Một trong những điểm mạnh cốt lõi của em là...',
        usageNoteVi: 'Dùng thay cho "I am good at..." để nghe chuyên nghiệp hơn.',
      },
      {
        phrase: 'I thrive in collaborative environments.',
        phonetic: '/aɪ θraɪv ɪn kəˈlæbəreɪtɪv ɪnˈvaɪrənmənts/',
        translationVi: 'Em phát huy rất tốt trong môi trường làm việc nhóm.',
        usageNoteVi: 'Cách nói chuẩn bản xứ khi nói về kỹ năng teamwork.',
      },
      {
        phrase: 'What does success look like in the first 90 days?',
        phonetic: '/wʌt dʌz səkˈses lʊk laɪk ɪn ðə fɜːrst ˈnaɪnti deɪz/',
        translationVi: 'Tiêu chí thành công trong 90 ngày đầu của vị trí này là gì ạ?',
        usageNoteVi: 'Câu hỏi ngược cực kỳ ghi điểm ở cuối buổi phỏng vấn.',
      },
      {
        phrase: 'I took the initiative to streamline the workflow.',
        phonetic: '/aɪ tʊk ði ɪˈnɪʃətɪv tuː ˈstriːmlaɪn ðə ˈwɜːrkfloʊ/',
        translationVi: 'Em đã chủ động tối ưu hóa quy trình làm việc.',
        usageNoteVi: 'Dùng khi kể thành tích thực tế ở công việc cũ.',
      },
    ],
    shadowingDrills: [
      {
        text: "Thank you for having me today. I'm really glad to be here.",
        phonetic: '/θæŋk juː fɔːr ˈhævɪŋ miː təˈdeɪ/',
        translationVi: 'Cảm ơn anh/chị đã mời em hôm nay. Em rất vui khi có mặt ở đây.',
        focusTipVi: 'Chú ý âm /θ/ ở "Thank" và nối âm "glad to".',
      },
      {
        text: 'One of my biggest strengths is staying calm under tight deadlines.',
        phonetic: '/wʌn əv maɪ ˈbɪɡɪst streŋθs ɪz ˈsteɪɪŋ kɑːm ˈʌndər taɪt ˈdedlaɪnz/',
        translationVi: 'Một trong những điểm mạnh nhất của em là giữ bình tĩnh khi gấp deadline.',
        focusTipVi: 'Đọc rõ âm cuối /s/ ở "strengths" và "deadlines".',
      },
      {
        text: "In my previous role, I helped improve customer satisfaction by twenty percent.",
        phonetic: '/ɪn maɪ ˈpriːviəs roʊl aɪ helpt ɪmˈpruːv ˈkʌstəmər ˌsætɪsˈfækʃən/',
        translationVi: 'Ở vị trí trước, em đã giúp tăng mức độ hài lòng của khách hàng thêm 20%.',
        focusTipVi: 'Nhấn trọng âm vào "previous", "improve", "satisfaction".',
      },
      {
        text: 'Could you share what a typical day looks like on this team?',
        phonetic: '/kʊd juː ʃer wʌt ə ˈtɪpɪkəl deɪ lʊks laɪk ɒn ðɪs tiːm/',
        translationVi: 'Chị có thể chia sẻ một ngày làm việc điển hình của team không ạ?',
        focusTipVi: 'Lên giọng nhẹ ở cuối câu hỏi Yes/No.',
      },
    ],
    reflexPrompts: [
      {
        question: 'Why are you looking to leave your current job?',
        phonetic: '',
        translationVi: 'Tại sao bạn muốn rời công việc hiện tại?',
        hintVi: 'Trả lời tích cực: muốn tìm thử thách mới và cơ hội phát triển.',
        sampleAnswer: "I've learned a lot in my current role, and now I'm looking for a bigger challenge where I can grow.",
      },
      {
        question: 'Tell me about a mistake you made at work and how you fixed it.',
        phonetic: '',
        translationVi: 'Hãy kể về một lỗi bạn từng mắc trong công việc và cách bạn khắc phục.',
        hintVi: 'Nhận lỗi ngắn gọn, tập trung vào giải pháp và bài học rút ra.',
        sampleAnswer: 'I once missed a minor detail in a report, so I immediately notified my manager, fixed it, and built a checklist.',
      },
      {
        question: 'Where do you see yourself in three years?',
        phonetic: '',
        translationVi: 'Bạn hình dung bản thân mình thế nào trong 3 năm tới?',
        hintVi: 'Nói về việc trở thành chuyên gia vững tay nghề hoặc dẫn dắt dự án.',
        sampleAnswer: 'In three years, I hope to become a senior contributor who can mentor junior teammates and lead key projects.',
      },
    ],
  },
  {
    id: 'en-coffee-dining',
    language: 'en',
    category: 'dining',
    level: 'A2',
    emoji: '🍽️',
    titleVi: 'Gọi món tại nhà hàng & quán cà phê',
    titleEn: 'Ordering at a Cafe & Bistro',
    descriptionVi:
      'Đặt bàn, hỏi món đặc biệt trong ngày, tùy chỉnh đồ uống và thanh toán hóa đơn tự nhiên.',
    descriptionEn:
      'Ask for recommendations, customize your order, check allergies, and ask for the bill.',
    aiPersona: {
      name: 'Liam',
      roleVi: 'Nhân viên phục vụ thân thiện',
      roleEn: 'Friendly Server',
      avatar: '🧑‍🍳',
    },
    userRoleVi: 'Thực khách',
    userRoleEn: 'Customer',
    goalVi: 'Hỏi món ngon đề xuất, gọi 1 món chính + 1 đồ uống ít đường, và xin thanh toán.',
    goalEn: 'Ask for a recommendation, order a meal and a customized drink, and ask for the check.',
    openingLine:
      'Welcome to Sunny Bistro! Table for one today? Let me know if you need a few minutes with the menu or want to hear our specials.',
    openingPhonetic: '',
    openingTranslationVi:
      'Chào mừng đến Sunny Bistro! Hôm nay bạn đi 1 người phải không? Cứ báo mình nếu bạn cần thêm thời gian xem thực đơn hoặc muốn nghe các món đặc biệt hôm nay nhé.',
    starterSuggestions: [
      {
        text: "Hi! Yes, just a table for one, please. What do you recommend today?",
        translationVi: 'Chào bạn! Vâng, bàn 1 người ạ. Hôm nay quán có món nào ngon đáng thử không?',
      },
      {
        text: "I'd love to hear today's specials, and could I also start with an iced latte with less sugar?",
        translationVi: 'Mình muốn nghe các món đặc biệt hôm nay, và cho mình gọi trước 1 ly latte đá ít đường nhé?',
      },
    ],
    keyPhrases: [
      {
        phrase: 'Could I get this with less sugar and oat milk?',
        phonetic: '/kʊd aɪ ɡet ðɪs wɪð les ˈʃʊɡər ænd oʊt mɪlk/',
        translationVi: 'Cho mình gọi món này ít đường và dùng sữa yến mạch được không?',
        usageNoteVi: '"Could I get..." tự nhiên và lịch sự hơn nhiều so với "Give me...".',
      },
      {
        phrase: 'What would you recommend for a first-timer?',
        phonetic: '/wʌt wʊd juː ˌrekəˈmend fɔːr ə fɜːrst ˈtaɪmər/',
        translationVi: 'Bạn gợi ý món nào cho người lần đầu đến quán?',
        usageNoteVi: 'Rất hay dùng khi đi du lịch hoặc thử quán ăn mới.',
      },
      {
        phrase: 'Does this dish contain any peanuts or dairy?',
        phonetic: '/dʌz ðɪs dɪʃ kənˈteɪn ˈeni ˈpiːnʌts ɔːr ˈderi/',
        translationVi: 'Món này có chứa đậu phộng hay sữa không ạ?',
        usageNoteVi: 'Cụm cần thiết để hỏi về thành phần dị ứng.',
      },
      {
        phrase: 'Could we get the check whenever you get a chance?',
        phonetic: '/kʊd wiː ɡet ðə tʃek wenˈevər juː ɡet ə tʃæns/',
        translationVi: 'Lúc nào tiện cho mình xin hóa đơn thanh toán nhé?',
        usageNoteVi: 'Cách xin hóa đơn cực kỳ lịch sự kiểu người Mỹ.',
      },
    ],
    shadowingDrills: [
      {
        text: "Hi, I'd like to order an iced latte with oat milk, please.",
        phonetic: '/haɪ aɪd laɪk tuː ˈɔːrdər ən aɪst ˈlɑːteɪ wɪð oʊt mɪlk pliːz/',
        translationVi: 'Chào bạn, mình muốn gọi một ly latte đá với sữa yến mạch.',
        focusTipVi: 'Nối âm mượt "I\'d like to" và đọc rõ "iced".',
      },
      {
        text: 'Could I have the sauce on the side, please?',
        phonetic: '/kʊd aɪ hæv ðə sɔːs ɒn ðə saɪd pliːz/',
        translationVi: 'Cho mình để riêng nước sốt ra ngoài được không?',
        focusTipVi: 'Nhấn vào "sauce" và "side".',
      },
      {
        text: 'Everything was delicious! Can I pay by card?',
        phonetic: '/ˈevriθɪŋ wʌz dɪˈlɪʃəs kæn aɪ peɪ baɪ kɑːrd/',
        translationVi: 'Mọi món đều rất ngon! Mình thanh toán bằng thẻ được không?',
        focusTipVi: 'Đọc rõ trọng âm thứ 2 của "de-LI-cious".',
      },
    ],
    reflexPrompts: [
      {
        question: 'Would you like that for here or to go?',
        phonetic: '',
        translationVi: 'Bạn dùng tại quán hay mang đi ạ?',
        hintVi: 'Trả lời ngắn gọn: "For here, please" hoặc "To go, please".',
        sampleAnswer: 'For here, please! And could I also get a glass of water?',
      },
      {
        question: 'How would you like your steak cooked?',
        phonetic: '',
        translationVi: 'Bạn muốn bít tết chín mức nào ạ?',
        hintVi: 'Medium rare / Medium / Well done.',
        sampleAnswer: 'Medium rare, please, with mashed potatoes on the side.',
      },
      {
        question: 'Are you ready to order, or do you need a few more minutes?',
        phonetic: '',
        translationVi: 'Bạn sẵn sàng gọi món chưa hay cần thêm vài phút?',
        hintVi: 'Nói sẵn sàng gọi món hoặc xin thêm 2 phút.',
        sampleAnswer: "I'm ready to order! I'll go with the grilled salmon.",
      },
    ],
  },
  {
    id: 'en-airport-hotel',
    language: 'en',
    category: 'travel',
    level: 'A2',
    emoji: '✈️',
    titleVi: 'Check-in sân bay & Nhận phòng khách sạn',
    titleEn: 'Airport Check-in & Hotel Desk',
    descriptionVi:
      'Làm thủ tục ký gửi hành lý, chọn chỗ ngồi cạnh cửa sổ và xử lý sự cố nhận phòng sớm.',
    descriptionEn:
      'Check in your luggage, request a window seat, and handle early hotel check-in smoothly.',
    aiPersona: {
      name: 'Emma',
      roleVi: 'Nhân viên lễ tân khách sạn',
      roleEn: 'Hotel Receptionist',
      avatar: '🛎️',
    },
    userRoleVi: 'Khách du lịch',
    userRoleEn: 'Traveler',
    goalVi: 'Xác nhận đặt phòng, hỏi nhận phòng sớm / gửi hành lý và hỏi mật khẩu Wi-Fi cùng giờ ăn sáng.',
    goalEn: 'Confirm your booking, ask about early check-in or luggage storage, and check breakfast hours.',
    openingLine:
      'Good afternoon and welcome to Horizon Hotel! Do you have a reservation with us today?',
    openingPhonetic: '',
    openingTranslationVi:
      'Chào buổi chiều và chào mừng đến Khách sạn Horizon! Bạn đã đặt phòng trước với bên mình hôm nay chưa ạ?',
    starterSuggestions: [
      {
        text: 'Hi! Yes, I have a reservation under my name for three nights. Is early check-in available?',
        translationVi: 'Chào bạn! Mình có đặt phòng 3 đêm dưới tên mình. Bên bạn có hỗ trợ nhận phòng sớm không?',
      },
      {
        text: 'Good afternoon! I booked a double room online. Could I also request a quiet room on a higher floor?',
        translationVi: 'Chào bạn! Mình đã đặt 1 phòng đôi online. Mình có thể xin phòng yên tĩnh ở tầng cao hơn không?',
      },
    ],
    keyPhrases: [
      {
        phrase: 'I have a reservation under the name...',
        phonetic: '/aɪ hæv ə ˌrezərˈveɪʃən ˈʌndər ðə neɪm/',
        translationVi: 'Tôi có đặt phòng dưới tên...',
        usageNoteVi: 'Mẫu câu chuẩn nhất ở cả sân bay, nhà hàng lẫn khách sạn.',
      },
      {
        phrase: 'Would it be possible to get a window seat?',
        phonetic: '/wʊd ɪt biː ˈpɑːsəbəl tuː ɡet ə ˈwɪndoʊ siːt/',
        translationVi: 'Tôi có thể xin chỗ ngồi cạnh cửa sổ được không?',
        usageNoteVi: '"Would it be possible to..." cực kỳ lịch sự khi nhờ nâng cấp/đổi chỗ.',
      },
      {
        phrase: 'Could you store my luggage until check-in time?',
        phonetic: '/kʊd juː stɔːr maɪ ˈlʌɡɪdʒ ənˈtɪl ˈtʃek ɪn taɪm/',
        translationVi: 'Bạn có thể giữ hành lý giúp mình đến giờ nhận phòng không?',
        usageNoteVi: 'Hữu ích khi đến khách sạn sớm hơn 14:00.',
      },
      {
        phrase: 'What time is breakfast served, and is Wi-Fi included?',
        phonetic: '/wʌt taɪm ɪz ˈbrekfəst sɜːrvd ænd ɪz ˈwaɪfaɪ ɪnˈkluːdɪd/',
        translationVi: 'Bữa sáng phục vụ mấy giờ và Wi-Fi có miễn phí không ạ?',
        usageNoteVi: 'Hỏi gọn 2 thông tin quan trọng nhất khi nhận phòng.',
      },
    ],
    shadowingDrills: [
      {
        text: 'Hi, I have a reservation for two nights under my name.',
        phonetic: '/haɪ aɪ hæv ə ˌrezərˈveɪʃən fɔːr tuː naɪts ˈʌndər maɪ neɪm/',
        translationVi: 'Chào bạn, tôi có đặt phòng 2 đêm dưới tên tôi.',
        focusTipVi: 'Đọc rõ âm /z/ trong "reservation" và /s/ trong "nights".',
      },
      {
        text: 'Is it possible to check out an hour later tomorrow?',
        phonetic: '/ɪz ɪt ˈpɑːsəbəl tuː tʃek aʊt ən ˈaʊər ˈleɪtər təˈmɑːroʊ/',
        translationVi: 'Ngày mai tôi có thể trả phòng muộn hơn 1 tiếng được không?',
        focusTipVi: 'Chú ý "hour" phát âm /ˈaʊər/ (âm h câm).',
      },
      {
        text: 'Excuse me, which gate does the flight to Tokyo depart from?',
        phonetic: '/ɪkˈskjuːz miː wɪtʃ ɡeɪt dʌz ðə flaɪt tuː ˈtoʊkioʊ dɪˈpɑːrt frʌm/',
        translationVi: 'Xin lỗi, chuyến bay đi Tokyo khởi hành ở cổng nào vậy ạ?',
        focusTipVi: 'Nhấn mạnh "which gate" và "depart".',
      },
    ],
    reflexPrompts: [
      {
        question: 'Your room will be ready in one hour. Would you like to leave your bags here?',
        phonetic: '',
        translationVi: 'Phòng của bạn sẽ sẵn sàng sau 1 tiếng nữa. Bạn có muốn gửi hành lý ở đây không?',
        hintVi: 'Đồng ý gửi hành lý và hỏi gợi ý quán cà phê gần đó.',
        sampleAnswer: 'Yes, that would be great! Could you recommend a nice coffee shop nearby while I wait?',
      },
      {
        question: 'Are you checking any bags today, or just carry-on?',
        phonetic: '',
        translationVi: 'Hôm nay bạn có ký gửi hành lý hay chỉ xách tay?',
        hintVi: 'Nói số kiện ký gửi và xin ghế gần cửa sổ/lối đi.',
        sampleAnswer: "I'm checking one suitcase and keeping my backpack as carry-on.",
      },
    ],
  },
  {
    id: 'en-office-standup',
    language: 'en',
    category: 'office',
    level: 'B2',
    emoji: '🏢',
    titleVi: 'Họp nhóm công sở & Báo cáo tiến độ (Stand-up)',
    titleEn: 'Workplace Stand-up & Deadline Sync',
    descriptionVi:
      'Cập nhật tiến độ công việc, báo khó khăn đang gặp và đề xuất giải pháp cùng đồng nghiệp.',
    descriptionEn:
      'Give a crisp status update, flag blockers professionally, and align on next steps.',
    aiPersona: {
      name: 'David',
      roleVi: 'Quản lý dự án (PM)',
      roleEn: 'Product Manager',
      avatar: '👨‍💻',
    },
    userRoleVi: 'Thành viên dự án',
    userRoleEn: 'Team Member',
    goalVi: 'Báo cáo việc đã xong, nêu 1 vấn đề cần hỗ trợ và thống nhất deadline mới.',
    goalEn: 'Share what you completed, flag one blocker clearly, and propose a timeline.',
    openingLine:
      "Morning! Let's do a quick sync on the launch. How's your part coming along, and is anything blocking you?",
    openingPhonetic: '',
    openingTranslationVi:
      'Chào buổi sáng! Mình cập nhật nhanh về đợt ra mắt nhé. Phần việc của bạn tiến triển thế nào rồi, có vướng mắc gì không?',
    starterSuggestions: [
      {
        text: "Morning David! I've wrapped up the main UI updates, and I'm currently running final tests.",
        translationVi: 'Chào anh David! Em đã xong các cập nhật giao diện chính và đang chạy kiểm thử cuối cùng.',
      },
      {
        text: "Things are moving well overall, though I hit a small blocker with the API integration that I'd love to discuss.",
        translationVi: 'Nhìn chung mọi thứ đang ổn, nhưng em đang vướng nhẹ ở phần tích hợp API nên muốn trao đổi thêm.',
      },
    ],
    keyPhrases: [
      {
        phrase: "I've wrapped up the first milestone.",
        phonetic: '/aɪv ræpt ʌp ðə fɜːrst ˈmaɪlstoʊn/',
        translationVi: 'Mình đã hoàn tất xong cột mốc đầu tiên rồi.',
        usageNoteVi: '"Wrap up" là cụm cực kỳ phổ biến trong văn phòng tiếng Anh.',
      },
      {
        phrase: 'We hit a small bottleneck on the backend.',
        phonetic: '/wiː hɪt ə smɔːl ˈbɑːtəlnek ɒn ðə ˈbækend/',
        translationVi: 'Team gặp một điểm nghẽn nhỏ ở phía backend.',
        usageNoteVi: 'Cách báo sự cố chuyên nghiệp, không gây hoang mang.',
      },
      {
        phrase: "Let's circle back on this tomorrow morning.",
        phonetic: '/lets ˈsɜːrkəl bæk ɒn ðɪs təˈmɑːroʊ ˈmɔːrnɪŋ/',
        translationVi: 'Sáng mai mình quay lại chốt lại vấn đề này nhé.',
        usageNoteVi: 'Cụm Native-like kinh điển trong các cuộc họp công ty.',
      },
      {
        phrase: 'Could we push the deadline back by two days?',
        phonetic: '/kʊd wiː pʊʃ ðə ˈdedlaɪn bæk baɪ tuː deɪz/',
        translationVi: 'Mình có thể lùi hạn chót thêm 2 ngày được không?',
        usageNoteVi: 'Xin gia hạn lịch sự và rõ ràng.',
      },
    ],
    shadowingDrills: [
      {
        text: "We're right on track to ship this feature by Friday.",
        phonetic: '/wɪr raɪt ɒn træk tuː ʃɪp ðɪs ˈfiːtʃər baɪ ˈfraɪdeɪ/',
        translationVi: 'Chúng ta đang đúng tiến độ để ra mắt tính năng này vào thứ Sáu.',
        focusTipVi: 'Nhấn mạnh "on track" và "Friday".',
      },
      {
        text: "Just a quick heads-up, we might need extra review time.",
        phonetic: '/dʒʌst ə kwɪk hedz ʌp wiː maɪt niːd ˈekstrə rɪˈvjuː taɪm/',
        translationVi: 'Báo trước nhanh một chút, có thể mình sẽ cần thêm thời gian review.',
        focusTipVi: '"Heads-up" đọc nối âm /hedzʌp/.',
      },
      {
        text: "I'll follow up with an email summarizing our action items.",
        phonetic: '/aɪl ˈfɑːloʊ ʌp wɪð ən ˈiːmeɪl ˈsʌməraɪzɪŋ ˈaʊər ˈækʃən ˈaɪtəmz/',
        translationVi: 'Mình sẽ gửi email tóm tắt lại các đầu việc cần làm sau cuộc họp.',
        focusTipVi: 'Đọc rõ "follow up" và "action items".',
      },
    ],
    reflexPrompts: [
      {
        question: 'The client asked if we can deliver this two days earlier. What do you think?',
        phonetic: '',
        translationVi: 'Khách hàng hỏi mình có thể bàn giao sớm hơn 2 ngày không. Bạn thấy sao?',
        hintVi: 'Đề xuất cắt bớt phần phụ hoặc ưu tiên tính năng chính để kịp tiến độ.',
        sampleAnswer: 'If we prioritize the core features first and move nice-to-haves to next week, we can definitely hit that date.',
      },
      {
        question: 'Who should take ownership of the final presentation deck?',
        phonetic: '',
        translationVi: 'Ai nên phụ trách chính bộ slide thuyết trình cuối cùng?',
        hintVi: 'Chủ động nhận việc hoặc đề xuất phối hợp cùng đồng nghiệp.',
        sampleAnswer: "I'd be happy to take the lead on the draft and share it for team feedback by Thursday.",
      },
    ],
  },
  {
    id: 'en-daily-social',
    language: 'en',
    category: 'social',
    level: 'A2',
    emoji: '☕',
    titleVi: 'Kết bạn & Trò chuyện cuối tuần tự nhiên',
    titleEn: 'Making Friends & Weekend Small Talk',
    descriptionVi:
      'Bắt chuyện tự nhiên, hỏi thăm sở thích, kế hoạch cuối tuần và rủ đi cà phê.',
    descriptionEn:
      'Practice natural small talk, sharing hobbies, and making weekend plans with a new friend.',
    aiPersona: {
      name: 'Chloe',
      roleVi: 'Bạn mới quen tại sự kiện',
      roleEn: 'New Friend at Meetup',
      avatar: '😊',
    },
    userRoleVi: 'Người tham gia giao lưu',
    userRoleEn: 'Event Guest',
    goalVi: 'Chia sẻ sở thích cuối tuần, hỏi ngược lại bạn mới và hẹn đi cà phê.',
    goalEn: 'Share your weekend hobbies, ask about theirs, and suggest grabbing coffee.',
    openingLine:
      "Hey! Nice to meet you! Are you enjoying the event so far? What do you usually like to do on weekends?",
    openingPhonetic: '',
    openingTranslationVi:
      'Chào bạn! Rất vui được gặp bạn! Bạn thấy buổi giao lưu hôm nay thế nào? Cuối tuần bạn thường thích làm gì?',
    starterSuggestions: [
      {
        text: "Hey Chloe! I'm having a great time. On weekends, I usually go hiking or try out new coffee shops.",
        translationVi: 'Chào Chloe! Mình thấy rất vui. Cuối tuần mình hay đi leo núi hoặc khám phá quán cà phê mới.',
      },
      {
        text: "It's been awesome! I love watching movies and learning languages in my free time. How about you?",
        translationVi: 'Rất tuyệt luôn! Lúc rảnh mình thích xem phim và học ngoại ngữ. Còn bạn thì sao?',
      },
    ],
    keyPhrases: [
      {
        phrase: "I'm really into photography lately.",
        phonetic: '/aɪm ˈrɪəli ˈɪntuː fəˈtɑːɡrəfi ˈleɪtli/',
        translationVi: 'Gần đây mình cực kỳ mê chụp ảnh.',
        usageNoteVi: '"Be really into + V-ing/N" tự nhiên hơn hẳn "My hobby is...".',
      },
      {
        phrase: 'We should grab coffee sometime next week!',
        phonetic: '/wiː ʃʊd ɡræb ˈkɑːfi ˈsʌmtaɪm nekst wiːk/',
        translationVi: 'Tuần sau lúc nào rảnh tụi mình đi uống cà phê nhé!',
        usageNoteVi: '"Grab coffee" là cách rủ đi cà phê rất thân mật kiểu bản xứ.',
      },
      {
        phrase: 'That sounds like a blast!',
        phonetic: '/ðæt saʊndz laɪk ə blæst/',
        translationVi: 'Nghe vui hết sảy luôn đó!',
        usageNoteVi: 'Câu cảm thán thể hiện sự hào hứng tự nhiên.',
      },
    ],
    shadowingDrills: [
      {
        text: "I've been meaning to try that new café downtown.",
        phonetic: '/aɪv bɪn ˈmiːnɪŋ tuː traɪ ðæt nuː kæˈfeɪ ˈdaʊntaʊn/',
        translationVi: 'Mình cứ định đi thử quán cà phê mới ở trung tâm mãi.',
        focusTipVi: 'Lướt nhẹ "been" thành /bɪn/ và nhấn "new café".',
      },
      {
        text: 'Let me know whenever you are free this weekend.',
        phonetic: '/let miː noʊ wenˈevər juː ɑːr friː ðɪs ˈwiːkend/',
        translationVi: 'Cuối tuần này lúc nào rảnh cứ nhắn mình nhé.',
        focusTipVi: 'Đọc nối "Let me" mượt mà.',
      },
    ],
    reflexPrompts: [
      {
        question: 'If you had a free three-day weekend right now, where would you go?',
        phonetic: '',
        translationVi: 'Nếu ngay bây giờ bạn được nghỉ 3 ngày cuối tuần, bạn sẽ đi đâu?',
        hintVi: 'Chọn 1 địa điểm biển/núi và nói lý do bạn thích.',
        sampleAnswer: "I'd probably head to the beach to relax, eat fresh seafood, and recharge.",
      },
      {
        question: 'What kind of music or podcasts do you listen to while commuting?',
        phonetic: '',
        translationVi: 'Bạn hay nghe nhạc hay podcast kiểu gì lúc đi đường?',
        hintVi: 'Nói thể loại bạn thích và lý do.',
        sampleAnswer: 'I love listening to indie music and short English podcasts to practice my listening.',
      },
    ],
  },

  // ===================== CHINESE (HSK) =====================
  {
    id: 'zh-ordering-food',
    language: 'zh',
    category: 'dining',
    level: 'HSK2',
    emoji: '🥟',
    titleVi: 'Gọi món tại nhà hàng Trung Hoa',
    titleEn: 'Ordering at a Chinese Restaurant',
    descriptionVi:
      'Gọi các món đặc sản, yêu cầu ít cay, gọi thêm trà và thanh toán bằng tiếng Trung.',
    descriptionEn:
      'Order signature dishes, request less spicy food, ask for tea, and pay the bill in Mandarin.',
    aiPersona: {
      name: '小美 (Xiǎoměi)',
      roleVi: 'Phục vụ nhà hàng',
      roleEn: 'Restaurant Server',
      avatar: '🥟',
    },
    userRoleVi: 'Thực khách',
    userRoleEn: 'Guest',
    goalVi: 'Hỏi món đặc sản, gọi 1 món không cay + 1 bình trà và gọi tính tiền.',
    goalEn: 'Ask for signature dishes, order a mild dish + tea, and ask for the bill.',
    openingLine: '欢迎光临！请问您几位？想吃点什么？',
    openingPhonetic: 'Huānyíng guānglín! Qǐngwèn nín jǐ wèi? Xiǎng chī diǎn shénme?',
    openingTranslationVi:
      'Chào mừng quý khách! Xin hỏi bạn đi mấy người? Bạn muốn ăn gì ạ?',
    starterSuggestions: [
      {
        text: '你好，我们两位。请问这里有什么招牌菜？',
        translationVi: 'Chào bạn, bọn mình đi 2 người. Xin hỏi ở đây có món đặc sản nào?',
      },
      {
        text: '我一个人，想点一份小笼包，不要太辣的。',
        translationVi: 'Mình đi 1 người, muốn gọi 1 phần tiểu long bao, đừng cay quá nhé.',
      },
    ],
    keyPhrases: [
      {
        phrase: '请问这里有什么招牌菜？',
        phonetic: 'Qǐngwèn zhèlǐ yǒu shénme zhāopáicài?',
        translationVi: 'Xin hỏi quán mình có món đặc sản nào nổi tiếng?',
        usageNoteVi: '"招牌菜" (zhāopáicài) = món tủ / signature dish.',
      },
      {
        phrase: '请帮我做少辣一点。',
        phonetic: 'Qǐng bāng wǒ zuò shǎo là yīdiǎn.',
        translationVi: 'Làm ơn nấu giúp mình ít cay một chút nhé.',
        usageNoteVi: 'Cực kỳ hữu dụng khi ăn đồ Trung Quốc.',
      },
      {
        phrase: '麻烦给我一杯冰水。',
        phonetic: 'Máfán gěi wǒ yī bēi bīngshuǐ.',
        translationVi: 'Phiền bạn cho mình 1 ly nước đá.',
        usageNoteVi: '"麻烦" (máfán) giúp câu yêu cầu nghe mềm mại, lịch sự hơn.',
      },
      {
        phrase: '服务员，买单！',
        phonetic: 'Fúwùyuán, mǎidān!',
        translationVi: 'Phục vụ ơi, tính tiền giúp mình!',
        usageNoteVi: 'Cách gọi thanh toán phổ biến nhất ở Trung Quốc.',
      },
    ],
    shadowingDrills: [
      {
        text: '你好，请问有空位吗？',
        phonetic: 'Nǐ hǎo, qǐngwèn yǒu kòngwèi ma?',
        translationVi: 'Chào bạn, xin hỏi còn bàn trống không?',
        focusTipVi: 'Chú ý thanh 4 ở "wèn" và "kòngwèi".',
      },
      {
        text: '我想要一份炒饭和一壶热茶。',
        phonetic: 'Wǒ xiǎng yào yī fèn chǎofàn hé yī hú rèchá.',
        translationVi: 'Tôi muốn gọi một phần cơm chiên và một ấm trà nóng.',
        focusTipVi: 'Chú ý biến điệu của "一" (yī): yí fèn, yì hú.',
      },
      {
        text: '这个菜很好吃，可以刷卡吗？',
        phonetic: 'Zhège cài hěn hǎochī, kěyǐ shuākǎ ma?',
        translationVi: 'Món này rất ngon, có quẹt thẻ được không?',
        focusTipVi: 'Đọc rõ âm uốn lưỡi "chī" và "shuā".',
      },
    ],
    reflexPrompts: [
      {
        question: '您能吃辣吗？我们这里有微辣和中辣。',
        phonetic: 'Nín néng chī là ma? Wǒmen zhèlǐ yǒu wēilà hé zhōnglà.',
        translationVi: 'Bạn có ăn được cay không? Bên mình có cay nhẹ và cay vừa.',
        hintVi: 'Chọn cay nhẹ (微辣) hoặc không cay (不要辣).',
        sampleAnswer: '我不太能吃辣，请给我微辣就好，谢谢！',
      },
      {
        question: '请问需要喝点什么饮料吗？',
        phonetic: 'Qǐngwèn xūyào hē diǎn shénme yǐnliào ma?',
        translationVi: 'Xin hỏi bạn có muốn gọi thêm đồ uống gì không?',
        hintVi: 'Gọi trà nóng (热茶), nước lọc (白开水) hoặc trà sữa (奶茶).',
        sampleAnswer: '我要一杯少糖的珍珠奶茶，谢谢。',
      },
    ],
  },
  {
    id: 'zh-travel-directions',
    language: 'zh',
    category: 'travel',
    level: 'HSK2',
    emoji: '🚇',
    titleVi: 'Hỏi đường & Đi tàu điện ngầm ở Trung Quốc',
    titleEn: 'Asking Directions & Subway Travel',
    descriptionVi:
      'Hỏi đường ra ga tàu điện ngầm, cách đổi tuyến và mua vé đi tham quan.',
    descriptionEn:
      'Ask for subway directions, transfer lines, and travel time in Mandarin.',
    aiPersona: {
      name: '大卫 (Dàwèi)',
      roleVi: 'Người dân địa phương nhiệt tình',
      roleEn: 'Helpful Local',
      avatar: '🧭',
    },
    userRoleVi: 'Khách du lịch',
    userRoleEn: 'Tourist',
    goalVi: 'Hỏi đường đến ga tàu điện gần nhất, đi mấy trạm và mất bao lâu.',
    goalEn: 'Ask how to reach the nearest subway station, how many stops, and travel time.',
    openingLine: '你好！看你在找路，请问你要去哪里？我可以帮你。',
    openingPhonetic: 'Nǐ hǎo! Kàn nǐ zài zhǎo lù, qǐngwèn nǐ yào qù nǎlǐ? Wǒ kěyǐ bāng nǐ.',
    openingTranslationVi:
      'Chào bạn! Thấy bạn đang tìm đường, xin hỏi bạn muốn đi đâu? Mình có thể giúp bạn.',
    starterSuggestions: [
      {
        text: '太谢谢你了！请问最近的地铁站怎么走？',
        translationVi: 'Cảm ơn bạn nhiều quá! Xin hỏi ga tàu điện ngầm gần nhất đi thế nào?',
      },
      {
        text: '打扰一下，我想去市中心，坐地铁要坐几站？',
        translationVi: 'Xin làm phiền một chút, mình muốn đi trung tâm thành phố, đi tàu điện hết mấy trạm?',
      },
    ],
    keyPhrases: [
      {
        phrase: '打扰一下，请问地铁站怎么走？',
        phonetic: 'Dǎrǎo yīxià, qǐngwèn dìtiězhàn zěnme zǒu?',
        translationVi: 'Xin làm phiền chút, ga tàu điện ngầm đi đường nào ạ?',
        usageNoteVi: '"打扰一下" (Excuse me) cực kỳ lịch sự khi hỏi người lạ.',
      },
      {
        phrase: '一直往前走，然后在路口左转。',
        phonetic: 'Yīzhí wǎng qián zǒu, ránhòu zài lùkǒu zuǒ zhuǎn.',
        translationVi: 'Đi thẳng về phía trước, rồi rẽ trái ở ngã tư.',
        usageNoteVi: 'Cụm chỉ đường kinh điển cần nghe hiểu ngay.',
      },
      {
        phrase: '大概需要多长时间？',
        phonetic: 'Dàgài xūyào duō cháng shíjiān?',
        translationVi: 'Khoảng bao lâu thì tới nơi?',
        usageNoteVi: 'Dùng hỏi thời gian di chuyển.',
      },
    ],
    shadowingDrills: [
      {
        text: '请问去机场要坐几号线？',
        phonetic: 'Qǐngwèn qù jīchǎng yào zuò jǐ hào xiàn?',
        translationVi: 'Xin hỏi đi sân bay thì đi tuyến số mấy?',
        focusTipVi: 'Đọc rõ thanh 3 ở "jīchǎng" và "jǐ".',
      },
      {
        text: '走路过去大概十分钟就到了。',
        phonetic: 'Zǒulù guòqù dàgài shí fēnzhōng jiù dào le.',
        translationVi: 'Đi bộ qua khoảng 10 phút là tới rồi.',
        focusTipVi: 'Nhấn nhẹ vào "dàgài" và "shí fēnzhōng".',
      },
    ],
    reflexPrompts: [
      {
        question: '你是第一次来北京旅游吗？',
        phonetic: 'Nǐ shì dì yī cì lái Běijīng lǚyóu ma?',
        translationVi: 'Đây có phải lần đầu bạn đến Bắc Kinh du lịch không?',
        hintVi: 'Trả lời phải/không và kể 1 nơi bạn muốn ghé thăm.',
        sampleAnswer: '是的，我是第一次来，我很想去长城看看！',
      },
    ],
  },

  // ===================== JAPANESE (JLPT) =====================
  {
    id: 'ja-izakaya-cafe',
    language: 'ja',
    category: 'dining',
    level: 'N5',
    emoji: '🍜',
    titleVi: 'Gọi món tại quán ăn Nhật Bản (Ramen / Café)',
    titleEn: 'Ordering at a Japanese Ramen Shop',
    descriptionVi:
      'Chào hỏi, chọn chỗ ngồi, gọi món ramen/đồ uống và thanh toán bằng tiếng Nhật tự nhiên.',
    descriptionEn:
      'Greet staff, order ramen and drinks politely, and ask for the check in Japanese.',
    aiPersona: {
      name: 'さくら (Sakura)',
      roleVi: 'Nhân viên quán ăn Nhật',
      roleEn: 'Restaurant Staff',
      avatar: '🍜',
    },
    userRoleVi: 'Thực khách',
    userRoleEn: 'Customer',
    goalVi: 'Báo số người, hỏi món đề xuất, gọi 1 món ăn + 1 đồ uống và xin tính tiền.',
    goalEn: 'State party size, ask for a recommendation, order food & drink, and pay.',
    openingLine: 'いらっしゃいませ！何名様でしょうか？',
    openingPhonetic: 'Irasshaimase! Nan-mei-sama deshou ka?',
    openingTranslationVi: 'Kính chào quý khách! Xin hỏi quý khách đi mấy người ạ?',
    starterSuggestions: [
      {
        text: 'ひとりです。おすすめは何ですか？',
        translationVi: 'Tôi đi 1 người. Món đặc biệt đề xuất ở đây là gì ạ?',
      },
      {
        text: 'ふたりです。メニューをお願いします。',
        translationVi: 'Chúng tôi đi 2 người. Cho tôi xin thực đơn ạ.',
      },
    ],
    keyPhrases: [
      {
        phrase: 'おすすめは何ですか？',
        phonetic: 'Osusume wa nan desu ka?',
        translationVi: 'Món nào ngon/được đề xuất ở quán ạ?',
        usageNoteVi: 'Câu "thần thánh" khi vào bất kỳ quán ăn Nhật nào.',
      },
      {
        phrase: 'これを一つお願いします。',
        phonetic: 'Kore o hitotsu onegaishimasu.',
        translationVi: 'Cho tôi gọi một phần món này ạ.',
        usageNoteVi: 'Dùng kết hợp chỉ tay vào thực đơn, cực kỳ tự nhiên.',
      },
      {
        phrase: 'お会計をお願いします。',
        phonetic: 'Okaikei o onegaishimasu.',
        translationVi: 'Làm ơn cho tôi thanh toán ạ.',
        usageNoteVi: 'Lịch sự hơn hẳn "Okane".',
      },
      {
        phrase: 'ごちそうさまでした！とても美味しかったです。',
        phonetic: 'Gochisousama deshita! Totemo oishikatta desu.',
        translationVi: 'Cảm ơn vì bữa ăn ngon! Đồ ăn rất tuyệt ạ.',
        usageNoteVi: 'Câu nói đẹp khi rời quán ăn Nhật.',
      },
    ],
    shadowingDrills: [
      {
        text: 'すみません、英語のメニューはありますか？',
        phonetic: 'Sumimasen, eigo no menyuu wa arimasu ka?',
        translationVi: 'Xin lỗi, quán có thực đơn tiếng Anh không ạ?',
        focusTipVi: 'Đọc rõ trường âm ở "eigo" và "menyuu".',
      },
      {
        text: 'ラーメンを一つと、お茶をお願いします。',
        phonetic: 'Raamen o hitotsu to, ocha o onegaishimasu.',
        translationVi: 'Cho tôi một bát ramen và một ly trà ạ.',
        focusTipVi: 'Ngắt nhẹ sau "to" để câu nghe tự nhiên.',
      },
      {
        text: 'クレジットカードで払えますか？',
        phonetic: 'Kurejitto kaado de haraemasu ka?',
        translationVi: 'Tôi có thể thanh toán bằng thẻ tín dụng không?',
        focusTipVi: 'Chú ý trường âm "kaado".',
      },
    ],
    reflexPrompts: [
      {
        question: 'お飲み物は何になさいますか？',
        phonetic: 'Onomimono wa nani ni nasaimasu ka?',
        translationVi: 'Quý khách muốn dùng đồ uống gì ạ?',
        hintVi: 'Gọi trà (お茶), nước (お水) hoặc cà phê (コーヒー) + お願いします.',
        sampleAnswer: '冷たいお茶をお願いします。',
      },
      {
        question: '店内でお召し上がりですか？お持ち帰りですか？',
        phonetic: 'Tennai de omeshiagari desu ka? Omochikaeri desu ka?',
        translationVi: 'Quý khách dùng tại quán hay mang về ạ?',
        hintVi: 'ここで食べます (ăn ở đây) hoặc 持ち帰りでお願いします (mang về).',
        sampleAnswer: 'ここで食べます。お願いします。',
      },
    ],
  },
  {
    id: 'ja-shopping-tokyo',
    language: 'ja',
    category: 'shopping',
    level: 'N4',
    emoji: '🛍️',
    titleVi: 'Mua sắm quần áo & Hỏi size ở Tokyo',
    titleEn: 'Shopping & Trying Clothes in Tokyo',
    descriptionVi:
      'Hỏi thử đồ, hỏi màu/size khác và hỏi hoàn thuế miễn thuế (Tax-free) bằng tiếng Nhật.',
    descriptionEn:
      'Ask to try items on, request another size or color, and check tax-free shopping.',
    aiPersona: {
      name: 'けんじ (Kenji)',
      roleVi: 'Nhân viên cửa hàng thời trang',
      roleEn: 'Store Associate',
      avatar: '👕',
    },
    userRoleVi: 'Khách mua sắm',
    userRoleEn: 'Shopper',
    goalVi: 'Xin thử 1 chiếc áo, hỏi size lớn hơn và hỏi có miễn thuế không.',
    goalEn: 'Ask to try on a jacket, request a larger size, and ask about tax-free.',
    openingLine: 'いらっしゃいませ！何かお探しですか？ご試着もできますよ。',
    openingPhonetic: 'Irasshaimase! Nanika osagashi desu ka? Goshichaku mo dekimasu yo.',
    openingTranslationVi:
      'Chào quý khách! Quý khách đang tìm món đồ nào ạ? Có thể thử đồ thoải mái nhé.',
    starterSuggestions: [
      {
        text: 'すみません、このジャケットを試着してもいいですか？',
        translationVi: 'Xin lỗi, tôi thử chiếc áo khoác này được không?',
      },
      {
        text: '見ているだけです。ありがとうございます。',
        translationVi: 'Tôi chỉ đang xem qua thôi ạ. Cảm ơn bạn.',
      },
    ],
    keyPhrases: [
      {
        phrase: 'これを試着してもいいですか？',
        phonetic: 'Kore o shichaku shite mo ii desu ka?',
        translationVi: 'Tôi mặc thử cái này được không ạ?',
        usageNoteVi: '"試着" (shichaku) = thử quần áo.',
      },
      {
        phrase: 'もう少し大きいサイズはありますか？',
        phonetic: 'Mou sukoshi ookii saizu wa arimasu ka?',
        translationVi: 'Có size lớn hơn một chút không ạ?',
        usageNoteVi: 'Đổi "ookii" thành "chiisai" nếu cần size nhỏ hơn.',
      },
      {
        phrase: '免税はできますか？',
        phonetic: 'Menzei wa dekimasu ka?',
        translationVi: 'Ở đây có hỗ trợ miễn thuế (Tax-free) không ạ?',
        usageNoteVi: 'Cực kỳ hữu ích khi du lịch mua sắm tại Nhật.',
      },
    ],
    shadowingDrills: [
      {
        text: 'すみません、別の色はありますか？',
        phonetic: 'Sumimasen, betsu no iro wa arimasu ka?',
        translationVi: 'Xin lỗi, mẫu này có màu khác không ạ?',
        focusTipVi: 'Đọc rõ "betsu no iro".',
      },
      {
        text: 'ちょうどいいです。これをください。',
        phonetic: 'Choudo ii desu. Kore o kudasai.',
        translationVi: 'Vừa in luôn ạ. Cho tôi lấy cái này nhé.',
        focusTipVi: 'Kéo dài trường âm "choudo" và "ii".',
      },
    ],
    reflexPrompts: [
      {
        question: 'サイズはいかがでしたか？',
        phonetic: 'Saizu wa ikaga deshita ka?',
        translationVi: 'Bạn mặc thử thấy kích cỡ thế nào ạ?',
        hintVi: 'Nói vừa (ちょうどいいです) hoặc hơi chật/rộng (少し小さい/大きいです).',
        sampleAnswer: '少し小さいので、Lサイズをお願いします。',
      },
    ],
  },
];
