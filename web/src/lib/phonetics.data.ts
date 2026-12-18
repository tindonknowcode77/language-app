export type EnglishPhonemeCategory =
  | 'consonant_voiceless'
  | 'consonant_voiced'
  | 'vowel_short'
  | 'vowel_long'
  | 'diphthong';

export interface EnglishPhonemeExample {
  word: string;
  ipa: string;
  meaningVi: string;
}

export interface EnglishPhonemeItem {
  symbol: string;
  aliases?: string[];
  category: EnglishPhonemeCategory;
  groupVi: string;
  nameVi: string;
  mouthTipVi: string;
  compareVi: string;
  examples: EnglishPhonemeExample[];
}

export const ENGLISH_IPA_PHONEMES: EnglishPhonemeItem[] = [
  // ==================== 24 PHỤ ÂM (CONSONANTS) ====================
  // --- Phụ âm vô thanh (Voiceless - không rung cổ họng) ---
  {
    symbol: 'p',
    category: 'consonant_voiceless',
    groupVi: 'Âm bật hơi môi',
    nameVi: 'Phụ âm vô thanh /p/',
    mouthTipVi:
      'Mím chặt hai môi lại, nén hơi rồi bật mạnh ra ngoài. Đặt tay trước miệng thấy luồng hơi bật rõ, cổ họng KHÔNG rung.',
    compareVi: 'Bật hơi mạnh hơn chữ "p" tiếng Việt (không đọc thành "b").',
    examples: [
      { word: 'pen', ipa: '/pen/', meaningVi: 'cây bút' },
      { word: 'people', ipa: '/ˈpiː.pəl/', meaningVi: 'con người' },
      { word: 'stop', ipa: '/stɒp/', meaningVi: 'dừng lại' },
    ],
  },
  {
    symbol: 't',
    category: 'consonant_voiceless',
    groupVi: 'Âm bật hơi đầu lưỡi',
    nameVi: 'Phụ âm vô thanh /t/',
    mouthTipVi:
      'Đặt đầu lưỡi chạm phần lợi trên (sau răng cửa), nén hơi rồi bật dứt khoát ra ngoài. Cổ họng KHÔNG rung.',
    compareVi: 'Gần giống "th" nhẹ nhưng bật sắc gọn hơn chữ "t" Việt.',
    examples: [
      { word: 'time', ipa: '/taɪm/', meaningVi: 'thời gian' },
      { word: 'table', ipa: '/ˈteɪ.bəl/', meaningVi: 'cái bàn' },
      { word: 'cat', ipa: '/kæt/', meaningVi: 'con mèo' },
    ],
  },
  {
    symbol: 'k',
    category: 'consonant_voiceless',
    groupVi: 'Âm bật hơi cuống lưỡi',
    nameVi: 'Phụ âm vô thanh /k/',
    mouthTipVi:
      'Nâng phần cuống lưỡi chạm vòm mềm phía sau, nén hơi rồi bật mạnh ra ngoài. Cổ họng KHÔNG rung.',
    compareVi: 'Bật hơi mạnh hơn chữ "c/k" tiếng Việt (nhất là ở cuối từ).',
    examples: [
      { word: 'coffee', ipa: '/ˈkɒf.i/', meaningVi: 'cà phê' },
      { word: 'school', ipa: '/skuːl/', meaningVi: 'trường học' },
      { word: 'book', ipa: '/bʊk/', meaningVi: 'quyển sách' },
    ],
  },
  {
    symbol: 'f',
    category: 'consonant_voiceless',
    groupVi: 'Âm xát răng - môi',
    nameVi: 'Phụ âm vô thanh /f/',
    mouthTipVi:
      'Răng cửa hàm trên chạm nhẹ vào môi dưới, thổi luồng hơi xì đều qua khe hở. Cổ họng KHÔNG rung.',
    compareVi: 'Giống "ph" tiếng Việt nhưng giữ hơi xì dài hơn.',
    examples: [
      { word: 'family', ipa: '/ˈfæm.əl.i/', meaningVi: 'gia đình' },
      { word: 'phone', ipa: '/fəʊn/', meaningVi: 'điện thoại' },
      { word: 'laugh', ipa: '/lɑːf/', meaningVi: 'cười lớn' },
    ],
  },
  {
    symbol: 'θ',
    category: 'consonant_voiceless',
    groupVi: 'Âm xát kẽ răng (th)',
    nameVi: 'Phụ âm vô thanh /θ/ (th thổi)',
    mouthTipVi:
      'Đặt nhẹ đầu lưỡi ra giữa hai hàm răng (hơi thò ra một chút), thổi nhẹ luồng hơi qua khe lưỡi-răng. Cổ họng KHÔNG rung.',
    compareVi: 'Tiếng Việt không có âm này — tránh đọc nhầm thành "th" hay "s".',
    examples: [
      { word: 'think', ipa: '/θɪŋk/', meaningVi: 'suy nghĩ' },
      { word: 'thank', ipa: '/θæŋk/', meaningVi: 'cảm ơn' },
      { word: 'mouth', ipa: '/maʊθ/', meaningVi: 'cái miệng' },
    ],
  },
  {
    symbol: 's',
    category: 'consonant_voiceless',
    groupVi: 'Âm xát lợi',
    nameVi: 'Phụ âm vô thanh /s/',
    mouthTipVi:
      'Hai hàm răng khép hờ, đầu lưỡi gần lợi trên, thổi luồng hơi sắc "xì" ra ngoài. Cổ họng KHÔNG rung.',
    compareVi: 'Giống "x" tiếng Việt, cần bật rõ cả khi nằm cuối từ (số nhiều).',
    examples: [
      { word: 'sun', ipa: '/sʌn/', meaningVi: 'mặt trời' },
      { word: 'city', ipa: '/ˈsɪt.i/', meaningVi: 'thành phố' },
      { word: 'bus', ipa: '/bʌs/', meaningVi: 'xe buýt' },
    ],
  },
  {
    symbol: 'ʃ',
    category: 'consonant_voiceless',
    groupVi: 'Âm xát tròn môi (sh)',
    nameVi: 'Phụ âm vô thanh /ʃ/ (sh)',
    mouthTipVi:
      'Chu tròn môi ra phía trước, nâng mặt lưỡi lên vòm miệng rồi thổi luồng hơi dày như lúc ra hiệu "suỵt!". Cổ họng KHÔNG rung.',
    compareVi: 'Nặng và tròn môi hơn chữ "s" tiếng Việt rất nhiều.',
    examples: [
      { word: 'she', ipa: '/ʃiː/', meaningVi: 'cô ấy' },
      { word: 'shop', ipa: '/ʃɒp/', meaningVi: 'cửa hàng' },
      { word: 'nation', ipa: '/ˈneɪ.ʃən/', meaningVi: 'quốc gia' },
    ],
  },
  {
    symbol: 'tʃ',
    aliases: ['ʧ'],
    category: 'consonant_voiceless',
    groupVi: 'Âm tắc xát tròn môi (ch)',
    nameVi: 'Phụ âm vô thanh /tʃ/ (ch)',
    mouthTipVi:
      'Chu tròn môi như /ʃ/, chạm đầu lưỡi lên lợi trên giống /t/ rồi bật mạnh luồng hơi ra ("ch" nặng có gió). Cổ họng KHÔNG rung.',
    compareVi: 'Nặng, tròn môi và bật hơi mạnh hơn "ch" tiếng Việt.',
    examples: [
      { word: 'chair', ipa: '/tʃeər/', meaningVi: 'cái ghế' },
      { word: 'teacher', ipa: '/ˈtiː.tʃər/', meaningVi: 'giáo viên' },
      { word: 'watch', ipa: '/wɒtʃ/', meaningVi: 'đồng hồ / xem' },
    ],
  },
  {
    symbol: 'h',
    category: 'consonant_voiceless',
    groupVi: 'Âm xát thanh hầu',
    nameVi: 'Phụ âm vô thanh /h/',
    mouthTipVi:
      'Mở miệng tự nhiên theo nguyên âm phía sau, đẩy luồng hơi nhẹ từ cổ họng ra như đang thở nhẹ. Cổ họng KHÔNG rung.',
    compareVi: 'Giống chữ "h" tiếng Việt.',
    examples: [
      { word: 'hello', ipa: '/həˈləʊ/', meaningVi: 'xin chào' },
      { word: 'house', ipa: '/haʊs/', meaningVi: 'ngôi nhà' },
      { word: 'behind', ipa: '/bɪˈhaɪnd/', meaningVi: 'phía sau' },
    ],
  },

  // --- Phụ âm hữu thanh (Voiced - có rung cổ họng) ---
  {
    symbol: 'b',
    category: 'consonant_voiced',
    groupVi: 'Âm bật môi hữu thanh',
    nameVi: 'Phụ âm hữu thanh /b/',
    mouthTipVi:
      'Khẩu hình giống hệt /p/ (mím hai môi), nhưng khi bật ra thì làm RUNG dây thanh quản ở cổ họng, ít gió hơn /p/.',
    compareVi: 'Giống "b" tiếng Việt, chú ý phát âm rõ ở cuối từ như "job".',
    examples: [
      { word: 'book', ipa: '/bʊk/', meaningVi: 'quyển sách' },
      { word: 'baby', ipa: '/ˈbeɪ.bi/', meaningVi: 'em bé' },
      { word: 'job', ipa: '/dʒɒb/', meaningVi: 'công việc' },
    ],
  },
  {
    symbol: 'd',
    category: 'consonant_voiced',
    groupVi: 'Âm bật đầu lưỡi hữu thanh',
    nameVi: 'Phụ âm hữu thanh /d/',
    mouthTipVi:
      'Đặt đầu lưỡi chạm lợi trên giống /t/, bật ra kèm RUNG cổ họng.',
    compareVi: 'Giống "đ" tiếng Việt nhưng nhẹ và thoáng hơn.',
    examples: [
      { word: 'day', ipa: '/deɪ/', meaningVi: 'ban ngày' },
      { word: 'doctor', ipa: '/ˈdɒk.tər/', meaningVi: 'bác sĩ' },
      { word: 'good', ipa: '/ɡʊd/', meaningVi: 'tốt' },
    ],
  },
  {
    symbol: 'ɡ',
    aliases: ['g'],
    category: 'consonant_voiced',
    groupVi: 'Âm bật cuống lưỡi hữu thanh',
    nameVi: 'Phụ âm hữu thanh /ɡ/',
    mouthTipVi:
      'Khẩu hình giống /k/ (cuống lưỡi chạm vòm mềm), bật ra kèm RUNG cổ họng.',
    compareVi: 'Giống "g" tiếng Việt (như trong "gà").',
    examples: [
      { word: 'go', ipa: '/ɡəʊ/', meaningVi: 'đi' },
      { word: 'green', ipa: '/ɡriːn/', meaningVi: 'màu xanh lá' },
      { word: 'bag', ipa: '/bæɡ/', meaningVi: 'cái túi' },
    ],
  },
  {
    symbol: 'v',
    category: 'consonant_voiced',
    groupVi: 'Âm xát răng - môi hữu thanh',
    nameVi: 'Phụ âm hữu thanh /v/',
    mouthTipVi:
      'Răng cửa hàm trên chạm nhẹ môi dưới giống /f/, đẩy hơi qua khe đồng thời làm RUNG cổ họng.',
    compareVi: 'Giống "v" chuẩn giọng Bắc — chạm răng lên môi dưới thật rõ.',
    examples: [
      { word: 'very', ipa: '/ˈver.i/', meaningVi: 'rất' },
      { word: 'voice', ipa: '/vɔɪs/', meaningVi: 'giọng nói' },
      { word: 'love', ipa: '/lʌv/', meaningVi: 'yêu thương' },
    ],
  },
  {
    symbol: 'ð',
    category: 'consonant_voiced',
    groupVi: 'Âm xát kẽ răng hữu thanh (th)',
    nameVi: 'Phụ âm hữu thanh /ð/ (th rung)',
    mouthTipVi:
      'Đặt đầu lưỡi giữa hai hàm răng giống /θ/, nhưng phát âm có RUNG cổ họng (nghe hơi giống chữ "đ/d" mềm có gió).',
    compareVi: 'Xuất hiện cực nhiều trong "the, this, that, they, mother".',
    examples: [
      { word: 'this', ipa: '/ðɪs/', meaningVi: 'cái này' },
      { word: 'mother', ipa: '/ˈmʌð.ər/', meaningVi: 'mẹ' },
      { word: 'breathe', ipa: '/briːð/', meaningVi: 'hít thở' },
    ],
  },
  {
    symbol: 'z',
    category: 'consonant_voiced',
    groupVi: 'Âm xát lợi hữu thanh',
    nameVi: 'Phụ âm hữu thanh /z/',
    mouthTipVi:
      'Khẩu hình giống hệt /s/, nhưng làm RUNG cổ họng tạo tiếng "zz" như tiếng ong bay.',
    compareVi: 'Giống âm "d/gi" kéo dài rung mạnh ở giọng Bắc.',
    examples: [
      { word: 'zoo', ipa: '/zuː/', meaningVi: 'sở thú' },
      { word: 'music', ipa: '/ˈmjuː.zɪk/', meaningVi: 'âm nhạc' },
      { word: 'is', ipa: '/ɪz/', meaningVi: 'là' },
    ],
  },
  {
    symbol: 'ʒ',
    category: 'consonant_voiced',
    groupVi: 'Âm xát tròn môi hữu thanh',
    nameVi: 'Phụ âm hữu thanh /ʒ/',
    mouthTipVi:
      'Chu tròn môi giống /ʃ/, đẩy hơi qua khe giữa lưỡi và vòm miệng kèm RUNG cổ họng (êm và dày).',
    compareVi: 'Gần giống âm "gi/r" nhưng môi chu tròn và rung mạnh.',
    examples: [
      { word: 'vision', ipa: '/ˈvɪʒ.ən/', meaningVi: 'tầm nhìn' },
      { word: 'usually', ipa: '/ˈjuː.ʒu.ə.li/', meaningVi: 'thường xuyên' },
      { word: 'measure', ipa: '/ˈmeʒ.ər/', meaningVi: 'đo lường' },
    ],
  },
  {
    symbol: 'dʒ',
    aliases: ['ʤ'],
    category: 'consonant_voiced',
    groupVi: 'Âm tắc xát tròn môi hữu thanh',
    nameVi: 'Phụ âm hữu thanh /dʒ/',
    mouthTipVi:
      'Khẩu hình giống /tʃ/ (chu tròn môi, đầu lưỡi chạm lợi trên), bật ra kèm RUNG cổ họng.',
    compareVi: 'Là phiên bản rung của /tʃ/ (tránh đọc thành "d" phẳng).',
    examples: [
      { word: 'job', ipa: '/dʒɒb/', meaningVi: 'công việc' },
      { word: 'orange', ipa: '/ˈɒr.ɪndʒ/', meaningVi: 'quả cam' },
      { word: 'language', ipa: '/ˈlæŋ.ɡwɪdʒ/', meaningVi: 'ngôn ngữ' },
    ],
  },
  {
    symbol: 'm',
    category: 'consonant_voiced',
    groupVi: 'Âm mũi hai môi',
    nameVi: 'Phụ âm mũi /m/',
    mouthTipVi:
      'Khép kín hai môi lại, đẩy luồng hơi rung đi qua đường MŨI. Cổ họng rung.',
    compareVi: 'Giống "m" tiếng Việt, nhớ khép môi lại ở cuối từ như "time".',
    examples: [
      { word: 'man', ipa: '/mæn/', meaningVi: 'người đàn ông' },
      { word: 'summer', ipa: '/ˈsʌm.ər/', meaningVi: 'mùa hè' },
      { word: 'home', ipa: '/həʊm/', meaningVi: 'nhà' },
    ],
  },
  {
    symbol: 'n',
    category: 'consonant_voiced',
    groupVi: 'Âm mũi đầu lưỡi',
    nameVi: 'Phụ âm mũi /n/',
    mouthTipVi:
      'Đặt đầu lưỡi chạm lợi trên (chặn hơi đường miệng), đẩy hơi rung ra đường MŨI.',
    compareVi: 'Giống "n" tiếng Việt.',
    examples: [
      { word: 'name', ipa: '/neɪm/', meaningVi: 'tên' },
      { word: 'sunny', ipa: '/ˈsʌn.i/', meaningVi: 'có nắng' },
      { word: 'ten', ipa: '/ten/', meaningVi: 'số mười' },
    ],
  },
  {
    symbol: 'ŋ',
    category: 'consonant_voiced',
    groupVi: 'Âm mũi cuống lưỡi (ng)',
    nameVi: 'Phụ âm mũi /ŋ/ (ng)',
    mouthTipVi:
      'Nâng cuống lưỡi chạm vòm mềm phía sau (như vị trí /ɡ/), đẩy hơi rung thoát qua MŨI. Không bật chữ "g" ở cuối.',
    compareVi: 'Giống âm "ng" cuối trong tiếng Việt (như "sông, hồng").',
    examples: [
      { word: 'sing', ipa: '/sɪŋ/', meaningVi: 'hát' },
      { word: 'English', ipa: '/ˈɪŋ.ɡlɪʃ/', meaningVi: 'tiếng Anh' },
      { word: 'long', ipa: '/lɒŋ/', meaningVi: 'dài' },
    ],
  },
  {
    symbol: 'l',
    category: 'consonant_voiced',
    groupVi: 'Âm bên đầu lưỡi',
    nameVi: 'Phụ âm /l/',
    mouthTipVi:
      'Đầu lưỡi cong lên chạm vào lợi trên sau răng cửa, hơi thoát ra hai bên cạnh lưỡi. Ở cuối từ ("dark L"), cuống lưỡi hơi kéo về sau nghe hơi giống "ồ".',
    compareVi: 'Đầu từ giống "l" Việt; cuối từ (như "call") phải cong lưỡi lên.',
    examples: [
      { word: 'like', ipa: '/laɪk/', meaningVi: 'thích' },
      { word: 'hello', ipa: '/həˈləʊ/', meaningVi: 'xin chào' },
      { word: 'call', ipa: '/kɔːl/', meaningVi: 'gọi điện' },
    ],
  },
  {
    symbol: 'r',
    aliases: ['ɹ'],
    category: 'consonant_voiced',
    groupVi: 'Âm cong lưỡi',
    nameVi: 'Phụ âm /r/',
    mouthTipVi:
      'Hơi chu môi, uốn cong đầu lưỡi về phía sau NHƯNG KHÔNG chạm vào vòm miệng (khác "r" rung của tiếng Việt).',
    compareVi: 'Mềm và tròn hơn "r" Việt — không rung đầu lưỡi.',
    examples: [
      { word: 'red', ipa: '/red/', meaningVi: 'màu đỏ' },
      { word: 'right', ipa: '/raɪt/', meaningVi: 'đúng / bên phải' },
      { word: 'sorry', ipa: '/ˈsɒr.i/', meaningVi: 'xin lỗi' },
    ],
  },
  {
    symbol: 'w',
    category: 'consonant_voiced',
    groupVi: 'Bán nguyên âm tròn môi',
    nameVi: 'Phụ âm /w/',
    mouthTipVi:
      'Chu tròn hai môi lại thật nhỏ như khi nói "u", rồi mở nhanh sang nguyên âm kế tiếp (nghe như "u-ơ").',
    compareVi: 'Giống âm "qu/o" lướt nhanh — đừng đọc thành "v" hay "g".',
    examples: [
      { word: 'water', ipa: '/ˈwɔː.tər/', meaningVi: 'nước' },
      { word: 'work', ipa: '/wɜːk/', meaningVi: 'công việc' },
      { word: 'sweet', ipa: '/swiːt/', meaningVi: 'ngọt ngào' },
    ],
  },
  {
    symbol: 'j',
    category: 'consonant_voiced',
    groupVi: 'Bán nguyên âm mặt lưỡi',
    nameVi: 'Phụ âm /j/ (đọc như y)',
    mouthTipVi:
      'Nâng giữa lưỡi lên gần vòm cứng như khi đọc "i" rồi lướt nhanh sang nguyên âm tiếp theo. CHÚ Ý: ký hiệu /j/ đọc như "y", KHÔNG đọc như "gi/ch"!',
    compareVi: 'Giống chữ "y/d" nhẹ ở miền Nam (yes = yét).',
    examples: [
      { word: 'yes', ipa: '/jes/', meaningVi: 'vâng / có' },
      { word: 'you', ipa: '/juː/', meaningVi: 'bạn' },
      { word: 'music', ipa: '/ˈmjuː.zɪk/', meaningVi: 'âm nhạc' },
    ],
  },

  // ==================== 12 NGUYÊN ÂM ĐƠN (MONOPHTHONGS) ====================
  {
    symbol: 'iː',
    category: 'vowel_long',
    groupVi: 'Nguyên âm dài',
    nameVi: 'Nguyên âm dài /iː/',
    mouthTipVi: 'Căng khóe miệng sang hai bên như đang cười tươi, kéo dài âm "i".',
    compareVi: 'Giống "i" tiếng Việt nhưng căng và kéo dài hơn.',
    examples: [
      { word: 'see', ipa: '/siː/', meaningVi: 'nhìn thấy' },
      { word: 'coffee', ipa: '/ˈkɒf.iː/', meaningVi: 'cà phê' },
      { word: 'speak', ipa: '/spiːk/', meaningVi: 'nói' },
    ],
  },
  {
    symbol: 'ɪ',
    aliases: ['i'],
    category: 'vowel_short',
    groupVi: 'Nguyên âm ngắn',
    nameVi: 'Nguyên âm ngắn /ɪ/',
    mouthTipVi: 'Thả lỏng môi và lưỡi, đọc ngắn gọn dứt khoát giữa âm "i" và "ê".',
    compareVi: 'Ngắn, thả lỏng hơn /iː/ (phân biệt "sit" và "seat").',
    examples: [
      { word: 'sit', ipa: '/sɪt/', meaningVi: 'ngồi' },
      { word: 'big', ipa: '/bɪɡ/', meaningVi: 'to lớn' },
      { word: 'busy', ipa: '/ˈbɪz.i/', meaningVi: 'bận rộn' },
    ],
  },
  {
    symbol: 'uː',
    category: 'vowel_long',
    groupVi: 'Nguyên âm dài',
    nameVi: 'Nguyên âm dài /uː/',
    mouthTipVi: 'Chu tròn môi ra trước, kéo dài âm "u".',
    compareVi: 'Giống "u" tiếng Việt nhưng tròn môi và kéo dài.',
    examples: [
      { word: 'food', ipa: '/fuːd/', meaningVi: 'đồ ăn' },
      { word: 'blue', ipa: '/bluː/', meaningVi: 'màu xanh dương' },
      { word: 'school', ipa: '/skuːl/', meaningVi: 'trường học' },
    ],
  },
  {
    symbol: 'ʊ',
    aliases: ['u'],
    category: 'vowel_short',
    groupVi: 'Nguyên âm ngắn',
    nameVi: 'Nguyên âm ngắn /ʊ/',
    mouthTipVi: 'Thả lỏng môi (không chu chặt), đọc rất ngắn giữa "u" và "ư".',
    compareVi: 'Ngắn và lỏng hơn /uː/ (phân biệt "book" và "food").',
    examples: [
      { word: 'book', ipa: '/bʊk/', meaningVi: 'quyển sách' },
      { word: 'good', ipa: '/ɡʊd/', meaningVi: 'tốt' },
      { word: 'put', ipa: '/pʊt/', meaningVi: 'đặt, để' },
    ],
  },
  {
    symbol: 'e',
    aliases: ['ɛ'],
    category: 'vowel_short',
    groupVi: 'Nguyên âm ngắn',
    nameVi: 'Nguyên âm ngắn /e/',
    mouthTipVi: 'Mở miệng vừa phải, thả lỏng, đọc ngắn gọn âm "e".',
    compareVi: 'Giống chữ "e" tiếng Việt nhưng đọc gọn.',
    examples: [
      { word: 'bed', ipa: '/bed/', meaningVi: 'cái giường' },
      { word: 'friend', ipa: '/frend/', meaningVi: 'bạn bè' },
      { word: 'head', ipa: '/hed/', meaningVi: 'cái đầu' },
    ],
  },
  {
    symbol: 'ə',
    aliases: ['ɚ'],
    category: 'vowel_short',
    groupVi: 'Nguyên âm ngắn (Schwa)',
    nameVi: 'Âm ơ lướt /ə/ (Schwa)',
    mouthTipVi: 'Thả lỏng hoàn toàn miệng và lưỡi, phát ra âm "ơ" cực nhẹ và ngắn ở âm tiết KHÔNG nhấn trọng âm.',
    compareVi: 'Âm phổ biến nhất tiếng Anh — đọc thật nhẹ như "ơ".',
    examples: [
      { word: 'about', ipa: '/əˈbaʊt/', meaningVi: 'về, khoảng' },
      { word: 'teacher', ipa: '/ˈtiː.tʃər/', meaningVi: 'giáo viên' },
      { word: 'banana', ipa: '/bəˈnɑː.nə/', meaningVi: 'quả chuối' },
    ],
  },
  {
    symbol: 'ɜː',
    aliases: ['ɝ', 'ɜ'],
    category: 'vowel_long',
    groupVi: 'Nguyên âm dài',
    nameVi: 'Nguyên âm dài /ɜː/ (ơ cong lưỡi)',
    mouthTipVi: 'Môi hơi mở tự nhiên, kéo dài âm "ơ" (giọng Mỹ hơi cong lưỡi lên ở cuối).',
    compareVi: 'Giống "ơ" kéo dài có nhấn trọng âm.',
    examples: [
      { word: 'work', ipa: '/wɜːk/', meaningVi: 'làm việc' },
      { word: 'bird', ipa: '/bɜːd/', meaningVi: 'con chim' },
      { word: 'learn', ipa: '/lɜːn/', meaningVi: 'học hỏi' },
    ],
  },
  {
    symbol: 'ɔː',
    aliases: ['ɔ'],
    category: 'vowel_long',
    groupVi: 'Nguyên âm dài',
    nameVi: 'Nguyên âm dài /ɔː/',
    mouthTipVi: 'Tròn môi theo chiều dọc, hạ cằm vừa phải, kéo dài âm "o" sâu.',
    compareVi: 'Giống "o" tròn miệng kéo dài (như "call, talk").',
    examples: [
      { word: 'call', ipa: '/kɔːl/', meaningVi: 'gọi điện' },
      { word: 'water', ipa: '/ˈwɔː.tər/', meaningVi: 'nước' },
      { word: 'door', ipa: '/dɔːr/', meaningVi: 'cánh cửa' },
    ],
  },
  {
    symbol: 'æ',
    category: 'vowel_short',
    groupVi: 'Nguyên âm ngắn (a bẹt)',
    nameVi: 'Nguyên âm /æ/ (a bẹt)',
    mouthTipVi: 'Mở miệng thật rộng theo cả chiều ngang lẫn chiều dọc, đặt đầu lưỡi chạm chân răng dưới, đọc lai giữa "a" và "e".',
    compareVi: 'Nửa "a" nửa "e" — mở rộng hàm để phân biệt "bad" với "bed".',
    examples: [
      { word: 'cat', ipa: '/kæt/', meaningVi: 'con mèo' },
      { word: 'happy', ipa: '/ˈhæp.i/', meaningVi: 'hạnh phúc' },
      { word: 'apple', ipa: '/ˈæp.əl/', meaningVi: 'quả táo' },
    ],
  },
  {
    symbol: 'ʌ',
    category: 'vowel_short',
    groupVi: 'Nguyên âm ngắn',
    nameVi: 'Nguyên âm ngắn /ʌ/',
    mouthTipVi: 'Thả lỏng miệng, mở nhẹ, đọc ngắn và dứt khoát giữa "ă" và "â".',
    compareVi: 'Rất giống âm "â/ă" ngắn tiếng Việt.',
    examples: [
      { word: 'cup', ipa: '/kʌp/', meaningVi: 'cái cốc' },
      { word: 'love', ipa: '/lʌv/', meaningVi: 'yêu' },
      { word: 'money', ipa: '/ˈmʌn.i/', meaningVi: 'tiền' },
    ],
  },
  {
    symbol: 'ɑː',
    aliases: ['ɑ', 'a'],
    category: 'vowel_long',
    groupVi: 'Nguyên âm dài',
    nameVi: 'Nguyên âm dài /ɑː/',
    mouthTipVi: 'Hạ hàm mở miệng rộng như khi bác sĩ bảo há miệng nói "aa", kéo dài âm "a" sâu từ cổ họng.',
    compareVi: 'Giống "a" sâu kéo dài (như "car, father").',
    examples: [
      { word: 'car', ipa: '/kɑːr/', meaningVi: 'xe hơi' },
      { word: 'father', ipa: '/ˈfɑː.ðər/', meaningVi: 'bố' },
      { word: 'start', ipa: '/stɑːt/', meaningVi: 'bắt đầu' },
    ],
  },
  {
    symbol: 'ɒ',
    category: 'vowel_short',
    groupVi: 'Nguyên âm ngắn',
    nameVi: 'Nguyên âm ngắn /ɒ/',
    mouthTipVi: 'Hạ cằm, môi hơi tròn mở rộng, đọc ngắn gọn giữa "o" và "a".',
    compareVi: 'Giọng Anh đọc gần "o" ngắn; giọng Mỹ thường đọc gần /ɑː/.',
    examples: [
      { word: 'hot', ipa: '/hɒt/', meaningVi: 'nóng' },
      { word: 'coffee', ipa: '/ˈkɒf.i/', meaningVi: 'cà phê' },
      { word: 'stop', ipa: '/stɒp/', meaningVi: 'dừng lại' },
    ],
  },

  // ==================== 8 NGUYÊN ÂM ĐÔI (DIPHTHONGS) ====================
  {
    symbol: 'eɪ',
    category: 'diphthong',
    groupVi: 'Nguyên âm đôi',
    nameVi: 'Nguyên âm đôi /eɪ/',
    mouthTipVi: 'Bắt đầu từ /e/ rồi lướt mượt sang /ɪ/ (như "ây").',
    compareVi: 'Giống "ây" tiếng Việt (như "day, name").',
    examples: [
      { word: 'day', ipa: '/deɪ/', meaningVi: 'ngày' },
      { word: 'make', ipa: '/meɪk/', meaningVi: 'làm, tạo ra' },
      { word: 'train', ipa: '/treɪn/', meaningVi: 'tàu hỏa' },
    ],
  },
  {
    symbol: 'aɪ',
    category: 'diphthong',
    groupVi: 'Nguyên âm đôi',
    nameVi: 'Nguyên âm đôi /aɪ/',
    mouthTipVi: 'Mở miệng đọc /a/ rồi khép dần sang /ɪ/ (như "ai").',
    compareVi: 'Giống "ai" tiếng Việt (như "time, like").',
    examples: [
      { word: 'time', ipa: '/taɪm/', meaningVi: 'thời gian' },
      { word: 'nice', ipa: '/naɪs/', meaningVi: 'tốt đẹp' },
      { word: 'sky', ipa: '/skaɪ/', meaningVi: 'bầu trời' },
    ],
  },
  {
    symbol: 'ɔɪ',
    category: 'diphthong',
    groupVi: 'Nguyên âm đôi',
    nameVi: 'Nguyên âm đôi /ɔɪ/',
    mouthTipVi: 'Tròn môi /ɔ/ rồi lướt nhanh sang /ɪ/ (như "oi").',
    compareVi: 'Giống "oi" tiếng Việt.',
    examples: [
      { word: 'boy', ipa: '/bɔɪ/', meaningVi: 'cậu bé' },
      { word: 'voice', ipa: '/vɔɪs/', meaningVi: 'giọng nói' },
      { word: 'enjoy', ipa: '/ɪnˈdʒɔɪ/', meaningVi: 'tận hưởng' },
    ],
  },
  {
    symbol: 'aʊ',
    category: 'diphthong',
    groupVi: 'Nguyên âm đôi',
    nameVi: 'Nguyên âm đôi /aʊ/',
    mouthTipVi: 'Mở miệng đọc /a/ rồi chu tròn môi sang /ʊ/ (như "ao").',
    compareVi: 'Giống "ao/au" tiếng Việt.',
    examples: [
      { word: 'now', ipa: '/naʊ/', meaningVi: 'bây giờ' },
      { word: 'house', ipa: '/haʊs/', meaningVi: 'ngôi nhà' },
      { word: 'sound', ipa: '/saʊnd/', meaningVi: 'âm thanh' },
    ],
  },
  {
    symbol: 'əʊ',
    aliases: ['oʊ'],
    category: 'diphthong',
    groupVi: 'Nguyên âm đôi',
    nameVi: 'Nguyên âm đôi /əʊ/ (Mỹ: /oʊ/)',
    mouthTipVi: 'Bắt đầu bằng /ə/ (hoặc /o/ ở giọng Mỹ) rồi khép tròn môi sang /ʊ/ (như "âu/ôu").',
    compareVi: 'Không đọc phẳng thành "ô" mà phải có đuôi tròn môi "u".',
    examples: [
      { word: 'go', ipa: '/ɡəʊ/', meaningVi: 'đi' },
      { word: 'home', ipa: '/həʊm/', meaningVi: 'nhà' },
      { word: 'phone', ipa: '/fəʊn/', meaningVi: 'điện thoại' },
    ],
  },
  {
    symbol: 'ɪə',
    aliases: ['ɪr'],
    category: 'diphthong',
    groupVi: 'Nguyên âm đôi',
    nameVi: 'Nguyên âm đôi /ɪə/',
    mouthTipVi: 'Bắt đầu từ /ɪ/ rồi thả lỏng lướt sang /ə/ (như "ia").',
    compareVi: 'Giống "ia" tiếng Việt (giọng Mỹ cong lưỡi nhẹ ở cuối).',
    examples: [
      { word: 'here', ipa: '/hɪər/', meaningVi: 'ở đây' },
      { word: 'idea', ipa: '/aɪˈdɪə/', meaningVi: 'ý tưởng' },
      { word: 'near', ipa: '/nɪər/', meaningVi: 'gần' },
    ],
  },
  {
    symbol: 'eə',
    aliases: ['ɛə', 'er'],
    category: 'diphthong',
    groupVi: 'Nguyên âm đôi',
    nameVi: 'Nguyên âm đôi /eə/',
    mouthTipVi: 'Đọc /e/ mở rộng rồi lướt nhẹ sang /ə/ (như "e-ơ").',
    compareVi: 'Giống "e-ơ" nối liền (như "care, hair").',
    examples: [
      { word: 'hair', ipa: '/heər/', meaningVi: 'mái tóc' },
      { word: 'care', ipa: '/keər/', meaningVi: 'quan tâm' },
      { word: 'where', ipa: '/weər/', meaningVi: 'ở đâu' },
    ],
  },
  {
    symbol: 'ʊə',
    aliases: ['ʊr'],
    category: 'diphthong',
    groupVi: 'Nguyên âm đôi',
    nameVi: 'Nguyên âm đôi /ʊə/',
    mouthTipVi: 'Bắt đầu bằng /ʊ/ tròn nhẹ rồi mở dần sang /ə/ (như "u-ơ").',
    compareVi: 'Giống "ua/uơ" tiếng Việt.',
    examples: [
      { word: 'tour', ipa: '/tʊər/', meaningVi: 'chuyến du lịch' },
      { word: 'pure', ipa: '/pjʊər/', meaningVi: 'tinh khiết' },
      { word: 'sure', ipa: '/ʃʊər/', meaningVi: 'chắc chắn' },
    ],
  },
];

// Build fast lookup map & ordered symbol list (longest first for accurate IPA parsing)
const IPA_LOOKUP_MAP = new Map<string, EnglishPhonemeItem>();
const IPA_ORDERED_SYMBOLS: string[] = [];

for (const item of ENGLISH_IPA_PHONEMES) {
  IPA_LOOKUP_MAP.set(item.symbol, item);
  IPA_ORDERED_SYMBOLS.push(item.symbol);
  if (item.aliases) {
    for (const alias of item.aliases) {
      if (!IPA_LOOKUP_MAP.has(alias)) {
        IPA_LOOKUP_MAP.set(alias, item);
        IPA_ORDERED_SYMBOLS.push(alias);
      }
    }
  }
}

IPA_ORDERED_SYMBOLS.sort((a, b) => b.length - a.length);

export interface ParsedIpaToken {
  text: string;
  kind: 'consonant' | 'vowel' | 'stress' | 'punctuation';
  phoneme?: EnglishPhonemeItem;
}

export function isConsonantCategory(cat: EnglishPhonemeCategory): boolean {
  return cat === 'consonant_voiceless' || cat === 'consonant_voiced';
}

export function parseIpaTokens(rawPhonetic: string): ParsedIpaToken[] {
  if (!rawPhonetic) return [];
  const normalized = rawPhonetic.replace(/:/g, 'ː').replace(/ɡ/g, 'ɡ');
  const tokens: ParsedIpaToken[] = [];

  let i = 0;
  while (i < normalized.length) {
    const ch = normalized[i];
    if (ch === 'ˈ' || ch === 'ˌ') {
      tokens.push({ text: ch, kind: 'stress' });
      i += 1;
      continue;
    }

    let matched: string | null = null;
    for (const sym of IPA_ORDERED_SYMBOLS) {
      if (normalized.startsWith(sym, i)) {
        matched = sym;
        break;
      }
    }

    if (matched) {
      const phoneme = IPA_LOOKUP_MAP.get(matched);
      tokens.push({
        text: matched,
        kind:
          phoneme && isConsonantCategory(phoneme.category)
            ? 'consonant'
            : 'vowel',
        phoneme,
      });
      i += matched.length;
    } else {
      tokens.push({ text: ch, kind: 'punctuation' });
      i += 1;
    }
  }

  return tokens;
}

// ==================== TIẾNG TRUNG: 23 THANH MẪU (PHỤ ÂM ĐẦU) & VẬN MẪU ====================
export interface PinyinInitialItem {
  symbol: string;
  hanziSpeak: string;
  groupVi: string;
  mouthTipVi: string;
  exampleWord: string;
  examplePinyin: string;
  exampleVi: string;
}

export const CHINESE_PINYIN_INITIALS: PinyinInitialItem[] = [
  {
    symbol: 'b',
    hanziSpeak: '波',
    groupVi: 'Âm hai môi (không bật hơi)',
    mouthTipVi: 'Đọc giống "p" không bật hơi (lai giữa "b" và "p" Việt).',
    exampleWord: '爸爸',
    examplePinyin: 'bàba',
    exampleVi: 'bố',
  },
  {
    symbol: 'p',
    hanziSpeak: '坡',
    groupVi: 'Âm hai môi (bật hơi mạnh)',
    mouthTipVi: 'Mím môi rồi bật luồng hơi thật mạnh ra ngoài (như /p/ tiếng Anh).',
    exampleWord: '朋友',
    examplePinyin: 'péngyou',
    exampleVi: 'bạn bè',
  },
  {
    symbol: 'm',
    hanziSpeak: '摸',
    groupVi: 'Âm mũi hai môi',
    mouthTipVi: 'Đọc giống "m" tiếng Việt.',
    exampleWord: '妈妈',
    examplePinyin: 'māma',
    exampleVi: 'mẹ',
  },
  {
    symbol: 'f',
    hanziSpeak: '佛',
    groupVi: 'Âm răng môi',
    mouthTipVi: 'Đọc giống "ph" tiếng Việt, răng trên chạm nhẹ môi dưới.',
    exampleWord: '饭',
    examplePinyin: 'fàn',
    exampleVi: 'cơm',
  },
  {
    symbol: 'd',
    hanziSpeak: '得',
    groupVi: 'Âm đầu lưỡi giữa',
    mouthTipVi: 'Đọc giống "t" không bật hơi trong tiếng Việt.',
    exampleWord: '大',
    examplePinyin: 'dà',
    exampleVi: 'to, lớn',
  },
  {
    symbol: 't',
    hanziSpeak: '特',
    groupVi: 'Âm đầu lưỡi giữa (bật hơi)',
    mouthTipVi: 'Đọc giống "th" tiếng Việt nhưng bật hơi rõ ràng.',
    exampleWord: '他',
    examplePinyin: 'tā',
    exampleVi: 'anh ấy',
  },
  {
    symbol: 'n',
    hanziSpeak: '讷',
    groupVi: 'Âm mũi đầu lưỡi',
    mouthTipVi: 'Đọc giống "n" tiếng Việt.',
    exampleWord: '你好',
    examplePinyin: 'nǐ hǎo',
    exampleVi: 'xin chào',
  },
  {
    symbol: 'l',
    hanziSpeak: '勒',
    groupVi: 'Âm bên đầu lưỡi',
    mouthTipVi: 'Đọc giống "l" tiếng Việt.',
    exampleWord: '老师',
    examplePinyin: 'lǎoshī',
    exampleVi: 'giáo viên',
  },
  {
    symbol: 'g',
    hanziSpeak: '哥',
    groupVi: 'Âm cuống lưỡi',
    mouthTipVi: 'Đọc giống "c/k" không bật hơi trong tiếng Việt.',
    exampleWord: '哥哥',
    examplePinyin: 'gēge',
    exampleVi: 'anh trai',
  },
  {
    symbol: 'k',
    hanziSpeak: '科',
    groupVi: 'Âm cuống lưỡi (bật hơi)',
    mouthTipVi: 'Đọc giống "kh" tiếng Việt và bật hơi mạnh từ cuống họng.',
    exampleWord: '咖啡',
    examplePinyin: 'kāfēi',
    exampleVi: 'cà phê',
  },
  {
    symbol: 'h',
    hanziSpeak: '喝',
    groupVi: 'Âm cuống lưỡi xát',
    mouthTipVi: 'Nặng hơi hơn "h" Việt một chút, nghe lai giữa "h" và "kh" nhẹ.',
    exampleWord: '喝水',
    examplePinyin: 'hē shuǐ',
    exampleVi: 'uống nước',
  },
  {
    symbol: 'j',
    hanziSpeak: '基',
    groupVi: 'Âm mặt lưỡi',
    mouthTipVi: 'Đầu lưỡi tì sau răng dưới, đọc giống "ch" nhẹ không bật hơi.',
    exampleWord: '今天',
    examplePinyin: 'jīntiān',
    exampleVi: 'hôm nay',
  },
  {
    symbol: 'q',
    hanziSpeak: '欺',
    groupVi: 'Âm mặt lưỡi (bật hơi)',
    mouthTipVi: 'Vị trí giống "j" nhưng bật luồng hơi mạnh (như "ch" bật gió).',
    exampleWord: '请问',
    examplePinyin: 'qǐngwèn',
    exampleVi: 'xin hỏi',
  },
  {
    symbol: 'x',
    hanziSpeak: '希',
    groupVi: 'Âm mặt lưỡi xát',
    mouthTipVi: 'Đọc giống "x" nhẹ, đầu lưỡi đặt thấp sau răng dưới.',
    exampleWord: '谢谢',
    examplePinyin: 'xièxie',
    exampleVi: 'cảm ơn',
  },
  {
    symbol: 'zh',
    hanziSpeak: '知',
    groupVi: 'Âm uốn lưỡi',
    mouthTipVi: 'Uốn cong đầu lưỡi chạm vòm miệng trên, đọc như "tr" không bật hơi.',
    exampleWord: '中国',
    examplePinyin: 'Zhōngguó',
    exampleVi: 'Trung Quốc',
  },
  {
    symbol: 'ch',
    hanziSpeak: '吃',
    groupVi: 'Âm uốn lưỡi (bật hơi)',
    mouthTipVi: 'Uốn cong đầu lưỡi giống "zh" nhưng bật hơi thật mạnh ra ngoài.',
    exampleWord: '吃饭',
    examplePinyin: 'chīfàn',
    exampleVi: 'ăn cơm',
  },
  {
    symbol: 'sh',
    hanziSpeak: '诗',
    groupVi: 'Âm uốn lưỡi xát',
    mouthTipVi: 'Uốn cong đầu lưỡi, thổi hơi ra giống "s" nặng tiếng Việt.',
    exampleWord: '时间',
    examplePinyin: 'shíjiān',
    exampleVi: 'thời gian',
  },
  {
    symbol: 'r',
    hanziSpeak: '日',
    groupVi: 'Âm uốn lưỡi hữu thanh',
    mouthTipVi: 'Uốn cong đầu lưỡi như "sh" nhưng rung cổ họng (không rung lưỡi).',
    exampleWord: '人',
    examplePinyin: 'rén',
    exampleVi: 'người',
  },
  {
    symbol: 'z',
    hanziSpeak: '资',
    groupVi: 'Âm đầu lưỡi trước',
    mouthTipVi: 'Đặt đầu lưỡi thẳng chạm mặt trong răng trên, đọc giống "ch" dẹt không bật hơi.',
    exampleWord: '再见',
    examplePinyin: 'zàijiàn',
    exampleVi: 'tạm biệt',
  },
  {
    symbol: 'c',
    hanziSpeak: '雌',
    groupVi: 'Âm đầu lưỡi trước (bật hơi)',
    mouthTipVi: 'Khẩu hình giống "z" nhưng bật hơi sắc (như "x/ts" bật gió).',
    exampleWord: '菜',
    examplePinyin: 'cài',
    exampleVi: 'món ăn / rau',
  },
  {
    symbol: 's',
    hanziSpeak: '思',
    groupVi: 'Âm đầu lưỡi trước xát',
    mouthTipVi: 'Đầu lưỡi thẳng, thổi hơi xì ra giống "x" tiếng Việt.',
    exampleWord: '三',
    examplePinyin: 'sān',
    exampleVi: 'số ba',
  },
  {
    symbol: 'y',
    hanziSpeak: '衣',
    groupVi: 'Bán nguyên âm',
    mouthTipVi: 'Đọc giống "i/d" nhẹ ở đầu âm tiết.',
    exampleWord: '一',
    examplePinyin: 'yī',
    exampleVi: 'số một',
  },
  {
    symbol: 'w',
    hanziSpeak: '屋',
    groupVi: 'Bán nguyên âm',
    mouthTipVi: 'Chu tròn môi đọc như "u/qu" lướt nhanh.',
    exampleWord: '我',
    examplePinyin: 'wǒ',
    exampleVi: 'tôi',
  },
];

export const CHINESE_PINYIN_TONES = [
  {
    tone: 'Thanh 1 (ā)',
    mark: 'ˉ',
    contour: 'Cao & ngang (5-5)',
    sampleHanzi: '妈',
    samplePinyin: 'mā',
    meaningVi: 'mẹ',
    tipVi: 'Đọc cao, đều và kéo phẳng không lên xuống.',
  },
  {
    tone: 'Thanh 2 (á)',
    mark: 'ˊ',
    contour: 'Đi lên (3-5)',
    sampleHanzi: '麻',
    samplePinyin: 'má',
    meaningVi: 'cây gai / tê',
    tipVi: 'Đọc kéo giọng đi lên như dấu sắc hoặc khi hỏi "hả?".',
  },
  {
    tone: 'Thanh 3 (ǎ)',
    mark: 'ˇ',
    contour: 'Xuống rồi lên (2-1-4)',
    sampleHanzi: '马',
    samplePinyin: 'mǎ',
    meaningVi: 'con ngựa',
    tipVi: 'Hạ giọng trầm xuống thấp rồi nhích nhẹ lên (giống dấu hỏi miền Bắc).',
  },
  {
    tone: 'Thanh 4 (à)',
    mark: 'ˋ',
    contour: 'Rơi dứt khoát (5-1)',
    sampleHanzi: '骂',
    samplePinyin: 'mà',
    meaningVi: 'mắng',
    tipVi: 'Rơi mạnh và dứt khoát từ cao xuống thấp.',
  },
];

// ==================== TIẾNG NHẬT: HÀNG PHỤ ÂM & NGUYÊN ÂM KANA ====================
export interface JapaneseKanaCell {
  hiragana: string;
  katakana: string;
  romaji: string;
}

export interface JapaneseConsonantRow {
  consonant: string;
  labelVi: string;
  isVoiced?: boolean;
  tipVi: string;
  cells: JapaneseKanaCell[];
}

export const JAPANESE_CONSONANT_ROWS: JapaneseConsonantRow[] = [
  {
    consonant: 'Nguyên âm',
    labelVi: '5 Nguyên âm gốc (A-I-U-E-O)',
    tipVi: '5 nguyên âm chuẩn rõ ràng, "u" đọc ít chu môi hơn tiếng Việt.',
    cells: [
      { hiragana: 'あ', katakana: 'ア', romaji: 'a' },
      { hiragana: 'い', katakana: 'イ', romaji: 'i' },
      { hiragana: 'う', katakana: 'ウ', romaji: 'u' },
      { hiragana: 'え', katakana: 'エ', romaji: 'e' },
      { hiragana: 'お', katakana: 'オ', romaji: 'o' },
    ],
  },
  {
    consonant: 'K',
    labelVi: 'Phụ âm K',
    tipVi: 'Đọc giống "c/k" tiếng Việt, bật hơi nhẹ.',
    cells: [
      { hiragana: 'か', katakana: 'カ', romaji: 'ka' },
      { hiragana: 'き', katakana: 'キ', romaji: 'ki' },
      { hiragana: 'く', katakana: 'ク', romaji: 'ku' },
      { hiragana: 'け', katakana: 'ケ', romaji: 'ke' },
      { hiragana: 'こ', katakana: 'コ', romaji: 'ko' },
    ],
  },
  {
    consonant: 'S',
    labelVi: 'Phụ âm S (lưu ý: し = shi)',
    tipVi: 'Đọc như "x", riêng し đọc là "shi" (nhẹ hơn "sh" Anh một chút).',
    cells: [
      { hiragana: 'さ', katakana: 'サ', romaji: 'sa' },
      { hiragana: 'し', katakana: 'シ', romaji: 'shi' },
      { hiragana: 'す', katakana: 'ス', romaji: 'su' },
      { hiragana: 'せ', katakana: 'セ', romaji: 'se' },
      { hiragana: 'そ', katakana: 'ソ', romaji: 'so' },
    ],
  },
  {
    consonant: 'T',
    labelVi: 'Phụ âm T (ち = chi, つ = tsu)',
    tipVi: 'Chú ý hai âm đặc biệt: ち đọc "chi", つ đọc "tsu" (bật hơi nhẹ qua răng).',
    cells: [
      { hiragana: 'た', katakana: 'タ', romaji: 'ta' },
      { hiragana: 'ち', katakana: 'チ', romaji: 'chi' },
      { hiragana: 'つ', katakana: 'ツ', romaji: 'tsu' },
      { hiragana: 'て', katakana: 'テ', romaji: 'te' },
      { hiragana: 'と', katakana: 'ト', romaji: 'to' },
    ],
  },
  {
    consonant: 'N',
    labelVi: 'Phụ âm N',
    tipVi: 'Đọc giống chữ "n" tiếng Việt.',
    cells: [
      { hiragana: 'な', katakana: 'ナ', romaji: 'na' },
      { hiragana: 'に', katakana: 'ニ', romaji: 'ni' },
      { hiragana: 'ぬ', katakana: 'ヌ', romaji: 'nu' },
      { hiragana: 'ね', katakana: 'ネ', romaji: 'ne' },
      { hiragana: 'の', katakana: 'ノ', romaji: 'no' },
    ],
  },
  {
    consonant: 'H',
    labelVi: 'Phụ âm H (ふ = fu)',
    tipVi: 'Riêng ふ đọc là "fu" thổi nhẹ hơi giữa hai môi (không cắn môi).',
    cells: [
      { hiragana: 'は', katakana: 'ハ', romaji: 'ha' },
      { hiragana: 'ひ', katakana: 'ヒ', romaji: 'hi' },
      { hiragana: 'ふ', katakana: 'フ', romaji: 'fu' },
      { hiragana: 'へ', katakana: 'ヘ', romaji: 'he' },
      { hiragana: 'ほ', katakana: 'ホ', romaji: 'ho' },
    ],
  },
  {
    consonant: 'M',
    labelVi: 'Phụ âm M',
    tipVi: 'Đọc giống chữ "m" tiếng Việt.',
    cells: [
      { hiragana: 'ま', katakana: 'マ', romaji: 'ma' },
      { hiragana: 'み', katakana: 'ミ', romaji: 'mi' },
      { hiragana: 'む', katakana: 'ム', romaji: 'mu' },
      { hiragana: 'め', katakana: 'メ', romaji: 'me' },
      { hiragana: 'も', katakana: 'モ', romaji: 'mo' },
    ],
  },
  {
    consonant: 'Y / W / N',
    labelVi: 'Phụ âm Y, W và âm mũi ん',
    tipVi: 'ん (n) là phụ âm mũi cuối âm tiết (đọc là n/m/ng tùy âm theo sau).',
    cells: [
      { hiragana: 'や', katakana: 'ヤ', romaji: 'ya' },
      { hiragana: 'ゆ', katakana: 'ユ', romaji: 'yu' },
      { hiragana: 'よ', katakana: 'ヨ', romaji: 'yo' },
      { hiragana: 'わ', katakana: 'ワ', romaji: 'wa' },
      { hiragana: 'ん', katakana: 'ン', romaji: 'n' },
    ],
  },
  {
    consonant: 'R',
    labelVi: 'Phụ âm R (lướt nhẹ giữa r và l)',
    tipVi: 'Đầu lưỡi gõ nhẹ 1 cái lên lợi trên, nghe lai giữa "r" và "l".',
    cells: [
      { hiragana: 'ら', katakana: 'ラ', romaji: 'ra' },
      { hiragana: 'り', katakana: 'リ', romaji: 'ri' },
      { hiragana: 'る', katakana: 'ル', romaji: 'ru' },
      { hiragana: 'れ', katakana: 'レ', romaji: 're' },
      { hiragana: 'ろ', katakana: 'ロ', romaji: 'ro' },
    ],
  },
  {
    consonant: 'G (Âm đục)',
    labelVi: 'Phụ âm đục G (K + ゛)',
    isVoiced: true,
    tipVi: 'Đọc giống "g" (giữa từ có thể đọc mềm hơi giống "ng").',
    cells: [
      { hiragana: 'が', katakana: 'ガ', romaji: 'ga' },
      { hiragana: 'ぎ', katakana: 'ギ', romaji: 'gi' },
      { hiragana: 'ぐ', katakana: 'グ', romaji: 'gu' },
      { hiragana: 'げ', katakana: 'ゲ', romaji: 'ge' },
      { hiragana: 'ご', katakana: 'ゴ', romaji: 'go' },
    ],
  },
  {
    consonant: 'Z (Âm đục)',
    labelVi: 'Phụ âm đục Z (S + ゛, じ = ji)',
    isVoiced: true,
    tipVi: 'Đọc rung cổ họng như /z/, riêng じ đọc là "ji".',
    cells: [
      { hiragana: 'ざ', katakana: 'ザ', romaji: 'za' },
      { hiragana: 'じ', katakana: 'ジ', romaji: 'ji' },
      { hiragana: 'ず', katakana: 'ズ', romaji: 'zu' },
      { hiragana: 'ぜ', katakana: 'ゼ', romaji: 'ze' },
      { hiragana: 'ぞ', katakana: 'ゾ', romaji: 'zo' },
    ],
  },
  {
    consonant: 'D (Âm đục)',
    labelVi: 'Phụ âm đục D (T + ゛)',
    isVoiced: true,
    tipVi: 'Đọc như "đ" nhẹ (ぢ/づ ít dùng, phát âm giống ji/zu).',
    cells: [
      { hiragana: 'だ', katakana: 'ダ', romaji: 'da' },
      { hiragana: 'ぢ', katakana: 'ヂ', romaji: 'ji' },
      { hiragana: 'づ', katakana: 'ヅ', romaji: 'zu' },
      { hiragana: 'で', katakana: 'デ', romaji: 'de' },
      { hiragana: 'ど', katakana: 'ド', romaji: 'do' },
    ],
  },
  {
    consonant: 'B (Âm đục)',
    labelVi: 'Phụ âm đục B (H + ゛)',
    isVoiced: true,
    tipVi: 'Đọc giống "b" tiếng Việt.',
    cells: [
      { hiragana: 'ば', katakana: 'バ', romaji: 'ba' },
      { hiragana: 'び', katakana: 'ビ', romaji: 'bi' },
      { hiragana: 'ぶ', katakana: 'ブ', romaji: 'bu' },
      { hiragana: 'べ', katakana: 'ベ', romaji: 'be' },
      { hiragana: 'ぼ', katakana: 'ボ', romaji: 'bo' },
    ],
  },
  {
    consonant: 'P (Bán đục)',
    labelVi: 'Phụ âm bán đục P (H + ゜)',
    isVoiced: true,
    tipVi: 'Đọc bật hơi "p" rõ nét.',
    cells: [
      { hiragana: 'ぱ', katakana: 'パ', romaji: 'pa' },
      { hiragana: 'ぴ', katakana: 'ピ', romaji: 'pi' },
      { hiragana: 'ぷ', katakana: 'プ', romaji: 'pu' },
      { hiragana: 'ぺ', katakana: 'ペ', romaji: 'pe' },
      { hiragana: 'ぽ', katakana: 'ポ', romaji: 'po' },
    ],
  },
];
