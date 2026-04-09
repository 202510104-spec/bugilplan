/* =====================================================
   나만의 시작 홈페이지 - app.js
   ===================================================== */

'use strict';

// ── 상수 ──────────────────────────────────────────────
const DAY_KOR  = ['일','월','화','수','목','금','토'];
const DAY_FULL = ['일요일','월요일','화요일','수요일','목요일','금요일','토요일'];
const MONTH_KOR = ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'];

// Open-Meteo WMO 날씨 코드 → 이모지 & 설명
const WMO_MAP = {
  0: { emoji: '☀️', desc: '맑음' },
  1: { emoji: '🌤️', desc: '대체로 맑음' },
  2: { emoji: '⛅', desc: '구름 조금' },
  3: { emoji: '☁️', desc: '흐림' },
  45: { emoji: '🌫️', desc: '안개' },
  48: { emoji: '🌫️', desc: '결빙 안개' },
  51: { emoji: '🌦️', desc: '가벼운 이슬비' },
  53: { emoji: '🌦️', desc: '이슬비' },
  55: { emoji: '🌧️', desc: '강한 이슬비' },
  61: { emoji: '🌧️', desc: '가벼운 비' },
  63: { emoji: '🌧️', desc: '비' },
  65: { emoji: '🌧️', desc: '강한 비' },
  71: { emoji: '🌨️', desc: '가벼운 눈' },
  73: { emoji: '❄️', desc: '눈' },
  75: { emoji: '❄️', desc: '강한 눈' },
  77: { emoji: '🌨️', desc: '진눈깨비' },
  80: { emoji: '🌦️', desc: '소나기' },
  81: { emoji: '🌧️', desc: '강한 소나기' },
  82: { emoji: '⛈️', desc: '폭우' },
  85: { emoji: '🌨️', desc: '눈 소나기' },
  86: { emoji: '❄️', desc: '강한 눈 소나기' },
  95: { emoji: '⛈️', desc: '뇌우' },
  96: { emoji: '⛈️', desc: '우박 동반 뇌우' },
  99: { emoji: '⛈️', desc: '강한 우박 뇌우' },
};

// 뉴스 RSS 피드: 구글 뉴스 (로컬 파일에서 CORS 정책을 피하기 위해 rss2json 사용)
const RSS2JSON = 'https://api.rss2json.com/v1/api.json?rss_url=';
const FEEDS = {
  top: 'https://news.google.com/rss?hl=ko&gl=KR&ceid=KR:ko',
  society: 'https://news.google.com/rss/headlines/section/topic/NATION?hl=ko&gl=KR&ceid=KR:ko',
  world: 'https://news.google.com/rss/headlines/section/topic/WORLD?hl=ko&gl=KR&ceid=KR:ko',
  tech: 'https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=ko&gl=KR&ceid=KR:ko',
};
const FEED_LABELS = {
  top: '주요 뉴스',
  society: '국내 뉴스',
  world: '국제 뉴스',
  tech: 'IT/과학',
};

// 기본 퀵링크
const DEFAULT_LINKS = [
  { name: 'Google',  url: 'https://google.com',   emoji: '🔍' },
  { name: 'Naver',   url: 'https://naver.com',    emoji: '🟢' },
  { name: 'YouTube', url: 'https://youtube.com',  emoji: '▶️' },
  { name: 'Gmail',   url: 'https://mail.google.com', emoji: '📧' },
  { name: 'GitHub',  url: 'https://github.com',   emoji: '🐙' },
];

// ── 앱 상태 ────────────────────────────────────────────
let currentEngine = 'google';
let currentFeed   = 'yonhap';
let quicklinks    = JSON.parse(localStorage.getItem('ql_links') || 'null') || DEFAULT_LINKS;

// ── DOM 참조 ───────────────────────────────────────────
const clockEl           = document.getElementById('clock');
const dateStrEl         = document.getElementById('date-str');
const dayStrEl          = document.getElementById('day-str');
const greetingEl        = document.getElementById('greeting');
const searchInput       = document.getElementById('search-input');
const searchBtn         = document.getElementById('search-btn');
const weatherContent    = document.getElementById('weather-content');
const forecastContent   = document.getElementById('forecast-content');
const newsList          = document.getElementById('news-list');
const quicklinksGrid    = document.getElementById('quicklinks-grid');
const modalOverlay      = document.getElementById('modal-overlay');
const linkNameInput     = document.getElementById('link-name-input');
const linkUrlInput      = document.getElementById('link-url-input');
const refreshWeatherBtn = document.getElementById('refresh-weather-btn');
const refreshNewsBtn    = document.getElementById('refresh-news-btn');
const micBtn            = document.getElementById('mic-btn');

// ══════════════════════════════════════════════════════
// 2. 시계 & 날짜 & 인사말
// ══════════════════════════════════════════════════════
function tickClock() {
  const now  = new Date();
  const h    = String(now.getHours()).padStart(2, '0');
  const m    = String(now.getMinutes()).padStart(2, '0');
  const s    = String(now.getSeconds()).padStart(2, '0');
  clockEl.textContent = `${h}:${m}:${s}`;

  const y    = now.getFullYear();
  const mo   = now.getMonth();
  const d    = now.getDate();
  const day  = now.getDay();
  dateStrEl.textContent = `${y}년 ${MONTH_KOR[mo]} ${d}일`;
  dayStrEl.textContent  = DAY_FULL[day];

  const hour = now.getHours();
  let greet = '안녕하세요 👋';
  if (hour >= 5  && hour < 12) greet = '좋은 아침이에요 ☀️';
  if (hour >= 12 && hour < 18) greet = '좋은 오후에요 🌤️';
  if (hour >= 18 && hour < 22) greet = '좋은 저녁이에요 🌙';
  if (hour >= 22 || hour < 5)  greet = '좋은 밤이에요 ✨';
  greetingEl.textContent = greet;
}
tickClock();
setInterval(tickClock, 1000);

// ══════════════════════════════════════════════════════
// 3. 검색
// ══════════════════════════════════════════════════════
const ENGINE_URLS = {
  google:  q => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
  naver:   q => `https://search.naver.com/search.naver?query=${encodeURIComponent(q)}`,
  youtube: q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
};

document.querySelectorAll('.engine-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.engine-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentEngine = btn.dataset.engine;
    searchInput.focus();
  });
});

function doSearch() {
  const q = searchInput.value.trim();
  if (!q) return;
  window.open(ENGINE_URLS[currentEngine](q), '_blank');
}
searchBtn.addEventListener('click', doSearch);
searchInput.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });

// 음성 검색 로직 (Web Speech API)
if (micBtn) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.lang = 'ko-KR';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    micBtn.addEventListener('click', () => {
      micBtn.style.color = '#ea4335'; // 구글 레드
      recognition.start();
    });

    recognition.addEventListener('result', (e) => {
      const transcript = e.results[0][0].transcript;
      searchInput.value = transcript;
      doSearch(); // 인식 완료 후 바로 검색
    });

    recognition.addEventListener('end', () => {
      micBtn.style.color = ''; // 원래 색상으로 복구
    });
    
    recognition.addEventListener('error', (e) => {
      console.warn('음성 인식 오류:', e.error);
      micBtn.style.color = '';
      alert('음성 인식에 실패했습니다. 마이크 권한을 확인해주세요.');
    });
  } else {
    micBtn.addEventListener('click', () => {
      alert('이 브라우저에서는 음성 검색을 지원하지 않습니다.');
    });
  }
}

// ══════════════════════════════════════════════════════
// 4. 날씨 (Open-Meteo — API 키 불필요)
// ══════════════════════════════════════════════════════
async function fetchWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}`
    + `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation`
    + `&daily=weather_code,temperature_2m_max,temperature_2m_min`
    + `&timezone=Asia%2FSeoul&forecast_days=7`;
  const res  = await fetch(url);
  if (!res.ok) throw new Error('날씨 API 오류');
  return res.json();
}

async function fetchCityName(lat, lon) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=ko`;
    const res  = await fetch(url, { headers: { 'Accept-Language': 'ko' } });
    const data = await res.json();
    return data.address?.city
      || data.address?.town
      || data.address?.county
      || data.address?.state
      || '현재 위치';
  } catch { return '현재 위치'; }
}

function getWMO(code) {
  return WMO_MAP[code] || { emoji: '🌡️', desc: '알 수 없음' };
}

function renderWeather(data, cityName) {
  const c  = data.current;
  const wmo = getWMO(c.weather_code);
  const temp = Math.round(c.temperature_2m);
  const feel = Math.round(c.apparent_temperature);
  const hum  = c.relative_humidity_2m;
  const wind = Math.round(c.wind_speed_10m);
  const prec = c.precipitation.toFixed(1);

  weatherContent.innerHTML = `
    <div class="weather-main fade-in">
      <div class="weather-icon-wrap">
        <span class="weather-emoji">${wmo.emoji}</span>
      </div>
      <div class="weather-temp-block">
        <span class="weather-temp">${temp}°</span>
        <span class="weather-desc">${wmo.desc}</span>
        <span class="weather-location">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          ${cityName}
        </span>
      </div>
    </div>
    <div class="weather-details fade-in">
      <div class="detail-item">
        <div class="detail-label">체감</div>
        <div class="detail-value">${feel}°</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">습도</div>
        <div class="detail-value">${hum}%</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">바람</div>
        <div class="detail-value">${wind}<small style="font-size:0.65rem;color:var(--text-muted)">km/h</small></div>
      </div>
    </div>
  `;

  // 주간 예보
  const daily = data.daily;
  let forecastHTML = '';
  for (let i = 0; i < 7; i++) {
    const dt  = new Date(daily.time[i]);
    const dow  = DAY_KOR[dt.getDay()];
    const wmo2 = getWMO(daily.weather_code[i]);
    const hi   = Math.round(daily.temperature_2m_max[i]);
    const lo   = Math.round(daily.temperature_2m_min[i]);
    const isToday = i === 0;
    forecastHTML += `
      <div class="forecast-item" ${isToday ? 'style="border-color:rgba(99,102,241,0.35);background:rgba(99,102,241,0.08)"' : ''}>
        <span class="forecast-day">${isToday ? '오늘' : dow}</span>
        <span class="forecast-emoji">${wmo2.emoji}</span>
        <span class="forecast-hi">${hi}°</span>
        <span class="forecast-lo">${lo}°</span>
      </div>`;
  }
  forecastContent.innerHTML = forecastHTML;
  forecastContent.style.display = 'flex';
}

async function loadWeather() {
  weatherContent.innerHTML = `<div class="weather-loading"><div class="spinner"></div><p>위치 정보를 가져오는 중...</p></div>`;
  forecastContent.style.display = 'none';
  refreshWeatherBtn.classList.add('spinning');

  const onSuccess = async pos => {
    const { latitude: lat, longitude: lon } = pos.coords;
    try {
      const [data, city] = await Promise.all([
        fetchWeather(lat, lon),
        fetchCityName(lat, lon),
      ]);
      renderWeather(data, city);
    } catch (err) {
      weatherContent.innerHTML = `<div class="weather-loading"><p style="color:var(--rose)">날씨를 불러올 수 없습니다 😢<br><small>${err.message}</small></p></div>`;
    } finally {
      refreshWeatherBtn.classList.remove('spinning');
    }
  };

  const onError = async () => {
    // 위치 권한 거부 시 서울 기본값
    try {
      const [data, city] = await Promise.all([
        fetchWeather(37.5665, 126.9780),
        Promise.resolve('서울'),
      ]);
      renderWeather(data, city);
    } catch {
      weatherContent.innerHTML = `<div class="weather-loading"><p style="color:var(--rose)">날씨를 불러올 수 없습니다 😢</p></div>`;
    } finally {
      refreshWeatherBtn.classList.remove('spinning');
    }
  };

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(onSuccess, onError, { timeout: 8000 });
  } else {
    onError();
  }
}

refreshWeatherBtn.addEventListener('click', loadWeather);
loadWeather();

// ══════════════════════════════════════════════════════
// 5. 뉴스 — rss2json (CORS 이슈 없음) + 구글 뉴스
// ══════════════════════════════════════════════════════
function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (isNaN(diff) || diff < 0) return '';
  if (diff < 60)    return '방금 전';
  if (diff < 3600)  return `${Math.floor(diff / 60)}분 전`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
  return `${Math.floor(diff / 86400)}일 전`;
}

async function loadNews(feedKey) {
  currentFeed = feedKey;
  newsList.innerHTML = `<div class="news-loading"><div class="spinner"></div><p>뉴스를 불러오는 중...</p></div>`;
  if (refreshNewsBtn) refreshNewsBtn.classList.add('spinning');

  try {
    const feedUrl = FEEDS[feedKey];
    const proxyUrl = RSS2JSON + encodeURIComponent(feedUrl) + '&count=15';

    const res = await fetch(proxyUrl, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    if (data.status !== 'ok' || !data.items || !data.items.length) {
      throw new Error('뉴스 데이터가 비어 있습니다.');
    }

    const source = data.feed?.title || '';
    const displaySource = FEED_LABELS[feedKey] || source || feedKey;
    const items = data.items;

    let html = '';
    items.forEach((item, idx) => {
      // 구글 뉴스는 ' - 출처' 형태가 제목에 붙어서 나오는 경우가 많으므로 정리 (선택적 처리)
      const title = (item.title || '(제목 없음)').replace(/\s+/g, ' ');
      const pub   = timeAgo(item.pubDate);
      html += `
        <a class="news-item slide-up" href="${escapeHTML(item.link || '#')}" target="_blank" rel="noopener noreferrer"
           id="news-item-${idx}" style="animation-delay:${idx * 0.04}s">
          <span class="news-num">${String(idx + 1).padStart(2, '0')}</span>
          <div class="news-body">
            <span class="news-headline">${escapeHTML(title)}</span>
            <span class="news-meta">
              <span class="news-source">${escapeHTML(displaySource)}</span>
              ${pub ? `<span class="news-meta-dot">•</span><span>${pub}</span>` : ''}
            </span>
          </div>
        </a>`;
    });
    newsList.innerHTML = html;

  } catch (err) {
    console.error('[뉴스 로딩 오류]', err);
    newsList.innerHTML = `
      <div class="news-error">
        ⚠️ 뉴스를 불러오지 못했습니다.<br><br>
        <small style="color:var(--rose)">${escapeHTML(err.message)}</small><br><br>
        <small>새로고침 버튼을 눌러 다시 시도해보세요.</small>
      </div>`;
  } finally {
    if (refreshNewsBtn) refreshNewsBtn.classList.remove('spinning');
  }
}

document.querySelectorAll('.news-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.news-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    loadNews(tab.dataset.feed);
  });
});

if (refreshNewsBtn) {
  refreshNewsBtn.addEventListener('click', () => loadNews(currentFeed));
}

// 초기 로딩
loadNews('top');

// ══════════════════════════════════════════════════════
// 6. 퀵링크
// ══════════════════════════════════════════════════════
function getFavicon(url) {
  try {
    const origin = new URL(url).origin;
    return `https://www.google.com/s2/favicons?domain=${origin}&sz=64`;
  } catch { return ''; }
}

function saveLinks() {
  localStorage.setItem('ql_links', JSON.stringify(quicklinks));
}

function renderQuicklinks() {
  quicklinksGrid.innerHTML = '';
  quicklinks.forEach((link, idx) => {
    const item = document.createElement('div');
    item.className = 'ql-item';
    item.id = `ql-item-${idx}`;

    // 아이콘: 이모지 우선, 없으면 파비콘
    let iconHTML = '';
    if (link.emoji) {
      iconHTML = `<span style="font-size:1.6rem">${link.emoji}</span>`;
    } else {
      const fav = getFavicon(link.url);
      iconHTML = fav
        ? `<img src="${fav}" alt="${escapeHTML(link.name)}" width="28" height="28" style="border-radius:6px" onerror="this.style.display='none';this.nextElementSibling.style.display='block'"><span style="display:none;font-size:1.4rem">🔗</span>`
        : `<span style="font-size:1.4rem">🔗</span>`;
    }

    item.innerHTML = `
      <button class="ql-delete-btn" title="삭제" aria-label="${escapeHTML(link.name)} 삭제" data-idx="${idx}">✕</button>
      <div class="ql-icon-wrap">${iconHTML}</div>
      <span class="ql-label">${escapeHTML(link.name)}</span>
    `;

    // 클릭 → 링크 이동 (삭제 버튼 제외)
    item.addEventListener('click', e => {
      if (e.target.classList.contains('ql-delete-btn')) return;
      window.open(link.url, '_blank');
    });

    // 삭제
    item.querySelector('.ql-delete-btn').addEventListener('click', e => {
      e.stopPropagation();
      quicklinks.splice(idx, 1);
      saveLinks();
      renderQuicklinks();
    });

    quicklinksGrid.appendChild(item);
  });
}

renderQuicklinks();

// ── 모달 ───────────────────────────────────────────────
document.getElementById('add-link-btn').addEventListener('click', () => {
  linkNameInput.value = '';
  linkUrlInput.value  = '';
  modalOverlay.style.display = 'flex';
  linkNameInput.focus();
});

document.getElementById('modal-cancel-btn').addEventListener('click', () => {
  modalOverlay.style.display = 'none';
});

modalOverlay.addEventListener('click', e => {
  if (e.target === modalOverlay) modalOverlay.style.display = 'none';
});

document.getElementById('modal-save-btn').addEventListener('click', () => {
  const name = linkNameInput.value.trim();
  let  url  = linkUrlInput.value.trim();
  if (!name || !url) { alert('이름과 URL을 모두 입력해 주세요.'); return; }
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  quicklinks.push({ name, url, emoji: '' });
  saveLinks();
  renderQuicklinks();
  modalOverlay.style.display = 'none';
});

// Enter 키 저장
[linkNameInput, linkUrlInput].forEach(el => {
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('modal-save-btn').click();
  });
});

// ══════════════════════════════════════════════════════
// 유틸리티
// ══════════════════════════════════════════════════════
function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
