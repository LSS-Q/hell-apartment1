import './style.css'
import '@fontsource/noto-serif-sc';
import { Game } from './engine/Game';
import { AudioManager } from './engine/AudioManager';

const app = document.querySelector<HTMLDivElement>('#app')!;

app.innerHTML = `
  <div class="game-container">
    <h1>地狱公寓</h1>
    <div id="content-area" class="content-area">
      <!-- Text goes here -->
    </div>
    <div id="choices-area" class="choices-area"></div>
    <div class="instruction">点击任意处继续...</div>
  </div>
`;

const contentArea = document.getElementById('content-area')!;
const choicesArea = document.getElementById('choices-area')!;
const game = new Game();
const audioManager = new AudioManager();

// Start audio on first interaction
let audioStarted = false;

// Callbacks
game.setUpdateCallback((text, isNewChapter) => {
  if (isNewChapter) {
    contentArea.innerHTML = '';
  }

  const div = document.createElement('div');
  div.className = 'story-text';
  div.innerHTML = text;
  contentArea.appendChild(div);

  div.scrollIntoView({ behavior: 'smooth', block: 'end' });
});

game.setChoicesCallback((choices) => {
  choicesArea.innerHTML = '';

  if (choices.length > 0) {
    choices.forEach((choice, index) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.innerText = choice.text;
      btn.onclick = (e) => {
        e.stopPropagation(); // Prevent game.next() trigger
        game.makeChoice(index);
        choicesArea.innerHTML = ''; // Clear after choice
      };
      choicesArea.appendChild(btn);
    });

    // Auto scroll to choices
    choicesArea.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }
});

// Clue & Notebook Logic
const clueToast = document.createElement('div');
clueToast.className = 'toast';
document.body.appendChild(clueToast);

function showToast(msg: string) {
  clueToast.innerHTML = `<span>🔍</span> ${msg}`;
  clueToast.classList.add('show');
  setTimeout(() => {
    clueToast.classList.remove('show');
  }, 3000);
}

game.setClueCallback((clue) => {
  showToast(`发现了线索: ${clue}`);
  updateNotebookUI();
});

// Global event delegation for clues
document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement;
  if (target.classList && target.classList.contains('clue-text')) {
    e.stopPropagation(); // Don't trigger game.next()
    const clue = target.getAttribute('data-clue');
    if (clue) {
      if (!target.classList.contains('collected')) {
        game.collectClue(clue);
        target.classList.add('collected'); // Visually mark as collected immediately
      }
    }
  }
});

// Notebook UI
const notebookBtn = document.createElement('button');
notebookBtn.className = 'notebook-btn';
notebookBtn.innerText = '线索笔记本';
document.body.appendChild(notebookBtn);

const notebookOverlay = document.createElement('div');
notebookOverlay.className = 'notebook-overlay';
notebookOverlay.innerHTML = `
    <div class="notebook-content">
        <button class="notebook-close">×</button>
        <h2>调查笔记</h2>
        <ul class="clue-list" id="clue-list">
            <!-- Clues will appear here -->
        </ul>
    </div>
`;
document.body.appendChild(notebookOverlay);

const notebookClose = notebookOverlay.querySelector('.notebook-close') as HTMLElement;
const clueListSpy = notebookOverlay.querySelector('#clue-list') as HTMLElement;

function updateNotebookUI() {
  const clues = game.getCollectedClues();
  clueListSpy.innerHTML = clues.map(c => `
        <li class="clue-item">
            <span class="clue-name">${c}</span>
        </li>
    `).join('');
}

notebookBtn.onclick = (e) => {
  e.stopPropagation();
  notebookOverlay.classList.add('open');
  updateNotebookUI();
};

notebookClose.onclick = () => {
  notebookOverlay.classList.remove('open');
};


game.setSanityCallback((sanity) => {
  // Map insanity (100 - sanity) to visual parameters
  const insanity = 100 - sanity;

  const vignetteOpacity = Math.min(0.9, insanity / 100);
  const redOverlay = insanity > 50 ? (insanity - 50) / 100 : 0; // Only red when really low
  const blurAmount = insanity > 70 ? (insanity - 70) / 10 : 0;

  document.body.style.setProperty('--vignette-opacity', vignetteOpacity.toString());
  document.body.style.setProperty('--red-overlay', redOverlay.toString());
  document.body.style.setProperty('--blur-amount', `${blurAmount}px`);

  const appElement = document.getElementById('app');
  if (sanity < 30) {
    appElement?.classList.add('shake-effect');
    // Random heartbeat when insane
    if (Math.random() > 0.7) audioManager.playHeartbeat();
  } else {
    appElement?.classList.remove('shake-effect');
  }
});

// Report Card UI
const reportOverlay = document.createElement('div');
reportOverlay.className = 'report-overlay';
reportOverlay.innerHTML = `
    <div class="report-card">
        <h2 class="report-title">章节完成</h2>
        <div class="report-stats">
            <div class="stat-item">
                <span class="stat-label">理智值</span>
                <span class="stat-value safe" id="final-sanity">100</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">收集线索</span>
                <span class="stat-value" id="final-clues">0</span>
            </div>
        </div>
        <div class="grade-box">
            <div class="grade-label">综合评级</div>
            <div class="grade-rank" id="final-grade">S</div>
        </div>
        <button class="action-btn" id="restart-btn">重新开始</button>
        <button class="action-btn" id="share-btn">保存卡片</button>
    </div>
`;
document.body.appendChild(reportOverlay);

game.setChapterCompleteCallback((stats) => {
  const finalSanity = document.getElementById('final-sanity')!;
  const finalClues = document.getElementById('final-clues')!;
  const finalGrade = document.getElementById('final-grade')!;

  finalSanity.innerText = stats.sanity.toString();
  finalClues.innerText = stats.clues.toString();

  // Color coding
  finalSanity.className = `stat-value ${stats.sanity > 50 ? 'safe' : 'danger'}`;

  // Calculate Grade
  let grade = 'C';
  if (stats.sanity > 90) grade = 'S';
  else if (stats.sanity > 75) grade = 'A';
  else if (stats.sanity > 50) grade = 'B';

  // Bonus for clues
  if (stats.clues >= 3 && grade !== 'S') {
    grade += '+';
  }

  finalGrade.innerText = grade;
  reportOverlay.classList.add('show');
});

document.getElementById('restart-btn')!.onclick = () => {
  reportOverlay.classList.remove('show');
  game.start();
};

document.getElementById('share-btn')!.onclick = () => {
  alert("卡片保存功能即将上线！(截图保存)");
};

// Start the game
game.start();

// Interaction Logic
const handleInteraction = () => {
  if (!audioStarted) {
    audioManager.startAmbience();
    audioStarted = true;
  }
}

document.addEventListener('click', (e) => {
  handleInteraction();
  // Only next() if not interacting with UI elements
  if (!(e.target as HTMLElement).closest('button') &&
    !(e.target as HTMLElement).closest('.notebook-overlay') &&
    !(e.target as HTMLElement).closest('.report-overlay')) {
    game.next();
  }
});

document.addEventListener('keydown', (e) => {
  handleInteraction();
  if (e.code === 'Space' || e.code === 'Enter') {
    // Prevent next() if overlay is open
    if (!document.querySelector('.report-overlay.show') &&
      !document.querySelector('.notebook-overlay.open')) {
      game.next();
    }
  }
});

