(() => {
  'use strict';
  const $ = id => document.getElementById(id);

  // Always-on animated snowfall. Canvas never blocks taps or game controls.
  const canvas = $('snowCanvas');
  if (canvas) {
    const ctx = canvas.getContext && canvas.getContext('2d');
    if (ctx) {
      let width = 0, height = 0, flakes = [], frame = 0, running = false;
      const makeFlake = (randomY = true) => ({
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -8,
        radius: 1.1 + Math.random() * 2.5,
        speed: .65 + Math.random() * 1.65,
        drift: (Math.random() - .5) * .65,
        opacity: .55 + Math.random() * .4
      });
      function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = Math.max(1, window.innerWidth);
        height = Math.max(1, window.innerHeight);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.max(65, Math.min(170, Math.round(width / 7)));
        flakes = Array.from({length: count}, () => makeFlake(true));
      }
      function draw() {
        ctx.clearRect(0, 0, width, height);
        for (const f of flakes) {
          ctx.beginPath();
          ctx.fillStyle = `rgba(255,255,255,${f.opacity})`;
          ctx.shadowColor = 'rgba(170,35,45,.35)';
          ctx.shadowBlur = 3;
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fill();
          f.y += f.speed;
          f.x += f.drift + Math.sin(f.y * .012) * .22;
          if (f.y > height + 10) Object.assign(f, makeFlake(false));
          if (f.x < -10) f.x = width + 8;
          if (f.x > width + 10) f.x = -8;
        }
        ctx.shadowBlur = 0;
        frame = requestAnimationFrame(draw);
      }
      function startSnow() { if (!running) { running = true; frame = requestAnimationFrame(draw); } }
      function stopSnow() { running = false; cancelAnimationFrame(frame); }
      resize(); startSnow();
      window.addEventListener('resize', resize, {passive:true});
      document.addEventListener('visibilitychange', () => document.hidden ? stopSnow() : startSnow());
    }
  }

  // Tic Tac Toe
  let cells = Array(9).fill(''), turn = 'X', finished = false;
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function drawBoard() {
    const board = $('board'); if (!board) return;
    board.replaceChildren();
    cells.forEach((value, index) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'cell'; button.textContent = value;
      button.disabled = !!value || finished;
      button.setAttribute('aria-label', `Square ${index + 1}${value ? ', ' + value : ', empty'}`);
      button.addEventListener('click', () => playTTT(index));
      board.appendChild(button);
    });
  }
  function playTTT(index) {
    if (finished || cells[index]) return;
    cells[index] = turn;
    if (wins.some(line => line.every(i => cells[i] === turn))) {
      $('tttOut').textContent = `${turn} wins! 🎉`; finished = true;
    } else if (cells.every(Boolean)) {
      $('tttOut').textContent = 'It is a draw!'; finished = true;
    } else { turn = turn === 'X' ? 'O' : 'X'; $('tttOut').textContent = `${turn}'s turn`; }
    drawBoard();
  }
  window.resetTTT = () => { cells = Array(9).fill(''); turn = 'X'; finished = false; $('tttOut').textContent = 'Your turn — X'; drawBoard(); };
  drawBoard();

  // Memory Match
  let deck = [], opened = [], matched = 0, locked = false, memoryTimer = null;
  window.startMemory = () => {
    clearTimeout(memoryTimer); deck = ['🍒','🍋','🍇','⭐','🍒','🍋','🍇','⭐'];
    for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    opened = []; matched = 0; locked = false; $('memOut').textContent = 'Find all four pairs!';
    const area = $('memory'); area.replaceChildren();
    deck.forEach((emoji, index) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'mem'; button.textContent = '?';
      button.setAttribute('aria-label', `Hidden card ${index + 1}`);
      button.addEventListener('click', () => flipCard(index, button)); area.appendChild(button);
    });
  };
  function flipCard(index, button) {
    if (locked || opened.some(card => card.index === index) || button.textContent !== '?') return;
    button.textContent = deck[index]; opened.push({index, button});
    if (opened.length === 2) {
      if (deck[opened[0].index] === deck[opened[1].index]) {
        matched += 2; opened = []; $('memOut').textContent = matched === 8 ? 'All pairs found! 🎉' : 'Nice match!';
      } else {
        locked = true; memoryTimer = setTimeout(() => { opened.forEach(card => card.button.textContent = '?'); opened = []; locked = false; }, 750);
      }
    }
  }
  window.startMemory();

  // Rock Paper Scissors
  window.rps = choice => {
    const choices = ['Rock','Paper','Scissors']; if (!choices.includes(choice)) return;
    const cpu = choices[Math.floor(Math.random() * 3)];
    const result = choice === cpu ? 'It is a tie!' :
      ((choice === 'Rock' && cpu === 'Scissors') || (choice === 'Paper' && cpu === 'Rock') || (choice === 'Scissors' && cpu === 'Paper')) ? 'You win! 🎉' : 'Computer wins!';
    $('rpsOut').textContent = `You: ${choice} · CPU: ${cpu} — ${result}`;
  };

  // Number Guess
  let secret = Math.floor(Math.random() * 20) + 1;
  window.guess = () => {
    const input = $('guessInput'), output = $('guessOut'), number = Number(input.value);
    if (!input.value.trim() || !Number.isInteger(number) || number < 1 || number > 20) { output.textContent = 'Enter a whole number from 1 to 20.'; return; }
    if (number === secret) { output.textContent = 'Correct! 🎉 A new number is ready.'; secret = Math.floor(Math.random() * 20) + 1; input.value = ''; }
    else output.textContent = number < secret ? 'Too low — try again!' : 'Too high — try again!';
  };

  // Reaction Test
  let reactionTimer = null, reactionReady = false, reactionStartTime = 0;
  window.reactionStart = () => {
    const button = $('reactBtn'), output = $('reactOut'); clearTimeout(reactionTimer); reactionReady = false;
    button.textContent = 'Wait…'; button.style.background = '#b97832';
    output.textContent = 'Wait until the button turns green, then tap it.';
    button.onclick = () => {
      if (!reactionReady) { clearTimeout(reactionTimer); output.textContent = 'Too soon! Try again.'; button.textContent = 'Try again'; button.style.background = '#8c5bea'; button.onclick = window.reactionStart; }
      else { output.textContent = `${Math.round(performance.now() - reactionStartTime)} ms — nice reaction!`; button.textContent = 'Try again'; button.style.background = '#8c5bea'; reactionReady = false; button.onclick = window.reactionStart; }
    };
    reactionTimer = setTimeout(() => { reactionReady = true; reactionStartTime = performance.now(); button.textContent = 'TAP NOW!'; button.style.background = '#239b61'; }, 1400 + Math.random() * 2600);
  };

  // Quick Math
  let mathAnswer = 15;
  window.newMath = () => {
    const a = 1 + Math.floor(Math.random() * 20), b = 1 + Math.floor(Math.random() * 20);
    mathAnswer = a + b; $('mathQ').textContent = `${a} + ${b} = ?`; $('mathInput').value = ''; $('mathOut').textContent = 'Your turn!';
  };
  window.checkMath = () => {
    const value = $('mathInput').value;
    if (!value.trim()) { $('mathOut').textContent = 'Enter your answer first.'; return; }
    $('mathOut').textContent = Number(value) === mathAnswer ? 'Correct! 🧠' : 'Not quite — try again.';
  };
  window.newMath();
})();