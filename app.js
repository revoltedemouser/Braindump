const prompts = [
  { category: 'MORNING NOTE', text: 'Describe the color of a sound you heard today.', detail: 'No right answers. Just notice what arrives.' },
  { category: 'SMALL DETOUR', text: 'Take the long way to a familiar thought.', detail: 'Let curiosity choose the next left turn.' },
  { category: 'FIELD GUIDE', text: 'Name one ordinary thing that is doing its job beautifully.', detail: 'Attention is a kind of thank you.' },
  { category: 'OPEN WINDOW', text: 'What would feel 2% lighter right now?', detail: 'Small shifts are still movement.' },
];

const initialState = { promptIndex: 0, score: 8, theme: 'linen' };
let state = { ...initialState };

const promptCard = document.querySelector('#prompt-card');
const promptCategory = document.querySelector('#prompt-category');
const promptText = document.querySelector('#prompt-text');
const promptDetail = document.querySelector('#prompt-detail');
const promptNumber = document.querySelector('#prompt-number');
const score = document.querySelector('#score');
const progressBar = document.querySelector('#progress-bar');
const scoreCaption = document.querySelector('#score-caption');
const activityMessage = document.querySelector('#activity-message');
const themeOptions = document.querySelectorAll('.theme-option');

function announce(message) {
  activityMessage.textContent = message;
}

function render() {
  const prompt = prompts[state.promptIndex];
  document.documentElement.dataset.theme = state.theme;
  promptCategory.textContent = `${prompt.category} · ${String(state.promptIndex + 1).padStart(2, '0')}`;
  promptText.textContent = prompt.text;
  promptDetail.textContent = prompt.detail;
  promptNumber.textContent = `${String(state.promptIndex + 1).padStart(2, '0')} / ${String(prompts.length).padStart(2, '0')}`;
  score.textContent = String(state.score).padStart(2, '0');
  progressBar.style.width = `${Math.min(state.score / 40, 1) * 100}%`;
  scoreCaption.textContent = state.score >= 20 ? 'You are on a lovely roll.' : 'A small start is still a start.';

  themeOptions.forEach((option) => {
    const active = option.dataset.theme === state.theme;
    option.classList.toggle('is-active', active);
    option.setAttribute('aria-pressed', String(active));
  });
}

function shufflePrompt() {
  const nextIndex = (state.promptIndex + 1) % prompts.length;
  state.promptIndex = nextIndex;
  promptCard.classList.remove('is-shuffling');
  void promptCard.offsetWidth;
  promptCard.classList.add('is-shuffling');
  render();
  announce('A new prompt is ready.');
}

document.querySelector('#shuffle-button').addEventListener('click', shufflePrompt);
document.querySelector('#spark-button').addEventListener('click', () => {
  state.score += 1;
  render();
  announce(`Spark added. You have ${state.score} sparks.`);
});

themeOptions.forEach((option) => {
  option.addEventListener('click', () => {
    state.theme = option.dataset.theme;
    render();
    announce(`${option.textContent.trim()} mood selected.`);
  });
});

document.querySelector('#reset-button').addEventListener('click', () => {
  state = { ...initialState };
  render();
  announce('Playground reset. Everything is ready when you are.');
});

document.addEventListener('keydown', (event) => {
  const target = event.target;
  const isTyping = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
  if (event.code === 'Space' && !isTyping && target === document.body) {
    event.preventDefault();
    shufflePrompt();
  }
});

render();
