//DeliveryService necesita saber dónde recoger la comida.
export interface FoodReadyEvent {
  eventType: 'food.ready';
  orderId: string;
  restaurantId: string;
  restaurantAddress: string; // Donde el repartidor debe recoger
  timestamp: string;
}