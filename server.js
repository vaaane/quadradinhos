// ════════════════════════════════════════════════════════════════
//  SERVIDOR — o "cérebro" que fica ligado o tempo todo.
//  Ele faz duas coisas:
//    1) Entrega os arquivos da pasta /public (a página do jogo).
//    2) Mantém a "linha aberta" (WebSocket) com cada dispositivo e
//       repassa a posição de um quadradinho para o(s) outro(s).
//  Rode com:  node server.js
// ════════════════════════════════════════════════════════════════

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const os = require("os");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// 1) Servir os arquivos estáticos da pasta public (index.html etc.)
app.use(express.static("public"));

// Guarda a última posição conhecida de cada jogador conectado.
// Chave = id do socket; valor = {x, y, cor}.
const jogadores = {};

// 2) Cada vez que um dispositivo se conecta, isto roda uma vez.
io.on("connection", (socket) => {
  console.log("[+] dispositivo conectou:", socket.id);

  // Dá uma cor aleatória para esse jogador (só pra distinguir na tela).
  const cor = "#" + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0");
  jogadores[socket.id] = { x: 150, y: 150, cor };

  // Manda para o recém-chegado a lista de TODOS os jogadores atuais,
  // para ele já desenhar quem está na sala.
  socket.emit("estado_inicial", { id: socket.id, jogadores });

  // Avisa os OUTROS que entrou alguém novo.
  socket.broadcast.emit("entrou", { id: socket.id, dados: jogadores[socket.id] });

  // Quando ESTE dispositivo move o quadradinho, ele nos envia "mover".
  // Guardamos a nova posição e repassamos para todos os OUTROS.
  socket.on("mover", (pos) => {
    if (!jogadores[socket.id]) return;
    jogadores[socket.id].x = pos.x;
    jogadores[socket.id].y = pos.y;
    socket.broadcast.emit("moveu", { id: socket.id, x: pos.x, y: pos.y });
  });

  // Quando desconecta, esquecemos dele e avisamos os outros.
  socket.on("disconnect", () => {
    console.log("[-] dispositivo saiu:", socket.id);
    delete jogadores[socket.id];
    io.emit("saiu", { id: socket.id });
  });
});

// Porta: no Render (e em qualquer hospedagem) o serviço informa a porta
// pela variável de ambiente PORT. Localmente ela não existe, então caímos
// no 3000. NUNCA fixe a porta em produção — o Render escolhe a dele.
const PORTA = process.env.PORT || 3000;
server.listen(PORTA, "0.0.0.0", () => {
  console.log("\n  Servidor no ar! Abra no MESMO Wi-Fi:\n");
  console.log(`    Neste computador:  http://localhost:${PORTA}`);
  // Mostra o IP da rede local para você abrir no celular.
  const redes = os.networkInterfaces();
  for (const nome in redes) {
    for (const net of redes[nome]) {
      if (net.family === "IPv4" && !net.internal) {
        console.log(`    No celular/outro:  http://${net.address}:${PORTA}`);
      }
    }
  }
  console.log("\n  (Ctrl+C para parar)\n");
});
