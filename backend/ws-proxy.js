require('dotenv').config();
const jwt = require('jsonwebtoken');
const WebSocket = require('ws');
const { PERSONAS } = require('./personas');

// Dùng WS_PROXY_PORT (mặc định 8080) để không trùng với PORT=3000 của NestJS backend
const PORT = Number(process.env.WS_PROXY_PORT || 8080);
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();
const JWT_SECRET = (process.env.JWT_SECRET || '').trim();
const ALLOWED_ORIGINS = (process.env.CORS_ORIGIN || 'http://localhost:3001')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const LIVE_MODEL_CANDIDATES = [
  process.env.GEMINI_LIVE_MODEL || 'models/gemini-4-live',
  'models/gemini-3.1-flash-live-preview',
  'models/gemini-2.5-flash-native-audio-latest',
].filter((v, idx, arr) => Boolean(v) && arr.indexOf(v) === idx);

function buildThinkingConfig(modelName) {
  if (modelName.includes('gemini-4')) {
    return { thinkingLevel: 'MINIMAL' };
  }
  if (modelName.includes('gemini-3.8')) {
    return undefined;
  }
  return { thinkingBudget: 0 };
}

const GEMINI_WS_URL = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(
  GEMINI_API_KEY,
)}`;

if (!GEMINI_API_KEY) {
  console.error('❌ Thiếu GEMINI_API_KEY trong backend/.env!');
  process.exit(1);
}

if (!JWT_SECRET) {
  console.error('❌ Thiếu JWT_SECRET trong backend/.env!');
  process.exit(1);
}

const wss = new WebSocket.Server({
  port: PORT,
  perMessageDeflate: false,
  maxPayload: 2 * 1024 * 1024,
  verifyClient: (info, done) => {
    // 1. Validate browser Origin against CORS_ORIGIN allowlist
    const origin = (info.origin || '').replace(/\/+$/, '');
    if (origin && ALLOWED_ORIGINS.length > 0 && !ALLOWED_ORIGINS.includes(origin)) {
      console.warn(`🚫 Từ chối WebSocket từ Origin không hợp lệ: ${origin}`);
      return done(false, 403, 'Forbidden Origin');
    }

    // 2. Verify JWT token passed in query string (?token=...)
    try {
      const parsedUrl = new URL(info.req.url || '/', `http://localhost:${PORT}`);
      const token = parsedUrl.searchParams.get('token');
      if (!token) {
        return done(false, 401, 'Unauthorized: Missing token');
      }
      const payload = jwt.verify(token, JWT_SECRET);
      info.req.authUser = payload;
      return done(true);
    } catch {
      return done(false, 401, 'Unauthorized: Invalid or expired token');
    }
  },
});
console.log(
  `🚀 WebSocket Proxy (Gemini Live, JWT-protected) đang chạy tại ws://localhost:${PORT}`,
);

wss.on('connection', (clientWs, req) => {
  const userEmail = req?.authUser?.email || 'authenticated-user';
  console.log(`📱 Client đã xác thực (${userEmail}) kết nối tới WebSocket Proxy.`);

  let geminiWs = null;
  let currentPersonaKey = 'chill';
  let currentScenarioContext = '';
  let currentModelIndex = 0;
  let isGeminiReady = false;
  let pendingClientMessages = [];
  let recentTranscripts = []; // Lưu 6 lượt gần nhất để giữ ngữ cảnh khi đổi giọng nóng
  let currentInputBuffer = '';
  let currentOutputBuffer = '';

  function sendToClient(obj) {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify(obj));
    }
  }

  function pushTranscript(role, text) {
    const cleaned = String(text || '').trim();
    if (!cleaned) return;
    recentTranscripts.push({ role, text: cleaned });
    if (recentTranscripts.length > 6) {
      recentTranscripts = recentTranscripts.slice(-6);
    }
  }

  function buildSystemInstruction(persona) {
    const parts = [persona.systemInstruction];
    if (currentScenarioContext) {
      parts.push(`\n--- NGỮ CẢNH ROLEPLAY HIỆN TẠI ---\n${currentScenarioContext}`);
    }
    return parts.join('\n');
  }

  function connectToGemini(personaKey, modelIndex = 0, preserveHistory = false) {
    const persona = PERSONAS[personaKey] || PERSONAS.chill;
    currentPersonaKey = persona.id;
    currentModelIndex = modelIndex;
    isGeminiReady = false;

    if (geminiWs && geminiWs.readyState !== WebSocket.CLOSED) {
      geminiWs.removeAllListeners();
      try {
        geminiWs.close();
      } catch {
        // ignore
      }
    }

    const modelName = LIVE_MODEL_CANDIDATES[modelIndex] || LIVE_MODEL_CANDIDATES[0];
    console.log(
      `🔄 Kết nối Gemini Live [${modelName}] — Nhân vật: ${persona.name} (Giọng: ${persona.voiceName})`,
    );

    const ws = new WebSocket(GEMINI_WS_URL, { perMessageDeflate: false });
    geminiWs = ws;

    ws.on('open', () => {
      const thinkingConfig = buildThinkingConfig(modelName);
      const generationConfig = {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: persona.voiceName,
            },
          },
        },
      };
      if (thinkingConfig) {
        generationConfig.thinkingConfig = thinkingConfig;
      }

      const setupMessage = {
        setup: {
          model: modelName,
          generationConfig,
          realtimeInputConfig: {
            automaticActivityDetection: {
              disabled: false,
              startOfSpeechSensitivity: 'START_SENSITIVITY_HIGH',
              endOfSpeechSensitivity: 'END_SENSITIVITY_HIGH',
              prefixPaddingMs: 40,
              silenceDurationMs: 200,
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: {
            parts: [{ text: buildSystemInstruction(persona) }],
          },
        },
      };

      ws.send(JSON.stringify(setupMessage));
    });

    ws.on('message', (data) => {
      const textData = Buffer.isBuffer(data) ? data.toString('utf8') : String(data);

      // Fast-path: forward streaming audio/content to client FIRST with zero parsing delay
      if (isGeminiReady && clientWs.readyState === WebSocket.OPEN && !textData.includes('"setupComplete"')) {
        clientWs.send(textData);
      }

      // Only parse JSON when needed (setupComplete or transcription/turnComplete tracking)
      if (
        isGeminiReady &&
        !textData.includes('Transcription') &&
        !textData.includes('turnComplete')
      ) {
        return;
      }

      let parsed;
      try {
        parsed = JSON.parse(textData);
      } catch {
        return;
      }

      // 1. Khi Gemini xác nhận setupComplete -> Báo Client đã sẵn sàng / đổi giọng xong
      if (parsed.setupComplete) {
        isGeminiReady = true;
        console.log(`✅ Đã sẵn sàng giọng ${persona.voiceName} (${modelName})`);

        // Giữ ngữ cảnh hội thoại trước đó khi đổi giọng nóng
        if (preserveHistory && recentTranscripts.length > 0) {
          const summaryLines = recentTranscripts
            .map((t) => `${t.role === 'user' ? 'Người học' : 'AI'}: ${t.text}`)
            .join('\n');
          ws.send(
            JSON.stringify({
              clientContent: {
                turns: [
                  {
                    role: 'user',
                    parts: [
                      {
                        text: `[Hệ thống: Người dùng vừa đổi sang giọng/nhân vật "${persona.name}". Dưới đây là nội dung cuộc trò chuyện ngay trước đó để bạn nhớ mạch nói chuyện, hãy giữ đúng tính cách mới và tiếp tục tự nhiên khi người dùng nói tiếp:\n${summaryLines}]`,
                      },
                    ],
                  },
                ],
                turnComplete: false,
              },
            }),
          );
        }

        sendToClient({
          type: 'PERSONA_CHANGED',
          model: modelName,
          persona: {
            id: persona.id,
            name: persona.name,
            emoji: persona.emoji,
            tagline: persona.tagline,
            voiceName: persona.voiceName,
          },
        });

        // Xả các gói tin âm thanh/text bị kẹt khi đang đổi giọng
        while (pendingClientMessages.length > 0 && ws.readyState === WebSocket.OPEN) {
          const queued = pendingClientMessages.shift();
          ws.send(queued);
        }
        return;
      }

      // 2. Thu thập transcript để giữ ngữ cảnh khi đổi giọng nóng
      const sc = parsed.serverContent;
      if (sc?.inputTranscription?.text) {
        currentInputBuffer += sc.inputTranscription.text;
      }
      if (sc?.outputTranscription?.text) {
        currentOutputBuffer += sc.outputTranscription.text;
      }
      if (sc?.turnComplete) {
        if (currentInputBuffer.trim()) {
          pushTranscript('user', currentInputBuffer);
          currentInputBuffer = '';
        }
        if (currentOutputBuffer.trim()) {
          pushTranscript('ai', currentOutputBuffer);
          currentOutputBuffer = '';
        }
      }
    });

    ws.on('close', (code, reasonBuf) => {
      const reason = Buffer.isBuffer(reasonBuf)
        ? reasonBuf.toString('utf8')
        : String(reasonBuf || '');
      console.log(`⚠️ Kết nối Gemini đóng (${code}): ${reason}`);

      // Nếu chưa setupComplete mà bị đóng (model quá tải / không hỗ trợ), tự fallback sang model dự phòng
      if (!isGeminiReady && modelIndex + 1 < LIVE_MODEL_CANDIDATES.length) {
        console.log(
          `🔁 Thử chuyển sang model dự phòng: ${LIVE_MODEL_CANDIDATES[modelIndex + 1]}`,
        );
        connectToGemini(currentPersonaKey, modelIndex + 1, preserveHistory);
        return;
      }

      isGeminiReady = false;
      sendToClient({
        type: 'GEMINI_CLOSED',
        code,
        reason: reason || 'Kết nối Gemini Live đã đóng.',
      });
    });

    ws.on('error', (err) => {
      console.error('❌ Lỗi Gemini WebSocket:', err.message);
      sendToClient({
        type: 'ERROR',
        message: `Lỗi kết nối Gemini Live: ${err.message}`,
      });
    });
  }

  // Gửi danh sách nhân vật ngay khi Client kết nối
  sendToClient({
    type: 'PERSONAS_LIST',
    personas: Object.values(PERSONAS).map((p) => ({
      id: p.id,
      name: p.name,
      emoji: p.emoji,
      tagline: p.tagline,
      voiceName: p.voiceName,
    })),
  });

  // Nhận lệnh & audio từ Client (Web / Mobile)
  clientWs.on('message', (rawData) => {
    try {
      const msgString = Buffer.isBuffer(rawData)
        ? rawData.toString('utf8')
        : String(rawData);

      // Fast-path: audio realtimeInput packets bypass JSON.parse completely for 0ms proxy overhead!
      if (msgString.startsWith('{"realtimeInput"')) {
        if (isGeminiReady && geminiWs && geminiWs.readyState === WebSocket.OPEN) {
          geminiWs.send(msgString);
        } else if (pendingClientMessages.length < 20) {
          pendingClientMessages.push(msgString);
        }
        return;
      }

      const parsed = JSON.parse(msgString);

      // 1. Khởi tạo phiên hoặc đổi nhân vật/giọng nói nóng
      if (parsed.type === 'START_SESSION' || parsed.type === 'SWITCH_PERSONA') {
        const targetPersona = parsed.personaId || currentPersonaKey;
        if (!PERSONAS[targetPersona]) {
          sendToClient({ type: 'ERROR', message: 'Nhân vật không tồn tại.' });
          return;
        }
        if (typeof parsed.scenarioContext === 'string') {
          currentScenarioContext = parsed.scenarioContext;
        }
        const preserveHistory = parsed.type === 'SWITCH_PERSONA';
        connectToGemini(targetPersona, 0, preserveHistory);
        return;
      }

      // 2. Xóa lịch sử cuộc trò chuyện tạm
      if (parsed.type === 'RESET_HISTORY') {
        recentTranscripts = [];
        currentInputBuffer = '';
        currentOutputBuffer = '';
        return;
      }

      // 3. Nếu client gửi audio/text trước khi bấm START_SESSION -> tự mở kết nối mặc định
      if (!geminiWs) {
        connectToGemini(currentPersonaKey, 0, false);
      }

      // 4. Chuyển tiếp gói tin âm thanh (realtimeInput) hoặc văn bản (clientContent)
      if (isGeminiReady && geminiWs && geminiWs.readyState === WebSocket.OPEN) {
        geminiWs.send(msgString);
      } else if (pendingClientMessages.length < 20) {
        pendingClientMessages.push(msgString);
      }
    } catch (err) {
      console.error('Lỗi phân tích gói tin từ Client:', err.message);
    }
  });

  clientWs.on('close', () => {
    console.log('👋 Client ngắt kết nối khỏi Proxy.');
    if (geminiWs && geminiWs.readyState !== WebSocket.CLOSED) {
      geminiWs.removeAllListeners();
      try {
        geminiWs.close();
      } catch {
        // ignore
      }
    }
  });
});
