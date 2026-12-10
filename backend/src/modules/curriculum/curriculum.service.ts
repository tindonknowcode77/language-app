import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Course, CourseDocument } from './schemas/course.schema';
import { Lesson, LessonDocument, LessonExercise } from './schemas/lesson.schema';
import { Vocab, VocabDocument } from './schemas/vocab.schema';

export interface LessonDetailResult extends Lesson {
  _id: Types.ObjectId;
  vocab: Array<Vocab & { _id: Types.ObjectId }>;
}

export interface DictionaryLookupResult {
  term: string;
  phonetic: string;
  audioUrl: string;
  partOfSpeech: string;
  exampleSentence: string;
  definition: string;
}

export interface GenerateLessonInput {
  topic: string;
  level?: string;
  vocabCount?: number;
  exerciseCount?: number;
}

interface GeneratedLessonPayload {
  title: string;
  summary: string;
  estimatedMinutes: number;
  vocab: Array<{
    term: string;
    phonetic?: string;
    translation: string;
    partOfSpeech?: string;
    exampleSentence?: string;
    exampleTranslation?: string;
  }>;
  exercises: Array<{
    id?: string;
    type?: 'multiple_choice' | 'listening' | 'speaking' | 'fill_blank';
    prompt: string;
    options: string[];
    correctAnswer: string;
  }>;
}

@Injectable()
export class CurriculumService {
  private readonly logger = new Logger(CurriculumService.name);

  constructor(
    @InjectModel(Course.name)
    private readonly courseModel: Model<CourseDocument>,
    @InjectModel(Lesson.name)
    private readonly lessonModel: Model<LessonDocument>,
    @InjectModel(Vocab.name)
    private readonly vocabModel: Model<VocabDocument>,
    private readonly configService: ConfigService,
  ) {}

  async findAllCourses(
    targetLanguage?: string,
    includeUnpublished = false,
  ): Promise<Array<Course & { _id: Types.ObjectId }>> {
    const filter: Record<string, unknown> = includeUnpublished
      ? {}
      : { isPublished: true };
    if (targetLanguage) {
      filter.targetLanguage = targetLanguage;
    }
    return this.courseModel
      .find(filter)
      .sort({ order: 1, createdAt: 1 })
      .lean<Array<Course & { _id: Types.ObjectId }>>()
      .exec();
  }

  async findCourseLessons(courseId: string): Promise<{
    course: Course & { _id: Types.ObjectId };
    lessons: Array<Lesson & { _id: Types.ObjectId }>;
  }> {
    const course = await this.courseModel
      .findById(courseId)
      .lean<Course & { _id: Types.ObjectId }>()
      .exec();
    if (!course) {
      throw new NotFoundException('Course not found');
    }
    const lessons = await this.lessonModel
      .find({ courseId: new Types.ObjectId(courseId) })
      .sort({ order: 1, createdAt: 1 })
      .lean<Array<Lesson & { _id: Types.ObjectId }>>()
      .exec();

    return { course, lessons };
  }

  async findLessonDetail(lessonId: string): Promise<LessonDetailResult> {
    const lesson = await this.lessonModel
      .findById(lessonId)
      .lean<Lesson & { _id: Types.ObjectId }>()
      .exec();
    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    const vocab = await this.vocabModel
      .find({ lessonId: new Types.ObjectId(lessonId) })
      .lean<Array<Vocab & { _id: Types.ObjectId }>>()
      .exec();

    return { ...lesson, vocab };
  }

  async createCourse(payload: Partial<Course>) {
    const course = new this.courseModel(payload);
    return course.save();
  }

  async updateCourse(courseId: string, payload: Partial<Course>) {
    const updated = await this.courseModel
      .findByIdAndUpdate(courseId, { $set: payload }, { new: true })
      .exec();
    if (!updated) {
      throw new NotFoundException('Course not found');
    }
    return updated;
  }

  async deleteCourse(courseId: string) {
    const courseObjectId = new Types.ObjectId(courseId);
    const lessons = await this.lessonModel
      .find({ courseId: courseObjectId })
      .select('_id')
      .lean()
      .exec();
    const lessonIds = lessons.map((l) => l._id);

    if (lessonIds.length > 0) {
      await this.vocabModel.deleteMany({ lessonId: { $in: lessonIds } }).exec();
      await this.lessonModel.deleteMany({ courseId: courseObjectId }).exec();
    }

    const deleted = await this.courseModel.findByIdAndDelete(courseId).exec();
    if (!deleted) {
      throw new NotFoundException('Course not found');
    }
    return { deleted: true, courseId };
  }

  async createLesson(courseId: string, payload: Partial<Lesson>) {
    const existingCount = await this.lessonModel
      .countDocuments({ courseId: new Types.ObjectId(courseId) })
      .exec();
    const lesson = new this.lessonModel({
      ...payload,
      order: payload.order ?? existingCount + 1,
      courseId: new Types.ObjectId(courseId),
    });
    return lesson.save();
  }

  async updateLesson(lessonId: string, payload: Partial<Lesson>) {
    const updated = await this.lessonModel
      .findByIdAndUpdate(lessonId, { $set: payload }, { new: true })
      .exec();
    if (!updated) {
      throw new NotFoundException('Lesson not found');
    }
    return updated;
  }

  async deleteLesson(lessonId: string) {
    await this.vocabModel
      .deleteMany({ lessonId: new Types.ObjectId(lessonId) })
      .exec();
    const deleted = await this.lessonModel.findByIdAndDelete(lessonId).exec();
    if (!deleted) {
      throw new NotFoundException('Lesson not found');
    }
    return { deleted: true, lessonId };
  }

  async addExerciseToLesson(lessonId: string, exercise: LessonExercise) {
    const lesson = await this.lessonModel.findById(lessonId).exec();
    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }
    const nextExercise: LessonExercise = {
      ...exercise,
      id: exercise.id || `ex-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: exercise.type || 'multiple_choice',
    };
    lesson.exercises = [...(lesson.exercises ?? []), nextExercise];
    return lesson.save();
  }

  async deleteExerciseFromLesson(lessonId: string, exerciseId: string) {
    const lesson = await this.lessonModel.findById(lessonId).exec();
    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }
    lesson.exercises = (lesson.exercises ?? []).filter(
      (ex) => ex.id !== exerciseId,
    );
    return lesson.save();
  }

  async createVocab(lessonId: string, payload: Partial<Vocab>) {
    const vocab = new this.vocabModel({
      ...payload,
      lessonId: new Types.ObjectId(lessonId),
    });
    return vocab.save();
  }

  async bulkImportVocab(
    lessonId: string,
    items: Array<Partial<Vocab>>,
    autoEnrichAudio = false,
  ) {
    const lesson = await this.lessonModel.findById(lessonId).lean().exec();
    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }
    if (!Array.isArray(items) || items.length === 0) {
      throw new BadRequestException('items must be a non-empty array');
    }

    const lessonObjectId = new Types.ObjectId(lessonId);
    const docs = await Promise.all(
      items
        .filter((item) => item.term?.trim() && item.translation?.trim())
        .map(async (item) => {
          let phonetic = item.phonetic?.trim() ?? '';
          let audioUrl = item.audioUrl?.trim() ?? '';
          let partOfSpeech = item.partOfSpeech?.trim() || 'noun';
          let exampleSentence = item.exampleSentence?.trim() ?? '';

          if (autoEnrichAudio && (!audioUrl || !phonetic) && item.term) {
            const looked = await this.lookupFreeDictionary(item.term).catch(
              () => null,
            );
            if (looked) {
              phonetic = phonetic || looked.phonetic;
              audioUrl = audioUrl || looked.audioUrl;
              partOfSpeech = item.partOfSpeech?.trim() || looked.partOfSpeech;
              exampleSentence = exampleSentence || looked.exampleSentence;
            }
          }

          return {
            lessonId: lessonObjectId,
            term: item.term!.trim(),
            translation: item.translation!.trim(),
            phonetic,
            audioUrl,
            partOfSpeech,
            exampleSentence,
            exampleTranslation: item.exampleTranslation?.trim() ?? '',
            tags: item.tags ?? [],
          };
        }),
    );

    if (docs.length === 0) {
      throw new BadRequestException(
        'No valid vocabulary rows found (term and translation are required)',
      );
    }

    const inserted = await this.vocabModel.insertMany(docs);
    return { importedCount: inserted.length, items: inserted };
  }

  async deleteVocab(vocabId: string) {
    const deleted = await this.vocabModel.findByIdAndDelete(vocabId).exec();
    if (!deleted) {
      throw new NotFoundException('Vocab not found');
    }
    return { deleted: true, vocabId };
  }

  async lookupFreeDictionary(term: string): Promise<DictionaryLookupResult> {
    const cleaned = term.trim().toLowerCase();
    if (!cleaned) {
      throw new BadRequestException('term query parameter is required');
    }

    const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(
      cleaned,
    )}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new NotFoundException(
        `No dictionary entry found for "${term}" on Free Dictionary API`,
      );
    }

    const data = (await response.json()) as Array<{
      word?: string;
      phonetic?: string;
      phonetics?: Array<{ text?: string; audio?: string }>;
      meanings?: Array<{
        partOfSpeech?: string;
        definitions?: Array<{ definition?: string; example?: string }>;
      }>;
    }>;

    const entry = data[0];
    const phonetic =
      entry?.phonetic ||
      entry?.phonetics?.find((p) => p.text)?.text ||
      '';
    const audioUrl =
      entry?.phonetics?.find((p) => p.audio && p.audio.length > 0)?.audio || '';
    const firstMeaning = entry?.meanings?.[0];
    const firstDef = firstMeaning?.definitions?.[0];
    const exampleWithText = entry?.meanings
      ?.flatMap((m) => m.definitions ?? [])
      .find((d) => d.example)?.example;

    return {
      term: entry?.word || cleaned,
      phonetic,
      audioUrl,
      partOfSpeech: firstMeaning?.partOfSpeech || 'noun',
      exampleSentence: exampleWithText || '',
      definition: firstDef?.definition || '',
    };
  }

  async generateLessonWithAi(courseId: string, input: GenerateLessonInput) {
    const course = await this.courseModel.findById(courseId).lean().exec();
    if (!course) {
      throw new NotFoundException('Course not found');
    }

    const apiKey = this.configService.get<string>('GEMINI_API_KEY')?.trim();
    if (!apiKey) {
      throw new BadRequestException(
        'GEMINI_API_KEY is not configured in backend/.env. Add your Gemini API key to use AI lesson generation.',
      );
    }

    const model = this.configService.getOrThrow<string>('GEMINI_MODEL');
    const vocabCount = Math.min(12, Math.max(3, input.vocabCount ?? 6));
    const exerciseCount = Math.min(8, Math.max(2, input.exerciseCount ?? 4));
    const level = input.level || course.level || 'A1';

    const prompt = [
      `Create a structured language lesson in strict JSON format.`,
      `Course source language: ${course.sourceLanguage}, target language: ${course.targetLanguage}, CEFR level: ${level}.`,
      `Topic: "${input.topic}".`,
      `Generate exactly ${vocabCount} practical vocabulary items and ${exerciseCount} multiple_choice exercises.`,
      `Return ONLY valid JSON with this exact schema:`,
      `{`,
      `  "title": "Lesson title",`,
      `  "summary": "Short 1-sentence lesson summary",`,
      `  "estimatedMinutes": 5,`,
      `  "vocab": [`,
      `    { "term": "...", "phonetic": "...", "translation": "... (in ${course.sourceLanguage})", "partOfSpeech": "noun|verb|adjective|phrase", "exampleSentence": "... (in ${course.targetLanguage})", "exampleTranslation": "... (in ${course.sourceLanguage})" }`,
      `  ],`,
      `  "exercises": [`,
      `    { "type": "multiple_choice", "prompt": "...", "options": ["A", "B", "C", "D"], "correctAnswer": "exact match to one of options" }`,
      `  ]`,
      `}`,
    ].join('\n');

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey,
    )}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      this.logger.error(`Gemini generation failed (${response.status}): ${errBody}`);
      throw new BadRequestException(
        `Gemini API request failed (HTTP ${response.status})`,
      );
    }

    const payload = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!rawText) {
      throw new BadRequestException('Gemini API returned an empty response');
    }

    let generated: GeneratedLessonPayload;
    try {
      const cleanedJson = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/, '');
      generated = JSON.parse(cleanedJson) as GeneratedLessonPayload;
    } catch {
      throw new BadRequestException('Failed to parse JSON generated by Gemini');
    }

    const normalizedExercises: LessonExercise[] = (generated.exercises ?? []).map(
      (ex, idx) => ({
        id: ex.id || `ai-ex-${Date.now()}-${idx + 1}`,
        type: ex.type || 'multiple_choice',
        prompt: ex.prompt,
        options: Array.isArray(ex.options) ? ex.options : [],
        correctAnswer: ex.correctAnswer,
      }),
    );

    const createdLesson = await this.createLesson(courseId, {
      title: generated.title || input.topic,
      summary: generated.summary || '',
      estimatedMinutes: generated.estimatedMinutes || 5,
      exercises: normalizedExercises,
    });

    const isEnglish = course.targetLanguage.toLowerCase().startsWith('en');
    const imported = await this.bulkImportVocab(
      String(createdLesson._id),
      generated.vocab ?? [],
      isEnglish,
    );

    return {
      lesson: createdLesson,
      vocabCount: imported.importedCount,
      exerciseCount: normalizedExercises.length,
    };
  }
}
