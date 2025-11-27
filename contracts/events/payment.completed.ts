//RestaurantService necesita saber que el pago está confirmado para empezar a preparar. 
//DeliveryService también necesita el orderId para prepararse.
export interface PaymentCompletedEvent {
  eventType: 'payment.completed';
  orderId: string;
  userId: string;
  paymentId: string;
  amount: number;
  paymentMethod: string; // 'card', 'cash', etc.
  timestamp: string;
}