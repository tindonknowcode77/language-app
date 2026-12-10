import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Vocab, VocabSchema } from '../curriculum/schemas/vocab.schema';
import { SrsModule } from '../srs/srs.module';
import { UsersModule } from '../users/users.module';
import { RoleplayController } from './roleplay.controller';
import { RoleplayService } from './roleplay.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Vocab.name, schema: VocabSchema }]),
    UsersModule,
    SrsModule,
  ],
  controllers: [RoleplayController],
  providers: [RoleplayService],
  exports: [RoleplayService],
})
export class RoleplayModule {}
