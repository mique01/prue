# Wealth Desk — Portfolio CRM

Sistema de gestión de portfolios para asesores financieros. Stack: Next.js 14 (App Router) + Prisma + Neon + TailwindCSS.

## Setup rápido

```bash
# 1. Instalar dependencias
npm install

# 2. Variables de entorno
cp .env.example .env.local
# → Completar DATABASE_URL con tu string de Neon

# 3. Generar cliente Prisma y empujar schema
npm run db:generate
npm run db:push

# 4. Correr en desarrollo
npm run dev
```

## Estructura del proyecto

```
portfolio-crm/
├── app/
│   ├── api/
│   │   ├── clientes/
│   │   │   ├── route.ts          GET / POST
│   │   │   └── [id]/route.ts     GET / PATCH / DELETE
│   │   ├── operaciones/route.ts  GET / POST
│   │   ├── portfolio/route.ts    GET ?clienteId=
│   │   └── prices/route.ts       GET ?symbol=
│   ├── clientes/
│   │   ├── [id]/page.tsx         Perfil de cliente
│   │   └── nuevo/page.tsx        Alta de cliente
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                  Dashboard principal
├── components/
│   ├── ClientHeader.tsx
│   ├── NewOperationModal.tsx
│   ├── OperationsTable.tsx
│   └── PortfolioChart.tsx
├── lib/
│   ├── market-data.ts            Servicio DATA912 + cache 20s
│   ├── portfolio-engine.ts       Motor de cálculo
│   ├── prisma.ts                 Singleton PrismaClient
│   └── utils.ts                  Formatters
└── prisma/
    └── schema.prisma
```

## API Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/clientes` | Listar todos los clientes |
| POST | `/api/clientes` | Crear cliente |
| GET | `/api/clientes/:id` | Obtener cliente con operaciones |
| PATCH | `/api/clientes/:id` | Actualizar cliente |
| DELETE | `/api/clientes/:id` | Eliminar cliente |
| GET | `/api/operaciones?clienteId=` | Listar operaciones |
| POST | `/api/operaciones` | Registrar operación |
| GET | `/api/portfolio?clienteId=` | Calcular portfolio en tiempo real |
| GET | `/api/prices` | Todos los precios de mercado |
| GET | `/api/prices?symbol=AL30` | Precio de un símbolo |

## Motor de Portfolio

Las posiciones **nunca se guardan en BD**. Se recalculan dinámicamente desde las operaciones:

1. **Costo promedio ponderado** (weighted average) al ir comprando
2. **Cantidad neta** = compras/suscripciones - ventas/rescates
3. **Valor actual** = cantidad × precio de mercado (DATA912)
4. **PnL** = valor actual - costo total
5. **Cash** = suma de ventas/rescates - suma de compras/suscripciones

## Market Data (DATA912)

Cache en memoria con refresh cada 20 segundos. Los endpoints:

- `https://data912.com/live/arg_bonds` → Bonos soberanos
- `https://data912.com/live/arg_notes` → Letras
- `https://data912.com/live/arg_cedears` → CEDEARs
- `https://data912.com/live/arg_corp` → ONs corporativas

Normalización: `{ symbol, price (← c), pct_change }`

## Deploy en Vercel

1. Conectar repo a Vercel
2. Agregar variable de entorno `DATABASE_URL` (Neon)
3. Build command: `prisma generate && next build`

## Roadmap futuro

- [ ] Autenticación (NextAuth / Clerk)
- [ ] Multi-usuario con roles (asesor / cliente)
- [ ] Gráfico de rendimiento histórico (PerformanceChart)
- [ ] Comparación contra SPY / QQQ en UI
- [ ] Share de portfolio por link público
- [ ] Exportar PDF / Excel
