# Growia 🌱

Sistema IoT de cuidado inteligente de plantas con sensores y automatización de riego.

Aplicación web construida con **Next.js 16**, **React 19**, **Tailwind CSS v4** y componentes **shadcn/ui**. Incluye una landing page y una demo interactiva del dashboard de monitoreo (humedad, temperatura, luz y riego automático).

## Tecnologías

- [Next.js 16](https://nextjs.org/) (App Router + Turbopack)
- [React 19](https://react.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/) (Radix UI)
- [Recharts](https://recharts.org/) para visualización de datos
- [Vercel Analytics](https://vercel.com/analytics)

## Desarrollo local

Requiere Node.js 18.18+ (recomendado 22.x).

```bash
npm install
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000) en el navegador.

## Scripts

| Comando         | Descripción                              |
| --------------- | ---------------------------------------- |
| `npm run dev`   | Servidor de desarrollo                   |
| `npm run build` | Build de producción                      |
| `npm run start` | Sirve el build de producción             |
| `npm run lint`  | Linter (ESLint)                          |

## Deploy en Vercel

El proyecto está listo para desplegarse en [Vercel](https://vercel.com/) sin configuración adicional:

1. Importá el repositorio en Vercel.
2. Vercel detecta Next.js automáticamente (no requiere variables de entorno).
3. Deploy.

La aplicación se genera como contenido estático.
