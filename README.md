# 五子棋游戏 (Gobang Game)

一个基于HTML5 Canvas的五子棋小游戏，采用纯前端技术实现。

## 功能特性

- ✨ 15×15标准五子棋棋盘
- 🎮 双人对战（黑白棋轮流下棋）
- 🔄 悔棋功能
- 🎯 自动胜负判断
- 📱 响应式设计，支持移动端
- 🎨 精美的UI界面和动画效果

## 技术栈

- **HTML5**: 页面结构
- **CSS3**: 样式设计和响应式布局
- **JavaScript ES6+**: 游戏逻辑实现
- **Canvas API**: 棋盘和棋子绘制

## 项目结构

```
gobang-game/
├── index.html          # 主页面
├── css/
│   └── style.css       # 样式文件
├── js/
│   └── game.js         # 游戏逻辑
└── README.md           # 项目说明
```

## 如何运行

1. **本地运行**：
   - 直接在浏览器中打开 `index.html` 文件
   - 或使用HTTP服务器：
     ```bash
     # 使用Python
     python -m http.server 8000
     
     # 使用Node.js
     npx serve .
     
     # 使用PHP
     php -S localhost:8000
     ```

2. **访问游戏**：
   - 打开浏览器访问 `http://localhost:8000`

## 游戏规则

1. 黑棋先行，双方轮流下棋
2. 在棋盘交叉点上放置棋子
3. 先连成5子（横、竖、斜）的一方获胜
4. 可使用"悔棋"功能撤销上一步棋
5. 棋盘下满无人获胜则为平局

## 游戏操作

- **下棋**: 点击棋盘交叉点
- **悔棋**: 点击"悔棋"按钮
- **重新开始**: 点击"重新开始"按钮

## 浏览器兼容性

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 16+
- 移动端浏览器

## 开发特色

- 使用ES模块语法 (`import/export`)
- 采用现代JavaScript特性
- 面向对象编程设计
- 丰富的中文注释
- 响应式用户界面

## 许可证

MIT License