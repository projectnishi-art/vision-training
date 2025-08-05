document.addEventListener('DOMContentLoaded', () => {
    // DOM要素の取得
    const startScreen = document.getElementById('start-screen');
    const countdownScreen = document.getElementById('countdown-screen');
    const gameScreen = document.getElementById('game-screen');
    const endScreen = document.getElementById('end-screen');
    const gridSizeInput = document.getElementById('grid-size');
    const difficultySelect = document.getElementById('difficulty');
    const startButton = document.getElementById('start-button');
    const countdownTimer = document.getElementById('countdown-timer');
    const gameGrid = document.getElementById('game-grid');
    const timeGauge = document.getElementById('time-gauge');
    const remainingTimeText = document.getElementById('remaining-time-text');
    const retryButton = document.getElementById('retry-button');
    const successSound = document.getElementById('success-sound');
    const failSound = document.getElementById('fail-sound');

    // ゲーム変数
    let gridSize = 0;
    let totalButtons = 0;
    let nextNumberToFind = 1;
    let timerId = null;
    let startTime = 0;
    let timeLimit = 0;
    let isGameOver = false;

    // 難易度ごとの制限時間計算関数
    const calculateTimeLimit = (numButtons, difficulty) => {
        let multiplier;
        switch (difficulty) {
            case 'easy':
                multiplier = 1;
                break;
            case 'medium':
                multiplier = 1;
                break;
            case 'hard':
                multiplier = 0.8;
                break;
        }
        return Math.ceil(numButtons * multiplier) * 1000;
    };

    // 画面遷移関数
    const showScreen = (screen) => {
        startScreen.classList.add('hidden');
        countdownScreen.classList.add('hidden');
        gameScreen.classList.add('hidden');
        endScreen.classList.add('hidden');
        screen.classList.remove('hidden');
    };

    // ゲーム開始処理
    const startGame = () => {
        // 入力値のバリデーション
        gridSize = parseInt(gridSizeInput.value, 10);
        if (isNaN(gridSize) || gridSize < 3) {
            alert("盤面の大きさは3以上の整数を入力してください。");
            return;
        }

        showScreen(countdownScreen);
        let countdown = 3;
        countdownTimer.textContent = countdown;
        const countdownInterval = setInterval(() => {
            countdown--;
            if (countdown > 0) {
                countdownTimer.textContent = countdown;
            } else {
                clearInterval(countdownInterval);
                setupGame();
            }
        }, 1000);
    };

    // ゲームセットアップ
    const setupGame = () => {
        showScreen(gameScreen);
        totalButtons = gridSize * gridSize;
        nextNumberToFind = 1;
        isGameOver = false;

        // プログレスバーの初期設定
        startTime = performance.now();
        timeLimit = calculateTimeLimit(totalButtons, difficultySelect.value);
        timeGauge.value = 100;
        timeGauge.classList.remove('low-time');
        remainingTimeText.textContent = `残り時間: ${Math.ceil(timeLimit / 1000)}秒`;

        // 盤面グリッドのスタイル設定
        gameGrid.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;

        // 数字ボタンの生成
        const numbers = Array.from({ length: totalButtons }, (_, i) => i + 1);
        numbers.sort(() => Math.random() - 0.5); // ランダムにシャッフル

        gameGrid.innerHTML = '';
        numbers.forEach(number => {
            const button = document.createElement('div');
            button.classList.add('game-button');
            button.textContent = number;
            button.dataset.number = number;
            button.addEventListener('click', handleButtonClick);
            gameGrid.appendChild(button);
        });

        // 初級モードの場合、最初のボタンをハイライト
        if (difficultySelect.value === 'easy') {
            const firstButton = document.querySelector(`.game-button[data-number='1']`);
            if (firstButton) {
                firstButton.classList.add('highlight');
            }
        }

        // タイマー開始
        timerId = setInterval(updateTimer, 10);
    };

    // ボタンクリック処理
    const handleButtonClick = (event) => {
        if (isGameOver) return;

        const clickedNumber = parseInt(event.target.dataset.number, 10);

        if (clickedNumber === nextNumberToFind) {
            // 正解
            successSound.play();
            const button = event.target;
            button.classList.add('fade-out');
            button.removeEventListener('click', handleButtonClick);
            
            nextNumberToFind++;
            
            // 初級モードの場合、次に押すべきボタンをハイライト
            if (difficultySelect.value === 'easy') {
                const currentHighlightedButton = document.querySelector('.game-button.highlight');
                if (currentHighlightedButton) {
                    currentHighlightedButton.classList.remove('highlight');
                }
                const nextButton = document.querySelector(`.game-button[data-number='${nextNumberToFind}']`);
                if (nextButton) {
                    nextButton.classList.add('highlight');
                }
            }
            
            // ゲームクリア判定
            if (nextNumberToFind > totalButtons) {
                endGame(true);
            }
        } else {
            // 不正解
            failSound.play();
            document.body.classList.add('flash');
            setTimeout(() => {
                document.body.classList.remove('flash');
            }, 100);
        }
    };

    // タイマー更新処理
    const updateTimer = () => {
        const elapsedTime = performance.now() - startTime;
        const remainingTime = timeLimit - elapsedTime;

        if (remainingTime <= 0) {
            endGame(false);
            return;
        }

        const remainingSeconds = Math.ceil(remainingTime / 1000);
        remainingTimeText.textContent = `残り時間: ${remainingSeconds}秒`;
        
        // ゲージの更新
        const gaugeValue = (remainingTime / timeLimit) * 100;
        timeGauge.value = gaugeValue;

        // 時間が少なくなったらゲージの色を変える
        if (gaugeValue <= 20) {
            timeGauge.classList.add('low-time');
        }
    };

    // ゲーム終了処理
    const endGame = (isClear) => {
        isGameOver = true;
        clearInterval(timerId);

        if (isClear) {
            // ゲームクリア
            showScreen(endScreen);
        } else {
            // タイムオーバー
            showScreen(startScreen);
            alert("残念！時間切れです。");
            
            // 次にクリックすべきだったボタンをハイライト
            const nextButton = document.querySelector(`.game-button[data-number='${nextNumberToFind}']`);
            if (nextButton) {
                nextButton.classList.add('highlight');
            }
        }
    };

    // イベントリスナーの設定
    startButton.addEventListener('click', startGame);
    retryButton.addEventListener('click', () => showScreen(startScreen));
    
    // 右クリックを無効化
    document.addEventListener('contextmenu', (event) => {
        if (!gameScreen.classList.contains('hidden')) {
            event.preventDefault();
        }
    });
});