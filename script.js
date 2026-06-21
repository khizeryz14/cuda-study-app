// ============================================================
// CUDA Field Guide — interactivity
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- build the signature thread/block grid ---------- */
  const grid = document.getElementById('gpuGrid');
  const readout = document.getElementById('thread-readout');
  const NUM_BLOCKS = 8, THREADS_PER_BLOCK = 16;

  for (let b = 0; b < NUM_BLOCKS; b++) {
    const blockEl = document.createElement('div');
    blockEl.className = 'gpu-block';
    blockEl.dataset.block = b;
    for (let t = 0; t < THREADS_PER_BLOCK; t++) {
      const threadEl = document.createElement('div');
      threadEl.className = 'gpu-thread';
      const globalIdx = b * THREADS_PER_BLOCK + t;
      threadEl.dataset.thread = t;
      threadEl.dataset.global = globalIdx;
      threadEl.addEventListener('mouseenter', () => {
        document.querySelectorAll('.gpu-block').forEach(x => x.classList.remove('hot'));
        blockEl.classList.add('hot');
        readout.innerHTML =
          `<span class="k">blockIdx.x=</span>${b} ` +
          `<span class="k">threadIdx.x=</span>${t} ` +
          `<span class="k">→ global idx =</span> ${b}*${THREADS_PER_BLOCK}+${t} = <strong>${globalIdx}</strong>`;
      });
      blockEl.appendChild(threadEl);
    }
    grid.appendChild(blockEl);
  }
  grid.addEventListener('mouseleave', () => {
    document.querySelectorAll('.gpu-block').forEach(x => x.classList.remove('hot'));
  });

  /* ---------- scrollspy nav ---------- */
  const sections = Array.from(document.querySelectorAll('section.unit'));
  const navlinks = Array.from(document.querySelectorAll('.navlink'));
  const topbarLabel = document.getElementById('topbarLabel');
  const progressFill = document.getElementById('progressFill');

  const linkMap = {};
  navlinks.forEach(l => linkMap[l.dataset.target] = l);

  navlinks.forEach(l => {
    l.addEventListener('click', () => {
      const target = document.getElementById(l.dataset.target);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.getElementById('sidebar').classList.remove('open');
    });
  });

  const spy = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = entry.target.id;
      const link = linkMap[id];
      if (!link) return;
      if (entry.isIntersecting) {
        navlinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        topbarLabel.textContent = `${link.querySelector('.idx').textContent} / ${id}`;
      }
    });
  }, { rootMargin: '-15% 0px -70% 0px', threshold: 0 });

  sections.forEach(s => spy.observe(s));

  /* ---------- reading progress bar ---------- */
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    progressFill.style.width = Math.min(100, Math.max(0, scrolled)) + '%';
  }, { passive: true });

  /* ---------- mobile nav toggle ---------- */
  const navToggle = document.getElementById('navToggle');
  const sidebar = document.getElementById('sidebar');
  if (navToggle) {
    navToggle.addEventListener('click', () => sidebar.classList.toggle('open'));
  }

  /* ---------- copy-code buttons ---------- */
  document.querySelectorAll('.copy[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = 'code-' + btn.dataset.copy;
      const codeEl = document.getElementById(id);
      if (!codeEl) return;
      const text = codeEl.innerText;
      navigator.clipboard.writeText(text).then(() => {
        const original = btn.textContent;
        btn.textContent = 'copied!';
        setTimeout(() => { btn.textContent = original; }, 1400);
      }).catch(() => {});
    });
  });

  /* ---------- exam self-check checklists ---------- */
  const concepts = [
    'Explain the host/device split and why memory must be copied explicitly',
    'Explain why GPUs trade single-thread speed for many simple cores',
    'Define warp, SM, and SIMT in your own words',
    'Describe warp divergence and why it hurts performance',
    'Name all six CUDA memory spaces and rank them by speed',
    'Explain coalesced memory access',
    'Explain why blocks cannot synchronize with each other mid-kernel'
  ];
  const skills = [
    'Write the global index formula from blockIdx/blockDim/threadIdx',
    'Write a correct kernel launch with ceil-division block count',
    'Write a vector-add kernel + full host boilerplate from memory',
    'Add a bounds-check guard (if idx < N) to a kernel',
    'Use __shared__ memory and __syncthreads() correctly in a tiled kernel',
    'Use atomicAdd to avoid a race condition',
    'Check CUDA errors with cudaGetLastError / cudaDeviceSynchronize'
  ];

  function buildChecklist(containerId, items, prefix) {
    const container = document.getElementById(containerId);
    items.forEach((text, i) => {
      const id = `${prefix}-${i}`;
      const row = document.createElement('label');
      row.className = 'check';
      row.setAttribute('for', id);
      row.innerHTML = `<input type="checkbox" id="${id}"><span>${text}</span>`;
      const input = row.querySelector('input');
      input.addEventListener('change', () => row.classList.toggle('checked', input.checked));
      container.appendChild(row);
    });
  }
  buildChecklist('checklist-concepts', concepts, 'c');
  buildChecklist('checklist-skills', skills, 's');

});