//Todos los servicios necesitan saber qué se pidió, quién lo pidió y dónde entregarlo.
export interface OrderPlacedEvent {
  eventType: 'order.placed';
  orderId: string;
  userId: string;
  total: number;
  items: Array<{
    productId: string;
    quantity: number;
    price: number;
  }>;
  restaurantId: string;
  deliveryAddress: string;
  timestamp: string;
}