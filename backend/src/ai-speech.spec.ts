import { describe, expect, it } from 'vitest';
import { ConfigService } from '@nestjs/config';
import { AiSpeechService } from './modules/ai-speech/ai-speech.service';

describe('AiSpeechService', () => {
  const mockConfig = {
    get: () => undefined,
  } as unknown as ConfigService;

  it('scores a perfect spoken phrase at 100%', async () => {
    const service = new AiSpeechService(mockConfig);
    const result = await service.evaluatePronunciation({
      targetText: 'Good morning! How are you?',
      spokenText: 'good morning how are you',
    });

    expect(result.accuracyScore).toBe(100);
    expect(result.overallScore).toBe(100);
    expect(result.missingWords).toEqual([]);
    expect(result.provider).toBe('heuristic');
  });

  it('identifies missing words and lowers score proportionally', async () => {
    const service = new AiSpeechService(mockConfig);
    const result = await service.evaluatePronunciation({
      targetText: 'I would like a coffee',
      spokenText: 'I like coffee',
    });

    expect(result.missingWords).toEqual(['would', 'a']);
    expect(result.accuracyScore).toBe(60);
    expect(result.overallScore).toBeLessThan(100);
  });
});
