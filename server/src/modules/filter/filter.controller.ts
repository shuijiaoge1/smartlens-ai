import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { FilterService } from './filter.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('filter')
export class FilterController {
  constructor(private filterService: FilterService) {}

  @UseGuards(JwtAuthGuard)
  @Post('parse')
  async parse(@Body() body: { text: string }) {
    const filter = await this.filterService.parseFilter(body.text);
    return {
      filter,
      chips: this.filterService.toFilterChips(filter),
    };
  }
}
