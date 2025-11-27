# Arquitectura Event-Driven con Transactional Outbox Pattern

## Flujo de Eventos Completo

```mermaid
sequenceDiagram
    participant Client as Cliente
    participant API as API/Main
    participant DB as PostgreSQL
    participant Outbox as Outbox Publisher
    participant RabbitMQ as RabbitMQ
    participant Payment as Payment Service
    participant Restaurant as Restaurant Service
    participant Delivery as Delivery Service
    participant Notification as Notification Service

    Client->>API: Crear Orden
    activate API
    
    API->>DB: Iniciar Transacción
    API->>DB: INSERT INTO Order + OrderItems
    API->>DB: INSERT INTO Outbox (event: order.placed)
    DB-->>API: Commit Transacción
    API-->>Client: ✅ Orden creada
    deactivate API

    Note over Outbox: Polling periódico

    Outbox->>DB: SELECT eventos no procesados
    Outbox->>RabbitMQ: Publicar order.placed
    Outbox->>DB: UPDATE Outbox (processed=true)

    RabbitMQ->>Payment: order.placed
    RabbitMQ->>Notification: order.placed
    activate Payment
    Payment->>Payment: Procesar pago (2s)
    Payment->>RabbitMQ: payment.completed
    deactivate Payment

    RabbitMQ->>Restaurant: payment.completed
    RabbitMQ->>Notification: payment.completed
    activate Restaurant
    Restaurant->>RabbitMQ: restaurant.preparing
    Restaurant->>Restaurant: Preparar comida (5s)
    Restaurant->>RabbitMQ: food.ready
    deactivate Restaurant

    RabbitMQ->>Delivery: food.ready
    RabbitMQ->>Notification: restaurant.preparing
    RabbitMQ->>Notification: food.ready
    activate Delivery
    Delivery->>RabbitMQ: delivery.assigned
    Delivery->>Delivery: Entregar (5s)
    Delivery->>RabbitMQ: order.delivered
    deactivate Delivery

    RabbitMQ->>Notification: delivery.assigned
    RabbitMQ->>Notification: order.delivered
    
    Note over Notification: Envía notificaciones<br/>en cada etapa
```

## Arquitectura de Componentes

```mermaid
graph TB
    subgraph "Monolito"
        Main[Main Service]
        OrderService[Order Service]
        OutboxPublisher[Outbox Publisher]
        Main --> OrderService
        Main --> OutboxPublisher
    end

    subgraph "Base de Datos PostgreSQL"
        OrderTable[(Orders)]
        OrderItemsTable[(Order Items)]
        OutboxTable[(Outbox)]
    end

    subgraph "Message Broker - RabbitMQ"
        Queue1[order.placed]
        Queue2[payment.completed]
        Queue3[restaurant.preparing]
        Queue4[food.ready]
        Queue5[delivery.assigned]
        Queue6[order.delivered]
    end

    subgraph "Microservicios"
        PaymentService[Payment Service]
        RestaurantService[Restaurant Service]
        DeliveryService[Delivery Service]
        NotificationService[Notification Service]
    end

    OrderService -->|INSERT| OrderTable
    OrderService -->|INSERT| OrderItemsTable
    OrderService -->|INSERT| OutboxTable
    OutboxPublisher -->|SELECT| OutboxTable
    OutboxPublisher -->|UPDATE| OutboxTable
    
    OutboxPublisher -->|PUBLISH| Queue1
    
    Queue1 -->|CONSUME| PaymentService
    Queue1 -->|CONSUME| NotificationService
    
    PaymentService -->|PUBLISH| Queue2
    Queue2 -->|CONSUME| RestaurantService
    Queue2 -->|CONSUME| NotificationService
    
    RestaurantService -->|PUBLISH| Queue3
    RestaurantService -->|PUBLISH| Queue4
    Queue3 -->|CONSUME| NotificationService
    Queue4 -->|CONSUME| DeliveryService
    Queue4 -->|CONSUME| NotificationService
    
    DeliveryService -->|PUBLISH| Queue5
    DeliveryService -->|PUBLISH| Queue6
    Queue5 -->|CONSUME| NotificationService
    Queue6 -->|CONSUME| NotificationService

    style Main fill:#e1f5ff
    style OrderService fill:#e1f5ff
    style OutboxPublisher fill:#fff4e1
    style PaymentService fill:#e8f5e9
    style RestaurantService fill:#e8f5e9
    style DeliveryService fill:#e8f5e9
    style NotificationService fill:#ffe8e8
```

## Flujo de Datos Detallado

```mermaid
flowchart TD
    Start([Cliente crea orden]) --> CreateOrder[Monolito: CreateOrder]
    CreateOrder --> Transaction[Transacción DB]
    
    Transaction --> SaveOrder[INSERT Order]
    SaveOrder --> SaveItems[INSERT OrderItems]
    SaveItems --> SaveEvent[INSERT Outbox event]
    SaveEvent --> Commit[COMMIT]
    
    Commit --> Poll[Outbox Publisher]
    Poll --> Publish1[PUBLISH order.placed]
    
    Publish1 --> Payment[Payment Service]
    Payment --> ProcessPay[Procesar pago 2s]
    ProcessPay --> Publish2[PUBLISH payment.completed]
    
    Publish2 --> Restaurant[Restaurant Service]
    Restaurant --> Publish3[PUBLISH restaurant.preparing]
    Publish3 --> Prepare[Preparar comida 5s]
    Prepare --> Publish4[PUBLISH food.ready]
    
    Publish4 --> Delivery[Delivery Service]
    Delivery --> Publish5[PUBLISH delivery.assigned]
    Publish5 --> Drive[Entregar 5s]
    Drive --> Publish6[PUBLISH order.delivered]
    
    Publish1 --> Notif1[Notification: 📦 Pedido creado]
    Publish2 --> Notif2[Notification: 💰 Pago confirmado]
    Publish3 --> Notif3[Notification: 🍳 Preparando]
    Publish4 --> Notif4[Notification: 🥡 Listo]
    Publish5 --> Notif5[Notification: 🚚 En camino]
    Publish6 --> Notif6[Notification: ✅ Entregado]
    
    Notif6 --> End([Fin del flujo])

    style CreateOrder fill:#e1f5ff
    style Payment fill:#e8f5e9
    style Restaurant fill:#e8f5e9
    style Delivery fill:#e8f5e9
    style Notif1 fill:#ffe8e8
    style Notif2 fill:#ffe8e8
    style Notif3 fill:#ffe8e8
    style Notif4 fill:#ffe8e8
    style Notif5 fill:#ffe8e8
    style Notif6 fill:#ffe8e8
```

## Ventajas del Patrón Transactional Outbox

1. **Consistencia Garantizada**: La orden y el evento se guardan en la misma transacción
2. **Sin Pérdida de Eventos**: Si falla la publicación, el evento permanece en la outbox
3. **Reintentables**: Los eventos no procesados pueden reintentarse
4. **Desacoplamiento**: Los microservicios no necesitan conocer la base de datos del monolito
5. **Escalabilidad**: Los consumidores pueden escalar independientemente

## Componentes del Sistema

### Monolito (Main Service)
- **Order Service**: Gestiona la creación de órdenes con items
- **Outbox Publisher**: Publica eventos pendientes a RabbitMQ
- **Base de Datos**: PostgreSQL con tablas Orders, OrderItems y Outbox

### Message Broker
- **RabbitMQ**: Gestiona 6 colas de mensajes
- **Colas**: order.placed, payment.completed, restaurant.preparing, food.ready, delivery.assigned, order.delivered

### Microservicios

#### Payment Service
- **Escucha**: order.placed
- **Publica**: payment.completed
- **Función**: Procesa el pago de la orden

#### Restaurant Service
- **Escucha**: payment.completed
- **Publica**: restaurant.preparing, food.ready
- **Función**: Gestiona la preparación de la comida

#### Delivery Service
- **Escucha**: food.ready
- **Publica**: delivery.assigned, order.delivered
- **Función**: Asigna repartidor y gestiona la entrega

#### Notification Service
- **Escucha**: TODOS los eventos
- **Publica**: Ninguno
- **Función**: Envía notificaciones al usuario en cada etapa

## Estados de la Orden

```
pending → paid → preparing → ready → in_delivery → delivered
```

## Eventos del Sistema

| Evento | Productor | Consumidores | Payload |
|--------|-----------|--------------|---------|
| `order.placed` | Monolito | Payment, Notification | orderId, userId, total, items, restaurantId, deliveryAddress |
| `payment.completed` | Payment Service | Restaurant, Notification | orderId, paymentId, amount |
| `restaurant.preparing` | Restaurant Service | Notification | orderId, restaurantId, estimatedReadyTime |
| `food.ready` | Restaurant Service | Delivery, Notification | orderId, restaurantId, restaurantAddress |
| `delivery.assigned` | Delivery Service | Notification | orderId, deliveryId, driverId, driverName |
| `order.delivered` | Delivery Service | Notification | orderId, deliveryId, deliveredAt |
