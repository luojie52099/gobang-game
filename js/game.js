/**
 * 五子棋游戏主逻辑
 * 使用ES模块语法和现代JavaScript特性
 */

// 游戏配置常量
const GAME_CONFIG = {
    BOARD_SIZE: 15,           // 棋盘大小 15x15
    CELL_SIZE: 38,            // 每个格子的像素大小
    STONE_RADIUS: 16,         // 棋子半径
    LINE_WIDTH: 2,            // 棋盘线条宽度
    BOARD_PADDING: 40         // 棋盘边距
};

// 玩家枚举
const PLAYER = {
    BLACK: 1,  // 黑棋
    WHITE: 2   // 白棋
};

// 游戏状态枚举
const GAME_STATE = {
    PLAYING: 'playing',
    BLACK_WIN: 'black_win',
    WHITE_WIN: 'white_win',
    DRAW: 'draw'
};

/**
 * 五子棋游戏类
 */
class GobangGame {
    constructor() {
        this.initializeGame();
        this.bindEvents();
        this.drawBoard();
    }

    /**
     * 初始化游戏状态
     */
    initializeGame() {
        // 获取DOM元素
        this.canvas = document.getElementById('game-board');
        if (!this.canvas) {
            console.error('Canvas元素未找到!');
            return;
        }
        
        this.ctx = this.canvas.getContext('2d');
        this.currentPlayerElement = document.getElementById('current-player');
        this.gameStatusElement = document.getElementById('game-status');
        this.restartBtn = document.getElementById('restart-btn');
        this.undoBtn = document.getElementById('undo-btn');

        // 设置Canvas实际尺寸，确保清晰度
        const canvasSize = 600;
        this.canvas.width = canvasSize;
        this.canvas.height = canvasSize;
        
        // 初始化游戏变量
        this.board = Array(GAME_CONFIG.BOARD_SIZE).fill(null)
            .map(() => Array(GAME_CONFIG.BOARD_SIZE).fill(0));
        this.currentPlayer = PLAYER.BLACK;
        this.gameState = GAME_STATE.PLAYING;
        this.moveHistory = [];  // 记录走棋历史用于悔棋

        // 更新UI显示
        this.updatePlayerDisplay();
        this.updateUndoButton();
        this.gameStatusElement.textContent = '';
        this.gameStatusElement.className = 'game-status';
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 点击棋盘下棋
        this.canvas.addEventListener('click', (event) => {
            if (this.gameState === GAME_STATE.PLAYING) {
                this.handleBoardClick(event);
            }
        });

        // 重新开始按钮
        this.restartBtn.addEventListener('click', () => {
            this.initializeGame();
            this.drawBoard();
        });

        // 悔棋按钮
        this.undoBtn.addEventListener('click', () => {
            this.undoMove();
        });
    }

    /**
     * 处理棋盘点击事件
     */
    handleBoardClick(event) {
        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        // 将像素坐标转换为棋盘坐标
        const { row, col } = this.pixelToBoardCoordinates(x, y);

        // 检查坐标是否有效且位置为空
        if (this.isValidMove(row, col)) {
            this.makeMove(row, col);
        }
    }

    /**
     * 将像素坐标转换为棋盘坐标
     */
    pixelToBoardCoordinates(pixelX, pixelY) {
        const col = Math.round((pixelX - GAME_CONFIG.BOARD_PADDING) / GAME_CONFIG.CELL_SIZE);
        const row = Math.round((pixelY - GAME_CONFIG.BOARD_PADDING) / GAME_CONFIG.CELL_SIZE);
        return { row, col };
    }

    /**
     * 将棋盘坐标转换为像素坐标
     */
    boardToPixelCoordinates(row, col) {
        const x = col * GAME_CONFIG.CELL_SIZE + GAME_CONFIG.BOARD_PADDING;
        const y = row * GAME_CONFIG.CELL_SIZE + GAME_CONFIG.BOARD_PADDING;
        return { x, y };
    }

    /**
     * 检查移动是否有效
     */
    isValidMove(row, col) {
        return row >= 0 && row < GAME_CONFIG.BOARD_SIZE &&
               col >= 0 && col < GAME_CONFIG.BOARD_SIZE &&
               this.board[row][col] === 0;
    }

    /**
     * 执行下棋移动
     */
    makeMove(row, col) {
        // 记录移动历史
        this.moveHistory.push({
            row,
            col,
            player: this.currentPlayer
        });

        // 在棋盘上放置棋子
        this.board[row][col] = this.currentPlayer;

        // 绘制新棋子
        this.drawStone(row, col, this.currentPlayer);

        // 检查游戏结果
        if (this.checkWin(row, col)) {
            this.endGame(this.currentPlayer === PLAYER.BLACK ? GAME_STATE.BLACK_WIN : GAME_STATE.WHITE_WIN);
        } else if (this.checkDraw()) {
            this.endGame(GAME_STATE.DRAW);
        } else {
            // 切换玩家
            this.switchPlayer();
        }

        // 更新悔棋按钮状态
        this.updateUndoButton();
    }

    /**
     * 悔棋功能
     */
    undoMove() {
        if (this.moveHistory.length === 0 || this.gameState !== GAME_STATE.PLAYING) {
            return;
        }

        // 获取最后一步棋
        const lastMove = this.moveHistory.pop();
        
        // 清除棋盘上的棋子
        this.board[lastMove.row][lastMove.col] = 0;
        
        // 恢复到上一个玩家
        this.currentPlayer = lastMove.player;
        
        // 重新绘制整个棋盘
        this.drawBoard();
        this.redrawAllStones();
        
        // 更新UI
        this.updatePlayerDisplay();
        this.updateUndoButton();
    }

    /**
     * 重新绘制所有棋子
     */
    redrawAllStones() {
        for (let row = 0; row < GAME_CONFIG.BOARD_SIZE; row++) {
            for (let col = 0; col < GAME_CONFIG.BOARD_SIZE; col++) {
                if (this.board[row][col] !== 0) {
                    this.drawStone(row, col, this.board[row][col]);
                }
            }
        }
    }

    /**
     * 切换当前玩家
     */
    switchPlayer() {
        this.currentPlayer = this.currentPlayer === PLAYER.BLACK ? PLAYER.WHITE : PLAYER.BLACK;
        this.updatePlayerDisplay();
    }

    /**
     * 更新当前玩家显示
     */
    updatePlayerDisplay() {
        this.currentPlayerElement.textContent = this.currentPlayer === PLAYER.BLACK ? '黑棋' : '白棋';
        this.currentPlayerElement.style.color = this.currentPlayer === PLAYER.BLACK ? '#333' : '#666';
    }

    /**
     * 更新悔棋按钮状态
     */
    updateUndoButton() {
        this.undoBtn.disabled = this.moveHistory.length === 0 || this.gameState !== GAME_STATE.PLAYING;
    }

    /**
     * 检查是否获胜
     */
    checkWin(row, col) {
        const directions = [
            { dr: 0, dc: 1 },   // 水平
            { dr: 1, dc: 0 },   // 垂直
            { dr: 1, dc: 1 },   // 主对角线
            { dr: 1, dc: -1 }   // 副对角线
        ];

        for (const { dr, dc } of directions) {
            if (this.countConsecutive(row, col, dr, dc) >= 5) {
                return true;
            }
        }
        return false;
    }

    /**
     * 计算某方向上连续的棋子数量
     */
    countConsecutive(row, col, deltaRow, deltaCol) {
        const player = this.board[row][col];
        let count = 1;

        // 正方向计数
        let r = row + deltaRow;
        let c = col + deltaCol;
        while (r >= 0 && r < GAME_CONFIG.BOARD_SIZE && 
               c >= 0 && c < GAME_CONFIG.BOARD_SIZE && 
               this.board[r][c] === player) {
            count++;
            r += deltaRow;
            c += deltaCol;
        }

        // 反方向计数
        r = row - deltaRow;
        c = col - deltaCol;
        while (r >= 0 && r < GAME_CONFIG.BOARD_SIZE && 
               c >= 0 && c < GAME_CONFIG.BOARD_SIZE && 
               this.board[r][c] === player) {
            count++;
            r -= deltaRow;
            c -= deltaCol;
        }

        return count;
    }

    /**
     * 检查是否平局
     */
    checkDraw() {
        for (let row = 0; row < GAME_CONFIG.BOARD_SIZE; row++) {
            for (let col = 0; col < GAME_CONFIG.BOARD_SIZE; col++) {
                if (this.board[row][col] === 0) {
                    return false;
                }
            }
        }
        return true;
    }

    /**
     * 结束游戏
     */
    endGame(state) {
        this.gameState = state;
        
        let message = '';
        let className = 'game-status';
        
        switch (state) {
            case GAME_STATE.BLACK_WIN:
                message = '🎉 黑棋获胜！';
                className += ' winner';
                break;
            case GAME_STATE.WHITE_WIN:
                message = '🎉 白棋获胜！';
                className += ' winner';
                break;
            case GAME_STATE.DRAW:
                message = '🤝 平局！';
                className += ' draw';
                break;
        }
        
        this.gameStatusElement.textContent = message;
        this.gameStatusElement.className = className;
        this.updateUndoButton();
    }

    /**
     * 绘制棋盘
     */
    drawBoard() {
        const { ctx } = this;
        console.log('开始绘制棋盘...');
        console.log('Canvas尺寸:', this.canvas.width, 'x', this.canvas.height);
        
        // 清除画布
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 设置线条样式
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = GAME_CONFIG.LINE_WIDTH;
        console.log('线条样式设置完成');
        
        // 绘制网格线
        for (let i = 0; i < GAME_CONFIG.BOARD_SIZE; i++) {
            // 垂直线
            ctx.beginPath();
            ctx.moveTo(GAME_CONFIG.BOARD_PADDING + i * GAME_CONFIG.CELL_SIZE, GAME_CONFIG.BOARD_PADDING);
            ctx.lineTo(GAME_CONFIG.BOARD_PADDING + i * GAME_CONFIG.CELL_SIZE, 
                      GAME_CONFIG.BOARD_PADDING + (GAME_CONFIG.BOARD_SIZE - 1) * GAME_CONFIG.CELL_SIZE);
            ctx.stroke();
            
            // 水平线
            ctx.beginPath();
            ctx.moveTo(GAME_CONFIG.BOARD_PADDING, GAME_CONFIG.BOARD_PADDING + i * GAME_CONFIG.CELL_SIZE);
            ctx.lineTo(GAME_CONFIG.BOARD_PADDING + (GAME_CONFIG.BOARD_SIZE - 1) * GAME_CONFIG.CELL_SIZE, 
                      GAME_CONFIG.BOARD_PADDING + i * GAME_CONFIG.CELL_SIZE);
            ctx.stroke();
        }
        
        // 绘制星位点（天元和四个角星）
        this.drawStarPoints();
    }

    /**
     * 绘制星位点
     */
    drawStarPoints() {
        const { ctx } = this;
        const starPositions = [
            [3, 3], [3, 11], [7, 7], [11, 3], [11, 11]
        ];
        
        ctx.fillStyle = '#8B4513';
        starPositions.forEach(([row, col]) => {
            const { x, y } = this.boardToPixelCoordinates(row, col);
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    /**
     * 绘制棋子
     */
    drawStone(row, col, player) {
        const { ctx } = this;
        const { x, y } = this.boardToPixelCoordinates(row, col);
        
        // 绘制棋子阴影
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        ctx.shadowBlur = 5;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
        
        // 设置棋子颜色
        if (player === PLAYER.BLACK) {
            // 黑棋渐变
            const gradient = ctx.createRadialGradient(x - 5, y - 5, 0, x, y, GAME_CONFIG.STONE_RADIUS);
            gradient.addColorStop(0, '#666');
            gradient.addColorStop(1, '#000');
            ctx.fillStyle = gradient;
        } else {
            // 白棋渐变
            const gradient = ctx.createRadialGradient(x - 5, y - 5, 0, x, y, GAME_CONFIG.STONE_RADIUS);
            gradient.addColorStop(0, '#fff');
            gradient.addColorStop(1, '#ddd');
            ctx.fillStyle = gradient;
        }
        
        // 绘制棋子
        ctx.beginPath();
        ctx.arc(x, y, GAME_CONFIG.STONE_RADIUS, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制棋子边框
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = player === PLAYER.BLACK ? '#333' : '#999';
        ctx.lineWidth = 1;
        ctx.stroke();
    }
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM加载完成，开始初始化游戏...');
    try {
        const game = new GobangGame();
        console.log('游戏初始化成功:', game);
        // 将游戏实例添加到window对象以便调试
        window.gobangGame = game;
    } catch (error) {
        console.error('游戏初始化失败:', error);
    }
});

// 游戏类已添加到全局作用域，可直接使用