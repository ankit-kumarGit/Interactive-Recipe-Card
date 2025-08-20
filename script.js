// --- Collapsible Sections ---
    function toggleSection(id){
      const content = document.getElementById(id + '-content');
      const btn = content.previousElementSibling.querySelector('.toggle-btn');
      const expanded = content.classList.toggle('open');
      // Set max-height for smooth transition
      if(expanded){
        content.style.maxHeight = content.scrollHeight + 'px';
        btn.textContent = 'Hide';
        content.previousElementSibling.setAttribute('aria-expanded','true');
        content.setAttribute('aria-hidden','false');
      } else {
        content.style.maxHeight = 0;
        btn.textContent = 'Show';
        content.previousElementSibling.setAttribute('aria-expanded','false');
        content.setAttribute('aria-hidden','true');
      }
    }

    // Initialize open panel heights after load
    window.addEventListener('load', () => {
      document.querySelectorAll('.content.open').forEach(el => el.style.maxHeight = el.scrollHeight + 'px');
    });

    // --- Stepper Logic ---
    const steps = Array.from(document.querySelectorAll('#steps-list li'));
    const startBtn = document.getElementById('startBtn');
    const nextBtn  = document.getElementById('nextBtn');
    const resetBtn = document.getElementById('resetBtn');
    const progressBar = document.getElementById('progressBar');
    const stepStatus = document.getElementById('stepStatus');
    const timerEl = document.getElementById('timer');

    let active = -1;
    const total = steps.length;
    let timerInterval = null;
    const prepSeconds = 45 * 60; // 45 minutes default
    let remaining = prepSeconds;

    function formatTime(s){
      const h = Math.floor(s/3600).toString().padStart(2,'0');
      const m = Math.floor((s%3600)/60).toString().padStart(2,'0');
      const sec = Math.floor(s%60).toString().padStart(2,'0');
      return `${h}:${m}:${sec}`;
    }

    function updateProgress(){
      const done = Math.max(0, active + 1);
      const pct = (done / total) * 100;
      progressBar.style.width = pct + '%';
      stepStatus.textContent = `${done} / ${total} steps`;
    }

    function setActive(index){
      steps.forEach((li,i)=>{
        li.classList.toggle('active', i === index);
        li.classList.toggle('done', i < index);
      });
      active = index;
      updateProgress();
      if(index >= 0) steps[index].scrollIntoView({behavior:'smooth', block:'nearest'});
    }

    function startTimer(){
      clearInterval(timerInterval);
      timerInterval = setInterval(()=>{
        remaining = Math.max(0, remaining - 1);
        timerEl.textContent = formatTime(remaining);
        if(remaining === 0){
          clearInterval(timerInterval);
          timerEl.style.color = 'var(--danger)';
        }
      },1000);
    }

    function resetAll(){
      clearInterval(timerInterval);
      timerInterval = null;
      remaining = prepSeconds;
      timerEl.textContent = formatTime(remaining);
      timerEl.style.color = '';
      setActive(-1);
      nextBtn.disabled = true;
      resetBtn.disabled = true;
      startBtn.disabled = false;
    }

    startBtn.addEventListener('click', () => {
      if(active === -1){
        setActive(0);
        startBtn.disabled = true;
        nextBtn.disabled = false;
        resetBtn.disabled = false;
        startTimer();
      }
    });

    nextBtn.addEventListener('click', () => {
      if(active < total - 1){
        setActive(active + 1);
      } else {
        // finished
        nextBtn.disabled = true;
      }
    });

    resetBtn.addEventListener('click', resetAll);

    // Initialize
    resetAll();

    // --- Accessibility: keyboard toggle on headers ---
    document.querySelectorAll('.section-header').forEach(h => {
      h.addEventListener('keydown', e => {
        if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); h.click(); }
      });
    });

    // Resize observer to keep smooth open height accurate
    const ro = new ResizeObserver(entries => {
      entries.forEach(entry => {
        const el = entry.target;
        if(el.classList.contains('open')){
          el.style.maxHeight = el.scrollHeight + 'px';
        }
      });
    });
    document.querySelectorAll('.content').forEach(el => ro.observe(el));