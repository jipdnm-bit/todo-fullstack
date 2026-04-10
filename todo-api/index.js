const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
require('dotenv').config();

const app = express();

// อนุญาตให้ Frontend (Vue/React) เรียกใช้ API ข้ามโดเมนได้
app.use(cors());
// ให้ API รับข้อมูลที่ส่งมาเป็น JSON ได้
app.use(express.json());

// ตั้งค่าเชื่อมต่อ Database
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// ทดสอบเชื่อมต่อ
db.connect((err) => {
    if (err) {
        console.error('เชื่อมต่อ Database ไม่สำเร็จ:', err);
        return;
    }
    console.log('เชื่อมต่อ Database สำเร็จแล้ว!');
});

// Route ทดสอบ
app.get('/', (req, res) => {
    res.send('API ทำงานปกติ พร้อมลุย!');
});


// ==========================================
// ส่วนของ API CRUD (Create, Read, Update, Delete)
// ==========================================

// 1. ดึงข้อมูล Todo ทั้งหมด (Read)
app.get('/todos', (req, res) => {
    db.query('SELECT * FROM todos ORDER BY id DESC', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// 2. เพิ่ม Todo ใหม่ (Create)
app.post('/todos', (req, res) => {
    const { title } = req.body;
    // เช็กว่ามีส่งชื่อ title มาไหม
    if (!title) return res.status(400).json({ error: 'กรุณาส่ง title มาด้วย' });

    db.query('INSERT INTO todos (title) VALUES (?)', [title], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: results.insertId, title, completed: false });
    });
});

// 3. อัปเดตสถานะ Todo ว่าเสร็จแล้ว (Update)
app.put('/todos/:id', (req, res) => {
    const { id } = req.params;
    const { completed } = req.body;

    db.query('UPDATE todos SET completed = ? WHERE id = ?', [completed, id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'อัปเดตสถานะสำเร็จ' });
    });
});

// 4. ลบ Todo (Delete)
app.delete('/todos/:id', (req, res) => {
    const { id } = req.params;

    db.query('DELETE FROM todos WHERE id = ?', [id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'ลบรายการสำเร็จ' });
    });
});
// สั่งให้เซิร์ฟเวอร์เริ่มทำงาน
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`API Server รันอยู่ที่ http://localhost:${PORT}`);
});