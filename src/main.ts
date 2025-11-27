import { createOrder } from './modules/orders/order.service';
import { publishOutboxEvents } from './modules/outbox/outbox-publisher.ts';

async function main() {
  const orderId = 'order-' + Math.floor(Math.random() * 1000);
  
  console.log('🛒 Creando orden...');
  await createOrder({
    orderId,
    userId: 'user-001',
    total: 45.50,
    items: [
      {
        productId: 'prod-001',
        name: 'Pizza Margarita',
        quantity: 2,
        price: 15.00,
      },
      {
        productId: 'prod-002',
        name: 'Coca Cola',
        quantity: 2,
        price: 2.50,
      },
      {
        productId: 'prod-003',
        name: 'Tiramisu',
        quantity: 1,
        price: 12.50,
      },
    ],
    restaurantId: 'rest-001',
    deliveryAddress: 'Calle Principal 123, Madrid',
  });

  console.log('📤 Publicando eventos desde la outbox...');
  await publishOutboxEvents();
}

main().catch((err) => {
  console.error('❌ Error:', err);
});
