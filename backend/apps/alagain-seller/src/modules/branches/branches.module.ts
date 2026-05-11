import { Module } from '@nestjs/common';
import { TypegooseModule } from 'nestjs-typegoose';
import { ALGNBranches } from 'apps/hc-be-common';
import { BranchesService } from './branches.service';
import { BranchesController } from './branches.controller';

@Module({
  imports: [TypegooseModule.forFeature([ALGNBranches])],
  controllers: [BranchesController],
  providers: [BranchesService],
})
export class BranchesModule {}
