import { Controller, Query, UseGuards, Sse } from '@nestjs/common';
import { Observable } from 'rxjs';
import { SearchService } from './search.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('search')
export class SearchController {
  constructor(private searchService: SearchService) {}

  /**
   * Main photo search endpoint with SSE streaming
   */
  @UseGuards(JwtAuthGuard)
  @Sse('photo')
  searchByPhoto(@Query() query: { imageId: string; filterText?: string }): Observable<any> {
    return new Observable((subscriber) => {
      (async () => {
        try {
          for await (const progress of this.searchService.searchByPhoto(query.imageId, query.filterText)) {
            subscriber.next(JSON.stringify(progress));
            if (progress.status === 'done' || progress.status === 'error') {
              subscriber.complete();
            }
          }
        } catch (err) {
          subscriber.next(JSON.stringify({ status: 'error', error: err.message }));
          subscriber.complete();
        }
      })();
    });
  }
}
