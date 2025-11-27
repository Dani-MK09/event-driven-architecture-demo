import { prisma } from '../../db/prisma';
import { v4 as uuidv4 } from 'uuid';
import type { OrderPlacedEvent } from '../../../contracts/events/order.placed';

interface CreateOrderParams {
  orderId: string;
  userId: string;
  total: number;
  items: Array<{
    productId: string;
    name: string;
    quantity: number;
    price: number;
  }>;
  restaurantId: string;
  deliveryAddress: string;
}

export async function createOrder(params: CreateOrderParams) {
  await prisma.$transaction(async (tx) => {
    // Guardar el pedido
    await tx.order.create({
      data: {
        id: params.orderId,
        userId: params.userId,
        total: params.total,
        restaurantId: params.restaurantId,
        deliveryAddress: params.deliveryAddress,
        status: 'pending',
        items: {
          create: params.items.map(item => ({
            id: uuidv4(),
            productId: item.productId,
            name: item.name,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
    });

    // Crear el evento completo
    const orderPlacedEvent: OrderPlacedEvent = {
      eventType: 'order.placed',
      orderId: params.orderId,
      userId: params.userId,
      total: params.total,
      items: params.items,
      restaurantId: params.restaurantId,
      deliveryAddress: params.deliveryAddress,
      timestamp: new Date().toISOString(),
    };

    // Guardar evento en tabla outbox
    await tx.outbox.create({
      data: {
        id: uuidv4(),
        event_type: 'order.placed',
        payload: orderPlacedEvent as any,
      },
    });

    console.log(`[Monolith] Pedido ${params.orderId} creado con ${params.items.length} items y evento en outbox.`);
  });
}

// Nueva función para actualizar el estado del pedido
export async function updateOrderStatus(orderId: string, status: string) {
  await prisma.order.update({
    where: { id: orderId },
    data: { status },
  });
  console.log(`[Monolith] Estado del pedido ${orderId} actualizado a: ${status}`);
}