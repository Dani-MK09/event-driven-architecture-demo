import amqp from 'amqplib';
import type { PaymentCompletedEvent } from '../../contracts/events/payment.completed';
import type { RestaurantPreparingEvent } from '../../contracts/events/restaurant.preparing';
import type { FoodReadyEvent } from '../../contracts/events/food.ready';

async function consume() {
  const conn = await amqp.connect('amqp://localhost');
  const channel = await conn.createChannel();

  // Cola que escucha
  const queueToConsume = 'payment.completed';
  await channel.assertQueue(queueToConsume);

  console.log('[Restaurant Service] Esperando eventos de payment.completed...');

  channel.consume(queueToConsume, async (msg) => {
    if (msg !== null) {
      const event: PaymentCompletedEvent = JSON.parse(msg.content.toString());
      console.log(`[Restaurant] Pago confirmado para orden ${event.orderId}. Preparando comida...`);

      // Publicar evento: restaurant.preparing
      const preparingEvent: RestaurantPreparingEvent = {
        eventType: 'restaurant.preparing',
        orderId: event.orderId,
        restaurantId: 'rest-001',
        estimatedReadyTime: new Date(Date.now() + 10000).toISOString(),
        timestamp: new Date().toISOString(),
      };

      await channel.assertQueue('restaurant.preparing');
      channel.sendToQueue(
        'restaurant.preparing',
        Buffer.from(JSON.stringify(preparingEvent))
      );
      console.log(`[Restaurant] Evento publicado: restaurant.preparing para orden ${event.orderId}`);

      // Simular tiempo de preparación (5 segundos)
      setTimeout(async () => {
        const foodReadyEvent: FoodReadyEvent = {
          eventType: 'food.ready',
          orderId: event.orderId,
          restaurantId: 'rest-001',
          restaurantAddress: 'Calle Principal 123',
          timestamp: new Date().toISOString(),
        };

        await channel.assertQueue('food.ready');
        channel.sendToQueue(
          'food.ready',
          Buffer.from(JSON.stringify(foodReadyEvent))
        );
        console.log(`[Restaurant] ✅ Comida lista para orden ${event.orderId}`);
      }, 5000);

      channel.ack(msg);
    }
  });
}

consume();