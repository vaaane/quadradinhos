# Quadradinhos — piloto de WebSocket

Prova de conceito: mover um quadrado num dispositivo e ver mover no outro,
em tempo real, via WebSocket (Node.js + Socket.IO).

Passo 2 do plano de aprendizado de multiplayer (ver CONTEXTO_GERAL do
projeto sistema-matematica). O labirinto NÃO é tocado aqui.

## Rodar localmente
```
npm install
npm start
```
Abra http://localhost:3000 no PC e http://SEU-IP:3000 no celular (mesmo Wi-Fi).

## Deploy
Hospedado no Render como Web Service (Node). Build: `npm install`. Start: `npm start`.
A porta vem da variável de ambiente PORT (o Render define sozinho).
