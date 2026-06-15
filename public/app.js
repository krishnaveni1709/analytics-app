const status = document.getElementById('status');
const sendClick = document.getElementById('send-click');
const sendView = document.getElementById('send-view');
const seedDemo = document.getElementById('seed-demo');

const totalEl = document.getElementById('total');
const typesEl = document.getElementById('types');
const recentCountEl = document.getElementById('recent-count');
const eventsTable = document.querySelector('#events-table tbody');
const emptyEl = document.getElementById('empty');

async function sendEvent(type, details) {
  try {
    await fetch('/collect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, details })
    });
    flashStatus('Sent ' + type);
  } catch (e) {
    flashStatus('Error', true);
  }
}

function flashStatus(text, isError){
  status.textContent = text;
  status.style.color = isError ? '#ff6b6b' : '#9ae6b4';
  setTimeout(()=> { status.textContent = ''; status.style.color = ''; }, 1200);
}

sendClick.addEventListener('click', () => sendEvent('click', { x: Math.floor(Math.random()*800) }));
sendView.addEventListener('click', () => sendEvent('view', { path: '/home' }));

seedDemo.addEventListener('click', async () => {
  flashStatus('Seeding demo...');
  // send a burst of demo events
  for (let i=0;i<30;i++){
    const t = Math.random() > 0.4 ? 'view' : 'click';
    await sendEvent(t, { demo: true, n:i });
  }
  flashStatus('Demo seeded');
  refresh();
});

const ctx = document.getElementById('chart').getContext('2d');
let chart = new Chart(ctx, {
  type: 'bar',
  data: { labels: [], datasets: [{ label: 'Events', data: [], backgroundColor: [] }] },
  options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
});

function renderCards(json){
  totalEl.textContent = json.total || 0;
  typesEl.textContent = Object.keys(json.counts||{}).length || 0;
  recentCountEl.textContent = (json.recent||[]).length || 0;
}

function renderTable(recent){
  eventsTable.innerHTML = '';
  if (!recent || recent.length===0) {
    emptyEl.style.display = 'block';
    document.getElementById('events-table').style.display = 'none';
    return;
  }
  emptyEl.style.display = 'none';
  document.getElementById('events-table').style.display = 'table';
  recent.slice().reverse().forEach(ev => {
    const tr = document.createElement('tr');
    const time = new Date(ev.ts).toLocaleTimeString();
    tr.innerHTML = `<td>${time}</td><td>${ev.type||'unknown'}</td><td>${JSON.stringify(ev.details||'')}</td>`;
    eventsTable.appendChild(tr);
  });
}

function renderChart(counts){
  const labels = Object.keys(counts||{});
  const data = labels.map(l => counts[l]);
  const colors = labels.map((_,i)=>['#60a5fa','#f472b6','#34d399','#f59e0b','#60a5fa','#c084fc'][i%6]);
  chart.data.labels = labels;
  chart.data.datasets[0].data = data;
  chart.data.datasets[0].backgroundColor = colors;
  chart.update();
}

async function refresh(){
  try{
    const r = await fetch('/metrics');
    const json = await r.json();
    renderCards(json);
    renderChart(json.counts||{});
    renderTable(json.recent||[]);
  }catch(e){
    console.error(e);
  }
}

setInterval(refresh,2000);
refresh();
