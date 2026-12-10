import {
  calculateSm2,
  isCardDue,
  Sm2CardState,
  Sm2Quality,
} from '../../core/srs/sm2';
import { offlineStorage } from '../../core/storage/offline.storage';
import { getApiBaseUrl } from '../auth';

export interface Flashcard {
  id: string;
  term: string;
  phonetic: string;
  translation: string;
  exampleSentence: string;
  srs: Sm2CardState;
}

interface RemoteDueCard {
  _id: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  nextReviewAt: string;
  lastReviewedAt?: string | null;
  vocabId?: {
    term?: string;
    phonetic?: string;
    translation?: string;
    exampleSentence?: string;
  };
}

const SRS_DECK_KEY = 'srs_deck';

export async function loadSrsDeck(accessToken: string): Promise<Flashcard[]> {
  try {
    const response = await fetch(`${getApiBaseUrl()}/srs/due`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (response.ok) {
      const json = (await response.json()) as { data?: RemoteDueCard[] };
      const cards: Flashcard[] = (json.data ?? []).map((item) => ({
        id: item._id,
        term: item.vocabId?.term ?? '',
        phonetic: item.vocabId?.phonetic ?? '',
        translation: item.vocabId?.translation ?? '',
        exampleSentence: item.vocabId?.exampleSentence ?? '',
        srs: {
          easeFactor: item.easeFactor,
          intervalDays: item.intervalDays,
          repetitions: item.repetitions,
          lapses: item.lapses,
          nextReviewAt: item.nextReviewAt,
          lastReviewedAt: item.lastReviewedAt ?? null,
        },
      }));
      await offlineStorage.setItem(SRS_DECK_KEY, cards);
      return cards;
    }
  } catch {
    // Fall back to previously synced offline cache
  }

  return (await offlineStorage.getItem<Flashcard[]>(SRS_DECK_KEY)) ?? [];
}

export function getDueFlashcards(deck: Flashcard[], now: Date = new Date()): Flashcard[] {
  return deck.filter((card) => isCardDue(card.srs, now));
}

export async function reviewFlashcard(
  deck: Flashcard[],
  cardId: string,
  quality: Sm2Quality,
  accessToken: string,
): Promise<Flashcard[]> {
  const updatedDeck = deck.map((card) =>
    card.id === cardId
      ? { ...card, srs: calculateSm2(card.srs, quality) }
      : card,
  );

  await offlineStorage.setItem(SRS_DECK_KEY, updatedDeck);

  try {
    const response = await fetch(
      `${getApiBaseUrl()}/srs/cards/${cardId}/review`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ quality }),
      },
    );
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
  } catch {
    await offlineStorage.enqueueSync({
      endpoint: `/srs/cards/${cardId}/review`,
      method: 'POST',
      payload: { quality },
    });
  }

  return updatedDeck;
}
