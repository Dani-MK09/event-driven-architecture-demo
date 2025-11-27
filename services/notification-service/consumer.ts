import amqp from 'amqplib';
import type { DeliveryAssignedEvent } from '../../contracts/events/delivery.assigned';
import type { OrderDeliveredEvent } from '../../contracts/events/order.delivered';
import type { FoodReadyEvent } from '../../contracts/events/food.ready';
import type { OrderPlacedEvent } from '../../contracts/events/order.placed';
import type { PaymentCompletedEvent } from '../../contracts/events/payment.completed';
import type { RestaurantPreparingEvent } from '../../contracts/events/restaurant.preparing';

async function consume() {
  const conn = await amqp.connect('amqp://localhost');
  const channel = await conn.createChannel();
    const queuesToConsume = [
    'order.placed',
    'payment.completed',
    'restaurant.preparing',
    'food.ready',
    'delivery.assigned',
    'order.delivered',
  ];
    for (const queue of queuesToConsume) {
    await channel.assertQueue(queue);
    console.log(`[Notification Service] Esperando eventos de ${queue}...`);
    channel.consume(queue, (msg) => {
        if (msg !== null) { 
        const event = JSON.parse(msg.content.toString());
        switch (event.eventType) {
            case 'order.placed': 
            const orderPlacedEvent = event as OrderPlacedEvent;
            console.log(`[Notification Service] 📦 Nuevo pedido recibido: ${orderPlacedEvent.orderId}`);
            break;
            case 'payment.completed':
            const paymentCompletedEvent = event as PaymentCompletedEvent;
            console.log(`[Notification Service] 💰 Pago confirmado para el pedido ${paymentCompletedEvent.orderId}`);
            break;
            case 'restaurant.preparing':
            const restaurantPreparingEvent = event as RestaurantPreparingEvent;
            console.log(`[Notification Service] 🍳 Su comida para el pedido ${restaurantPreparingEvent.orderId} está en preparación. Tiempo estimado: ${new Date(restaurantPreparingEvent.estimatedReadyTime).toLocaleTimeString()}`);
            break;
            case 'food.ready':
            const foodReadyEvent = event as FoodReadyEvent;
            console.log(`[Notification Service] 🥡 Su comida para el pedido ${foodReadyEvent.orderId} está lista para ser recogida.`);
            break;
            case 'delivery.assigned':
            const deliveryAssignedEvent = event as DeliveryAssignedEvent;
            console.log(`[Notification Service] 🚚 Repartidor asignado para el pedido ${deliveryAssignedEvent.orderId}. Conductor: ${deliveryAssignedEvent.driverName}, Tiempo estimado de llegada: ${new Date(deliveryAssignedEvent.estimatedDeliveryTime).toLocaleTimeString()}`);
            break;
            case 'order.delivered':
            const orderDeliveredEvent = event as OrderDeliveredEvent;
            console.log(`[Notification Service] ✅ Su pedido ${orderDeliveredEvent.orderId} ha sido entregado. ¡Buen provecho!`);
            break;
            default:
            console.log(`[Notification Service] Evento desconocido recibido: ${event.eventType}`);
        }
        channel.ack(msg);
      }
    });
  }
}

consume().catch(console.error);
