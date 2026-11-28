const $ = (selector) => document.querySelector(selector);

const categories = {
  Motion: { color: '#4c97ff', blocks: ['move 10 steps', 'turn 15 degrees', 'go to random position', 'change x by 10', 'change y by 10'] },
  Looks: { color: '#9966ff', blocks: ['say Hello!', 'think Hmmm...', 'change size by 10', 'hide', 'show'] },
  Events: { color: '#ffd500', blocks: ['when green flag clicked', 'when space pressed'] },
  Control: { color: '#ffab19', blocks: ['wait 1 seconds', 'repeat 10'] }
};

const state = { category: 'Motion', scripts: [], running: false, zoom: 1, verified: false, x: 240, y: 180, angle: 0, size: 1 };
const canvas = $('#stage');
const ctx = canvas.getContext('2d');

function drawCookie() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(state.x, state.y);
  ctx.rotate(state.angle * Math.PI / 180);
  ctx.scale(state.size, state.size);
  ctx.fillStyle = '#d69a5b';
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4023';
  [[-12,-10],[12,-8],[0,8],[-8,14],[12,14]].forEach(([x,y]) => { ctx.beginPath(); ctx.arc(x,y,4,0,Math.PI*2); ctx.fill(); });
  ctx.restore();
}

function renderPalette() {
  const tabs = $('#categoryTabs');
  tabs.innerHTML = '';
  Object.entries(categories).forEach(([name, category]) => {
    const button = document.createElement('button');
    button.className = `category-tab ${name === state.category ? 'active' : ''}`;
    button.textContent = name;
    button.style.setProperty('--tab-color', category.color);
    button.onclick = () => { state.category = name; $('#selectedCategory').textContent = name; renderPalette(); renderPaletteBlocks(); };
    tabs.appendChild(button);
  });
  renderPaletteBlocks();
}

function renderPaletteBlocks() {
  const palette = $('#blockPalette');
  palette.innerHTML = '';
  const category = categories[state.category];
  category.blocks.forEach(text => {
    const block = document.createElement('button');
    block.className = 'palette-block';
    block.style.background = category.color;
    block.textContent = text;
    block.draggable = true;
    block.onclick = () => addBlock(text, category.color);
    block.ondragstart = event => event.dataTransfer.setData('text/plain', JSON.stringify({ text, color: category.color }));
    palette.appendChild(block);
  });
}

function addBlock(text, color) {
  state.scripts.push({ text, color });
  renderScripts();
}

function renderScripts() {
  const canvasEl = $('#scriptCanvas');
  canvasEl.querySelectorAll('.script-block').forEach(el => el.remove());
  $('#scriptEmpty').style.display = state.scripts.length ? 'none' : 'flex';
  state.scripts.forEach((block, index) => {
    const el = document.createElement('div');
    el.className = 'script-block';
    el.style.background = block.color;
    el.innerHTML = `<span>${block.text}</span><button title="Remove">×</button>`;
    el.querySelector('button').onclick = () => { state.scripts.splice(index, 1); renderScripts(); };
    canvasEl.appendChild(el);
  });
}

async function runScripts() {
  if (state.running) return;
  state.running = true;
  $('#stageEmpty').style.display = 'none';
  for (const block of state.scripts) {
    if (!state.running) break;
    const text = block.text;
    if (text.startsWith('move')) state.x = Math.max(30, Math.min(450, state.x + 10));
    if (text.startsWith('change x')) state.x = Math.max(30, Math.min(450, state.x + 10));
    if (text.startsWith('change y')) state.y = Math.max(30, Math.min(330, state.y + 10));
    if (text.startsWith('turn')) state.angle += 15;
    if (text === 'go to random position') { state.x = 40 + Math.random() * 400; state.y = 40 + Math.random() * 280; }
    if (text === 'change size by 10') state.size = Math.max(.2, state.size + .1);
    if (text === 'hide') ctx.globalAlpha = 0;
    if (text === 'show') ctx.globalAlpha = 1;
    drawCookie();
    await new Promise(resolve => setTimeout(resolve, 350));
  }
  state.running = false;
}

function stopScripts() { state.running = false; ctx.globalAlpha = 1; drawCookie(); }

$('#runButton').onclick = runScripts;
$('#stopButton').onclick = stopScripts;
$('#clearButton').onclick = () => { state.scripts = []; renderScripts(); };
$('#scriptCanvas').ondragover = event => event.preventDefault();
$('#scriptCanvas').ondrop = event => {
  event.preventDefault();
  const data = JSON.parse(event.dataTransfer.getData('text/plain'));
  addBlock(data.text, data.color);
};

$('#zoomIn').onclick = () => setZoom(Math.min(1.5, state.zoom + .1));
$('#zoomOut').onclick = () => setZoom(Math.max(.5, state.zoom - .1));
function setZoom(value) { state.zoom = value; $('#zoomLabel').textContent = `${Math.round(value * 100)}%`; $('.stage-wrap').style.transform = `scale(${value})`; $('.stage-wrap').style.marginBottom = `${(value - 1) * 360}px`; }

$('#saveButton').onclick = () => {
  localStorage.setItem('fortune-cookia-project', JSON.stringify(state));
  $('#saveButton').textContent = 'Saved'; setTimeout(() => $('#saveButton').textContent = 'Save', 1200);
};

$('#shareButton').onclick = () => {
  const dialog = $('#shareDialog');
  $('#shareMessage').textContent = state.verified
    ? 'Your project is ready to share. Sharing services can be connected here.'
    : 'Verify your Cookia account before sharing projects or studios.';
  dialog.showModal();
};

$('#verifyButton').onclick = () => {
  state.verified = true;
  $('#verifyButton').textContent = 'Verified';
};

const saved = localStorage.getItem('fortune-cookia-project');
if (saved) {
  try { Object.assign(state, JSON.parse(saved)); } catch (_) {}
}

renderPalette();
renderScripts();
drawCookie();
