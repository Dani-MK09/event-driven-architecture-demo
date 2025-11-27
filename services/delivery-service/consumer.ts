import amqp from 'amqplib';
import type { FoodReadyEvent } from '../../contracts/events/food.ready';
import type { DeliveryAssignedEvent } from '../../contracts/events/delivery.assigned';
import type { OrderDeliveredEvent } from '../../contracts/events/order.delivered';

async function consume() {
  const conn = await amqp.connect('amqp://localhost');
  const channel = await conn.createChannel();

  const queueToConsume = 'food.ready';
  await channel.assertQueue(queueToConsume);

  console.log('[Delivery Service] Esperando eventos de food.ready...');

  channel.consume(queueToConsume, async (msg) => {
    if (msg !== null) {
      const event: FoodReadyEvent = JSON.parse(msg.content.toString());
      console.log(`[Delivery Service] Comida lista para orden ${event.orderId}. Asignando repartidor...`);

      // Publicar evento: delivery.assigned
      const deliveryAssignedEvent: DeliveryAssignedEvent = {
        eventType: 'delivery.assigned',
        orderId: event.orderId,
        deliveryId: `del-${Date.now()}`,
        driverId: 'driver-123',
        driverName: 'Juan Pérez',
        estimatedDeliveryTime: new Date(Date.now() + 10000).toISOString(),
        timestamp: new Date().toISOString(),
      };

      await channel.assertQueue('delivery.assigned');
      channel.sendToQueue(
        'delivery.assigned',
        Buffer.from(JSON.stringify(deliveryAssignedEvent))
      );
      console.log(`[Delivery Service] Repartidor asignado para orden ${event.orderId}`);

      // Simular tiempo de entrega (5 segundos)
      setTimeout(async () => {
        const orderDeliveredEvent: OrderDeliveredEvent = {
          eventType: 'order.delivered',
          orderId: event.orderId,
          deliveryId: deliveryAssignedEvent.deliveryId,
          deliveredAt: new Date().toISOString(),
          timestamp: new Date().toISOString(),
        };

        await channel.assertQueue('order.delivered');
        channel.sendToQueue(
          'order.delivered',
          Buffer.from(JSON.stringify(orderDeliveredEvent))
        );
        console.log(`[Delivery Service] ✅ Pedido entregado: ${event.orderId}`);
      }, 5000);

      channel.ack(msg);
    }
  });
}

consume();