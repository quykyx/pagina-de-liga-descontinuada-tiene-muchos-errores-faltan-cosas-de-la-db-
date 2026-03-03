const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'pajaritos_league',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const db = pool.promise();

(async () => {
    try {
        await db.query("SELECT 1");
        console.log("✅ MySQL conectado");
    } catch (err) {
        console.error("❌ Error MySQL:", err.message);
    }
})();


app.post('/api/register', async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.json({ success: false, error: "Faltan datos" });

    try {
        const sql = "INSERT INTO usuarios (username, password, skin_especial) VALUES (?, ?, 'classic')";
        const [result] = await db.query(sql, [username, password]);
        res.json({ success: true, id: result.insertId, username });
    } catch (err) {
        if (err.code === "ER_DUP_ENTRY") return res.json({ success: false, error: "El usuario ya existe" });
        res.json({ success: false, error: err.message });
    }
});

app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const sql = "SELECT * FROM usuarios WHERE username = ? AND password = ?";
        const [rows] = await db.query(sql, [username, password]);

        if (rows.length === 0) return res.json({ success: false, error: "Credenciales incorrectas" });

        res.json({
            success: true,
            id: rows[0].id,
            username: rows[0].username,
            skin: rows[0].skin_especial || 'classic'
        });
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

app.post('/api/create-team', async (req, res) => {
    const { name, abbr, president, userId } = req.body; 

    if (!name || !abbr || !president) return res.json({ success: false, error: "Faltan datos" });

    try {
		
        const sqlTeam = "INSERT INTO equipos (nombre, abreviacion, presidente) VALUES (?, ?, ?)";
        const [result] = await db.query(sqlTeam, [name, abbr, president]);
        const teamId = result.insertId;

        if (userId) {
            await db.query("INSERT INTO miembros (usuario_id, equipo_id) VALUES (?, ?)", [userId, teamId]);
        }

        res.json({ success: true, team: { id: teamId, name, abbr, president } });
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

app.get('/api/user-team/:userId', async (req, res) => {
    try {
        const sql = `
            SELECT e.* FROM equipos e 
            JOIN miembros m ON e.id = m.equipo_id 
            WHERE m.usuario_id = ? 
            LIMIT 1`;
        const [rows] = await db.query(sql, [req.params.userId]);

        if (rows.length > 0) {
            res.json({ success: true, team: rows[0] });
        } else {
            res.json({ success: false, error: "Aún no tienes club" });
        }
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

app.post('/api/join-team', async (req, res) => {
    const { userId, teamId } = req.body;
    try {
        await db.query("INSERT INTO miembros (usuario_id, equipo_id) VALUES (?, ?)", [userId, teamId]);
        res.json({ success: true, message: "Te uniste correctamente" });
    } catch (err) {
        res.json({ success: false, error: "Ya eres miembro o error de conexión" });
    }
});

app.get('/api/team/:id', async (req, res) => {
    const teamId = req.params.id;
    try {
        const [team] = await db.query("SELECT * FROM equipos WHERE id = ?", [teamId]);
        const [members] = await db.query("SELECT u.username FROM miembros m JOIN usuarios u ON m.usuario_id = u.id WHERE m.equipo_id = ?", [teamId]);
        
        res.json({
            success: true,
            team: team[0],
            members: members
        });
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});


app.post('/api/gift-skin', async (req, res) => {
    const { username, skin } = req.body;
    try {
        const [result] = await db.query("UPDATE usuarios SET skin_especial = ? WHERE username = ?", [skin, username]);
        if (result.affectedRows === 0) return res.json({ success: false, error: "Usuario no encontrado" });
        res.json({ success: true, message: "Skin actualizada" });
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});