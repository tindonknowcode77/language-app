/**
 * Unified API client barrel.
 * Individual domain modules live in `api-*.ts` and `exams-api.ts` for easy maintenance.
 */

import { authApi } from './api-auth';
import { curriculumApi } from './api-curriculum';
import { dictionaryApi } from './api-dictionary';
import { roleplayApi } from './api-roleplay';
import { srsApi } from './api-srs';
import { videoApi } from './api-video';
import { examsApi } from './exams-api';

export { getApiBaseUrl } from './api-http';

export const api = {
  ...authApi,
  ...curriculumApi,
  ...srsApi,
  ...dictionaryApi,
  ...roleplayApi,
  ...videoApi,
  ...examsApi,
};
