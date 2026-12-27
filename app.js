(() => {
  // 책 목록. id 는 주소(#/book/6-2)에 쓰고, 차시 키(k)는 모든 책에서 겹치지 않는다(6-2 는 '62-1-05').
  // 새 책은 data-*.js 를 만들고 여기와 아래 SHELF 에 한 줄씩 추가한다.
  const BOOKS = [
    { id: '5-2', name: '사회 5-2', pub: '천재교과서', data: window.BOOK },
    { id: '6-2', name: '사회 6-2', pub: '천재교과서', data: window.BOOK62 },
    { id: 'ice-6-2', name: '아이스크림 사회 6-2', pub: '아이스크림', data: window.BOOKI62 },   // 차시 키는 'i62-1-05'
    { id: 'ice-5-2', name: '아이스크림 사회 5-2', pub: '아이스크림', data: window.BOOKI52 },   // 차시 키는 'i52-1-06'
  ].filter(b => b.data && b.data.lessons.length).map(({ data, ...b }) => {
    const lessons = data.lessons.map(l => ({ pages: data.pages, ...l, book: b.id }));
    return { ...b, units: data.units, lessons, total: data.total || lessons.length, done: lessons.length >= (data.total || lessons.length) };
  });
  const bookOf = id => BOOKS.find(b => b.id === id);
  const FIRST = BOOKS[0];
  // 예전 주소(#/unit/2, #/toc, #/book)는 5-2 로 열린다.
  const bookUrl = b => b === FIRST ? '#/book' : `#/book/${b.id}`;
  const tocUrl = b => b === FIRST ? '#/toc' : `#/toc/${b.id}`;
  const unitUrl = (b, u) => b === FIRST ? `#/unit/${u}` : `#/unit/${b.id}/${u}`;
  const aboutUrl = b => b === FIRST ? '#/about' : `#/about/${b.id}`;
  const R = window.READ || {};
  const OV = window.OV || {};
  const L = BOOKS.flatMap(b => b.lessons);
  const app = document.getElementById('app');
  const pad = n => String(n).padStart(2, '0');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const byUnit = (b, u) => b.lessons.filter(l => l.u === u);
  const nAudio = b => b.lessons.filter(l => OV[l.k]).length;
  const pimg = (k, i) => `img/p/${k}_${pad(i)}.webp`;
  const timg = (k, i) => `img/t/${k}_${pad(i)}.webp`;
  let cleanup = null;

  // 첫 화면(딸깍 책장)으로 가는 버튼: 선으로 그린 집 아이콘 + 사이트 이름
  const HOME_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/></svg>';
  const homeBtn = cls => `<a class="home-btn ${cls || ''}" href="#/" title="첫 화면으로">${HOME_ICON}<span>딸깍 학습만화</span></a>`;
  function topbar(b, crumb) {
    return `<header class="bar">${homeBtn()}<span class="sep">›</span><a class="brand" href="${bookUrl(b)}">${b.name}</a>${crumb ? `<span class="sep">›</span><span class="crumb">${crumb}</span>` : ''}<span class="sp"></span><a class="btn" href="${tocUrl(b)}">차례</a></header>`;
  }

  // 딸깍 학습만화 첫 화면(책장). 책이 늘면 SHELF 에 한 줄씩 추가한다.
  const SHELF = [
    { pub: '천재교과서', grade: 5, subj: '사회', term: 2, title: '사회 5-2', book: '5-2', cover: '2-01' },
    { pub: '천재교과서', grade: 6, subj: '사회', term: 2, title: '사회 6-2', book: '6-2', cover: '62-1-08' },
    { pub: '아이스크림', grade: 6, subj: '사회', term: 2, title: '사회 6-2', book: 'ice-6-2', cover: 'i62-1-01' },
    { pub: '아이스크림', grade: 5, subj: '사회', term: 2, title: '사회 5-2', book: 'ice-5-2', cover: 'i52-1-01' },
    { pub: '천재교과서', grade: 5, subj: '사회', term: 1, title: '사회 5-1' },
    { pub: '천재교과서', grade: 6, subj: '사회', term: 1, title: '사회 6-1' },
    { pub: '천재교과서', grade: 5, subj: '과학', term: 2, title: '과학 5-2' },
    { pub: '천재교과서', grade: 5, subj: '도덕', term: 0, title: '도덕 5' },
  ].map(s => ({ ...s, ready: !!bookOf(s.book) }));
  const SUBJ = { 사회: '#D9772B', 과학: '#3D8B5A', 도덕: '#3E86B8', 국어: '#B5485C', 수학: '#6A5BB0' };
  const PUBS = ['천재교과서', '아이스크림', '비상교육', '미래엔', '동아출판', '지학사'];
  function viewHome() {
    document.title = '딸깍 학습만화';
    const sel = JSON.parse(localStorage.getItem('ddalkak_sel') || 'null') || { pub: '천재교과서', grade: 5, subj: '사회', term: 2 };
    const has = (f, v) => SHELF.some(b => b.ready && b[f] === v);
    const chip = (f, v, label, dot) => `<button class="h-chip${sel[f] === v ? ' on' : ''}${has(f, v) ? '' : ' off'}" data-f="${f}" data-v="${v}">${dot ? `<i style="background:${dot}"></i>` : ''}${label}</button>`;
    const pick = ['1-01', '62-1-08', '1-08', '62-1-02', '1-17', '2-02', '62-2-02', '2-10', '62-1-13', '3-01', '62-1-06', '3-08'].filter(k => L.some(l => l.k === k));
    const last = L.find(l => l.k === localStorage.getItem('ddalkak_last'));
    const lastB = last && bookOf(last.book);
    const card = (b, bk) => `<a class="h-book" href="${bookUrl(bk)}" style="--c:${SUBJ[b.subj]}"><div class="pic" style="background-image:url(${timg(b.cover, 1)})"></div>
          <div class="info"><span class="pub">${b.pub}</span><span class="ttl">${b.title}</span><span class="sub">만화 ${bk.lessons.length}편${bk.done ? '' : ` · 모두 ${bk.total}편 예정`}</span>
          <div class="meta"><span class="tag">🎧 ${nAudio(bk) ? `오디오 ${nAudio(bk)}편` : '오디오 준비 중'}</span><span class="tag">${b.grade}학년</span></div></div></a>`;
    const book = b => b.ready
      ? card(b, bookOf(b.book))
      : `<div class="h-book soon"><div class="info"><span class="pub">${b.pub}</span><span class="ttl">${b.title}</span><span class="sub">준비 중</span></div></div>`;
    const sorted = SHELF.slice().sort((a, b) => (b.ready - a.ready) || ((b.pub === sel.pub) - (a.pub === sel.pub)) || ((b.subj === sel.subj) - (a.subj === sel.subj)) || ((b.grade === sel.grade) - (a.grade === sel.grade)));
    app.innerHTML = `<div class="home"><div class="h-wrap">
      <header class="h-top"><a class="h-logo" href="#/"><svg class="mark" aria-hidden="true" viewBox="0 0 48 48"><rect x="3" y="3" width="42" height="42" rx="10" fill="#26262E"/><rect x="9" y="9" width="13" height="16" rx="3" fill="#fff"/><rect x="26" y="9" width="13" height="10" rx="3" fill="#fff"/><rect x="26" y="23" width="13" height="16" rx="3" fill="#D9772B"/><rect x="9" y="29" width="13" height="10" rx="3" fill="#fff"/></svg><span>딸깍 학습만화<small>교과서 차시를 만화와 오디오 해설로</small></span></a>
        <nav><a href="#/about">이 사이트에 대해</a></nav></header>
      <section class="h-hero"><div class="mosaic">${pick.map((k, i) => `<img src="${timg(k, (i % 5) + 2)}" alt="">`).join('')}</div>
        <div class="txt"><h1>오늘 배울 내용,<br><em>만화로 먼저</em> 만나요</h1>
          <p>교과서 차시마다 만화 한 편.<br>오디오 해설을 켜면 설명에 맞춰 쪽이 저절로 넘어가요.</p>
          <div class="cta"><a class="h-btn main" href="#shelf">📚 책장에서 고르기</a></div></div></section>
      ${last ? `<a class="h-resume" href="#/read/${last.k}"><img src="${timg(last.k, 1)}" alt=""><span><b>이어 보기 · ${lastB.pub === '천재교과서' ? '천재 ' : ''}${lastB.name}</b><span>${last.u}단원 ${last.n}차시 · ${esc(last.comic)}</span></span><span class="h-btn main go">이어서 보기 →</span></a>` : ''}
      <h2>책 고르기 <small>지금은 천재교과서 ${BOOKS.filter(b => b.pub === '천재교과서').map(b => b.name).join(' · ')}${BOOKS.filter(b => b.pub !== '천재교과서').map(b => ', ' + b.name).join('')}를 볼 수 있어요</small></h2>
      <div class="h-pick">
        <div class="row"><label>출판사</label>${PUBS.map(p => chip('pub', p, p)).join('')}</div>
        <div class="row"><label>학년</label>${[3, 4, 5, 6].map(g => chip('grade', g, g + '학년')).join('')}</div>
        <div class="row"><label>과목</label>${Object.keys(SUBJ).map(s => chip('subj', s, s, SUBJ[s])).join('')}</div>
        <div class="row"><label>학기</label>${chip('term', 1, '1학기')}${chip('term', 2, '2학기')}</div>
      </div>
      <h2 id="shelf">책장 <small>볼 수 있는 책 ${SHELF.filter(b => b.ready).length}권 · 준비 중 ${SHELF.filter(b => !b.ready).length}권</small></h2>
      <div class="h-shelf">${sorted.map(book).join('')}</div>
      <h2 id="how">이렇게 써요</h2>
      <div class="h-how">
        <div><span class="n">1</span><b>책 고르기</b><p>출판사·학년·과목을 딸깍 고르면 책장에서 그 책을 찾을 수 있어요.</p></div>
        <div><span class="n">2</span><b>차시 고르기</b><p>오늘 배우는 차시를 누르면 만화가 열려요.</p></div>
        <div><span class="n">3</span><b>오디오 해설 켜기</b><p>🎧 오디오 해설 버튼(또는 A 키)을 누르면 설명에 맞춰 쪽이 넘어가요.</p></div>
        <div><span class="n">4</span><b>링크로 나누기</b><p>차시 주소를 학생에게 보내면 그 만화가 바로 열려요.</p></div>
      </div>
      <footer class="h-foot">딸깍 학습만화 · 교과서 내용을 바탕으로 만든 수업용 자료입니다<br>만화와 해설은 AI로 만들었으니 선생님이 검토 후 사용해 주세요</footer>
    </div></div>`;
    app.querySelectorAll('.h-chip:not(.off)').forEach(c => c.onclick = () => {
      const f = c.dataset.f; sel[f] = f === 'grade' || f === 'term' ? +c.dataset.v : c.dataset.v;
      localStorage.setItem('ddalkak_sel', JSON.stringify(sel)); viewHome();
    });
    app.querySelectorAll('.h-hero .cta a').forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById(a.getAttribute('href').slice(1)).scrollIntoView({ behavior: 'smooth' }); });
  }

  function viewCover(b) {
    const L = b.lessons;
    document.title = `만화로 읽는 ${b.name}`;
    const pick = [];
    const step = Math.max(1, Math.floor(L.length / 12));
    for (let i = 0; i < L.length && pick.length < 12; i += step) pick.push(L[i].k);
    app.innerHTML = `
      <section class="cover">
        <div class="collage">${pick.map(k => `<img src="${timg(k, 2)}" alt="">`).join('')}</div>
        <div class="card">
          <h1>만화로 읽는 <span class="nw">${b.name}</span></h1>
          <div class="sub">${b.pub} · 차시별 만화 ${L.length}편${b.done ? '' : ` <small>(모두 ${b.total}편 예정)</small>`}</div>
          <div class="meta">1~3단원, 차시마다 만화 한 편</div>
          <div class="books">
            ${[1, 2, 3].map(u => { const n = byUnit(b, u).length, t = `<b>${u}권 · ${u}단원</b><span>${esc(b.units[u])}<br>${n ? `만화 ${n}편` : '준비 중'}</span>`; return n ? `<a class="book u${u}" href="${unitUrl(b, u)}">${t}</a>` : `<div class="book soon u${u}">${t}</div>`; }).join('')}
          </div>
          <div class="links"><a href="#/">← 딸깍 책장</a><a href="${tocUrl(b)}">전체 차례</a><a href="#/read/${L[0].k}">처음부터 읽기</a><a href="${aboutUrl(b)}">이 책에 대하여</a></div>
          <div class="foot">Gemini Notebook 만화로 만든 수업용 자료 · 2026년 12월</div>
        </div>
      </section>`;
  }

  function viewToc(b) {
    document.title = `차례 · 만화로 읽는 ${b.name}`;
    app.innerHTML = topbar(b, '차례') + `
      <main class="wrap"><h2 class="title">차례</h2><div class="toc">
        ${[1, 2, 3].map(u => `<div class="col u${u}"><h3>${byUnit(b, u).length ? `<a href="${unitUrl(b, u)}">${u}단원 · ${esc(b.units[u])}</a>` : `${u}단원 · ${esc(b.units[u])}`}</h3>
          ${byUnit(b, u).length ? '' : '<p class="none">만화를 준비하고 있어요</p>'}${byUnit(b, u).map(l => `<a class="row" href="#/read/${l.k}"><span class="no">${pad(l.n)}</span><span class="tp">${esc(l.topic)}${OV[l.k] ? ' <span class="badge">오디오 해설</span>' : ''}</span><span class="ct">「${esc(l.comic)}」</span></a>`).join('')}
        </div>`).join('')}
      </div></main>`;
  }

  function viewUnit(b, u) {
    const ls = byUnit(b, u);
    if (!ls.length) return go(bookUrl(b));
    document.title = `${u}단원 · 만화로 읽는 ${b.name}`;
    const has = n => byUnit(b, n).length > 0;
    app.innerHTML = topbar(b, `${u}단원 · ${esc(b.units[u])}`) + `
      <section class="unit-hero u${u}"><div class="wrap">
        <div><div class="big">${u}단원</div><h2>${esc(b.units[u])}</h2><p>차시별 만화 ${ls.length}편</p></div>
        <img src="${pimg(ls[0].k, 1)}" alt="">
      </div></section>
      <main class="wrap u${u}"><div class="grid">
        ${ls.map(l => `<a class="lcard" href="#/read/${l.k}"><div class="th"><img loading="lazy" src="${timg(l.k, 1)}" alt=""></div>
          <div class="bd"><div class="no">${pad(l.n)}차시 · ${esc(l.topic)}${OV[l.k] ? ' <span class="badge">오디오 해설</span>' : ''}</div><div class="tt">${esc(l.title)}</div><div class="ct">만화 「${esc(l.comic)}」</div></div></a>`).join('')}
      </div>
      <nav class="unit-nav">${has(u - 1) ? `<a href="${unitUrl(b, u - 1)}">← ${u - 1}단원</a>` : '<span></span>'}${has(u + 1) ? `<a href="${unitUrl(b, u + 1)}">${u + 1}단원 →</a>` : `<a href="${aboutUrl(b)}">이 책에 대하여 →</a>`}</nav>
      </main>`;
  }

  function viewAbout(b) {
    document.title = `이 책에 대하여 · 만화로 읽는 ${b.name}`;
    app.innerHTML = topbar(b, '이 책에 대하여') + `
      <main class="wrap about"><h2 class="title">이 책에 대하여</h2>
      <h3>왜 만들었나요</h3>
      <p>교과서만 읽기 어려운 학생도 오늘 배울 내용을 이야기로 먼저 만나 보도록 만들었습니다.</p>
      <h3>이렇게 써 보세요</h3><ul>
        <li><b>수업 전</b> 만화를 먼저 읽고 궁금한 점을 하나씩 적어 오기</li>
        <li><b>수업 중</b> 큰 화면에 띄우고 오디오 해설을 들으며 함께 보기</li>
        <li><b>수업 후</b> 만화를 다시 보며 배운 내용을 내 말로 정리하기</li>
      </ul>
      <h3>꼭 확인해 주세요</h3><ul>
        <li>만화와 오디오 해설은 AI로 만들어 틀린 내용이나 이상한 글자가 있을 수 있습니다. 수업 전에 선생님이 먼저 확인해 주세요.</li>
        <li>만화는 교과서를 대신하지 않습니다. 정확한 내용은 교과서로 확인해 주세요.</li>
        <li>학급 수업용 자료입니다. 다른 곳에 올리거나 퍼뜨리지 말아 주세요.</li>
      </ul>
      <p class="muted">읽는 화면에서: ← → 방향키나 화면 좌우를 눌러 넘기고, A 키로 오디오 해설, F 키로 전체 화면, Esc로 나갑니다.</p>
      </main>`;
  }

  function viewRead(k, startAt) {
    const l = L.find(l => l.k === k);
    if (!l) return go('#/');
    const b = bookOf(l.book), idx = b.lessons.indexOf(l), P = l.pages;
    try { localStorage.setItem('ddalkak_last', k); } catch (e) {}
    const prevL = b.lessons[idx - 1], nextL = b.lessons[idx + 1];
    const total = P + 2; // 0 = opener, 1..P = pages, P+1 = end card
    let cur = Math.min(Math.max(startAt || 0, 0), total - 1);
    document.title = `${l.u}단원 ${pad(l.n)}차시 · ${l.comic}`;
    app.innerHTML = `
      <div class="reader u${l.u}">
        <div class="rbar">
          ${homeBtn('dark')}
          <a href="${unitUrl(b, l.u)}">← ${l.u}단원</a>
          <div class="info"><b>${pad(l.n)}차시 ${esc(l.topic)}</b> · 「${esc(l.comic)}」</div>
          <span class="cnt"></span>
          ${R[l.k] ? `<button class="rd" title="읽어 주기 (R)">읽어 주기</button><button class="rp" title="일시정지 (P)" hidden>일시정지</button><button class="rs" title="읽기 빠르기" hidden>보통 빠르기</button><button class="rm" title="읽을 범위" hidden>해설 포함</button>` : ''}
          ${OV[l.k] ? `<span class="ovt" hidden></span><button class="ov" title="오디오 해설 (A)">오디오 해설 듣기</button>` : ''}
          <button class="fs" title="전체 화면 (F)">전체 화면</button>
        </div>
        <div class="stage">
          <div class="slide"></div>
          <div class="rcap" hidden></div>
          <button class="nav prev" aria-label="이전"><span>‹</span></button>
          <button class="nav next" aria-label="다음"><span>›</span></button>
        </div>
        <div class="strip">
          <button data-i="0"><div class="op">${pad(l.n)}차시</div></button>
          ${Array.from({ length: P }, (_, i) => `<button data-i="${i + 1}"><img loading="lazy" src="${timg(l.k, i + 1)}" alt="${i + 1}쪽"></button>`).join('')}
          <button data-i="${P + 1}"><div class="op">끝</div></button>
        </div>
      </div>`;
    const root = app.querySelector('.reader');
    const slide = root.querySelector('.slide');
    const cnt = root.querySelector('.cnt');
    const strip = [...root.querySelectorAll('.strip button')];

    // ---------- 읽어 주기 ----------
    const rd = R[l.k];
    const btnRd = root.querySelector('.rd'), btnRp = root.querySelector('.rp'), btnRs = root.querySelector('.rs'), btnRm = root.querySelector('.rm');
    let bubblesOnly = localStorage.getItem('readBubblesOnly') === '1';
    const cap = root.querySelector('.rcap');
    const SPEEDS = [[1, '보통 빠르기'], [1.15, '조금 빠르게'], [0.9, '천천히']];
    let reading = !!rd && localStorage.getItem('readAloud') === '1';
    let paused = false, speedIx = +(localStorage.getItem('readSpeed') || 0) % SPEEDS.length;
    let audio = null, timer = null, token = 0;
    function stopAudio() { token++; clearTimeout(timer); if (audio) { audio.onended = null; audio.onerror = null; audio.pause(); audio = null; } slide.querySelectorAll('.hl').forEach(e => e.remove()); cap.hidden = true; }
    function syncBtns() {
      if (!rd) return;
      btnRd.textContent = reading ? '읽어 주기 끄기' : '읽어 주기';
      btnRd.classList.toggle('on', reading);
      btnRp.hidden = btnRs.hidden = btnRm.hidden = !reading;
      btnRm.textContent = bubblesOnly ? '말풍선만' : '해설 포함';
      btnRp.textContent = paused ? '계속 읽기' : '일시정지';
      btnRs.textContent = SPEEDS[speedIx][1];
    }
    function play(src, onDone, my) {
      audio = new Audio(src); audio.playbackRate = SPEEDS[speedIx][0];
      audio.onended = () => { if (my === token) onDone(); };
      audio.onerror = () => { if (my === token) timer = setTimeout(onDone, 800); };
      if (!paused) audio.play().catch(() => { reading = false; syncBtns(); });
    }
    function readSlide() {
      stopAudio();
      if (!reading || !rd) return;
      const my = token;
      const base = `audio/${l.k}/`;
      const after = ms => { timer = setTimeout(() => { if (my === token && reading && !paused) { if (cur < total - 1) step(1); else if (nextL && R[nextL.k]) go(`#/read/${nextL.k}`); } }, ms); };
      if (cur === 0) { const ops = rd.opener || []; let j = 0; const nx = () => { if (my !== token) return; if (j >= ops.length) return after(900); play(base + ops[j++], () => { timer = setTimeout(nx, 300); }, my); }; return nx(); }
      if (cur === total - 1) return;
      const items = (rd.pages[cur] || []).filter(b => !bubblesOnly || b.kind === 'bubble');
      let i = 0;
      const next = () => {
        if (my !== token) return;
        slide.querySelectorAll('.hl').forEach(e => e.remove());
        if (i >= items.length) { cap.hidden = true; return after(1200); }
        const b = items[i];
        const hl = document.createElement('div'); hl.className = 'hl';
        hl.style.cssText = `left:${b.box[0] * 100}%;top:${b.box[1] * 100}%;width:${b.box[2] * 100}%;height:${b.box[3] * 100}%`;
        slide.appendChild(hl);
        cap.textContent = b.text; cap.hidden = false; cap.dataset.who = b.who;
        i++;
        let j = 0;
        const clip = () => { if (my !== token) return; if (j >= b.a.length) { timer = setTimeout(next, 250); return; } play(base + b.a[j++], () => { timer = setTimeout(clip, 200); }, my); };
        clip();
      };
      if (!items.length) return after(3000);
      next();
    }
    if (rd) {
      btnRd.onclick = () => { reading = !reading; paused = false; localStorage.setItem('readAloud', reading ? '1' : '0'); syncBtns(); reading ? readSlide() : stopAudio(); };
      btnRp.onclick = () => { paused = !paused; syncBtns(); if (paused) { clearTimeout(timer); audio && audio.pause(); } else if (audio && !audio.ended) audio.play(); else readSlide(); };
      btnRm.onclick = () => { bubblesOnly = !bubblesOnly; localStorage.setItem('readBubblesOnly', bubblesOnly ? '1' : '0'); syncBtns(); readSlide(); };
      btnRs.onclick = () => { speedIx = (speedIx + 1) % SPEEDS.length; localStorage.setItem('readSpeed', speedIx); if (audio) audio.playbackRate = SPEEDS[speedIx][0]; syncBtns(); };
      syncBtns();
    }

    // ---------- 오디오 해설 (쪽 따라 넘김) ----------
    const ov = OV[l.k];
    const btnOv = root.querySelector('.ov'), ovT = root.querySelector('.ovt');
    let ovAudio = null, ovOn = false;
    const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    const ovPage = t => { let p = 1; ov.cues.forEach((c, i) => { if (t >= c - 0.05) p = i + 1; }); return p; };
    function ovSyncBtn() { if (!ov) return; const playing = ovOn && !ovAudio.paused; btnOv.textContent = playing ? '해설 멈춤' : (ovOn ? '해설 이어 듣기' : '오디오 해설 듣기'); btnOv.classList.toggle('on', playing); ovT.hidden = !ovOn; }
    let ovHold = 0, ovRaf = 0;
    const ovStart = page => (ov.starts || ov.cues)[page - 1];
    function ovJump(page) { ovHold = page; ovAudio.currentTime = ovStart(page); }
    function ovSeekTo(page) { if (!ov || !ovOn) return; if (page < 1 || page > P) { ovAudio.pause(); return; } if (ovPage(ovAudio.currentTime) !== page || ovHold) ovJump(page); }
    function ovTick() {
      ovRaf = 0;
      if (!ovAudio || ovAudio.paused) return;
      const t = ovAudio.currentTime;
      if (ovHold) { if (t >= ov.cues[ovHold - 1] - 0.05) ovHold = 0; }
      else { const p = ovPage(t); if (p !== cur) { cur = p; render(true); } }
      ovRaf = requestAnimationFrame(ovTick);
    }
    if (ov) {
      ovAudio = new Audio(ov.src); ovAudio.preload = 'metadata';
      ovAudio.ontimeupdate = () => { ovT.textContent = `${mmss(ovAudio.currentTime)} / ${mmss(ovAudio.duration || ov.dur)}`; };
      ovAudio.onended = () => { ovOn = false; cur = total - 1; render(true); ovSyncBtn(); };
      ovAudio.onplay = () => { ovSyncBtn(); if (!ovRaf) ovRaf = requestAnimationFrame(ovTick); };
      ovAudio.onpause = ovSyncBtn;
      btnOv.onclick = () => {
        if (ovOn && !ovAudio.paused) { ovAudio.pause(); return; }
        ovOn = true;
        if (cur < 1 || cur > P) { cur = 1; render(true); ovJump(1); }
        else if (ovPage(ovAudio.currentTime) !== cur) ovJump(cur);
        ovAudio.play().catch(() => {}); ovSyncBtn();
      };
    }

    function render(fromAudio) {
      stopAudio();
      if (cur === 0) {
        slide.innerHTML = `<div class="opener u${l.u}"><div>
          <div class="ul">${b.name} ${l.u}단원 · ${esc(b.units[l.u])}</div>
          <div class="num">${pad(l.n)}<small>차시</small></div>
          <div class="lt">${esc(l.title)}</div>
          <div class="bar2"></div>
          <div class="ct">만화 「${esc(l.comic)}」</div></div>
          <img src="${pimg(l.k, 1)}" alt=""></div>`;
      } else if (cur === total - 1) {
        slide.innerHTML = `<div class="endcard u${l.u}"><h3>「${esc(l.comic)}」 끝</h3>
          <p>${l.u}단원 ${pad(l.n)}차시 · ${esc(l.title)}</p>${OV[l.k] ? '<p>오디오 해설을 누르면 1쪽부터 쪽을 넘겨 가며 들려줍니다.</p>' : ''}
          <div class="acts">${nextL ? `<a class="pri" href="#/read/${nextL.k}">다음 차시: ${pad(nextL.n)} ${esc(nextL.topic)} →</a>` : ''}<a href="${unitUrl(b, l.u)}">${l.u}단원 차례</a><a href="#/read/${l.k}">처음부터 다시</a></div></div>`;
      } else {
        slide.innerHTML = `<img src="${pimg(l.k, cur)}" alt="${cur}쪽">`;
        [cur + 1, cur + 2].filter(i => i <= P).forEach(i => { const im = new Image(); im.src = pimg(l.k, i); });
      }
      cnt.textContent = cur === 0 ? '표지' : cur === total - 1 ? '끝' : `${cur} / ${P}`;
      strip.forEach((b, i) => b.classList.toggle('on', i === cur));
      strip[cur].scrollIntoView({ block: 'nearest', inline: 'center' });
      history.replaceState(null, '', `#/read/${l.k}${cur ? '/' + cur : ''}`);
      if (!fromAudio) ovSeekTo(cur);
      readSlide();
    }
    function step(d) {
      const n = cur + d;
      if (n < 0) { if (prevL) go(`#/read/${prevL.k}/${prevL.pages + 1}`); return; }
      if (n >= total) { if (nextL) go(`#/read/${nextL.k}`); return; }
      cur = n; render();
    }
    function fullscreen() {
      if (document.fullscreenElement) document.exitFullscreen();
      else (root.requestFullscreen ? root.requestFullscreen() : Promise.reject()).catch(() => root.classList.toggle('full'));
    }
    root.querySelector('.prev').onclick = () => step(-1);
    root.querySelector('.next').onclick = () => step(1);
    root.querySelector('.fs').onclick = fullscreen;
    strip.forEach(b => b.onclick = () => { cur = +b.dataset.i; render(); });
    const onKey = e => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); step(-1); }
      else if (e.key === 'f' || e.key === 'F') fullscreen();
      else if ((e.key === 'r' || e.key === 'R') && rd) btnRd.click();
      else if ((e.key === 'a' || e.key === 'A') && ov) btnOv.click();
      else if ((e.key === 'p' || e.key === 'P') && rd && reading) btnRp.click();
      else if (e.key === 'Escape' && !document.fullscreenElement) go(unitUrl(b, l.u));
      else if (e.key === 'Home') { cur = 0; render(); }
      else if (e.key === 'End') { cur = total - 1; render(); }
    };
    const onFs = () => root.classList.toggle('full', !!document.fullscreenElement);
    let sx = null;
    const stage = root.querySelector('.stage');
    stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); sx = null; });
    document.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onFs);
    cleanup = () => { stopAudio(); if (ovAudio) { ovAudio.pause(); ovAudio.ontimeupdate = null; cancelAnimationFrame(ovRaf); } document.removeEventListener('keydown', onKey); document.removeEventListener('fullscreenchange', onFs); };
    render();
    // 오디오 해설이 있으면 바로 재생(기본값). 브라우저가 자동 재생을 막으면 예전처럼 버튼을 눌러 시작한다.
    if (ov && cur < total - 1) {
      const from = cur;
      ovOn = true;
      if (cur < 1) { cur = 1; render(true); }
      ovJump(cur);
      ovAudio.play().then(ovSyncBtn).catch(() => { ovOn = false; if (from !== cur) { cur = from; render(true); } ovSyncBtn(); });
    }
  }

  function go(h) { location.hash = h; }
  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    const h = location.hash.replace(/^#\/?/, '').split('/');
    window.scrollTo(0, 0);
    // 두 번째 칸이 책 이름(6-2)이면 그 책, 아니면 5-2
    const b = bookOf(h[1]) || FIRST;
    if (h[0] === 'toc') viewToc(b);
    else if (h[0] === 'unit') viewUnit(b, +(bookOf(h[1]) ? h[2] : h[1]));
    else if (h[0] === 'read') viewRead(h[1], +h[2] || 0);
    else if (h[0] === 'about') viewAbout(b);
    else if (h[0] === 'book') viewCover(b);
    else viewHome();
  }
  window.addEventListener('hashchange', route);
  route();
})();
