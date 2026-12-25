import type { ExamLevelId, ExamSection, ExamTemplate } from '../exams.types';

interface JlptLevelBundle {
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

const JLPT_BUNDLES: JlptLevelBundle[] = [
  // ================= JLPT N5 =================
  {
    level: 'jlpt_n5',
    code: 'JLPT N5',
    cefr: 'A1',
    topic: 'Đời sống hằng ngày & Mua sắm cơ bản',
    fullTitleVi: 'Đề thi thử JLPT N5 Full 4 kỹ năng (Sơ cấp)',
    fullTitleEn: 'JLPT N5 Full 4-Skill Mock Test (Beginner)',
    fullDescVi:
      'Đề luyện thi JLPT N5 tổng hợp Nghe hiểu (聴解), Đọc hiểu & Ngữ pháp căn bản, Viết đoạn ngắn và Giao tiếp sơ cấp.',
    fullDescEn:
      'Complete JLPT N5 mock test covering Listening, Reading/Grammar, beginner Writing, and Speaking.',
    listening: {
      id: 'jlpt-n5-listening',
      skill: 'listening',
      title: '聴解 (Choukai) N5 — 駅で切符を買う (Mua vé tàu ở nhà ga)',
      subtitle: 'Hội thoại sơ cấp · Giờ giấc, giá tiền & phương tiện',
      durationMinutes: 8,
      instructionsVi:
        'Nghe đoạn hội thoại tiếng Nhật giữa bạn Lan và nhân viên nhà ga, sau đó chọn đáp án đúng cho 5 câu hỏi.',
      instructionsEn:
        'Listen to the Japanese conversation between Lan and a station clerk, then answer 5 questions.',
      listeningContextVi: 'Tại quầy bán vé ga tàu điện Tokyo',
      listeningScript: [
        {
          speaker: 'ラン (Lan)',
          voiceRole: 'female',
          text: 'すみません。きょうとまで いきたいです。きっぷは いくらですか。',
        },
        {
          speaker: '駅員 (Nhân viên ga)',
          voiceRole: 'male',
          text: 'しんかんせんですか。ふつうでんしゃですか。',
        },
        {
          speaker: 'ラン (Lan)',
          voiceRole: 'female',
          text: 'はやい でんしゃが いいです。しんかんせんを おねがいします。',
        },
        {
          speaker: '駅員 (Nhân viên ga)',
          voiceRole: 'male',
          text: 'しんかんせんは いちまん よんせんえん です。つぎの でんしゃは くじ じゅっぷん です。',
        },
        {
          speaker: 'ラン (Lan)',
          voiceRole: 'female',
          text: 'わかりました。いちまい ください。なんばんせん ですか。',
        },
        {
          speaker: '駅員 (Nhân viên ga)',
          voiceRole: 'male',
          text: 'じゅうよんばんせん です。みぎの エスカレーターを のぼってください。',
        },
      ],
      questions: [
        {
          id: 'jn5-l-1',
          number: 1,
          type: 'multiple_choice',
          prompt: 'ランさんは どこへ いきたいですか。(Bạn Lan muốn đi đâu?)',
          options: ['おおさか (Osaka)', 'きょうと (Kyoto)', 'ほっかいどう (Hokkaido)', 'なら (Nara)'],
          correctAnswer: 'きょうと (Kyoto)',
          explanationVi: 'Lan nói: 「きょうとまで いきたいです」(Tôi muốn đi đến Kyoto).',
          explanationEn: 'Lan says "Kyouto made ikitai desu" (I want to go to Kyoto).',
          evidenceQuote: 'きょうとまで いきたいです。',
        },
        {
          id: 'jn5-l-2',
          number: 2,
          type: 'multiple_choice',
          prompt: 'ランさんは なにで いきますか。(Lan chọn đi bằng phương tiện gì?)',
          options: ['ふつうでんしゃ (Tàu thường)', 'バス (Xe buýt)', 'しんかんせん (Tàu cao tốc Shinkansen)', 'タクシー (Taxi)'],
          correctAnswer: 'しんかんせん (Tàu cao tốc Shinkansen)',
          explanationVi: 'Lan muốn tàu nhanh nên chọn 「しんかんせんを おねがいします」.',
          explanationEn: 'Lan wants the fast train and chooses the Shinkansen.',
          evidenceQuote: 'しんかんせんを おねがいします。',
        },
        {
          id: 'jn5-l-3',
          number: 3,
          type: 'multiple_choice',
          prompt: 'きっぷは いくらですか。(Giá vé bao nhiêu yên?)',
          options: ['4,000円', '10,400円', '14,000円', '40,000円'],
          correctAnswer: '14,000円',
          explanationVi: '「いちまん よんせんえん」 = 1 vạn (10,000) + 4 nghìn (4,000) = 14,000 yên.',
          explanationEn: 'Ichiman yonsen-en equals 14,000 yen.',
          evidenceQuote: 'しんかんせんは いちまん よんせんえん です。',
        },
        {
          id: 'jn5-l-4',
          number: 4,
          type: 'multiple_choice',
          prompt: 'つぎの でんしゃは なんじですか。(Chuyến tàu tiếp theo lúc mấy giờ?)',
          options: ['9:00', '9:10', '9:14', '10:09'],
          correctAnswer: '9:10',
          explanationVi: '「くじ じゅっぷん」 = 9 giờ 10 phút.',
          explanationEn: 'Ku-ji juppun means 9:10.',
          evidenceQuote: 'つぎの でんしゃは くじ じゅっぷん です。',
        },
        {
          id: 'jn5-l-5',
          number: 5,
          type: 'multiple_choice',
          prompt: 'ランさんは これから どこへ いきますか。(Tiếp theo Lan cần đi lối nào?)',
          options: [
            '14番線 — ひだりの かいだん (Cầu thang bên trái)',
            '14番線 — みぎの エスカレーター (Thang cuốn bên phải)',
            '4番線 — みぎの エスカレーター',
            '14番線 — エレベーター',
          ],
          correctAnswer: '14番線 — みぎの エスカレーター (Thang cuốn bên phải)',
          explanationVi: 'Nhân viên chỉ: 「じゅうよんばんせん です。みぎの エスカレーターを のぼってください」(Sân ga 14, đi lên thang cuốn bên phải).',
          explanationEn: 'Platform 14, go up the escalator on the right.',
          evidenceQuote: 'じゅうよんばんせん です。みぎの エスカレーターを のぼってください。',
        },
      ],
    },
    reading: {
      id: 'jlpt-n5-reading',
      skill: 'reading',
      title: '言語知識・読解 N5 — にちようびの よてい (Kế hoạch ngày Chủ nhật)',
      subtitle: 'Ngữ pháp N5, từ vựng cơ bản & Đọc hiểu đoạn văn ngắn',
      durationMinutes: 12,
      instructionsVi:
        'Đọc đoạn văn ngắn tiếng Nhật về ngày cuối tuần của bạn Ken và trả lời 5 câu hỏi bên phải.',
      instructionsEn:
        'Read the short Japanese passage about Ken’s Sunday and answer the 5 questions.',
      readingPassage: {
        title: 'ケンさんの にちようび',
        subtitle: 'Bài đọc trình độ JLPT N5 (Hiragana & Kanji cơ bản)',
        paragraphs: [
          {
            label: 'A',
            text: 'わたしは まいしゅう げつようびから きんようびまで だいがくで にほんごを べんきょうします。どようびは アルバイトを しますから、すこし つかれます。',
          },
          {
            label: 'B',
            text: 'でも、にちようびは やすみです。あさ はちじごろ おきて、いえの ちかくの こうえんを さんぽします。こうえんには きれいな はなが たくさん あります。',
          },
          {
            label: 'C',
            text: 'ひるごはんの あとで、ともだちの たなかさんと えいがを みに いきます。そのあと、あたらしい カフェで コーヒーを のみながら はなします。',
          },
          {
            label: 'D',
            text: 'よるは いえに かえって、らいしゅうの テストの ために かんじを さんじゅっぷん れんしゅうします。',
          },
        ],
      },
      questions: [
        {
          id: 'jn5-r-1',
          number: 1,
          type: 'multiple_choice',
          prompt: 'ケンさんは どようびに なにを しますか。(Thứ Bảy Ken làm gì?)',
          options: [
            'だいがくで べんきょうします',
            'アルバイトを します',
            'えいがを みます',
            'こうえんを さんぽします',
          ],
          correctAnswer: 'アルバイトを します',
          explanationVi: 'Đoạn A: 「どようびは アルバイトを します」(Thứ Bảy tôi đi làm thêm).',
          explanationEn: 'Paragraph A says he works a part-time job on Saturday.',
          evidenceQuote: 'どようびは アルバイトを しますから、すこし つかれます。',
        },
        {
          id: 'jn5-r-2',
          number: 2,
          type: 'multiple_choice',
          prompt: 'にちようびの あさ、ケンさんは どこを さんぽしますか。',
          options: [
            'だいがくの なか',
            'えきの まえ',
            'いえの ちかくの こうえん',
            'ともだちの いえ',
          ],
          correctAnswer: 'いえの ちかくの こうえん',
          explanationVi: 'Đoạn B: 「いえの ちかくの こうえんを さんぽします」(Đi dạo công viên gần nhà).',
          explanationEn: 'He walks in the park near his house.',
          evidenceQuote: 'いえの ちかくの こうえんを さんぽします。',
        },
        {
          id: 'jn5-r-3',
          number: 3,
          type: 'multiple_choice',
          prompt: '「コーヒーを のみながら はなします」の「ながら」の意味は どれですか。',
          options: [
            'Sau khi uống cà phê rồi nói chuyện',
            'Vừa uống cà phê vừa nói chuyện',
            'Trước khi uống cà phê',
            'Không uống cà phê mà nói chuyện',
          ],
          correctAnswer: 'Vừa uống cà phê vừa nói chuyện',
          explanationVi: 'Cấu trúc V-ます + ながら biểu thị hai hành động xảy ra đồng thời ("vừa... vừa...").',
          explanationEn: 'V-masu + nagara means doing two actions simultaneously.',
          evidenceQuote: 'コーヒーを のみながら はなします。',
        },
        {
          id: 'jn5-r-4',
          number: 4,
          type: 'true_false_ng',
          prompt: 'ケンさんは たなかさんと ばんごはんを たべます。(Ken ăn tối cùng Tanaka.)',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'NOT GIVEN',
          explanationVi: 'Bài chỉ nói họ xem phim và uống cà phê buổi chiều, tối Ken về nhà học Kanji; không đề cập ăn tối cùng Tanaka.',
          explanationEn: 'NOT GIVEN — dinner with Tanaka is never mentioned.',
        },
        {
          id: 'jn5-r-5',
          number: 5,
          type: 'multiple_choice',
          prompt: 'よる、ケンさんは どうして かんじを れんしゅうしますか。',
          options: [
            'あした アルバイトが あるから',
            'らいしゅう テストが あるから',
            'ともだちに てがみを かくから',
            'せんせいと やくそくしたから',
          ],
          correctAnswer: 'らいしゅう テストが あるから',
          explanationVi: 'Đoạn D: 「らいしゅうの テストの ために かんじを さんじゅっぷん れんしゅうします」(Luyện Kanji 30 phút cho bài kiểm tra tuần sau).',
          explanationEn: 'Paragraph D says he practices kanji for next week’s test.',
          evidenceQuote: 'らいしゅうの テストの ために かんじを さんじゅっぷん れんしゅうします。',
        },
      ],
    },
    writing: {
      id: 'jlpt-n5-writing',
      skill: 'writing',
      title: '作文 (Sakubun) N5 — わたしの しゅうまつ (Cuối tuần của tôi)',
      subtitle: 'Viết đoạn văn sơ cấp tiếng Nhật (tối thiểu 120 ký tự)',
      durationMinutes: 15,
      instructionsVi:
        'Viết một đoạn văn ngắn bằng tiếng Nhật (dùng thể lịch sự です・ます, tối thiểu 120 ký tự) kể về những việc bạn thường làm vào cuối tuần.',
      instructionsEn:
        'Write a short Japanese paragraph (polite desu/masu form, min 120 characters) about your weekend.',
      writingTasks: [
        {
          id: 'jn5-w-1',
          taskNumber: 2,
          title: '作文: わたしの すきな しゅうまつ (Cuối tuần yêu thích của tôi)',
          prompt:
            'あなたの しゅうまつに ついて かいてください。いつも なにを しますか。だれと すごしますか。どうして たのしいですか。(Hãy viết về cuối tuần của bạn: bạn thường làm gì, ở cùng ai và vì sao thấy vui?)',
          instructionVi:
            'Sử dụng thể lịch sự です／ます, các trợ từ cơ bản (は・を・で・に・と) và ít nhất 1 liên từ (それから・でも・から).',
          minWords: 120,
          lengthUnit: 'chars',
          suggestedMinutes: 15,
          outlineHintsVi: [
            'Câu 1: Giới thiệu ngày nghỉ (どようびと にちようびは やすみです).',
            'Câu 2–3: Buổi sáng/chiều làm gì, đi đâu với gia đình hoặc bạn bè.',
            'Câu 4–5: Món ăn hoặc sở thích cuối tuần + cảm nhận (とても たのしいです).',
          ],
          modelAnswer:
            'わたしの しゅうまつは とても たのしいです。どようびの あさは 八じごろ おきて、いえで あさごはんを つくります。ごごは ともだちと カフェへ いって、コーヒーを のみながら 日本語を べんきょうします。にちようびは かぞくと いっしょに こうえんを さんぽしたり、スーパーで かいものを したり します。よるは すきな えいがを みて、ゆっくり やすみます。しゅうまつが あるから、げつようびからも がんばれます。',
          keyVocabulary: [
            'しゅうまつ (cuối tuần)',
            '～ながら (vừa... vừa)',
            '～たり～たりします (làm việc này việc kia)',
            'ゆっくり やすみます (nghỉ ngơi thư thả)',
          ],
        },
      ],
    },
    speaking: {
      id: 'jlpt-n5-speaking',
      skill: 'speaking',
      title: '会話 (Kaiwa) N5 — じこしょうかい & しゅみ (Tự giới thiệu & Sở thích)',
      subtitle: 'Luyện nói tiếng Nhật sơ cấp với AI chấm phát âm & ngữ pháp',
      durationMinutes: 8,
      instructionsVi:
        'Nghe câu hỏi bằng tiếng Nhật, bấm ghi âm trả lời (hoặc gõ câu trả lời bằng Hiragana/Kanji). AI giám khảo tiếng Nhật sẽ chấm điểm.',
      instructionsEn:
        'Listen to the Japanese prompts, record your voice (or type Japanese), and receive AI evaluation.',
      speakingPrompts: [
        {
          id: 'jn5-s-1',
          part: 1,
          title: 'Part 1 — Tự giới thiệu bản thân (自己紹介)',
          question:
            'はじめまして。おなまえと、いま どこに すんでいるか おしえてください。日本語の べんきょうは どうですか。',
          speakSeconds: 45,
          tipsVi: 'Giới thiệu tên, nơi sống, lý do học tiếng Nhật và cảm nhận (むずかしいですが、おもしろいです).',
          modelAnswer:
            'はじめまして。ミンと もうします。いま ホーチミンしに すんでいます。だいがくせいです。にほんの アニメと りょうりが すきですから、まいにち 日本語を べんきょうしています。かんじは すこし むずかしいですが、とても おもしろいです。よろしく おねがいします。',
          usefulPhrases: [
            '～と もうします',
            'いま ～に すんでいます',
            '～は すこし むずかしいですが、おもしろいです',
          ],
        },
        {
          id: 'jn5-s-2',
          part: 2,
          title: 'Part 2 — Món ăn yêu thích (好きな食べ物)',
          question:
            'あなたの いちばん すきな たべものは なんですか。いつ、だれと たべますか。',
          cueCardPoints: [
            'Tên món ăn bạn thích nhất',
            'Hương vị ra sao (あまい・からい・おいしい)',
            'Bạn thường ăn ở đâu và cùng ai',
          ],
          prepSeconds: 30,
          speakSeconds: 60,
          tipsVi: 'Dùng tính từ đuôi い/な đơn giản, nối ý bằng そして hoặc いつも.',
          modelAnswer:
            'わたしの いちばん すきな たべものは ラーメンです。あたたかくて、とても おいしいです。とくに みそラーメンが すきです。いつも きんようびの よるに ともだちと えきの ちかくの みせで たべます。いつか 日本へ いって、ほんばの ラーメンを たべたいです。',
          usefulPhrases: [
            'いちばん すきな ～は …です',
            'あたたかくて、おいしいです',
            'いつか ～たいです',
          ],
        },
      ],
    },
  },

  // ================= JLPT N4 =================
  {
    level: 'jlpt_n4',
    code: 'JLPT N4',
    cefr: 'A2',
    topic: 'Công việc làm thêm & Sắp xếp lịch hẹn',
    fullTitleVi: 'Đề thi thử JLPT N4 Full 4 kỹ năng (Sơ trung cấp)',
    fullTitleEn: 'JLPT N4 Full 4-Skill Mock Test (Elementary)',
    fullDescVi:
      'Luyện đầy đủ 4 kỹ năng mức N4: nghe hiểu hội thoại nơi làm thêm, đọc hiểu thể điều kiện/bị động cơ bản, viết email xin đổi ca và hội thoại thực tế.',
    fullDescEn:
      'Complete JLPT N4 mock test with workplace dialogue, grammar/reading, polite message writing, and speaking.',
    listening: {
      id: 'jlpt-n4-listening',
      skill: 'listening',
      title: '聴解 (Choukai) N4 — アルバイトのシフト変更 (Đổi ca làm thêm)',
      subtitle: 'Hội thoại đời sống & công việc · Điều kiện, nguyên nhân & thời gian',
      durationMinutes: 10,
      instructionsVi:
        'Nghe cuộc gọi giữa bạn Mai và quản lý quán cà phê về việc đổi ca làm, rồi trả lời 5 câu hỏi.',
      instructionsEn:
        'Listen to the phone call between Mai and her cafe manager about changing shifts, then answer 5 questions.',
      listeningContextVi: 'Cuộc gọi trao đổi lịch làm thêm tại quán cà phê Sakura',
      listeningScript: [
        {
          speaker: 'マイ (Mai)',
          voiceRole: 'female',
          text: 'もしもし、てんちょう。マイです。いま すこし よろしいでしょうか。',
        },
        {
          speaker: '店長 (Quản lý)',
          voiceRole: 'male',
          text: 'はい、マイさん、どうしましたか。',
        },
        {
          speaker: 'マイ (Mai)',
          voiceRole: 'female',
          text: 'らいしゅうの すいようびの シフトなんですが、だいがくの たいせつな しけんが はいって しまいました。やすませて いただけませんか。',
        },
        {
          speaker: '店長 (Quản lý)',
          voiceRole: 'male',
          text: 'しけんなら しかたないですね。かわりに きんようびの よる、ごじから くじまで はいれますか。',
        },
        {
          speaker: 'マイ (Mai)',
          voiceRole: 'female',
          text: 'はい、きんようびは じゅぎょうが 四じに おわりますから、ごじから だいじょうぶです！ありがとうございます。',
        },
        {
          speaker: '店長 (Quản lý)',
          voiceRole: 'male',
          text: 'じゃあ、あたらしい シフトひょうを ラインで おくっておきますね。テスト、がんばってください。',
        },
      ],
      questions: [
        {
          id: 'jn4-l-1',
          number: 1,
          type: 'multiple_choice',
          prompt: 'マイさんは どうして すいようびに やすみたいですか。',
          options: [
            'かぜを ひいたから',
            'だいがくの しけんが あるから',
            'かぞくが 日本へ くるから',
            'りょこうに いくから',
          ],
          correctAnswer: 'だいがくの しけんが あるから',
          explanationVi: 'Mai giải thích: 「だいがくの たいせつな しけんが はいって しまいました」(Bị trùng lịch thi quan trọng ở đại học).',
          explanationEn: 'Mai has an important university exam scheduled on Wednesday.',
          evidenceQuote: 'だいがくの たいせつな しけんが はいって しまいました。',
        },
        {
          id: 'jn4-l-2',
          number: 2,
          type: 'multiple_choice',
          prompt: 'マイさんは かわりに いつ はたらきますか。(Mai sẽ làm bù vào khi nào?)',
          options: [
            'すいようび 17:00–21:00',
            'もくようび 16:00–20:00',
            'きんようび 17:00–21:00',
            'どようび 17:00–21:00',
          ],
          correctAnswer: 'きんようび 17:00–21:00',
          explanationVi: 'Quản lý đề nghị: 「きんようびの よる、ごじから くじまで」(Tối thứ Sáu từ 5h đến 9h = 17:00–21:00).',
          explanationEn: 'Friday evening from 5:00 PM to 9:00 PM.',
          evidenceQuote: 'かわりに きんようびの よる、ごじから くじまで はいれますか。',
        },
        {
          id: 'jn4-l-3',
          number: 3,
          type: 'multiple_choice',
          prompt: 'きんようび、マイさんの じゅぎょうは なんじに おわりますか。',
          options: ['3じ', '4じ', '5じ', '9じ'],
          correctAnswer: '4じ',
          explanationVi: 'Mai nói tiết học kết thúc lúc 4 giờ (「じゅぎょうが 四じに おわりますから」) nên kịp làm từ 5 giờ.',
          explanationEn: 'Her Friday class ends at 4:00 PM.',
          evidenceQuote: 'きんようびは じゅぎょうが 四じに おわりますから',
        },
        {
          id: 'jn4-l-4',
          number: 4,
          type: 'multiple_choice',
          prompt: 'てんちょうは あたらしい シフトひょうを どうやって おくりますか。',
          options: ['メールで', 'ゆうびんで', 'ライン (LINE) で', 'みせで わたす'],
          correctAnswer: 'ライン (LINE) で',
          explanationVi: 'Quản lý nói: 「ラインで おくっておきますね」(Sẽ gửi sẵn qua LINE).',
          explanationEn: 'The manager will send the updated shift sheet via LINE.',
          evidenceQuote: 'あたらしい シフトひょうを ラインで おくっておきますね。',
        },
        {
          id: 'jn4-l-5',
          number: 5,
          type: 'true_false_ng',
          prompt: 'てんちょうは マイさんが すいようびに やすむことに はんたいしました。(Quản lý phản đối việc Mai nghỉ thứ Tư.)',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          explanationVi: 'Sai (FALSE) — Quản lý đồng ý ngay vì là kỳ thi đại học (「しけんなら しかたないですね」) và chúc Mai thi tốt.',
          explanationEn: 'FALSE — The manager agreed and wished her luck on the exam.',
          evidenceQuote: 'しけんなら しかたないですね。',
        },
      ],
    },
    reading: {
      id: 'jlpt-n4-reading',
      skill: 'reading',
      title: '言語知識・読解 N4 — ごみの 分別ルール (Quy tắc phân loại rác tại Nhật)',
      subtitle: 'Thông báo đời sống · Ngữ pháp N4 (～ておく・～なければなりません・～ように)',
      durationMinutes: 14,
      instructionsVi:
        'Đọc thông báo của khu chung cư tại Nhật về cách phân loại rác và trả lời 5 câu hỏi.',
      instructionsEn:
        'Read the Japanese apartment notice about waste sorting rules and answer 5 questions.',
      readingPassage: {
        title: 'マンションの ごみの 出し方について',
        subtitle: 'Thông báo dành cho cư dân mới — Trình độ JLPT N4',
        paragraphs: [
          {
            label: 'A',
            text: '日本では 住んでいる 町によって ごみの 分け方が ちがいます。この マンションでは、もえるごみは 火曜日と 金曜日の 朝 八時までに 出さなければ なりません。',
          },
          {
            label: 'B',
            text: 'ペットボトルは 中を 水で きれいに 洗って、ラベルと キャップを はずしてから すててください。ペットボトルの 日は 水曜日です。',
          },
          {
            label: 'C',
            text: '前の 日の 夜に ごみを 出しておくと、カラスや ねこに ふくろを やぶられる ことがありますから、かならず 当日の 朝に 出してください。',
          },
          {
            label: 'D',
            text: 'わからない ことが あったら、一かいの 管理人室（かんりにんしつ）へ ききに 来るか、けいじばんの パンフレットを 見て ください。',
          },
        ],
      },
      questions: [
        {
          id: 'jn4-r-1',
          number: 1,
          type: 'multiple_choice',
          prompt: 'もえるごみは いつ 出さなければ なりませんか。(Rác cháy được phải đổ khi nào?)',
          options: [
            '火曜日と 金曜日の 朝 八時まで',
            '月曜日と 木曜日の 夜 八時まで',
            '水曜日の 朝 八時まで',
            '毎日 朝 八時まで',
          ],
          correctAnswer: '火曜日と 金曜日の 朝 八時まで',
          explanationVi: 'Đoạn A: 「もえるごみは 火曜日と 金曜日の 朝 八時までに 出さなければ なりません」(Trước 8h sáng thứ Ba & thứ Sáu).',
          explanationEn: 'By 8:00 AM on Tuesdays and Fridays.',
          evidenceQuote: 'もえるごみは 火曜日と 金曜日の 朝 八時までに 出さなければ なりません。',
        },
        {
          id: 'jn4-r-2',
          number: 2,
          type: 'multiple_choice',
          prompt: 'ペットボトルを すてる まえに、なにを しますか。',
          options: [
            'そのまま ふくろに いれる',
            '洗って、ラベルと キャップを はずす',
            'もえるごみと いっしょに すてる',
            '管理人室に もって いく',
          ],
          correctAnswer: '洗って、ラベルと キャップを はずす',
          explanationVi: 'Đoạn B: Rửa sạch bên trong bằng nước, tháo nhãn (ラベル) và nắp (キャップ) trước khi bỏ.',
          explanationEn: 'Wash inside with water and remove the label and cap.',
          evidenceQuote: '中を 水で きれいに 洗って、ラベルと キャップを はずしてから すててください。',
        },
        {
          id: 'jn4-r-3',
          number: 3,
          type: 'multiple_choice',
          prompt: 'どうして 前の 日の 夜に ごみを 出しては いけませんか。',
          options: [
            'においが なくなるから',
            'カラスや ねこに ふくろを やぶられる ことがあるから',
            'ごみの 車が 夜に 来るから',
            'マンションの ドアが しまるから',
          ],
          correctAnswer: 'カラスや ねこに ふくろを やぶられる ことがあるから',
          explanationVi: 'Đoạn C dùng thể bị động 「やぶられる」: có thể bị quạ (カラス) hoặc mèo (ねこ) xé rách túi rác.',
          explanationEn: 'Crows or cats might tear open the garbage bags overnight.',
          evidenceQuote: 'カラスや ねこに ふくろを やぶられる ことがありますから',
        },
        {
          id: 'jn4-r-4',
          number: 4,
          type: 'true_false_ng',
          prompt: '日本じゅう どこでも ごみの 分け方は ぜんぶ おなじです。(Cách phân loại rác ở mọi nơi trên nước Nhật đều giống hệt nhau.)',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          explanationVi: 'Sai (FALSE) — Đoạn A nói rõ: 「住んでいる 町によって ごみの 分け方が ちがいます」(Tùy khu vực sinh sống mà cách phân loại khác nhau).',
          explanationEn: 'FALSE — Paragraph A says sorting rules vary depending on the town.',
          evidenceQuote: '住んでいる 町によって ごみの 分け方が ちがいます。',
        },
        {
          id: 'jn4-r-5',
          number: 5,
          type: 'multiple_choice',
          prompt: 'ごみの ルールが わからない とき、どこで しらべられますか。',
          options: [
            '二かいの 図書館',
            '一かいの 管理人室 か けいじばん',
            'ちかくの コンビニ',
            '市役所だけ',
          ],
          correctAnswer: '一かいの 管理人室 か けいじばん',
          explanationVi: 'Đoạn D: Hỏi tại phòng quản lý tầng 1 (一かいの 管理人室) hoặc xem tờ rơi trên bảng tin (けいじばん).',
          explanationEn: 'Ask at the 1st-floor caretaker office or check the noticeboard pamphlet.',
          evidenceQuote: '一かいの 管理人室へ ききに 来るか、けいじばんの パンフレットを 見て ください。',
        },
      ],
    },
    writing: {
      id: 'jlpt-n4-writing',
      skill: 'writing',
      title: '作文 (Sakubun) N4 — 日本語を 勉強する りゆう (Lý do học tiếng Nhật)',
      subtitle: 'Viết đoạn văn N4 (tối thiểu 180 ký tự)',
      durationMinutes: 20,
      instructionsVi:
        'Viết một bài ngắn tiếng Nhật (tối thiểu 180 ký tự) trình bày lý do bạn học tiếng Nhật, phương pháp học và mục tiêu trong tương lai.',
      instructionsEn:
        'Write a JLPT N4 paragraph (min 180 characters) about why you study Japanese, how you practice, and your future goal.',
      writingTasks: [
        {
          id: 'jn4-w-1',
          taskNumber: 2,
          title: '作文: わたしが 日本語を 勉強している りゆうと ゆめ',
          prompt:
            'あなたが 日本語を 勉強しはじめた りゆう、まいにちの 勉強方法、そして 将来（しょうらい） 日本語を つかって してみたい ことに ついて 書いて ください。',
          instructionVi:
            'Cố gắng sử dụng các mẫu ngữ pháp N4: ～ようになりました, ～ために, ～と思います, ～てみたいです.',
          minWords: 180,
          lengthUnit: 'chars',
          suggestedMinutes: 20,
          outlineHintsVi: [
            'Lý do bắt đầu (日本の文化や仕事に興味があって、一年まえから勉強をはじめました).',
            'Cách học mỗi ngày (まいにちニュースを聞いたり、単語を復習したりしています).',
            'Sự tiến bộ (少しずつ日本語で話せるようになりました).',
            'Mục tiêu tương lai (将来は日本の会社で働いてみたいと思います).',
          ],
          modelAnswer:
            'わたしは 一年まえから 日本語を 勉強しはじめました。さいしょは 日本の アニメや ドラマが 好きだったからですが、今は 日本の 技術や 文化にも とても 興味が あります。まいにち 大学へ 行く まえに 三十分ぐらい 単語と 漢字を 復習して、夜は 日本語の 動画を 見る ように しています。さいきん、少しずつ じぶんの 気持ちを 日本語で 伝えられる ように なりました。将来は JLPT N2に 合格して、日本の IT会社で 働いてみたいと 思います。その ために、これからも 毎日 がんばります。',
          keyVocabulary: [
            '～に興味がある (quan tâm tới)',
            '～ようにしている (cố gắng duy trì thói quen)',
            '～ようになりました (đã trở nên có thể)',
            '～に合格する (đỗ kỳ thi)',
          ],
        },
      ],
    },
    speaking: {
      id: 'jlpt-n4-speaking',
      skill: 'speaking',
      title: '会話 (Kaiwa) N4 — 旅行の思い出 & 勉強の工夫',
      subtitle: 'Hội thoại & Miêu tả trải nghiệm trình độ N4',
      durationMinutes: 10,
      instructionsVi:
        'Trả lời các câu hỏi về kỷ niệm du lịch và cách học ngoại ngữ bằng tiếng Nhật tự nhiên.',
      instructionsEn:
        'Respond in Japanese about a memorable trip and your study habits.',
      speakingPrompts: [
        {
          id: 'jn4-s-1',
          part: 2,
          title: 'Part 2 — Kỷ niệm một chuyến đi đáng nhớ (思い出の旅行)',
          question:
            'いままで 行った ところで、いちばん 思い出に のこっている 場所について 話して ください。',
          cueCardPoints: [
            'Đó là đâu và đi khi nào (いつ・どこへ)',
            'Đi cùng ai và đã làm gì ở đó',
            'Vì sao nơi đó để lại kỷ niệm sâu sắc',
          ],
          prepSeconds: 45,
          speakSeconds: 90,
          tipsVi: 'Dùng tốt thì quá khứ (～ました・～かった) và mẫu ～たり～たりしました.',
          modelAnswer:
            '去年の 夏休みに 家族と ダラットへ 旅行に 行った ことが いちばん 思い出に のこっています。ダラットは 山の 上に あって、夏でも とても すずしかったです。そこで きれいな 花ばたけを 見たり、あたたかい 豆乳を 飲んだり しました。夜の 市場は 人が おおくて にぎやかでした。家族みんなと ゆっくり 話せたので、また ぜひ 行きたいと 思います。',
          usefulPhrases: [
            'いちばん 思い出に のこっているのは…',
            '～でも とても すずしかったです',
            'また ぜひ 行きたいと 思います',
          ],
        },
      ],
    },
  },

  // ================= JLPT N3 =================
  {
    level: 'jlpt_n3',
    code: 'JLPT N3',
    cefr: 'B1',
    topic: 'Văn hóa làm việc & Đời sống đô thị Nhật Bản',
    fullTitleVi: 'Đề thi thử JLPT N3 Full 4 kỹ năng (Trung cấp)',
    fullTitleEn: 'JLPT N3 Full 4-Skill Mock Test (Intermediate)',
    fullDescVi:
      'Đề thi chuẩn trung cấp N3 với bài nghe giải thích quy định công ty, bài đọc phân tích xu hướng xã hội, viết bày tỏ quan điểm và thảo luận tiếng Nhật.',
    fullDescEn:
      'Intermediate JLPT N3 4-skill mock test with workplace audio, social-trend reading, opinion essay, and discussion.',
    listening: {
      id: 'jlpt-n3-listening',
      skill: 'listening',
      title: '聴解 (Choukai) N3 — リモートワーク制度の説明 (Chính sách làm việc từ xa)',
      subtitle: 'Nghe hiểu thông báo & đối thoại công sở N3',
      durationMinutes: 10,
      instructionsVi:
        'Nghe cuộc trao đổi giữa nhân viên mới (Sato) và trưởng phòng về chế độ làm việc từ xa (テレワーク), rồi trả lời 5 câu hỏi.',
      instructionsEn:
        'Listen to a discussion between Sato and his department manager about remote work policies, then answer 5 questions.',
      listeningContextVi: 'Phòng họp công ty công nghệ tại Tokyo',
      listeningScript: [
        {
          speaker: '佐藤 (Sato)',
          voiceRole: 'male',
          text: '課長、来月から 始まる テレワーク制度に ついて 確認したい ことが あるんですが。',
        },
        {
          speaker: '課長 (Trưởng phòng)',
          voiceRole: 'female',
          text: 'はい、どうぞ。基本的に 週に 二日まで 在宅勤務が 認められますよ。ただし、入社して 三か月 たった 社員が 対象です。',
        },
        {
          speaker: '佐藤 (Sato)',
          voiceRole: 'male',
          text: 'ぼくは 先月で 四か月目なので 大丈夫ですね。申請は いつまでに 出せば いいですか。',
        },
        {
          speaker: '課長 (Trưởng phòng)',
          voiceRole: 'female',
          text: '前日の 午後三時までに 社内システムから 申し込んで ください。あ、それから 毎週 月曜日は チーム会議が あるので、原則として 出社する ことになっています。',
        },
        {
          speaker: '佐藤 (Sato)',
          voiceRole: 'male',
          text: '承知しました。自宅の ネット環境が 不安定な 場合は どうすれば いいでしょうか。',
        },
        {
          speaker: '課長 (Trưởng phòng)',
          voiceRole: 'female',
          text: '会社から モバイルWi-Fiを 無料で 借りられますよ。総務部に メールで 連絡して おいて ください。',
        },
      ],
      questions: [
        {
          id: 'jn3-l-1',
          number: 1,
          type: 'multiple_choice',
          prompt: 'テレワークは 基本的に 週に 何日まで できますか。',
          options: ['1日まで', '2日まで', '3日まで', '毎日'],
          correctAnswer: '2日まで',
          explanationVi: 'Trưởng phòng nói: 「基本的に 週に 二日まで 在宅勤務が 認められます」(Tối đa 2 ngày/tuần).',
          explanationEn: 'Up to 2 days per week.',
          evidenceQuote: '基本的に 週に 二日まで 在宅勤務が 認められますよ。',
        },
        {
          id: 'jn3-l-2',
          number: 2,
          type: 'true_false_ng',
          prompt: '佐藤さんは 入社したばかりなので、まだ テレワークを 使えません。',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          explanationVi: 'Điều kiện là sau 3 tháng, còn Sato đã sang tháng thứ 4 (「先月で 四か月目なので 大丈夫ですね」) nên đủ điều kiện.',
          explanationEn: 'FALSE — Eligible after 3 months, and Sato is in his 4th month.',
          evidenceQuote: 'ぼくは 先月で 四か月目なので 大丈夫ですね。',
        },
        {
          id: 'jn3-l-3',
          number: 3,
          type: 'multiple_choice',
          prompt: 'テレワークの 申請は いつまでに しますか。',
          options: [
            '当日の 朝 9時まで',
            '前日の 午後 3時まで',
            '一週間前まで',
            '毎週 月曜日の 夕方まで',
          ],
          correctAnswer: '前日の 午後 3時まで',
          explanationVi: '「前日の 午後三時までに 社内システムから 申し込んで ください」(Trước 3 giờ chiều hôm trước).',
          explanationEn: 'By 3:00 PM the previous day via the internal system.',
          evidenceQuote: '前日の 午後三時までに 社内システムから 申し込んで ください。',
        },
        {
          id: 'jn3-l-4',
          number: 4,
          type: 'multiple_choice',
          prompt: '毎週 月曜日に 会社へ 行かなければ ならない 理由は なんですか。',
          options: [
            'お客さんが 来るから',
            'チーム会議が あるから',
            '社内システムが 止まるから',
            'モバイルWi-Fiを 返すから',
          ],
          correctAnswer: 'チーム会議が あるから',
          explanationVi: 'Thứ Hai có họp nhóm (「チーム会議が あるので、原則として 出社する ことになっています」).',
          explanationEn: 'There is a weekly team meeting every Monday.',
          evidenceQuote: '毎週 月曜日は チーム会議が あるので、原則として 出社する ことになっています。',
        },
        {
          id: 'jn3-l-5',
          number: 5,
          type: 'multiple_choice',
          prompt: '自宅の ネットが 弱い とき、会社は どんな サポートを してくれますか。',
          options: [
            'カフェ代を 払ってくれる',
            'モバイルWi-Fiを 無料で 貸してくれる',
            '新しい パソコンを 買ってくれる',
            'サポートは ない',
          ],
          correctAnswer: 'モバイルWi-Fiを 無料で 貸してくれる',
          explanationVi: 'Công ty cho mượn cục phát Wi-Fi di động miễn phí (「モバイルWi-Fiを 無料で 借りられますよ」).',
          explanationEn: 'Employees can borrow a mobile Wi-Fi router for free.',
          evidenceQuote: '会社から モバイルWi-Fiを 無料で 借りられますよ。',
        },
      ],
    },
    reading: {
      id: 'jlpt-n3-reading',
      skill: 'reading',
      title: '読解 (Dokkai) N3 — コンビニの進化と高齢化社会',
      subtitle: 'Đọc hiểu trung văn JLPT N3 · Ý chính & suy luận nguyên nhân',
      durationMinutes: 15,
      instructionsVi:
        'Đọc bài báo trình độ N3 về sự thay đổi của cửa hàng tiện lợi (Konbini) trong xã hội già hóa ở Nhật và trả lời 5 câu hỏi.',
      instructionsEn:
        'Read the JLPT N3 article about how convenience stores adapt to an aging society and answer 5 questions.',
      readingPassage: {
        title: '変わる日本のコンビニ：便利な店から地域の支えへ',
        subtitle: 'Trình độ JLPT N3 (CEFR B1)',
        paragraphs: [
          {
            label: 'A',
            text: '日本の コンビニエンスストアは、もともと 若者や 忙しい 会社員を 中心に 利用されてきた。24時間 いつでも 弁当や 飲み物が 買える 手軽さが 人気の 理由だった。',
          },
          {
            label: 'B',
            text: 'しかし 近年、少子高齢化が 進むに つれて、コンビニの 役割は 大きく 変わりつつある。一人暮らしの 高齢者が 増えた ため、食べきりサイズの 惣菜（そうざい）や、減塩（げんえん）に こだわった 健康的な 弁当が よく 売れるように なった。',
          },
          {
            label: 'C',
            text: 'さらに 地方では、スーパーが 閉店して 買い物に 困る 「買い物難民」を 助ける ために、移動販売車で 住宅地を まわる サービスも 広がっている。店員が お客さんと 少し 会話する ことが、高齢者の 見守りにも つながっている という。',
          },
          {
            label: 'D',
            text: '一方で、人手不足が 深刻に なる 中、セルフレジや 深夜の 無人営業を 導入する 店も 増えている。便利さと あたたかい 人との つながりを どう 両立するかが、今後の 大きな 課題だ。',
          },
        ],
      },
      questions: [
        {
          id: 'jn3-r-1',
          number: 1,
          type: 'multiple_choice',
          prompt: '以前、コンビニを 主に 利用していたのは どんな 人たちでしたか。',
          options: [
            '一人暮らしの 高齢者',
            '若者や 忙しい 会社員',
            '地方の 農家',
            '外国人観光客だけ',
          ],
          correctAnswer: '若者や 忙しい 会社員',
          explanationVi: 'Đoạn A: 「もともと 若者や 忙しい 会社員を 中心に 利用されてきた」.',
          explanationEn: 'Paragraph A notes young people and busy office workers were originally the main customers.',
          evidenceQuote: 'もともと 若者や 忙しい 会社員を 中心に 利用されてきた。',
        },
        {
          id: 'jn3-r-2',
          number: 2,
          type: 'multiple_choice',
          prompt: '最近、食べきりサイズの 惣菜や 減塩弁当が 売れる 理由は なんですか。',
          options: [
            '値段が 半額に なったから',
            '一人暮らしの 高齢者が 増えたから',
            'テレビで 毎日 宣伝しているから',
            '若者が 料理を しなくなったから',
          ],
          correctAnswer: '一人暮らしの 高齢者が 増えたから',
          explanationVi: 'Đoạn B: Do số người cao tuổi sống một mình tăng lên nên đồ ăn phần nhỏ và cơm ít muối bán chạy.',
          explanationEn: 'Because the number of elderly people living alone has increased.',
          evidenceQuote: '一人暮らしの 高齢者が 増えた ため、食べきりサイズの 惣菜や、減塩に こだわった 健康的な 弁当が よく 売れるように なった。',
        },
        {
          id: 'jn3-r-3',
          number: 3,
          type: 'multiple_choice',
          prompt: '移動販売車の サービスには、買い物以外に どんな 良い 点が ありますか。',
          options: [
            '商品の 種類が スーパーより 多い',
            '店員との 会話が 高齢者の 見守りに なる',
            '24時間 無料で 配達してくれる',
            '人手不足を 完全に 解決できる',
          ],
          correctAnswer: '店員との 会話が 高齢者の 見守りに なる',
          explanationVi: 'Đoạn C: Việc nhân viên trò chuyện đôi chút với khách giúp trông chừng/hỏi thăm tình hình sức khỏe người lớn tuổi (見守り).',
          explanationEn: 'Brief conversations with staff help look out for elderly residents’ well-being.',
          evidenceQuote: '店員が お客さんと 少し 会話する ことが、高齢者の 見守りにも つながっている',
        },
        {
          id: 'jn3-r-4',
          number: 4,
          type: 'multiple_choice',
          prompt: '筆者が 考える 今後の 課題（かだい）は なんですか。',
          options: [
            'すべての 店を 無人営業に する こと',
            '24時間営業を 法律で 禁止する こと',
            '便利さと 人との あたたかい つながりを 両立する こと',
            '弁当の 量を もっと 増やす こと',
          ],
          correctAnswer: '便利さと 人との あたたかい つながりを 両立する こと',
          explanationVi: 'Đoạn D kết luận: thách thức lớn là làm sao cân bằng (両立する) giữa sự tiện lợi và sự kết nối ấm áp giữa người với người.',
          explanationEn: 'Paragraph D states the key challenge is balancing convenience with warm human connection.',
          evidenceQuote: '便利さと あたたかい 人との つながりを どう 両立するかが、今後の 大きな 課題だ。',
        },
        {
          id: 'jn3-r-5',
          number: 5,
          type: 'matching',
          prompt: '「人手不足への対策（セルフレジなど）」が 書かれている 段落は どれですか。',
          options: ['Paragraph A', 'Paragraph B', 'Paragraph C', 'Paragraph D'],
          correctAnswer: 'Paragraph D',
          explanationVi: 'Đoạn D nói về thiếu nhân lực (人手不足) và các giải pháp như quầy tự thanh toán (セルフレジ).',
          explanationEn: 'Paragraph D discusses labor shortages and self-checkouts.',
          evidenceQuote: '人手不足が 深刻に なる 中、セルフレジや 深夜の 無人営業を 導入する 店も 増えている。',
        },
      ],
    },
    writing: {
      id: 'jlpt-n3-writing',
      skill: 'writing',
      title: '作文 (Sakubun) N3 — キャッシュレス決済のメリットと注意点',
      subtitle: 'Viết luận trung cấp N3 (tối thiểu 250 ký tự)',
      durationMinutes: 25,
      instructionsVi:
        'Viết bài luận ngắn tiếng Nhật (tối thiểu 250 ký tự) về ưu điểm và lưu ý của thanh toán không tiền mặt (キャッシュレス決済).',
      instructionsEn:
        'Write a JLPT N3 opinion essay (min 250 characters) on cashless payments.',
      writingTasks: [
        {
          id: 'jn3-w-1',
          taskNumber: 2,
          title: '作文: 現金とキャッシュレス決済、どちらが便利だと思いますか',
          prompt:
            '最近、スマートフォンやカードを使ったキャッシュレス決済が急速に広がっています。キャッシュレス決済のメリットとデメリットを挙げて、あなたの意見を250字以上で書いてください。',
          instructionVi:
            'Dùng cấu trúc N3: ～につれて, 一方で (mặt khác), ～おかげで, ～という意見もあるが.',
          minWords: 250,
          lengthUnit: 'chars',
          suggestedMinutes: 25,
          outlineHintsVi: [
            'Mở bài: Xu hướng thanh toán không tiền mặt tăng nhanh và quan điểm ủng hộ nhưng cần quản lý chi tiêu.',
            'Ưu điểm: Nhanh gọn, không cần cầm tiền lẻ, dễ theo dõi lịch sử giao dịch trên app.',
            'Nhược điểm: Dễ tiêu quá tay, khó dùng khi mất điện/mất mạng.',
            'Kết bài: Nên kết hợp linh hoạt và luôn mang một ít tiền mặt dự phòng.',
          ],
          modelAnswer:
            '近年、スマートフォンやクレジットカードを使ったキャッシュレス決済が急速に普及しています。わたしはキャッシュレス決済はとても便利だと思いますが、使い方には少し注意が必要だと考えます。\n\nまず、一番のメリットは会計のスピードと手軽さです。小銭を探す手間がなくなり、レジの待ち時間も短くなりました。また、アプリに利用履歴が自動で残るおかげで、毎月の家計管理がしやすくなったと感じています。\n\n一方で、現金を手で払わないため、お金を使っている実感がわきにくく、つい買いすぎてしまうというデメリットもあります。さらに、災害や通信トラブルでシステムが止まったときには使えなくなる恐れがあります。\n\nしたがって、ふだんは便利なキャッシュレスを活用しつつも、いざというときのために少額の現金も持ち歩くのが最も安心な方法だと思います。',
          keyVocabulary: [
            '急速に普及する (phổ biến nhanh chóng)',
            '～おかげで (nhờ có)',
            '一方で (mặt khác)',
            '利用履歴 (lịch sử giao dịch)',
            'したがって (do đó)',
          ],
        },
      ],
    },
    speaking: {
      id: 'jlpt-n3-speaking',
      skill: 'speaking',
      title: '会話 (Kaiwa) N3 — オンライン授業 vs 対面授業',
      subtitle: 'Trình bày quan điểm & phản biện mức N3',
      durationMinutes: 10,
      instructionsVi:
        'Nghe đề bài và trình bày ý kiến so sánh giữa học trực tuyến và học trực tiếp bằng tiếng Nhật.',
      instructionsEn:
        'Express and justify your opinion comparing online and in-person classes in Japanese.',
      speakingPrompts: [
        {
          id: 'jn3-s-1',
          part: 3,
          title: 'Thảo luận N3 — Học Online hay Trực tiếp tốt hơn?',
          question:
            'オンライン授業と 対面（たいめん）授業では、どちらの ほうが 効果的だと 思いますか。理由も 教えて ください。',
          speakSeconds: 90,
          tipsVi: 'Dùng khung: 結論 (Kết luận) → メリット (Ưu điểm 1 bên) → しかし (Tuy nhiên mặt kia) → まとめ (Tổng kết).',
          modelAnswer:
            'わたしは、目的に合わせて両方を組み合わせるのがいちばん効果的だと思います。オンライン授業は通学時間がかからないうえに、録画を見直して復習できる点がとても便利です。しかし、先生やクラスメートと直接コミュニケーションを取りながら議論する力は、やはり対面授業のほうが身につきやすいと感じます。ですから、知識を学ぶ講義はオンラインで、実践やディスカッションは対面で行うのが理想的です。',
          usefulPhrases: [
            '～うえに (hơn nữa)',
            '身につきやすい (dễ thấm nhuần/rèn luyện)',
            '～のが理想的です (là lý tưởng nhất)',
          ],
        },
      ],
    },
  },

  // ================= JLPT N2 =================
  {
    level: 'jlpt_n2',
    code: 'JLPT N2',
    cefr: 'B2',
    topic: 'Kinh doanh, Môi trường & Kỹ năng giải quyết vấn đề',
    fullTitleVi: 'Đề thi thử JLPT N2 Full 4 kỹ năng (Trung cao cấp)',
    fullTitleEn: 'JLPT N2 Full 4-Skill Mock Test (Upper-Intermediate)',
    fullDescVi:
      'Chuẩn N2 cho du học và việc làm tại Nhật: nghe thảo luận kinh doanh, đọc hiểu phân tích lập luận, viết tiểu luận học thuật và phỏng vấn/thảo luận N2.',
    fullDescEn:
      'JLPT N2 business & academic mock test across all 4 skills.',
    listening: {
      id: 'jlpt-n2-listening',
      skill: 'listening',
      title: '聴解 (Choukai) N2 — 食品ロス削減キャンペーンの企画会議',
      subtitle: 'Họp lên kế hoạch chiến dịch giảm lãng phí thực phẩm · Bẫy đổi ý',
      durationMinutes: 10,
      instructionsVi:
        'Nghe cuộc họp giữa hai nhân viên siêu thị thảo luận cách giảm thực phẩm thừa và chú ý các phương án bị loại trừ.',
      instructionsEn:
        'Listen to two supermarket planners discussing food-waste reduction strategies and answer 5 questions.',
      listeningContextVi: 'Cuộc họp phòng Kế hoạch chuỗi siêu thị Midori',
      listeningScript: [
        {
          speaker: '鈴木 (Suzuki)',
          voiceRole: 'female',
          text: '今月から始める食品ロス削減の取り組みについてですが、閉店前の割引タイムを今より一時間早める案はどうでしょうか。',
        },
        {
          speaker: '高橋 (Takahashi)',
          voiceRole: 'male',
          text: 'たしかに売れ残りは減りそうですが、早くから割引を始めると、定価で買ってくれるお客さんが減って利益が落ちる恐れがありますよね。',
        },
        {
          speaker: '鈴木 (Suzuki)',
          voiceRole: 'female',
          text: 'なるほど。では、消費期限が近い商品を買ってくれた方に、次回の買い物で使えるポイントを二倍つけるのはどうですか。',
        },
        {
          speaker: '高橋 (Takahashi)',
          voiceRole: 'male',
          text: 'それなら大幅な値下げをせずに済みますし、リピーターも増えそうですね！あと、売場の手前に期限の近い商品を並べる「てまえどり」のポスターも貼りましょう。',
        },
        {
          speaker: '鈴木 (Suzuki)',
          voiceRole: 'female',
          text: '賛成です。ただ、ポスターだけでは気づかない人も多いので、店内アナウンスも一時間に一回流すことにしませんか。',
        },
        {
          speaker: '高橋 (Takahashi)',
          voiceRole: 'male',
          text: 'いいですね。まずは今週末から三店舗で試験的に実施して、来月末に廃棄量のデータを比較しましょう。',
        },
      ],
      questions: [
        {
          id: 'jn2-l-1',
          number: 1,
          type: 'multiple_choice',
          prompt: '高橋さんは どうして「割引タイムを 一時間 早める案」に 反対しましたか。',
          options: [
            '店員の 残業が 増えるから',
            '定価で 買う 客が 減って 利益が 下がる 恐れが あるから',
            'お客さんが 店に 並びすぎるから',
            'システム変更に 費用が かかりすぎるから',
          ],
          correctAnswer: '定価で 買う 客が 減って 利益が 下がる 恐れが あるから',
          explanationVi: 'Takahashi lo ngại giảm giá sớm quá sẽ khiến khách mua nguyên giá giảm, kéo lợi nhuận xuống.',
          explanationEn: 'Fewer customers would buy at full price, risking lower profits.',
          evidenceQuote: '定価で買ってくれるお客さんが減って利益が落ちる恐れがありますよね。',
        },
        {
          id: 'jn2-l-2',
          number: 2,
          type: 'multiple_choice',
          prompt: '二人が 採用する ことに した ポイント施策は どれですか。',
          options: [
            '全品 20% 割引',
            '消費期限が 近い 商品を 買うと 次回使える ポイント 2倍',
            'マイバッグ持参で ポイント 3倍',
            '夜 8時以降の 買い物で 無料クーポン',
          ],
          correctAnswer: '消費期限が 近い 商品を 買うと 次回使える ポイント 2倍',
          explanationVi: 'Tặng gấp đôi điểm thưởng dùng cho lần mua sau khi mua hàng cận date — vừa không phải hạ giá sâu vừa giữ chân khách quay lại.',
          explanationEn: 'Double points for future shopping when purchasing items close to expiry.',
          evidenceQuote: '消費期限が近い商品を買ってくれた方に、次回の買い物で使えるポイントを二倍つける',
        },
        {
          id: 'jn2-l-3',
          number: 3,
          type: 'multiple_choice',
          prompt: 'ポスター以外に、お客さんに 気づいてもらう ため 何を しますか。',
          options: [
            'SNSに 毎日 動画を 上げる',
            '一時間に 一回、店内アナウンスを 流す',
            'レジで チラシを 配る',
            'アプリで 通知を 送る',
          ],
          correctAnswer: '一時間に 一回、店内アナウンスを 流す',
          explanationVi: 'Suzuki đề xuất phát loa thông báo trong siêu thị 1 lần mỗi giờ (「店内アナウンスも一時間に一回流す」).',
          explanationEn: 'Play an in-store announcement once every hour.',
          evidenceQuote: '店内アナウンスも一時間に一回流すことにしませんか。',
        },
        {
          id: 'jn2-l-4',
          number: 4,
          type: 'multiple_choice',
          prompt: 'この 取り組みは まず どのように 始めますか。',
          options: [
            '全店舗で あすから 実施する',
            '今週末から 3店舗で 試験的に 実施する',
            '来月から 本店だけで 実施する',
            '年末の 1週間だけ 実施する',
          ],
          correctAnswer: '今週末から 3店舗で 試験的に 実施する',
          explanationVi: 'Takahashi chốt: thử nghiệm tại 3 chi nhánh từ cuối tuần này và so sánh dữ liệu rác thải cuối tháng sau.',
          explanationEn: 'Pilot it at 3 stores starting this weekend.',
          evidenceQuote: 'まずは今週末から三店舗で試験的に実施して',
        },
        {
          id: 'jn2-l-5',
          number: 5,
          type: 'true_false_ng',
          prompt: '「てまえどり」とは、棚の 奥に ある 新しい 商品を 選ぶ 行動を 指す。',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          explanationVi: 'Sai (FALSE) — 「手前に期限の近い商品を並べる『てまえどり』」 nghĩa là lấy sản phẩm xếp ngay phía trước (gần hạn hơn) chứ không lục lấy đồ phía sau.',
          explanationEn: 'FALSE — Temaedori means picking items from the front of the shelf, not the back.',
          evidenceQuote: '売場の手前に期限の近い商品を並べる「てまえどり」',
        },
      ],
    },
    reading: {
      id: 'jlpt-n2-reading',
      skill: 'reading',
      title: '読解 (Dokkai) N2 — 失敗を許容する組織文化 (Văn hóa tổ chức cho phép sai sót)',
      subtitle: 'Đọc hiểu lập luận N2 · Ngữ pháp ～とは限らない・～にほかならない・～つつ',
      durationMinutes: 16,
      instructionsVi:
        'Đọc bài luận quản trị trình độ JLPT N2 về "An toàn tâm lý" (心理的安全性) trong tổ chức và trả lời 5 câu hỏi.',
      instructionsEn:
        'Read the JLPT N2 essay on psychological safety in organizations and answer 5 questions.',
      readingPassage: {
        title: '「失敗を隠さない職場」がイノベーションを生む',
        subtitle: 'Bài đọc phân tích trình độ JLPT N2 (CEFR B2)',
        paragraphs: [
          {
            label: 'A',
            text: 'ミスをゼロにすることを目指す職場は、一見すると優秀な組織のように思える。しかし、わずかな失敗さえ厳しく責められる環境では、社員は新しい挑戦を避け、問題が起きても報告を先延ばしにしがちだ。',
          },
          {
            label: 'B',
            text: '近年注目されている「心理的安全性」とは、誰が疑問や失敗を口にしても非難されないという安心感が共有されている状態を指す。誤解されやすいが、それは決して「ぬるま湯」のような甘い職場を意味するわけではない。',
          },
          {
            label: 'C',
            text: 'むしろ、高い目標を掲げつつ、そこへ向かう過程での想定外のエラーを「個人の能力不足」ではなく「仕組みを改善するヒント」と捉え直す姿勢こそが重要なのである。',
          },
          {
            label: 'D',
            text: '実際、小さな失敗を早い段階で共有できるチームほど、深刻な事故を未然に防げるだけでなく、従来の枠にとらわれない独創的なアイデアが生まれやすいことが多くの調査で示されている。',
          },
        ],
      },
      questions: [
        {
          id: 'jn2-r-1',
          number: 1,
          type: 'multiple_choice',
          prompt: '失敗を厳しく責める職場では、どのような問題が起きやすいと筆者は述べているか。',
          options: [
            '社員の労働時間が極端に短くなる',
            '挑戦を避けたり、問題の報告を遅らせたりするようになる',
            'チーム内の競争がなくなる',
            '商品の品質が自動的に向上する',
          ],
          correctAnswer: '挑戦を避けたり、問題の報告を遅らせたりするようになる',
          explanationVi: 'Đoạn A: nhân viên tránh thử thách mới và có xu hướng trì hoãn báo cáo sự cố (報告を先延ばしにしがちだ).',
          explanationEn: 'Employees avoid new challenges and delay reporting problems.',
          evidenceQuote: '社員は新しい挑戦を避け、問題が起きても報告を先延ばしにしがちだ。',
        },
        {
          id: 'jn2-r-2',
          number: 2,
          type: 'true_false_ng',
          prompt: '筆者によると、「心理的安全性」が高い職場とは、目標を低く設定して甘く管理する職場のことである。',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          explanationVi: 'Sai (FALSE) — Đoạn B & C phủ định rõ: không phải môi trường dễ dãi (「甘い職場を意味するわけではない」), mà vẫn đặt mục tiêu cao.',
          explanationEn: 'FALSE — Paragraph B explicitly clarifies it does NOT mean a lenient, low-standard workplace.',
          evidenceQuote: 'それは決して「ぬるま湯」のような甘い職場を意味するわけではない。',
        },
        {
          id: 'jn2-r-3',
          number: 3,
          type: 'multiple_choice',
          prompt: '筆者は、目標へ向かう途中のエラーをどのように捉えるべきだと主張しているか。',
          options: [
            '個人の責任として厳罰を与えるべきだ',
            '仕組みを改善するためのヒントとして捉え直すべきだ',
            '外部には絶対に公表すべきではない',
            'すぐにプロジェクトを中止する合図と見るべきだ',
          ],
          correctAnswer: '仕組みを改善するためのヒントとして捉え直すべきだ',
          explanationVi: 'Đoạn C: xem lỗi ngoài dự kiến là gợi ý để cải thiện hệ thống/quy trình (「仕組みを改善するヒント」).',
          explanationEn: 'Treat unexpected errors as clues to improve the system rather than personal incompetence.',
          evidenceQuote: '「仕組みを改善するヒント」と捉え直す姿勢こそが重要なのである。',
        },
        {
          id: 'jn2-r-4',
          number: 4,
          type: 'multiple_choice',
          prompt: '小さな失敗を早期に共有できるチームの利点として挙げられていないものはどれか。',
          options: [
            '深刻な事故を未然に防げる',
            '独創的なアイデアが生まれやすい',
            '採用コストが半分になる',
            '従来の枠にとらわれにくい',
          ],
          correctAnswer: '採用コストが半分になる',
          explanationVi: 'Đoạn D nhắc phòng ngừa sự cố nghiêm trọng và nảy sinh ý tưởng sáng tạo vượt khuôn khổ, KHÔNG nhắc chuyện giảm một nửa chi phí tuyển dụng.',
          explanationEn: 'Halving recruitment costs is not mentioned in Paragraph D.',
        },
        {
          id: 'jn2-r-5',
          number: 5,
          type: 'multiple_choice',
          prompt: 'この文章の最も適切な主張はどれか。',
          options: [
            'ミスを完全に許さない厳しい管理が最も効果的だ',
            '失敗を安心して共有し改善に生かす文化が、安全性と革新の両方を高める',
            '社員に高い目標を課すべきではない',
            'エラー報告は書面ではなく口頭で行うべきだ',
          ],
          correctAnswer: '失敗を安心して共有し改善に生かす文化が、安全性と革新の両方を高める',
          explanationVi: 'Toàn bài nhấn mạnh văn hóa an tâm chia sẻ lỗi sai để cải thiện quy trình giúp vừa ngăn tai nạn vừa thúc đẩy đổi mới.',
          explanationEn: 'A culture that shares mistakes openly to improve processes boosts both safety and innovation.',
        },
      ],
    },
    writing: {
      id: 'jlpt-n2-writing',
      skill: 'writing',
      title: '小論文 (Shouronbun) N2 — AI時代の外国語学習の意義',
      subtitle: 'Viết tiểu luận N2 (tối thiểu 320 ký tự)',
      durationMinutes: 30,
      instructionsVi:
        'Viết bài tiểu luận tiếng Nhật (tối thiểu 320 ký tự) trình bày quan điểm về giá trị của việc học ngoại ngữ trong kỷ nguyên máy dịch AI.',
      instructionsEn:
        'Write a JLPT N2 essay (min 320 characters) on the value of learning foreign languages in the era of AI translators.',
      writingTasks: [
        {
          id: 'jn2-w-1',
          taskNumber: 2,
          title: '小論文: 翻訳AIが進化しても外国語を学ぶ意味はあるか',
          prompt:
            '高精度な翻訳AIが普及する中、「わざわざ時間とお金をかけて外国語を学ぶ必要はない」という意見もあります。あなたはこの意見に賛成ですか、反対ですか。具体的な理由を挙げて320字以上で論じてください。',
          instructionVi:
            'Sử dụng văn phong học thuật lịch sự (です・ます hoặc だ・である thống nhất), vận dụng ngữ pháp N2 như ～にもかかわらず, ～にとどまらず, ～からこそ.',
          minWords: 320,
          lengthUnit: 'chars',
          suggestedMinutes: 30,
          outlineHintsVi: [
            'Đặt vấn đề + khẳng định lập trường: Dù AI dịch rất tiện, việc tự học ngoại ngữ vẫn cực kỳ có ý nghĩa.',
            'Lý do 1: Giao tiếp thật không chỉ là đổi nghĩa từ mà còn là sắc thái, văn hóa và xây dựng lòng tin trực tiếp.',
            'Lý do 2: Học ngôn ngữ mới mở rộng tư duy đa chiều và giúp kiểm chứng khi AI dịch sai ngữ cảnh.',
            'Kết luận: AI là công cụ hỗ trợ, không thể thay thế năng lực ngôn ngữ của con người.',
          ],
          modelAnswer:
            '翻訳AIの精度が飛躍的に向上した今日、外国語を学ぶ必要性を疑問視する声もある。しかし、私はAIがどれほど進化しても、自らの言葉で外国語を習得する意義は決して失われないと考える。\n\n第一に、言語は単なる情報伝達の道具にとどまらず、相手との信頼関係を築く架け橋だからである。ビジネス交渉や日常の対話において、翻訳機を介さずに相手の言葉を直接理解し、微妙なニュアンスや敬意を込めて返答できるからこそ、深い共感が生まれる。\n\n第二に、外国語を学ぶことは異なる価値観や論理構造に触れ、視野を広げる貴重な機会となる。さらに、専門分野ではAIが文脈を取り違える恐れもあるため、最終的な判断を行う人間の語学力は不可欠だ。\n\n以上の理由から、翻訳AIはあくまで学習や実務を支える補助ツールとして活用すべきであり、外国語を学び続ける価値は今後も揺るがないと言える。',
          keyVocabulary: [
            '飛躍的に向上する (cải thiện vượt bậc)',
            '～にとどまらず (không chỉ dừng lại ở)',
            '～からこそ (chính vì thế mà)',
            '文脈を取り違える (hiểu nhầm ngữ cảnh)',
            '不可欠だ (không thể thiếu)',
          ],
        },
      ],
    },
    speaking: {
      id: 'jlpt-n2-speaking',
      skill: 'speaking',
      title: '面接・議論 N2 — 日本で働くうえで大切にしたいこと',
      subtitle: 'Phỏng vấn & trình bày quan điểm chuyên nghiệp N2',
      durationMinutes: 10,
      instructionsVi:
        'Luyện trả lời câu hỏi phỏng vấn/thảo luận bằng tiếng Nhật lịch sự (Keigo cơ bản & lập luận chặt chẽ).',
      instructionsEn:
        'Practice professional Japanese interview & discussion responses at N2 level.',
      speakingPrompts: [
        {
          id: 'jn2-s-1',
          part: 3,
          title: 'Phỏng vấn & Thảo luận N2 — Giao tiếp đa văn hóa trong công việc',
          question:
            '異なる文化を持つ人たちと 一緒に 働くとき、最も 大切な ことは 何だと 思いますか。具体的な 例を 挙げて 話して ください。',
          speakSeconds: 90,
          tipsVi: 'Nêu 1 nguyên tắc cốt lõi (ví dụ: 相手の背景を尊重し、言葉で丁寧に確認する) rồi kể 1 tình huống cụ thể.',
          modelAnswer:
            '異なる文化を持つ仲間と働くうえで最も大切なのは、「当たり前」を前提にせず、丁寧に言葉で確認し合う姿勢だと思います。たとえば、日本では空気を読んで察することが重視されがちですが、海外出身のメンバーには明確な期限や目的を言語化して伝えたほうが誤解を防げます。私自身、大学のグループワークで役割分担を文書にまとめて共有したところ、全員が安心して力を発揮できるようになりました。違いを障壁ではなく強みとして生かすことが重要だと考えています。',
          usefulPhrases: [
            '～を前提にせず (không mặc định rằng)',
            '言語化して伝える (diễn đạt rõ bằng lời)',
            '違いを強みとして生かす (biến khác biệt thành điểm mạnh)',
          ],
        },
      ],
    },
  },

  // ================= JLPT N1 =================
  {
    level: 'jlpt_n1',
    code: 'JLPT N1',
    cefr: 'C1',
    topic: 'Triết lý thẩm mỹ, Khoa học xã hội & Tư duy phản biện',
    fullTitleVi: 'Đề thi thử JLPT N1 Full 4 kỹ năng (Cao cấp)',
    fullTitleEn: 'JLPT N1 Full 4-Skill Mock Test (Advanced)',
    fullDescVi:
      'Thử thách cao nhất của tiếng Nhật (JLPT N1): nghe diễn thuyết học thuật, đọc phê bình tinh tế, viết luận chuyên sâu và biện luận trình độ C1.',
    fullDescEn:
      'Advanced JLPT N1 mock test featuring academic lecture listening, nuanced critical reading, essay writing, and C1 speaking.',
    listening: {
      id: 'jlpt-n1-listening',
      skill: 'listening',
      title: '聴解 (Choukai) N1 — 都市の「余白」と創造性 (Khoảng trống đô thị & sáng tạo)',
      subtitle: 'Diễn thuyết kiến trúc học thuật · Nắm bắt hàm ý & lập trường tác giả',
      durationMinutes: 12,
      instructionsVi:
        'Nghe bài diễn thuyết của kiến trúc sư về khái niệm 「余白 (yohaku — khoảng trống)」 trong quy hoạch đô thị, sau đó trả lời 5 câu hỏi N1.',
      instructionsEn:
        'Listen to an architect’s lecture on "yohaku" (open/unprogrammed space) in urban design, then answer 5 N1 questions.',
      listeningContextVi: 'Hội thảo Kiến trúc & Đô thị học — Diễn giả khách mời',
      listeningScript: [
        {
          speaker: '講師 (Diễn giả)',
          voiceRole: 'male',
          text: '現代の都市開発では、土地の効率性を極限まで高めることが善とされ、あらゆる空間に明確な用途が割り当てられがちです。',
        },
        {
          speaker: '講師 (Diễn giả)',
          voiceRole: 'male',
          text: '商業施設なら消費を促す動線が緻密に計算され、公園でさえ「ボール遊び禁止」「飲食制限」といった細かな規約で覆われています。',
        },
        {
          speaker: '講師 (Diễn giả)',
          voiceRole: 'male',
          text: 'しかし、あらかじめ設計者が使い方を規定しきってしまった空間からは、市民の自発的な工夫や予期せぬ出会いは生まれにくいのです。',
        },
        {
          speaker: '講師 (Diễn giả)',
          voiceRole: 'male',
          text: '私が提唱したいのは、あえて用途を限定しない「余白」を都市に組み込む視点です。広場の一角に可動式のベンチだけを置き、昼は読書、夕方は路上演奏、週末は小さな市場へと姿を変えられるようにするのです。',
        },
        {
          speaker: '講師 (Diễn giả)',
          voiceRole: 'male',
          text: '一見すると無駄に映る余白こそが、住民が街を「与えられた背景」ではなく「自ら書き換えられる舞台」として愛着を持つ契機になるのではないでしょうか。',
        },
      ],
      questions: [
        {
          id: 'jn1-l-1',
          number: 1,
          type: 'multiple_choice',
          prompt: '講師は、現代の都市空間のどのような傾向を問題視しているか。',
          options: [
            '商業施設の数が不足していること',
            '空間の用途や規則を細かく決めすぎて、自発性が生まれにくいこと',
            '公園の維持管理費が高騰していること',
            '建築家の意見が住民投票で無視されていること',
          ],
          correctAnswer: '空間の用途や規則を細かく決めすぎて、自発性が生まれにくいこと',
          explanationVi: 'Diễn giả phê phán việc áp đặt quá chặt công năng và quy định cấm đoán khiến sự sáng tạo tự phát và những cuộc gặp gỡ bất ngờ khó nảy sinh.',
          explanationEn: 'Over-prescribing uses and rules stifles spontaneous creativity and serendipitous encounters.',
          evidenceQuote: 'あらかじめ設計者が使い方を規定しきってしまった空間からは、市民の自発的な工夫や予期せぬ出会いは生まれにくいのです。',
        },
        {
          id: 'jn1-l-2',
          number: 2,
          type: 'multiple_choice',
          prompt: '講師が挙げた「余白」を生かす具体例はどれか。',
          options: [
            '広場に大型の固定スクリーンを設置する',
            '可動式のベンチだけを置き、時間帯によって多様な使い方を許す',
            '公園の周囲を高い塀で囲み静寂を守る',
            'すべての広場を駐車場に転用する',
          ],
          correctAnswer: '可動式のベンチだけを置き、時間帯によって多様な使い方を許す',
          explanationVi: 'Chỉ đặt ghế băng di động (可動式のベンチ) để không gian biến hóa theo khung giờ: đọc sách, biểu diễn đường phố, chợ phiên.',
          explanationEn: 'Place movable benches so the space shifts from reading to street music and weekend markets.',
          evidenceQuote: '広場の一角に可動式のベンチだけを置き、昼は読書、夕方は路上演奏、週末は小さな市場へと姿を変えられるようにする',
        },
        {
          id: 'jn1-l-3',
          number: 3,
          type: 'multiple_choice',
          prompt: '講師は、余白によって住民の街に対する意識がどう変わると述べているか。',
          options: [
            '街への関心が薄れ、郊外へ移住するようになる',
            '「与えられた背景」から「自ら書き換えられる舞台」として愛着を持つようになる',
            '土地の資産価値だけを気にするようになる',
            '行政への苦情が増加する',
          ],
          correctAnswer: '「与えられた背景」から「自ら書き換えられる舞台」として愛着を持つようになる',
          explanationVi: 'Câu kết: cư dân không còn xem thành phố là bối cảnh thụ động mà là sân khấu có thể tự mình kiến tạo và gắn bó.',
          explanationEn: 'Residents come to love the city as a stage they can actively shape, not a passive backdrop.',
          evidenceQuote: '「与えられた背景」ではなく「自ら書き換えられる舞台」として愛着を持つ契機になる',
        },
        {
          id: 'jn1-l-4',
          number: 4,
          type: 'true_false_ng',
          prompt: '講師は、効率性を追求する現代の都市計画には何の利点もないと断言している。',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          explanationVi: 'Diễn giả chỉ cảnh báo việc đẩy hiệu suất lên cực đoan và thiếu khoảng trống, KHÔNG hề khẳng định cực đoan rằng quy hoạch hiện đại hoàn toàn vô ích.',
          explanationEn: 'FALSE — He critiques extreme over-programming rather than claiming modern planning has zero merit.',
        },
        {
          id: 'jn1-l-5',
          number: 5,
          type: 'multiple_choice',
          prompt: 'この講演のテーマとして最もふさわしいものはどれか。',
          options: [
            '商業施設の売上を伸ばす動線設計',
            '用途を限定しない空間が都市の創造性と愛着を育む可能性',
            '公園の騒音トラブルを減らす法的規制',
            '歴史的建築物の保存費用を削減する方法',
          ],
          correctAnswer: '用途を限定しない空間が都市の創造性と愛着を育む可能性',
          explanationVi: 'Trọng tâm toàn bài là tiềm năng của không gian "余白" không bị đóng khung công năng trong việc nuôi dưỡng sự sáng tạo và tình yêu đô thị.',
          explanationEn: 'How unprogrammed urban spaces foster civic creativity and attachment.',
        },
      ],
    },
    reading: {
      id: 'jlpt-n1-reading',
      skill: 'reading',
      title: '読解 (Dokkai) N1 — 情報の即時性と「熟考」の復権',
      subtitle: 'Đọc hiểu phê bình cao cấp N1 · Hàm ý sâu & lập luận đối chiếu',
      durationMinutes: 20,
      instructionsVi:
        'Đọc bài tiểu luận phê bình trình độ JLPT N1 về tốc độ thông tin và năng lực suy ngẫm chậm (熟考), sau đó trả lời 5 câu hỏi.',
      instructionsEn:
        'Read the JLPT N1 critical essay on instant information vs. slow deliberation and answer 5 questions.',
      readingPassage: {
        title: '「即答」を迫られる時代に、あえて立ち止まる力',
        subtitle: 'Bài đọc phê bình cao cấp JLPT N1 (CEFR C1)',
        paragraphs: [
          {
            label: 'A',
            text: 'デジタル空間では、反応の速さそのものが知性や誠意の証であるかのように錯覚されがちである。ニュースが報じられて数分後には、賛否を断定するコメントが溢れ、沈黙や保留は「無関心」あるいは「判断力の欠如」とみなされかねない。',
          },
          {
            label: 'B',
            text: 'だが、複雑な社会問題において、性急な白黒の決着ほど危ういものはない。限られた断片的情報だけで立場を固めてしまえば、その後に矛盾する証拠が現れても、人は自説を守るために都合のよい事実ばかりを拾い集める傾向があるからだ。',
          },
          {
            label: 'C',
            text: '本来、熟考とは単なる優柔不断とは一線を画す能動的な営みである。「現時点では結論を急がない」と意識的に留保する態度があって初めて、多様な視点を行き来しながら問いの前提そのものを疑う余地が生まれる。',
          },
          {
            label: 'D',
            text: '速度が価値基準を独占しつつある今だからこそ、即座に評価を下さない勇気と、曖昧さに耐える知的な持久力が、成熟した議論を支える土台として再評価されるべきである。',
          },
        ],
      },
      questions: [
        {
          id: 'jn1-r-1',
          number: 1,
          type: 'multiple_choice',
          prompt: '筆者は、デジタル空間における「反応の速さ」についてどのように見ているか。',
          options: [
            '常に高い知性と誠実さを示す信頼できる指標だ',
            '知性や誠意の証だと誤認されやすく、保留が不当に低く見られがちだ',
            '高齢者には理解できない新しいマナーだ',
            '法的規制によって制限されるべきだ',
          ],
          correctAnswer: '知性や誠意の証だと誤認されやすく、保留が不当に低く見られがちだ',
          explanationVi: 'Đoạn A dùng 「錯覚されがち」 (dễ bị ảo tưởng/ngộ nhận) và cảnh báo sự im lặng hay bảo lưu dễ bị gắn mác thờ ơ/thiếu phán đoán.',
          explanationEn: 'Speed is mistakenly equated with intelligence/sincerity, while withholding judgment is unfairly stigmatized.',
          evidenceQuote: '反応の速さそのものが知性や誠意の証であるかのように錯覚されがちである。',
        },
        {
          id: 'jn1-r-2',
          number: 2,
          type: 'multiple_choice',
          prompt: '段Bによると、断片的な情報で性急に立場を固めると何が起きやすいか。',
          options: [
            '議論がすぐに解決し、全員が納得する',
            '矛盾する証拠が出ても、自説に都合のよい事実だけを選びがちになる',
            '最新のニュースを読む習慣が失われる',
            '他人の意見にすぐ流されるようになる',
          ],
          correctAnswer: '矛盾する証拠が出ても、自説に都合のよい事実だけを選びがちになる',
          explanationVi: 'Đoạn B mô tả thiên kiến xác nhận: cố thủ quan điểm bằng cách chỉ nhặt những dữ kiện có lợi cho lập luận sẵn có.',
          explanationEn: 'People cherry-pick convenient facts to defend their initial stance even when counter-evidence emerges.',
          evidenceQuote: '自説を守るために都合のよい事実ばかりを拾い集める傾向があるからだ。',
        },
        {
          id: 'jn1-r-3',
          number: 3,
          type: 'multiple_choice',
          prompt: '筆者が考える「熟考」の本質として最も適切なものはどれか。',
          options: [
            '責任を逃れるために結論を避け続ける優柔不断さ',
            '意識的に判断を留保し、多角的に問いの前提を吟味する能動的な営み',
            '専門家の結論をそのまま暗記する作業',
            '感情を完全に排除して数値だけで計算すること',
          ],
          correctAnswer: '意識的に判断を留保し、多角的に問いの前提を吟味する能動的な営み',
          explanationVi: 'Đoạn C phân biệt rạch ròi (一線を画す) giữa suy ngẫm chủ động và sự do dự thiếu quyết đoán.',
          explanationEn: 'An active practice of intentionally reserving judgment to examine underlying premises from multiple angles.',
          evidenceQuote: '熟考とは単なる優柔不断とは一線を画す能動的な営みである。',
        },
        {
          id: 'jn1-r-4',
          number: 4,
          type: 'true_false_ng',
          prompt: '筆者は、成熟した議論のためには曖昧な状態に耐える力も必要だと主張している。',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'TRUE',
          explanationVi: 'Đúng (TRUE) — Đoạn D: 「曖昧さに耐える知的な持久力が、成熟した議論を支える土台として再評価されるべきである」.',
          explanationEn: 'TRUE — Paragraph D highlights intellectual stamina to tolerate ambiguity as a foundation for mature debate.',
          evidenceQuote: '曖昧さに耐える知的な持久力が、成熟した議論を支える土台として再評価されるべきである。',
        },
        {
          id: 'jn1-r-5',
          number: 5,
          type: 'multiple_choice',
          prompt: '「一線を画す」（段落C）の意味として最も近いものはどれか。',
          options: [
            '密接に結びついている',
            'はっきり区別される・明確に異なる',
            '同じ方向に並んでいる',
            '一時的に中断する',
          ],
          correctAnswer: 'はっきり区別される・明確に異なる',
          explanationVi: 'Thành ngữ N1 「一線を画す」 (いっせんをかくす) nghĩa là vạch ranh giới rõ ràng / khác biệt hoàn toàn.',
          explanationEn: 'Issen o kakusu means to draw a sharp distinction / be fundamentally different from.',
          evidenceQuote: '熟考とは単なる優柔不断とは一線を画す能動的な営みである。',
        },
      ],
    },
    writing: {
      id: 'jlpt-n1-writing',
      skill: 'writing',
      title: '小論文 (Shouronbun) N1 — 効率主義社会と「無駄」の価値',
      subtitle: 'Viết luận học thuật cao cấp N1 (tối thiểu 400 ký tự)',
      durationMinutes: 35,
      instructionsVi:
        'Viết bài tiểu luận trình độ JLPT N1 (tối thiểu 400 ký tự) phân tích giá trị của những trải nghiệm tưởng chừng "vô ích/dư thừa" trong xã hội đề cao hiệu suất.',
      instructionsEn:
        'Write a JLPT N1 academic essay (min 400 characters) analyzing the value of seemingly unproductive experiences in an efficiency-driven society.',
      writingTasks: [
        {
          id: 'jn1-w-1',
          taskNumber: 2,
          title: '小論文: タイムパフォーマンス重視の時代に「寄り道」は必要か',
          prompt:
            '動画を倍速で視聴するなど、時間対効果（タイパ）を重視する風潮が強まっています。効率を追求することの功罪を踏まえ、一見「無駄」に見える寄り道や試行錯誤の意義について400字以上で論じてください。',
          instructionVi:
            'Triển khai chặt chẽ theo 4 đoạn: Đặt vấn đề -> Mặt tích cực của hiệu suất -> Hạn chế & giá trị sâu xa của trải nghiệm "đi đường vòng" -> Kết luận sắc bén.',
          minWords: 400,
          lengthUnit: 'chars',
          suggestedMinutes: 35,
          outlineHintsVi: [
            'Đặt vấn đề: Văn hóa "taipa" (time-performance) phổ biến ở giới trẻ và công sở.',
            'Công nhận mặt hợp lý: Tiết kiệm thời gian trong tác vụ lặp lại, tiếp cận lượng thông tin lớn.',
            'Phản biện sâu: Cắt bỏ hoàn toàn thử-sai và "đường vòng" sẽ làm mất trực giác sáng tạo và chiều sâu cảm xúc.',
            'Kết luận: Cần phân biệt giữa việc tối ưu công việc hành chính và việc dành không gian chậm rãi cho tư duy, nghệ thuật, mối quan hệ.',
          ],
          modelAnswer:
            '近年、動画の倍速視聴や要約サービスの活用に象徴されるように、費やした時間に対する成果を最大化する「タイムパフォーマンス」志向が社会全体に浸透しつつある。膨大な情報が飛び交う現代において、定型的な作業や情報収集を効率化する姿勢自体はきわめて合理的であり、多忙な生活にゆとりをもたらす側面を否定することはできない。\n\nしかしながら、あらゆる営みを短期的な損得や効率の物差しだけで測ろうとすれば、私たちは思考の奥行きと創造性の源泉を失いかねない。科学史上の画期的な発見や心に残る芸術作品の多くは、明確な目標から外れた「寄り道」や、一見すると無意味な試行錯誤の蓄積から生まれてきた。答えに最短距離で到達することばかりを優先すれば、予期せぬ違和感に立ち止まり、問いそのものを再構築する契機が失われてしまうのである。\n\nしたがって重要なのは、効率化を全面的に肯定あるいは否定することではなく、その適用範囲を見極める知恵である。事務的な手続きでは徹底して効率を追求する一方、読書や対話、創作といった人間の内面を耕す領域においては、あえて遠回りを楽しむ余裕を守り抜くことこそ、成熟した社会の条件と言えるだろう。',
          keyVocabulary: [
            '浸透しつつある (đang dần thấm sâu)',
            '～を否定することはできない (không thể phủ nhận)',
            '思考の奥行き (chiều sâu tư duy)',
            '適用範囲を見極める (xác định đúng phạm vi áp dụng)',
            '守り抜く (bảo vệ đến cùng)',
          ],
        },
      ],
    },
    speaking: {
      id: 'jlpt-n1-speaking',
      skill: 'speaking',
      title: '議論 (Giron) N1 — 技術革新と人間の役割',
      subtitle: 'Biện luận học thuật & sắc thái tinh tế C1',
      durationMinutes: 12,
      instructionsVi:
        'Biện luận chuyên sâu bằng tiếng Nhật trình độ N1, kết hợp dẫn chứng và góc nhìn phản biện cân bằng.',
      instructionsEn:
        'Deliver a nuanced C1-level Japanese argument with balanced counterpoints.',
      speakingPrompts: [
        {
          id: 'jn1-s-1',
          part: 3,
          title: 'Biện luận N1 — Tối ưu hóa bằng thuật toán có làm thu hẹp thế giới quan?',
          question:
            'SNSや動画サイトのおすすめアルゴリズムは、私たちの生活を便利にする一方で、視野を狭めるのではないかという指摘があります。あなたはどう考えますか。',
          speakSeconds: 105,
          tipsVi: 'Dùng từ vựng học thuật (フィルターバブル, 利便性, 主体的に選び取る) và giữ mạch diễn đạt trôi chảy, tự nhiên.',
          modelAnswer:
            '確かに、個人の好みに最適化されたアルゴリズムは、膨大な情報の中から必要なものを瞬時に見つけ出してくれるという点で非常に有用です。一方で、自分が心地よいと感じる意見ばかりが表示され続ける、いわゆるフィルターバブル現象によって、異なる価値観に触れる機会が意図せず奪われている側面も否めません。ただ、技術そのものを悪者にするのではなく、利用者側が意識的に専門外の書籍を手に取ったり、あえて反対意見の記事を読んだりして、情報の入り口を多様に保つリテラシーを養うことが不可欠だと思います。',
          usefulPhrases: [
            '～という点で非常に有用です',
            '～側面も否めません (không thể phủ nhận khía cạnh...)',
            'リテラシーを養うことが不可欠です',
          ],
        },
      ],
    },
  },
];

function buildJlptExams(): ExamTemplate[] {
  const result: ExamTemplate[] = [];
  for (const b of JLPT_BUNDLES) {
    const baseSlug = b.level.replace('_', '-');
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
        cert: 'jlpt',
        language: 'ja',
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
        cert: 'jlpt',
        language: 'ja',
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
        cert: 'jlpt',
        language: 'ja',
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
        cert: 'jlpt',
        language: 'ja',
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
        cert: 'jlpt',
        language: 'ja',
        mode: 'mini',
        level: b.level,
        bandRange: b.code,
        cefr: b.cefr,
        skills: ['speaking'],
        title: `${b.code} Speaking Mini Test — ${b.speaking.title}`,
        titleVi: `Mini Test Giao tiếp ${b.code} — ${b.speaking.title}`,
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

export const JLPT_EXAMS: ExamTemplate[] = buildJlptExams();
