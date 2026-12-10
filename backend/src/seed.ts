import 'reflect-metadata';
import * as bcrypt from 'bcryptjs';
import * as dns from 'dns';
import mongoose from 'mongoose';
import * as fs from 'fs';
import * as path from 'path';
import { User, UserSchema } from './modules/users/schemas/user.schema';
import { Course, CourseSchema } from './modules/curriculum/schemas/course.schema';
import { Lesson, LessonSchema } from './modules/curriculum/schemas/lesson.schema';
import { Vocab, VocabSchema } from './modules/curriculum/schemas/vocab.schema';
import { SrsCard, SrsCardSchema } from './modules/srs/schemas/srs-card.schema';

function loadEnvFile(): void {
  const envPath = path.resolve(__dirname, '../.env');
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    const value = line.slice(eqIdx + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

async function seed() {
  loadEnvFile();
  if (process.env.DNS_SERVERS) {
    const servers = process.env.DNS_SERVERS.split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (servers.length > 0) {
      dns.setServers(servers);
    }
  }
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is required in backend/.env');
  }
  await mongoose.connect(uri);
  console.log(`Connected to MongoDB: ${uri}`);

  const UserModel = mongoose.model(User.name, UserSchema);
  const CourseModel = mongoose.model(Course.name, CourseSchema);
  const LessonModel = mongoose.model(Lesson.name, LessonSchema);
  const VocabModel = mongoose.model(Vocab.name, VocabSchema);
  const SrsCardModel = mongoose.model(SrsCard.name, SrsCardSchema);

  // 1. Optional Seed User (configured via SEED_USER_EMAIL & SEED_USER_PASSWORD in .env)
  const seedEmail = process.env.SEED_USER_EMAIL;
  const seedPassword = process.env.SEED_USER_PASSWORD;
  let seedUser: { _id: mongoose.Types.ObjectId } | null = null;

  if (seedEmail && seedPassword) {
    const passwordHash = await bcrypt.hash(seedPassword, 10);
    seedUser = await UserModel.findOneAndUpdate(
      { email: seedEmail.toLowerCase().trim() },
      {
        $setOnInsert: {
          email: seedEmail.toLowerCase().trim(),
          passwordHash,
          displayName: process.env.SEED_USER_NAME || seedEmail.split('@')[0],
          nativeLanguage: 'vi',
          targetLanguage: 'en',
          dailyGoalMinutes: 15,
          xp: 0,
          streakCount: 0,
          lastActiveDate: null,
        },
      },
      { upsert: true, new: true },
    );
  }

  // 2. Starter Course
  const course = await CourseModel.findOneAndUpdate(
    { title: 'English Foundations (A1)' },
    {
      $set: {
        description:
          'Essential daily greetings, introductions, and cafe conversations.',
        sourceLanguage: 'vi',
        targetLanguage: 'en',
        level: 'A1',
        order: 1,
        isPublished: true,
      },
    },
    { upsert: true, new: true },
  );

  // 3. Lessons
  const lesson1 = await LessonModel.findOneAndUpdate(
    { courseId: course._id, title: 'Greetings & Introductions' },
    {
      $set: {
        summary:
          'Learn how to say hello, introduce yourself, and ask how someone is doing.',
        order: 1,
        estimatedMinutes: 5,
        exercises: [
          {
            id: 'ex-1',
            type: 'multiple_choice',
            prompt: 'How do you say "Chào buổi sáng" in English?',
            options: ['Good night', 'Good morning', 'See you later', 'Excuse me'],
            correctAnswer: 'Good morning',
          },
          {
            id: 'ex-2',
            type: 'multiple_choice',
            prompt: 'Choose the best reply to "Hi, I am Anna."',
            options: [
              'Nice to meet you!',
              'Where is the station?',
              'Two coffees, please.',
              'Good evening.',
            ],
            correctAnswer: 'Nice to meet you!',
          },
        ],
      },
    },
    { upsert: true, new: true },
  );

  const lesson2 = await LessonModel.findOneAndUpdate(
    { courseId: course._id, title: 'Ordering at a Café' },
    {
      $set: {
        summary: 'Polite phrases for ordering drinks and asking for the check.',
        order: 2,
        estimatedMinutes: 6,
        exercises: [
          {
            id: 'ex-3',
            type: 'multiple_choice',
            prompt: 'Which phrase is polite when ordering?',
            options: [
              'Give me coffee.',
              'I would like a coffee, please.',
              'Coffee now.',
              'Where coffee?',
            ],
            correctAnswer: 'I would like a coffee, please.',
          },
        ],
      },
    },
    { upsert: true, new: true },
  );

  // 4. Vocabulary
  const vocabEntries = [
    {
      lessonId: lesson1._id,
      term: 'Good morning',
      phonetic: '/ɡʊd ˈmɔːr.nɪŋ/',
      translation: 'Chào buổi sáng',
      partOfSpeech: 'phrase',
      exampleSentence: 'Good morning! How are you today?',
      exampleTranslation: 'Chào buổi sáng! Hôm nay bạn thế nào?',
      tags: ['greeting', 'A1'],
    },
    {
      lessonId: lesson1._id,
      term: 'Nice to meet you',
      phonetic: '/naɪs tuː miːt juː/',
      translation: 'Rất vui được gặp bạn',
      partOfSpeech: 'phrase',
      exampleSentence: 'Hi, I am Minh. Nice to meet you!',
      exampleTranslation: 'Xin chào, mình là Minh. Rất vui được gặp bạn!',
      tags: ['introduction', 'A1'],
    },
    {
      lessonId: lesson2._id,
      term: 'I would like a coffee',
      phonetic: '/aɪ wʊd laɪk ə ˈkɒf.i/',
      translation: 'Tôi muốn gọi một ly cà phê',
      partOfSpeech: 'phrase',
      exampleSentence: 'I would like an iced coffee, please.',
      exampleTranslation: 'Làm ơn cho tôi một ly cà phê đá.',
      tags: ['cafe', 'A1'],
    },
  ];

  for (const item of vocabEntries) {
    const vocab = await VocabModel.findOneAndUpdate(
      { lessonId: item.lessonId, term: item.term },
      { $set: item },
      { upsert: true, new: true },
    );

    if (seedUser) {
      await SrsCardModel.findOneAndUpdate(
        { userId: seedUser._id, vocabId: vocab._id },
        {
          $setOnInsert: {
            userId: seedUser._id,
            vocabId: vocab._id,
            easeFactor: 2.5,
            intervalDays: 0,
            repetitions: 0,
            lapses: 0,
            nextReviewAt: new Date(),
          },
        },
        { upsert: true, new: true },
      );
    }
  }

  console.log('Seed complete!');
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
