import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CurriculumModule } from '../curriculum/curriculum.module';
import { Vocab, VocabSchema } from '../curriculum/schemas/vocab.schema';
import { SrsModule } from '../srs/srs.module';
import { DictionaryController } from './dictionary.controller';
import { DictionaryService } from './dictionary.service';
import {
  DictionaryEntry,
  DictionaryEntrySchema,
} from './schemas/dictionary-entry.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DictionaryEntry.name, schema: DictionaryEntrySchema },
      { name: Vocab.name, schema: VocabSchema },
    ]),
    CurriculumModule,
    SrsModule,
  ],
  controllers: [DictionaryController],
  providers: [DictionaryService, RolesGuard],
  exports: [DictionaryService],
})
export class DictionaryModule {}
