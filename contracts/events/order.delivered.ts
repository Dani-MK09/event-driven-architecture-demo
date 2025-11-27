//OrderService actualiza el estado final y NotificationService confirma al usuario.
export interface OrderDeliveredEvent {
  eventType: 'order.delivered';
  orderId: string;
  deliveryId: string;
  deliveredAt: string;
  timestamp: string;
}