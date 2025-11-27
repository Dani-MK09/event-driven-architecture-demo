# 🍕 Event-Driven Architecture - Food Delivery System

Sistema de pedidos de comida implementado con **Event-Driven Architecture (EDA)** utilizando el patrón **Transactional Outbox** para garantizar la consistencia eventual entre microservicios.

## 📋 Tabla de Contenidos

- [Características](#-características)
- [Arquitectura](#-arquitectura)
- [Tecnologías](#-tecnologías)
- [Requisitos Previos](#-requisitos-previos)
- [Instalación](#-instalación)
- [Uso](#-uso)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Flujo de Eventos](#-flujo-de-eventos)
- [Microservicios](#-microservicios)
- [Base de Datos](#-base-de-datos)
- [Documentación Adicional](#-documentación-adicional)

---

## ✨ Características

- ✅ **Event-Driven Architecture** con coreografía de eventos
- ✅ **Transactional Outbox Pattern** para garantizar entrega de eventos
- ✅ **Microservicios desacoplados** que se comunican vía eventos
- ✅ **TypeScript** con tipado fuerte en contratos de eventos
- ✅ **RabbitMQ** como message broker
- ✅ **PostgreSQL** con Prisma ORM
- ✅ **Docker** para servicios de infraestructura

---

## 🏗️ Arquitectura

### Diagrama de Componentes

![Arquitectura de Componentes](./diagrams/diagrama-monolito.png)

---

## 🛠️ Tecnologías

### Backend
- **Node.js** v20+
- **TypeScript** 5.x
- **Prisma ORM** 5.x

### Infraestructura
- **PostgreSQL** 15
- **RabbitMQ** 3 con Management Plugin
- **Docker** & Docker Compose

### Herramientas
- **tsx** - TypeScript executor
- **amqplib** - Cliente RabbitMQ para Node.js

---

## 📦 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- [Node.js](https://nodejs.org/) v20 o superior
- [Docker Desktop](https://www.docker.com/products/docker-desktop)
- [Git](https://git-scm.com/)

---

## 🚀 Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/event-driven-architecture-demo.git
cd event-driven-architecture-demo
```

### 2. Instalar dependencias del monolito

```bash
npm install
```

### 3. Instalar dependencias de los microservicios

```bash
cd services/payment-service
npm install
cd ../restaurant-service
npm install
cd ../delivery-service
npm install
cd ../notification-service
npm install
cd ../..
```

### 4. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/outbox_db"
NODE_ENV="development"
PORT=3000
```

### 5. Iniciar servicios de infraestructura (PostgreSQL y RabbitMQ)

```bash
docker-compose up -d
```

Verifica que los contenedores estén corriendo:

```bash
docker ps
```

### 6. Ejecutar migraciones de base de datos

```bash
npx prisma migrate dev
npx prisma generate
```

---

## 💻 Uso

### Iniciar todos los servicios

Necesitas **5 terminales** abiertas:

#### Terminal 1: Monolito
```bash
npm run dev
```

#### Terminal 2: Payment Service
```bash
cd services/payment-service
npm run dev
```

#### Terminal 3: Restaurant Service
```bash
cd services/restaurant-service
npm run dev
```

#### Terminal 4: Delivery Service
```bash
cd services/delivery-service
npm run dev
```

#### Terminal 5: Notification Service
```bash
cd services/notification-service
npm run dev
```

### Ver el flujo completo

Ejecuta el monolito y observa los logs en todas las terminales. Deberías ver:

```
[Monolith] Pedido order-XXX creado con 3 items
[Payment Service] Procesando pago para el pedido order-XXX
[Payment Service] ✅ Pago completado para orden order-XXX
[Restaurant] Pago confirmado para orden order-XXX. Preparando comida...
[Restaurant] ✅ Comida lista para orden order-XXX
[Delivery Service] Comida lista para orden order-XXX. Asignando repartidor...
[Delivery Service] ✅ Pedido entregado: order-XXX
[Notification Service] 📦 Nuevo pedido recibido: order-XXX
[Notification Service] 💰 Pago confirmado para el pedido order-XXX
[Notification Service] 🍳 Su comida está en preparación
[Notification Service] 🥡 Su comida está lista
[Notification Service] 🚚 Repartidor asignado
[Notification Service] ✅ Su pedido ha sido entregado
```

---

## 📁 Estructura del Proyecto

```
event-driven-architecture-demo/
├── src/                              # Monolito principal
│   ├── db/
│   │   └── prisma.ts                 # Cliente Prisma singleton
│   ├── modules/
│   │   ├── orders/
│   │   │   └── order.service.ts      # Lógica de órdenes
│   │   └── outbox/
│   │       └── outbox-publisher.ts   # Publicador de eventos
│   └── main.ts                       # Punto de entrada
│
├── services/                         # Microservicios
│   ├── payment-service/
│   │   ├── consumer.ts
│   │   └── package.json
│   ├── restaurant-service/
│   │   ├── consumer.ts
│   │   └── package.json
│   ├── delivery-service/
│   │   ├── consumer.ts
│   │   └── package.json
│   └── notification-service/
│       ├── consumer.ts
│       └── package.json
│
├── contracts/                        # Contratos de eventos
│   └── events/
│       ├── order.placed.ts
│       ├── payment.completed.ts
│       ├── restaurant.preparing.ts
│       ├── food.ready.ts
│       ├── delivery.assigned.ts
│       └── order.delivered.ts
│
├── prisma/
│   ├── schema.prisma                 # Schema de base de datos
│   └── migrations/
│
├── docker-compose.yml                # PostgreSQL + RabbitMQ
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🔄 Flujo de Eventos

### Diagrama de Secuencia

![Flujo de Eventos Secuencial](./diagrams/diagrama-secuencial.png)

### Diagrama de Flujo Completo

![Flujo de Datos Detallado](./diagrams/diagrama-flujo.png)

### Eventos del Sistema

1. **order.placed** - Orden creada
2. **payment.completed** - Pago procesado
3. **restaurant.preparing** - Comida en preparación
4. **food.ready** - Comida lista
5. **delivery.assigned** - Repartidor asignado
6. **order.delivered** - Pedido entregado

---

## 🎯 Microservicios

### Payment Service
- **Escucha:** `order.placed`
- **Publica:** `payment.completed`
- **Función:** Procesa pagos de órdenes

### Restaurant Service
- **Escucha:** `payment.completed`
- **Publica:** `restaurant.preparing`, `food.ready`
- **Función:** Gestiona preparación de comida

### Delivery Service
- **Escucha:** `food.ready`
- **Publica:** `delivery.assigned`, `order.delivered`
- **Función:** Asigna repartidor y gestiona entrega

### Notification Service
- **Escucha:** Todos los eventos
- **Publica:** Ninguno
- **Función:** Envía notificaciones al usuario

---

## 🗄️ Base de Datos

### Modelos Prisma

#### Order
```prisma
model Order {
  id              String      @id @default(uuid())
  userId          String
  total           Float
  restaurantId    String
  deliveryAddress String
  status          String      @default("pending")
  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt
  items           OrderItem[]
}
```

#### OrderItem
```prisma
model OrderItem {
  id        String @id @default(uuid())
  orderId   String
  productId String
  name      String
  quantity  Int
  price     Float
  order     Order @relation(fields: [orderId], references: [id])
}
```

#### Outbox
```prisma
model Outbox {
  id         String   @id @default(uuid())
  event_type String
  payload    Json
  processed  Boolean  @default(false)
  created_at DateTime @default(now())
}
```

### Acceder a PostgreSQL

```bash
docker exec -it pg-outbox psql -U postgres -d outbox_db
```

Comandos útiles:
```sql
\dt                          -- Ver tablas
SELECT * FROM orders;        -- Ver órdenes
SELECT * FROM order_items;   -- Ver items
SELECT * FROM outbox;        -- Ver eventos
\q                           -- Salir
```

O usar Prisma Studio (interfaz visual):
```bash
npx prisma studio
```

---

## 📊 RabbitMQ Management

Accede a la interfaz de administración de RabbitMQ:

**URL:** http://localhost:15672  
**Usuario:** guest  
**Contraseña:** guest

Aquí puedes ver:
- Colas activas
- Mensajes en tránsito
- Consumidores conectados
- Métricas de mensajería

---

## 🧪 Testing

### Probar el flujo completo

1. Asegúrate de que todos los servicios estén corriendo
2. Ejecuta el monolito con `npm run dev`
3. Observa los logs en todas las terminales
4. Verifica los datos en PostgreSQL
5. Revisa las colas en RabbitMQ Management

---

## 🐛 Troubleshooting

### Error: "Cannot connect to RabbitMQ"
```bash
docker-compose up -d
docker ps  # Verificar que rabbit-outbox esté corriendo
```

### Error: "Cannot connect to PostgreSQL"
```bash
docker ps  # Verificar que pg-outbox esté corriendo
# Verificar DATABASE_URL en .env
```

### Error: "Module not found"
```bash
npm install
npx prisma generate
```

---

## 📚 Documentación Adicional

- [Diagrama de Arquitectura Mermaid](./architecture-flow.md)
- [Patrón Transactional Outbox](https://microservices.io/patterns/data/transactional-outbox.html)
- [Event-Driven Architecture](https://martinfowler.com/articles/201701-event-driven.html)

---

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📝 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

---

## 👨‍💻 Autor

**Daniel Martin Quesada**
- GitHub: [:Dani](https://github.com/Dani-MK09)
- LinkedIn: [Daniel Martin Quesada](https://www.linkedin.com/in/dani-mk09/)

---

## 🙏 Agradecimientos

- Inspirado en patrones de microservicios de Martin Fowler
- Implementación del patrón Transactional Outbox
- Comunidad de TypeScript y Node.js

---

⭐ Si este proyecto te fue útil, dale una estrella en GitHub!
