# Kristof Cutz - Idopontfoglalas

Online idopontfoglalo rendszer a zalaegerszegi Kristof Cutz fodraszat szamara.

## Helyi futtatas

Elofetel: Node.js 20+ es npm.

1. Fugosegek telepitese:
   `npm install`
2. Keszits egy `.env.local` fajlt (opcionalis), ha szukseges API kulcs:
   `cp .env.example .env.local`
3. Fejlesztoi szerver inditasa:
   `npm run dev`
4. Build keszitese:
   `npm run build`

## Elérhető scriptek

- `npm run dev` - Vite fejlesztoi szerver
- `npm run build` - produkcios build
- `npm run preview` - lokalis build eloNezet
- `npm run lint` - TypeScript type-check (`tsc --noEmit`)
