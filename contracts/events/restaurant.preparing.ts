//NotificationService necesita notificar al usuario con el tiempo estimado.
export interface RestaurantPreparingEvent {
  eventType: 'restaurant.preparing';
  orderId: string;
  restaurantId: string;
  estimatedReadyTime: string; // ISO 8601 timestamp
  timestamp: string;
}