import 'reflect-metadata';
import * as dns from 'dns';
import * as fs from 'fs';
import * as path from 'path';
import mongoose from 'mongoose';
import {
  NormalizedDictionaryRow,
  getFirstLetter,
  normalizeEntriesFromJlptCsv,
  normalizeEntriesFromJson,
  resolveLocalPublicFile,
} from './modules/dictionary/dictionary-parsers';
import {
  ENGLISH_WORDS_LIST_URL,
  HSK_VOCABULARY_URL,
  WEBSTER_DICTIONARY_URL,
} from './modules/dictionary/dictionary.service';
import {
  DictionaryEntry,
  DictionaryEntrySchema,
  DictionarySource,
} from './modules/dictionary/schemas/dictionary-entry.schema';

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

function parseArg(name: string): string | undefined {
  const prefix = `--${name}=`;
  const found = process.argv.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length).trim() : undefined;
}

async function importSource(
  model: mongoose.Model<DictionaryEntry>,
  url: string,
  source: DictionarySource,
  limit?: number,
  localFilename?: string,
) {
  const localFile = localFilename
    ? resolveLocalPublicFile(localFilename)
    : null;

  let entries: NormalizedDictionaryRow[] = [];

  if (source === 'jlpt' || localFilename?.endsWith('.csv')) {
    if (!localFile) {
      throw new Error(`Local file web/public/${localFilename} not found`);
    }
    console.log(`\nReading local ${localFile}...`);
    const csvText = fs.readFileSync(localFile, 'utf-8');
    entries = normalizeEntriesFromJlptCsv(csvText, limit);
  } else {
    let raw: unknown;
    if (localFile) {
      console.log(`\nReading local ${localFile}...`);
      raw = JSON.parse(fs.readFileSync(localFile, 'utf-8')) as unknown;
    } else {
      console.log(`\nDownloading ${source} JSON from ${url}...`);
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} while downloading ${url}`);
      }
      raw = (await response.json()) as unknown;
    }
    entries = normalizeEntriesFromJson(raw, source, limit);
  }

  console.log(
    `Parsed ${entries.length.toLocaleString()} entries from ${source}. Importing into MongoDB...`,
  );

  const BATCH_SIZE = 5000;
  let totalUpserted = 0;
  let totalModified = 0;

  for (let i = 0; i < entries.length; i += BATCH_SIZE) {
    const batch = entries.slice(i, i + BATCH_SIZE);
    const ops: mongoose.AnyBulkWriteOperation<DictionaryEntry>[] = [];

    for (const item of batch) {
      const hasDef = item.definition.length > 0;
      const firstLetter =
        item.language === 'en'
          ? getFirstLetter(item.word)
          : getFirstLetter(item.pinyinSearch || '#');
      const wordLength = item.word.length;

      if (hasDef || item.language !== 'en') {
        ops.push({
          updateOne: {
            filter: { language: item.language, word: item.word },
            update: {
              $set: {
                displayWord: item.displayWord,
                language: item.language,
                definition: item.definition,
                hasDefinition: hasDef,
                ...(item.phonetic ? { phonetic: item.phonetic } : {}),
                ...(item.pinyinSearch ? { pinyinSearch: item.pinyinSearch } : {}),
                ...(item.traditional ? { traditional: item.traditional } : {}),
                ...(item.radical ? { radical: item.radical } : {}),
                ...(item.levels.length > 0 ? { levels: item.levels } : {}),
                ...(item.frequency ? { frequency: item.frequency } : {}),
                ...(item.partOfSpeech ? { partOfSpeech: item.partOfSpeech } : {}),
                firstLetter,
                wordLength,
                source,
              },
              $setOnInsert: {
                word: item.word,
                definitionVi: '',
                audioUrl: '',
                exampleSentence: '',
                ...(item.phonetic ? {} : { phonetic: '' }),
                ...(item.pinyinSearch ? {} : { pinyinSearch: '' }),
                ...(item.traditional ? {} : { traditional: '' }),
                ...(item.radical ? {} : { radical: '' }),
                ...(item.levels.length > 0 ? {} : { levels: [] }),
                ...(item.frequency ? {} : { frequency: 0 }),
                ...(item.partOfSpeech ? {} : { partOfSpeech: '' }),
              },
            },
            upsert: true,
          },
        });
      } else {
        ops.push({
          updateOne: {
            filter: { language: item.language, word: item.word },
            update: {
              $setOnInsert: {
                word: item.word,
                displayWord: item.displayWord,
                language: item.language,
                definition: '',
                definitionVi: '',
                hasDefinition: false,
                phonetic: '',
                pinyinSearch: '',
                traditional: '',
                radical: '',
                levels: [],
                frequency: 0,
                audioUrl: '',
                partOfSpeech: '',
                exampleSentence: '',
                firstLetter,
                wordLength,
                source,
              },
            },
            upsert: true,
          },
        });
      }
    }

    if (ops.length === 0) continue;
    const res = await model.bulkWrite(ops, { ordered: false });
    totalUpserted += res.upsertedCount;
    totalModified += res.modifiedCount;
    const done = Math.min(i + batch.length, entries.length);
    console.log(
      `[${source}] ${done.toLocaleString()} / ${entries.length.toLocaleString()} (new: ${totalUpserted.toLocaleString()}, updated: ${totalModified.toLocaleString()})`,
    );
  }
}

async function main() {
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

  const sourceArg = (parseArg('source') || 'all').toLowerCase();
  const limitRaw = parseArg('limit');
  const limit = limitRaw ? Number(limitRaw) : undefined;

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  const DictionaryModel = mongoose.model<DictionaryEntry>(
    DictionaryEntry.name,
    DictionaryEntrySchema,
  );

  // Migrate legacy unique word_1 index -> unique (language, word) so Japanese Kanji & Chinese Hanzi coexist!
  const existingIndexes = await DictionaryModel.collection.indexes();
  const legacyUniqueWordIdx = existingIndexes.find(
    (idx) =>
      idx.name === 'word_1' &&
      idx.unique === true &&
      Object.keys(idx.key ?? {}).length === 1,
  );
  if (legacyUniqueWordIdx) {
    console.log(
      'Upgrading MongoDB unique index word_1 -> (language, word) & backfilling language="en"...',
    );
    await DictionaryModel.collection.dropIndex('word_1');
    const backfill = await DictionaryModel.updateMany(
      { language: { $exists: false } },
      { $set: { language: 'en' } },
    );
    console.log(`Backfilled language="en" on ${backfill.modifiedCount.toLocaleString()} docs`);
  }

  await DictionaryModel.syncIndexes();

  if (sourceArg === 'jlpt' || sourceArg === 'all') {
    await importSource(DictionaryModel, '', 'jlpt', limit, 'jlpt.csv');
  }
  if (sourceArg === 'hsk' || sourceArg === 'all') {
    await importSource(
      DictionaryModel,
      HSK_VOCABULARY_URL,
      'hsk',
      limit,
      'hsk.json',
    );
  }
  if (sourceArg === 'webster' || sourceArg === 'both' || sourceArg === 'all') {
    await importSource(
      DictionaryModel,
      WEBSTER_DICTIONARY_URL,
      'webster',
      limit,
      'dictionary.json',
    );
  }
  if (sourceArg === 'wordlist' || sourceArg === 'both') {
    await importSource(
      DictionaryModel,
      ENGLISH_WORDS_LIST_URL,
      'wordlist',
      limit,
    );
  }

  const total = await DictionaryModel.estimatedDocumentCount();
  console.log(
    `\nDictionary seed complete! Total dictionary entries in MongoDB: ${total.toLocaleString()}`,
  );
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Dictionary seed failed:', err);
  process.exit(1);
});
