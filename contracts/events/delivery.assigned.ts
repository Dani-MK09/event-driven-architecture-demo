//NotificationService necesita informar al usuario quién es su repartidor y cuándo llegará.
export interface DeliveryAssignedEvent {
  eventType: 'delivery.assigned';
  orderId: string;
  deliveryId: string;
  driverId: string;
  driverName: string;
  estimatedDeliveryTime: string;
  timestamp: string;
}