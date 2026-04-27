const express = require('express');
const fs = require('fs'); // 引入文件系统模块
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname)));

const DATA_FILE = './gifts.json';

// 获取认领状态
app.get('/status', (req, res) => {
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    res.json(data);
});

// 认领礼物逻辑
app.post('/claim', (req, res) => {
    const { giftId, userName } = req.body;
    let data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    
    if (data[giftId]) {
        return res.status(400).json({ message: "已被认领" });
    }
    
    data[giftId] = { user: userName || "匿名大佬", time: new Date().toLocaleString() };
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    res.json({ success: true });
});

// 后台管理：查看详情
app.get('/admin-panel', (req, res) => {
    const pwd = req.query.password;
    if (pwd !== "Tim310115") return res.status(403).send("密码错误");
    
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    let html = `<h1>后台管理</h1><table border="1"><tr><th>礼物ID</th><th>认领人</th><th>操作</th></tr>`;
    for (let id in data) {
        html += `<tr><td>${id}</td><td>${data[id].user}</td><td><button onclick="fetch('/reset-single?id=${id}&password=${pwd}').then(()=>location.reload())">撤销</button></td></tr>`;
    }
    html += `</table><br><a href="/">返回主页</a>`;
    res.send(html);
});

// 单个重置
app.get('/reset-single', (req, res) => {
    const { id, password } = req.query;
    if (password !== "Tim310115") return res.status(403).send("权限不足");
    let data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    delete data[id];
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    res.send("ok");
});

app.listen(PORT, () => console.log(`服务器已启动：http://localhost:${PORT}`));