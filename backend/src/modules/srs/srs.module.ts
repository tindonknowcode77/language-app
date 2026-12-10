import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from '../users/users.module';
import { SrsCard, SrsCardSchema } from './schemas/srs-card.schema';
import { SrsController } from './srs.controller';
import { SrsService } from './srs.service';

@Module({
  imports: [
    UsersModule,
    MongooseModule.forFeature([{ name: SrsCard.name, schema: SrsCardSchema }]),
  ],
  controllers: [SrsController],
  providers: [SrsService],
  exports: [SrsService],
})
export class SrsModule {}
