const $ = (selector) => document.querySelector(selector);

const categories = {
  Motion: { color: '#4c97ff', blocks: ['move 10 steps', 'turn 15 degrees', 'go to random position', 'change x by 10', 'change y by 10'] },
  Looks: { color: '#9966ff', blocks: ['say Hello!', 'think Hmmm...', 'change size by 10', 'hide', 'show'] },
  Events: { color: '#e4b900', blocks: ['when green flag clicked', 'when space pressed'] },
  Control: { color: '#ffab19', blocks: ['wait 1 seconds', 'repeat 10'] }
};

const themes = {
  classic: { cookie: '#d69a5b', chips: '#6b4023', stage: '#ffffff', accent: '#4c97ff' },
  mint: { cookie: '#a9d8bd', chips: '#39765d', stage: '#f2fff8', accent: '#35a879' },
  berry: { cookie: '#bb8cbe', chips: '#573c70', stage: '#fcf5ff', accent: '#a25bb4' }
};
const state = { category: 'Motion', scripts: [], running: false, zoom: 1, verified: false, x: 240, y: 180, angle: 0, size: 1, hidden: false, texturePack: localStorage.getItem('texturePack') || 'classic' };
const canvas = $('#stage');
const ctx = canvas.getContext('2d');

function drawCookie() {
  const theme = themes[state.texturePack] || themes.classic;
  canvas.style.background = theme.stage;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (state.hidden) return;
  ctx.save(); ctx.globalAlpha = 1; ctx.translate(state.x, state.y); ctx.rotate(state.angle * Math.PI / 180); ctx.scale(state.size, state.size);
  ctx.fillStyle = theme.cookie; ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = theme.chips;
  [[-12,-10],[12,-8],[0,8],[-8,14],[12,14]].forEach(([x,y]) => { ctx.beginPath(); ctx.arc(x,y,4,0,Math.PI*2); ctx.fill(); });
  ctx.restore();
}
function renderPalette() {
  const tabs = $('#categoryTabs'); tabs.innerHTML = '';
  Object.entries(categories).forEach(([name, category]) => {
    const button = document.createElement('button'); button.className = `category-tab ${name === state.category ? 'active' : ''}`; button.textContent = name; button.style.setProperty('--tab-color', category.color);
    button.onclick = () => { state.category = name; $('#selectedCategory').textContent = name; renderPalette(); };
    tabs.appendChild(button);
  });
  const palette = $('#blockPalette'); palette.innerHTML = '';
  categories[state.category].blocks.forEach(text => {
    const block = document.createElement('button'); block.className = 'palette-block'; block.style.background = categories[state.category].color; block.textContent = text; block.draggable = true;
    block.onclick = () => addBlock(text, categories[state.category].color);
    block.ondragstart = event => event.dataTransfer.setData('text/plain', JSON.stringify({ text, color: categories[state.category].color })); palette.appendChild(block);
  });
}
function addBlock(text, color) { state.scripts.push({ text, color }); renderScripts(); }
function renderScripts() {
  const container = $('#scriptCanvas'); container.querySelectorAll('.script-block').forEach(el => el.remove());
  $('#scriptEmpty').style.display = state.scripts.length ? 'none' : 'flex';
  state.scripts.forEach((block, index) => {
    const el = document.createElement('div'); el.className = 'script-block'; el.style.background = block.color;
    const label = document.createElement('span'); label.textContent = block.text;
    const remove = document.createElement('button'); remove.type = 'button'; remove.title = 'Remove'; remove.textContent = '×';
    remove.onclick = () => { state.scripts.splice(index, 1); renderScripts(); }; el.append(label, remove); container.appendChild(el);
  });
}
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
async function runScripts() {
  if (state.running) return; state.running = true; $('#stageEmpty').style.display = 'none';
  try {
    for (const block of state.scripts) {
      if (!state.running) break;
      const text = block.text;
      if (text.startsWith('move')) state.x = Math.max(30, Math.min(450, state.x + 10 * Math.cos(state.angle * Math.PI / 180)));
      if (text.startsWith('change x')) state.x = Math.max(30, Math.min(450, state.x + 10));
      if (text.startsWith('change y')) state.y = Math.max(30, Math.min(330, state.y - 10));
      if (text.startsWith('turn')) state.angle += 15;
      if (text === 'go to random position') { state.x = 40 + Math.random() * 400; state.y = 40 + Math.random() * 280; }
      if (text === 'change size by 10') state.size = Math.min(3, state.size + .1);
      if (text === 'hide') state.hidden = true;
      if (text === 'show') state.hidden = false;
      if (text.startsWith('say ') || text.startsWith('think ')) { $('#stageEmpty').textContent = text.slice(text.indexOf(' ') + 1); $('#stageEmpty').style.display = 'grid'; }
      if (text.startsWith('wait ')) await wait(1000);
      drawCookie(); await wait(250);
    }
  } finally { state.running = false; }
}
function stopScripts() { state.running = false; state.hidden = false; $('#stageEmpty').textContent = 'Add a block to begin'; $('#stageEmpty').style.display = 'none'; drawCookie(); }

$('#runButton').onclick = runScripts; $('#stopButton').onclick = stopScripts;
$('#clearButton').onclick = () => { state.scripts = []; renderScripts(); };
$('#scriptCanvas').ondragover = event => event.preventDefault();
$('#scriptCanvas').ondrop = event => { event.preventDefault(); try { const data = JSON.parse(event.dataTransfer.getData('text/plain')); addBlock(data.text, data.color); } catch { /* ignore invalid drag payload */ } };
$('#zoomIn').onclick = () => setZoom(Math.min(1.5, state.zoom + .1)); $('#zoomOut').onclick = () => setZoom(Math.max(.5, state.zoom - .1));
function setZoom(value) { state.zoom = value; $('#zoomLabel').textContent = `${Math.round(value * 100)}%`; $('.stage-wrap').style.transform = `scale(${value})`; }
$('#saveButton').onclick = () => { localStorage.setItem('fortune-cookia-project', JSON.stringify(state)); $('#saveButton').textContent = 'Saved'; setTimeout(() => $('#saveButton').textContent = 'Save', 1200); };
$('#shareButton').onclick = () => $('#shareDialog').showModal();
$('#verifyButton').onclick = () => { state.verified = true; $('#verifyButton').textContent = 'Verified'; $('#shareMessage').textContent = 'Account verified. Online sharing is not configured in this build.'; };
$('#settingsButton').onclick = () => $('#settingsDialog').showModal();
$('#updatesButton').onclick = () => $('#updatesDialog').showModal();
$('#checkUpdates').onclick = () => { $('#updateStatus').textContent = 'You are using version 1.0.0. Online update checks are not configured.'; };
$('#notificationsSetting').checked = localStorage.getItem('notifications') === 'true';
$('#motionSetting').checked = localStorage.getItem('reducedMotion') === 'true';
$('#textureSetting').value = state.texturePack;
$('#notificationsSetting').onchange = async event => {
  const enabled = event.target.checked;
  const result = await window.FortuneCookiaNative?.setNotificationsEnabled(enabled);
  if (enabled && result && !result.enabled) { event.target.checked = false; localStorage.setItem('notifications', 'false'); alert('Notification permission was not granted.'); }
};
$('#motionSetting').onchange = event => { localStorage.setItem('reducedMotion', String(event.target.checked)); document.documentElement.classList.toggle('reduced-motion', event.target.checked); };
$('#textureSetting').onchange = event => { state.texturePack = event.target.value; localStorage.setItem('texturePack', state.texturePack); drawCookie(); };
const bundledMods = [{ name: 'Cookie Stage', version: '1.0.0', description: 'The original built-in stage and sprite.' }];
$('#modList').replaceChildren(...bundledMods.map(mod => { const li = document.createElement('li'); li.innerHTML = `<strong>${mod.name}</strong> <span>v${mod.version}</span><small>${mod.description}</small>`; return li; }));
const saved = localStorage.getItem('fortune-cookia-project');
if (saved) { try { const project = JSON.parse(saved); Object.assign(state, project); } catch { localStorage.removeItem('fortune-cookia-project'); } }
renderPalette(); renderScripts(); drawCookie();
