import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Vocab, VocabSchema } from '../curriculum/schemas/vocab.schema';
import { SrsModule } from '../srs/srs.module';
import { UsersModule } from '../users/users.module';
import { RoleplayController } from './roleplay.controller';
import { RoleplayService } from './roleplay.service';
import { LiveSession, LiveSessionSchema } from './schemas/live-session.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Vocab.name, schema: VocabSchema },
      { name: LiveSession.name, schema: LiveSessionSchema },
    ]),
    UsersModule,
    SrsModule,
  ],
  controllers: [RoleplayController],
  providers: [RoleplayService],
  exports: [RoleplayService],
})
export class RoleplayModule {}
