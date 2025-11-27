import amqp from 'amqplib';
import type { PaymentCompletedEvent } from '../../contracts/events/payment.completed';

async function consume() {
  const conn = await amqp.connect('amqp://localhost');
  const channel = await conn.createChannel();

  // Cola que escucha (órdenes creadas)
  const queueToConsume = 'order.created';
  await channel.assertQueue(queueToConsume);

  console.log('[Payment Service] Esperando eventos de order.created...');

  channel.consume(queueToConsume, async (msg) => {
    if (msg !== null) {
      const event = JSON.parse(msg.content.toString());
      console.log(`[Payment Service] Procesando pago para el pedido ${event.orderId}...`);

      // Simular procesamiento de pago (2 segundos)
      setTimeout(async () => {
        // Crear y publicar evento payment.completed
        const paymentCompletedEvent: PaymentCompletedEvent = {
          eventType: 'payment.completed',
          orderId: event.orderId,
          userId: event.userId,
          paymentId: `pay-${Date.now()}`,
          amount: event.total,
          paymentMethod: 'card',
          timestamp: new Date().toISOString(),
        };

        await channel.assertQueue('payment.completed');
        channel.sendToQueue(
          'payment.completed',
          Buffer.from(JSON.stringify(paymentCompletedEvent))
        );
        console.log(`[Payment Service] ✅ Pago completado para orden ${event.orderId}`);
      }, 2000);

      channel.ack(msg);
    }
  });
}


consume();
