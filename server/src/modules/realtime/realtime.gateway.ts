import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { WsAuthGuard } from './ws-auth.guard';
import { FilterService } from '../filter/filter.service';
import { PriceService } from '../price/price.service';
import { ProductService } from '../product/product.service';

@WebSocketGateway({
  cors: { origin: true, credentials: true },
  namespace: 'realtime',
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private clientRooms: Map<string, Set<string>> = new Map();

  constructor(
    private filterService: FilterService,
    private priceService: PriceService,
    private productService: ProductService,
  ) {}

  handleConnection(client: Socket) {
    console.log(`[WS] Client connected: ${client.id}`);
    this.clientRooms.set(client.id, new Set());
  }

  handleDisconnect(client: Socket) {
    console.log(`[WS] Client disconnected: ${client.id}`);
    this.clientRooms.delete(client.id);
  }

  @SubscribeMessage('subscribe:search')
  handleSubscribeSearch(@ConnectedSocket() client: Socket, @MessageBody() data: { searchId: string }) {
    const room = `search:${data.searchId}`;
    client.join(room);
    this.clientRooms.get(client.id)?.add(room);
    return { event: 'subscribed', data: { searchId: data.searchId } };
  }

  @SubscribeMessage('subscribe:price')
  handleSubscribePrice(@ConnectedSocket() client: Socket, @MessageBody() data: { productId: string }) {
    const room = `price:${data.productId}`;
    client.join(room);
    this.clientRooms.get(client.id)?.add(room);
    return { event: 'subscribed', data: { productId: data.productId } };
  }

  @SubscribeMessage('filter:apply')
  async handleApplyFilter(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { searchId: string; filterText: string; items: any[] },
  ) {
    try {
      const filter = await this.filterService.parseFilter(data.filterText);
      const filtered = this.filterService.applyFilters(data.items, filter);
      const chips = this.filterService.toFilterChips(filter);

      // Send filtered results back to the client
      client.emit('search:filtered', {
        searchId: data.searchId,
        filter,
        chips,
        items: filtered,
        total: filtered.length,
        originalTotal: data.items.length,
      });

      // Also broadcast to room
      this.server.to(`search:${data.searchId}`).emit('search:filtered', {
        searchId: data.searchId,
        filter,
        chips,
        items: filtered,
        total: filtered.length,
        originalTotal: data.items.length,
      });
    } catch (err) {
      client.emit('error', { message: '过滤失败', error: err.message });
    }
  }

  @SubscribeMessage('price:refresh')
  async handlePriceRefresh(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { productId: string },
  ) {
    try {
      const product = await this.productService.findById(data.productId);
      const comparison = await this.priceService.comparePrices(product);
      const history = await this.priceService.getPriceHistory(data.productId, 90);

      this.server.to(`price:${data.productId}`).emit('price:update', {
        productId: data.productId,
        comparison,
        history,
      });

      client.emit('price:update', { productId: data.productId, comparison, history });
    } catch (err) {
      client.emit('error', { message: '价格刷新失败', error: err.message });
    }
  }

  // Broadcast helpers called from other services
  broadcastSearchUpdate(searchId: string, progress: any) {
    this.server.to(`search:${searchId}`).emit('search:update', progress);
  }

  broadcastPriceUpdate(productId: string, data: any) {
    this.server.to(`price:${productId}`).emit('price:update', data);
  }
}
