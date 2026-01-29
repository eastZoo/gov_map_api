import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AssetStatusDetailService } from './asset-status-detail.service';
import { SearchAssetStatusDetailDto } from './dto/search-asset-status-detail.dto';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AccessTokenGuard } from 'src/auth/guards/access-token.guard';
import { ApiResponse as ApiResponseType, responseObj } from 'src/libs/util/responseObj';
import { AssetStatusDetail } from 'src/entities/asset-status-detail.entity';

// @UseGuards(AccessTokenGuard)
@Controller('asset-status-detail')
export class AssetStatusDetailController {
  constructor(
    private readonly assetStatusDetailService: AssetStatusDetailService,
  ) {}

  @ApiOperation({ summary: '자산현황목록 검색' })
  @ApiResponse({
    status: 200,
    description: '검색 성공',
  })
  @Get('search')
  async search(
    @Query() searchDto: SearchAssetStatusDetailDto,
  ): Promise<ApiResponseType<AssetStatusDetail[]>> {
    const result = await this.assetStatusDetailService.search(searchDto);
    return responseObj.success(result, '검색이 완료되었습니다.');
  }
}
