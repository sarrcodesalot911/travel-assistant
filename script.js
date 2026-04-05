// ── QUICK PICK CHIPS ──
document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('dest-input').value = chip.textContent.trim();
    doSearch();
  });
});

// ── ENTER KEY ON INPUT ──
document.getElementById('dest-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') doSearch();
});

// ── EXPLORE BUTTON ──
document.getElementById('search-btn').addEventListener('click', doSearch);

// ── SHOW/HIDE STATES ──
function showState(name) {
  const states = ['empty', 'loading', 'results', 'error'];
  states.forEach(s => {
    const el = document.getElementById('state-' + s);
    el.style.display = s === name ? 'block' : 'none';
  });
}

// ── MAIN SEARCH FUNCTION ──
async function doSearch() {
  const destination = document.getElementById('dest-input').value.trim();
  if (!destination) return;

  const style = document.getElementById('style-select').value;
  const duration = document.getElementById('duration-select').value;
  const btn = document.getElementById('search-btn');

  btn.disabled = true;
  showState('loading');

  const API_KEY = 'AIzaSyB6NDEaVgo95O6PCukvLYY6q2kWgak9KBs';

  const prompt = `You are a travel assistant. The user wants to visit: "${destination}".
Travel style: ${style}. Trip duration: ${duration}.

Return ONLY valid JSON (no markdown, no backticks) in this exact shape:
{
  "destination": "City, Country",
  "tagline": "one evocative sentence about the place",
  "bestTime": "brief season or month advice",
  "currency": "local currency and rough exchange note",
  "language": "primary languages",
  "tip": "one practical traveller tip, 1-2 sentences",
  "places": [
    { "name": "...", "type": "landmark", "desc": "1 sentence", "tag": "Must-see" },
    { "name": "...", "type": "nature", "desc": "1 sentence", "tag": "Hidden gem" },
    { "name": "...", "type": "food", "desc": "1 sentence", "tag": "Local favourite" },
    { "name": "...", "type": "culture", "desc": "1 sentence", "tag": "Day trip" }
  ],
  "stays": [
    { "name": "...", "stars": 4, "priceRange": "$$$", "desc": "1 sentence", "neighbourhood": "area name" },
    { "name": "...", "stars": 3, "priceRange": "$$", "desc": "1 sentence", "neighbourhood": "area name" },
    { "name": "...", "stars": 5, "priceRange": "$$$$", "desc": "1 sentence", "neighbourhood": "area name" }
  ]
}`;

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer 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`
  },
  body: JSON.stringify({
   model: 'nvidia/nemotron-3-super-120b-a12b:free',
    messages: [{ role: 'user', content: prompt }]
  })
});

const data = await response.json();
const raw = data.choices[0].message.content;
const clean = raw.replace(/```json|```/g, '').trim();
const result = JSON.parse(clean);

    renderResults(result);

  } catch (error) {
    console.error(error);
    showState('error');
  }

  btn.disabled = false;
}

// ── RENDER RESULTS ──
function renderResults(d) {
  const container = document.getElementById('state-results');

  container.innerHTML = `
    <div class="dest-header">
      <h2>${d.destination}</h2>
      <p class="dest-tagline">${d.tagline}</p>
    </div>

    <div class="info-strip">
      ${infoChip('Best time', d.bestTime)}
      ${infoChip('Currency', d.currency)}
      ${infoChip('Language', d.language)}
    </div>

    <div class="section-label">Places to visit</div>
    <div class="cards-grid">
      ${d.places.map(p => placeCard(p)).join('')}
    </div>

    <div class="section-label">Places to stay</div>
    <div class="cards-grid">
      ${d.stays.map(s => stayCard(s)).join('')}
    </div>

    <div class="tip-box">
      <strong>Traveller tip:</strong> ${d.tip}
    </div>
  `;

  showState('results');
}

// ── HELPER: INFO CHIP ──
function infoChip(label, value) {
  return `
    <div class="info-chip">
      <span class="info-label">${label}</span>
      <span class="info-value">${value}</span>
    </div>
  `;
}

// ── HELPER: PLACE CARD ──
function placeCard(p) {
  return `
    <div class="card">
      <div class="card-icon type-${p.type}">
        ${typeEmoji(p.type)}
      </div>
      <div class="card-body">
        <div class="card-name">${p.name}</div>
        <div class="card-desc">${p.desc}</div>
        <span class="card-tag green">${p.tag}</span>
      </div>
    </div>
  `;
}

// ── HELPER: STAY CARD ──
function stayCard(s) {
  return `
    <div class="card">
      <div class="card-icon">🏨</div>
      <div class="card-body">
        <div class="card-name">${s.name}</div>
        <div class="card-stars">${'★'.repeat(s.stars)}${'☆'.repeat(5 - s.stars)}</div>
        <div class="card-desc">${s.desc}</div>
        <span class="card-tag blue">${s.neighbourhood}</span>
        <div class="card-price">From <strong>${s.priceRange}</strong> per night</div>
      </div>
    </div>
  `;
}

// ── HELPER: TYPE EMOJI ──
function typeEmoji(type) {
  const map = {
    landmark: '🏛️',
    nature: '🌿',
    food: '🍽️',
    culture: '🎭',
    adventure: '⛺'
  };
  return map[type] || '📍';
}