import { Module } from '@nestjs/common';
import { AssetStatusDetailController } from './asset-status-detail.controller';
import { AssetStatusDetailService } from './asset-status-detail.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssetStatusDetail } from 'src/entities/asset-status-detail.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AssetStatusDetail])],
  controllers: [AssetStatusDetailController],
  providers: [AssetStatusDetailService],
})
export class AssetStatusDetailModule {}
