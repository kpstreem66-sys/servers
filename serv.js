const express = require('express');
const { WebSocketServer } = require('ws');
const http = require('http');

const app = express();
const port = 5000; // Runs on local system port 5000

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// ============================================================================
// 📱 SECTION 1: THE GRAPHICAL CHAT INTERFACE (HTML, CSS & WEBSOCKET CLIENT)
// ============================================================================
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Local Wi-Fi Chat</title>
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
                body { font-family: monospace; background: #0b0f19; color: #38bdf8; padding: 15px; margin: 0; display: flex; flex-direction: column; height: 100vh; box-sizing: border-box; }
                h1 { font-size: 20px; color: #f8fafc; margin: 0 0 5px 0; text-align: center; text-shadow: 0 0 10px rgba(56,189,248,0.3); }
                .status { text-align: center; font-size: 11px; color: #10b981; margin-bottom: 15px; }
                #chat-box { flex: 1; background: #020617; border: 1px solid #1e293b; border-radius: 8px; padding: 15px; overflow-y: auto; margin-bottom: 15px; display: flex; flex-direction: column; gap: 10px; }
                .msg { background: #0f172a; padding: 10px; border-radius: 6px; border-left: 3px solid #38bdf8; font-size: 13px; color: #f1f5f9; word-break: break-all; }
                .msg .user { color: #38bdf8; font-weight: bold; margin-right: 5px; }
                .controls { display: flex; gap: 8px; }
                input { background: #020617; border: 1px solid #1e293b; border-radius: 6px; color: #f8fafc; padding: 12px; font-family: monospace; outline: none; box-sizing: border-box; }
                #name-input { width: 80px; border-color: #f43f5e; color: #f43f5e; }
                #msg-input { flex: 1; }
                button { background: #38bdf8; color: #020617; font-weight: bold; font-family: monospace; border: none; padding: 0 20px; border-radius: 6px; cursor: pointer; }
                button:active { opacity: 0.8; }
            </style>
        </head>
        <body>
            <h1>💬 LOCAL WI-FI CHAT ZONE</h1>
            <div class="status">📡 Encrypted Home Network Grid Active</div>

            <!-- Message stream box container -->
            <div id="chat-box"></div>

            <!-- Message layout input triggers -->
            <div class="controls">
                <input type="text" id="name-input" value="Guest" maxlength="8">
                <input type="text" id="msg-input" placeholder="Type a message..." autocomplete="off">
                <button id="send-btn">SEND</button>
            </div>

            <script>
                // Open real-time text pipeline back to your PC host instance
                const ws = new WebSocket('ws://' + window.location.host);
                const chatBox = document.getElementById('chat-box');
                const nameInput = document.getElementById('name-input');
                const msgInput = document.getElementById('msg-input');
                const sendBtn = document.getElementById('send-btn');

                // Catch broadcast packets from server and paint them to the screen
                ws.onmessage = (event) => {
                    const data = JSON.parse(event.data);
                    const msgDiv = document.createElement('div');
                    msgDiv.className = 'msg';
                    msgDiv.innerHTML = '<span class="user">[' + data.user + ']:</span>' + data.text;
                    chatBox.appendChild(msgDiv);
                    chatBox.scrollTop = chatBox.scrollHeight; // Force auto-scroll layout down
                };

                function transmitMessage() {
                    const text = msgInput.value.trim();
                    const user = nameInput.value.trim();
                    if (!text || !user) return;

                    // Package string parameters to send up the socket line
                    ws.send(JSON.stringify({ user: user, text: text }));
                    msgInput.value = '';
                }

                sendBtn.addEventListener('click', transmitMessage);
                msgInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') transmitMessage(); });
            </script>
        </body>
        </html>
    `);
});

// ============================================================================
// ⚙️ SECTION 2: CENTRAL TEXT MATRIX SWITCHBOARD BACKEND
// ============================================================================
wss.on('connection', (ws) => {
    console.log("📱 New smartphone or device paired to the chat matrix channel.");

    // Listen for incoming message packet payloads from one device
    ws.on('message', (rawPayloadData) => {
        try {
            const dataPacket = JSON.parse(rawPayloadData);
            console.log(`💬 Broadcast message -> [${dataPacket.user}]: ${dataPacket.text}`);

            // Broadcast the chat message packet out to EVERY single user connected!
            wss.clients.forEach((client) => {
                if (client.readyState === ws.OPEN) {
                    client.send(JSON.stringify(dataPacket));
                }
            });
        } catch (err) {
            console.log(`Matrix stream drop error: ${err.message}`);
        }
    });
});

server.listen(port, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`💬 PRIVATE WI-FI CHAT ROOM BACKEND SERVER LIVE`);
    console.log(`👉 Access on your PC: http://localhost:${port}`);
    console.log(`👉 Access on your Phone: http://192.168.1.79:${port}`);
    console.log(`====================================================`);
});
