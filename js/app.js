import {
  FALLBACK_IMAGE,
  escapeHtml,
  formatArticleHtml,
  formatDate,
  formatNumber,
  getBackendMode,
  getPosts,
  initThemeToggle,
  normalizeImageUrl,
  showToast,
  trackDownload,
  trackVisit
} from './store.js';

let allPosts = [];
let activeCategory = 'all';
let searchQuery = '';
let activeModalPost = null;

// Animate number smoothly
function animateValue(el, target) {
  if (!el) return;
  const end = Number(target || 0);
  const start = Number(el.dataset.val || 0);
  el.dataset.val = String(end);
  if (start === end) {
    el.textContent = formatNumber(end);
    return;
  }
  const duration = 550;
  const startTime = performance.now();
  const step = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(start + (end - start) * eased);
    el.textContent = formatNumber(current);
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function renderCategories() {
  const container = document.getElementById('categoryFilters');
  if (!container) return;

  const categories = Array.from(
    new Set(allPosts.map((p) => p.category || 'Phần mềm').filter(Boolean))
  );

  const buttons = [
    `<button class="filter-pill ${activeCategory === 'all' ? 'active' : ''}" data-category="all">Tất cả (${allPosts.length})</button>`,
    ...categories.map(
      (cat) =>
        `<button class="filter-pill ${activeCategory === cat ? 'active' : ''}" data-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
    )
  ];

  container.innerHTML = buttons.join('');
  container.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category;
      renderCategories();
      renderProducts();
    });
  });
}

function stripFormatting(text = '') {
  return text.replace(/##\s*/g, '').replace(/\*\*/g, '').replace(/^-\s*/gm, '• ');
}

function renderProducts() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  const q = searchQuery.trim().toLowerCase();
  const filtered = allPosts.filter((post) => {
    const matchCat =
      activeCategory === 'all' || (post.category || 'Phần mềm') === activeCategory;
    const matchQuery =
      !q ||
      (post.title || '').toLowerCase().includes(q) ||
      (post.content || '').toLowerCase().includes(q) ||
      (post.category || '').toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  if (!filtered.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <div style="font-size: 1.1rem; font-weight: 600; color: var(--text-primary); margin-bottom: 8px;">
          Không tìm thấy phần mềm phù hợp
        </div>
        <div>Vui lòng thử lại với từ khóa hoặc danh mục khác.</div>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map((post) => {
      const imgSrc = normalizeImageUrl(post.imageUrl);
      const excerpt = escapeHtml(stripFormatting(post.content || ''));
      return `
        <article class="product-card" data-id="${escapeHtml(post.id)}">
          <div class="product-thumb-wrap" data-action="detail" data-id="${escapeHtml(post.id)}">
            <img
              class="product-thumb"
              src="${escapeHtml(imgSrc)}"
              alt="${escapeHtml(post.title)}"
              loading="lazy"
              onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'"
            />
            <div class="product-badges">
              <span class="badge badge-category">${escapeHtml(post.category || 'Phần mềm')}</span>
              <span class="badge badge-version">${escapeHtml(post.version || 'v1.0')}</span>
            </div>
          </div>

          <div class="product-body">
            <h3 class="product-title" data-action="detail" data-id="${escapeHtml(post.id)}">
              ${escapeHtml(post.title)}
            </h3>
            <p class="product-excerpt">${excerpt}</p>

            <div class="product-meta">
              <span class="product-meta-item">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                ${formatDate(post.createdAt)}
              </span>
              <span class="product-meta-item">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                <strong class="post-dl-count">${formatNumber(post.downloads || 0)}</strong> lượt tải
              </span>
            </div>

            <div class="product-actions">
              <button class="btn btn-secondary btn-sm" data-action="detail" data-id="${escapeHtml(post.id)}">
                Xem chi tiết
              </button>
              <button class="btn btn-primary btn-sm" data-action="download" data-id="${escapeHtml(post.id)}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                Tải về
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-action="detail"]').forEach((el) => {
    el.addEventListener('click', () => openDetailModal(el.dataset.id));
  });

  grid.querySelectorAll('[data-action="download"]').forEach((el) => {
    el.addEventListener('click', () => handleDownload(el.dataset.id));
  });
}

function openDetailModal(postId) {
  const post = allPosts.find((p) => p.id === postId);
  if (!post) return;
  activeModalPost = post;

  const modal = document.getElementById('detailModal');
  const img = document.getElementById('modalImage');
  img.src = normalizeImageUrl(post.imageUrl);
  img.onerror = () => {
    img.src = FALLBACK_IMAGE;
  };

  document.getElementById('modalBadges').innerHTML = `
    <span class="badge badge-category">${escapeHtml(post.category || 'Phần mềm')}</span>
    <span class="badge badge-version">${escapeHtml(post.version || 'v1.0')}</span>
  `;
  document.getElementById('modalTitle').textContent = post.title;
  document.getElementById('modalMeta').textContent = `Tác giả: ${post.author || 'Nguyễn Văn Hoàng'} • Ngày đăng: ${formatDate(post.createdAt)}`;
  document.getElementById('modalBody').innerHTML = formatArticleHtml(post.content || '');
  document.getElementById('modalDownloads').textContent = formatNumber(post.downloads || 0);

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeDetailModal() {
  const modal = document.getElementById('detailModal');
  modal.classList.remove('open');
  document.body.style.overflow = '';
  activeModalPost = null;
}

async function handleDownload(postId) {
  const post = allPosts.find((p) => p.id === postId);
  if (!post) return;

  if (!post.downloadUrl) {
    showToast('Phần mềm này chưa có link tải Google Drive.', 'error');
    return;
  }

  // Mở link tải Google Drive ở tab mới ngay lập tức để không bị chặn popup
  window.open(post.downloadUrl, '_blank', 'noopener,noreferrer');

  // Cập nhật bộ đếm lượt tải
  post.downloads = Number(post.downloads || 0) + 1;
  renderProducts();
  if (activeModalPost && activeModalPost.id === post.id) {
    document.getElementById('modalDownloads').textContent = formatNumber(post.downloads);
  }

  try {
    const res = await trackDownload(post.id);
    if (res?.stats) {
      animateValue(document.getElementById('statDownloads'), res.stats.totalDownloads);
    }
    showToast(`Đang mở link tải "${post.title}" từ Google Drive!`, 'success');
  } catch (err) {
    console.error(err);
  }
}

async function bootstrap() {
  initThemeToggle('themeToggle');

  // Copy email button
  const copyBtn = document.getElementById('copyEmailBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('nguyenhoang.gvcn@gmail.com');
        showToast('Đã sao chép email nguyenhoang.gvcn@gmail.com', 'success');
      } catch {
        showToast('Email: nguyenhoang.gvcn@gmail.com', 'info');
      }
    });
  }

  // Search input
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderProducts();
    });
  }

  // Modal controls
  document.getElementById('closeModalBtn')?.addEventListener('click', closeDetailModal);
  document.getElementById('modalCloseBtn2')?.addEventListener('click', closeDetailModal);
  document.getElementById('detailModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'detailModal') closeDetailModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDetailModal();
  });
  document.getElementById('modalDownloadBtn')?.addEventListener('click', () => {
    if (activeModalPost) handleDownload(activeModalPost.id);
  });

  // Backend status indicator
  const mode = getBackendMode();
  const statusEl = document.getElementById('backendStatusText');
  if (statusEl) {
    statusEl.textContent =
      mode === 'firebase'
        ? 'Đã kết nối Firebase Firestore'
        : 'Chế độ dùng thử (LocalStorage)';
  }

  // Load posts & track visit in parallel
  try {
    const [posts, stats] = await Promise.all([getPosts(), trackVisit()]);
    allPosts = posts;
    animateValue(document.getElementById('statVisits'), stats.totalVisits);
    animateValue(document.getElementById('statDownloads'), stats.totalDownloads);
    animateValue(document.getElementById('statProducts'), posts.length);
    renderCategories();
    renderProducts();
  } catch (err) {
    console.error(err);
    document.getElementById('productsGrid').innerHTML = `
      <div class="empty-state">
        <strong style="color: var(--danger);">Không thể tải dữ liệu.</strong>
        <p style="margin-top: 8px;">Vui lòng kiểm tra lại cấu hình Firebase trong tệp <code>js/firebase-config.js</code>.</p>
      </div>
    `;
  }
}

bootstrap();
