(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 1) 스크롤하면 히어로 단어가 양옆에서 가운데로 모여요 */
  const root = document.documentElement;
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const p = Math.min(Math.max(scrollY / innerHeight, 0), 1);
      root.style.setProperty('--p', p.toFixed(4));
      ticking = false;
    });
  };
  if (!reduceMotion) addEventListener('scroll', onScroll, { passive: true });

  /* 2) 직군 문구 타이핑 — 문구는 여기서 수정 */
  const roles = ['Swap Sales Trader', 'Traveler', 'Student'];
  const roleEl = $('#role');
  if (!reduceMotion) {
    let ri = 0, ci = roles[0].length, deleting = true;
    const tick = () => {
      roleEl.textContent = roles[ri].slice(0, ci);
      if (deleting) {
        ci--;
        if (ci < 0) { deleting = false; ri = (ri + 1) % roles.length; ci = 0; }
        return setTimeout(tick, 60);
      }
      ci++;
      if (ci > roles[ri].length) { deleting = true; return setTimeout(tick, 1800); }
      setTimeout(tick, 110);
    };
    setTimeout(tick, 2200);
  }

  /* 3) 스크롤 위치에 따라 상단 메뉴 밑줄 */
  const navLinks = $$('[data-spy]');
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('is-active', a.dataset.spy === e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['whatIlike', 'about', 'contact'].forEach(id => spy.observe(document.getElementById(id)));
  addEventListener('scroll', () => { if (scrollY < innerHeight * 0.3) navLinks.forEach(a => a.classList.remove('is-active')); }, { passive: true });

  /* 4) 작업 필터 */
  const items = $$('.item');
  $$('.filter').forEach(btn => btn.addEventListener('click', () => {
    $$('.filter').forEach(b => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    const f = btn.dataset.filter;
    items.forEach(it => it.classList.toggle('is-hidden', !(f === 'all' || it.dataset.category === f)));
  }));

  // /* 5) 목록에 마우스를 올리면 미리보기가 커서를 따라다녀요 */
  // const preview = $('#preview');
  // if (finePointer && !reduceMotion) {
  //   let x = 0, y = 0, cx = 0, cy = 0, on = false;
  //   addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; });
  //   (function loop() {
  //     cx += (x - cx) * 0.14; cy += (y - cy) * 0.14;
  //     const tilt = Math.max(Math.min((x - cx) * 0.08, 8), -8);
  //     preview.style.transform = `translate(${cx + 28}px, ${cy - 165}px) rotate(${tilt}deg) scale(${on ? 1 : .85})`;
  //     requestAnimationFrame(loop);
  //   })();
  //   items.forEach(it => {
  //     it.addEventListener('mouseenter', () => {
  //       preview.className = 'preview is-on ' + it.dataset.thumb;
  //       on = true;
  //     });
  //     it.addEventListener('mouseleave', () => { preview.classList.remove('is-on'); on = false; });
  //   });
  // }

  /* 6) 프로젝트 상세 모달 */
  const modal = $('#modal');
  let lastFocus = null;
  const openModal = it => {
    lastFocus = document.activeElement;
    $('#modalTitle').textContent = it.dataset.title;
    $('#modalMeta').textContent = `${it.dataset.role} · ${it.dataset.year}`;
    $('#modalDesc').textContent = it.dataset.desc;
    $('#modalThumb').className = 'modal__thumb ' + it.dataset.thumb;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    preview.classList.remove('is-on');
    $('.modal__close').focus();
  };
  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lastFocus && lastFocus.focus();
  };
  items.forEach(it => $('button', it).addEventListener('click', () => openModal(it)));
  $$('[data-close]', modal).forEach(el => el.addEventListener('click', closeModal));
  addEventListener('keydown', e => e.key === 'Escape' && modal.classList.contains('is-open') && closeModal());

  /* 7) 푸터: 연도, 서울 현재 시각, 맨 위로 */
  $('#year').textContent = new Date().getFullYear();
  const clock = $('#clock');
  const updateClock = () => {
    clock.textContent = 'Seoul, Korea ' + new Intl.DateTimeFormat('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Seoul' }).format(new Date());
  };
  updateClock(); setInterval(updateClock, 30000);
  $('#toTop').addEventListener('click', () => scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
})();