import { STUDIO_INFO } from './firebase-config.js';
import {
  FALLBACK_IMAGE,
  compressImageFile,
  createPost,
  deletePost,
  escapeHtml,
  formatDate,
  formatNumber,
  getBackendMode,
  getPosts,
  getSiteStats,
  initThemeToggle,
  isAuthorizedAdmin,
  normalizeImageUrl,
  onAuthChanged,
  showToast,
  signInWithEmail,
  signInWithGoogle,
  signOutAdmin,
  updatePost
} from './store.js';

let posts = [];
let adminFilter = '';

const authSection = document.getElementById('authSection');
const dashboardSection = document.getElementById('dashboardSection');
const logoutBtn = document.getElementById('logoutBtn');
const modeBadge = document.getElementById('modeBadge');
const modeBanner = document.getElementById('modeBanner');

// Form elements
const postForm = document.getElementById('postForm');
const editingPostId = document.getElementById('editingPostId');
const formHeading = document.getElementById('formHeading');
const submitPostBtn = document.getElementById('submitPostBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const postTitle = document.getElementById('postTitle');
const postCategory = document.getElementById('postCategory');
const postVersion = document.getElementById('postVersion');
const postImageUrl = document.getElementById('postImageUrl');
const postImageFile = document.getElementById('postImageFile');
const imagePreviewBox = document.getElementById('imagePreviewBox');
const postDownloadUrl = document.getElementById('postDownloadUrl');
const postContent = document.getElementById('postContent');

function updateImagePreview(url) {
  const trimmed = (url || '').trim();
  if (!trimmed) {
    imagePreviewBox.innerHTML = 'Xem trước hình ảnh minh họa (16:9)';
    return;
  }
  const normalized = normalizeImageUrl(trimmed);
  imagePreviewBox.innerHTML = `<img src="${escapeHtml(normalized)}" alt="Xem trước" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'" />`;
}

function resetForm() {
  editingPostId.value = '';
  postForm.reset();
  postVersion.value = 'v1.0';
  formHeading.textContent = 'Tạo bài đăng phần mềm mới';
  submitPostBtn.textContent = 'Đăng bài viết mới';
  cancelEditBtn.style.display = 'none';
  updateImagePreview('');
}

function startEdit(postId) {
  const target = posts.find((p) => p.id === postId);
  if (!target) return;

  editingPostId.value = target.id;
  postTitle.value = target.title || '';
  postCategory.value = target.category || 'Giáo dục';
  postVersion.value = target.version || 'v1.0';
  postImageUrl.value = target.imageUrl || '';
  postDownloadUrl.value = target.downloadUrl || '';
  postContent.value = target.content || '';

  updateImagePreview(target.imageUrl || '');
  formHeading.textContent = 'Đang chỉnh sửa bài đăng';
  submitPostBtn.textContent = 'Lưu thay đổi bài viết';
  cancelEditBtn.style.display = 'inline-flex';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  postTitle.focus();
}

async function handleDelete(postId) {
  const target = posts.find((p) => p.id === postId);
  if (!target) return;
  const ok = confirm(`Thầy có chắc chắn muốn xóa bài đăng:\n"${target.title}"?\nHành động này không thể hoàn tác.`);
  if (!ok) return;

  try {
    await deletePost(postId);
    if (editingPostId.value === postId) resetForm();
    showToast('Đã xóa bài đăng thành công.', 'success');
    await loadDashboardData();
  } catch (err) {
    console.error(err);
    showToast('Lỗi khi xóa bài đăng: ' + err.message, 'error');
  }
}

function renderAdminPosts() {
  const listEl = document.getElementById('adminPostList');
  const countEl = document.getElementById('postCountBadge');
  if (!listEl) return;

  const q = adminFilter.trim().toLowerCase();
  const filtered = posts.filter(
    (p) => !q || (p.title || '').toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q)
  );

  if (countEl) countEl.textContent = `${posts.length} bài`;

  if (!filtered.length) {
    listEl.innerHTML = `
      <div style="text-align: center; padding: 36px 16px; color: var(--text-muted); border: 1px dashed var(--border-strong); border-radius: var(--radius-md);">
        Chưa có bài đăng nào khớp với tìm kiếm.
      </div>
    `;
    return;
  }

  listEl.innerHTML = filtered
    .map((p) => {
      const thumb = normalizeImageUrl(p.imageUrl);
      return `
        <div class="admin-post-item">
          <img
            class="admin-post-thumb"
            src="${escapeHtml(thumb)}"
            alt="${escapeHtml(p.title)}"
            onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'"
          />
          <div class="admin-post-info">
            <div class="admin-post-title" title="${escapeHtml(p.title)}">${escapeHtml(p.title)}</div>
            <div class="admin-post-meta">
              <span>${escapeHtml(p.category || 'Phần mềm')} • ${escapeHtml(p.version || 'v1.0')}</span>
              <span>${formatDate(p.createdAt)}</span>
              <span>⬇ ${formatNumber(p.downloads || 0)} lượt tải</span>
            </div>
            <div class="admin-post-actions">
              <button class="btn btn-secondary btn-sm" data-edit="${escapeHtml(p.id)}">Sửa</button>
              <button class="btn btn-danger btn-sm" data-delete="${escapeHtml(p.id)}">Xóa</button>
              <a class="btn btn-ghost btn-sm" href="${escapeHtml(p.downloadUrl || '#')}" target="_blank" rel="noopener noreferrer">
                Mở link Drive ↗
              </a>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  listEl.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => startEdit(btn.dataset.edit));
  });
  listEl.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => handleDelete(btn.dataset.delete));
  });
}

async function loadDashboardData() {
  try {
    const [loadedPosts, stats] = await Promise.all([getPosts(), getSiteStats()]);
    posts = loadedPosts;
    document.getElementById('adminStatPosts').textContent = formatNumber(posts.length);
    document.getElementById('adminStatVisits').textContent = formatNumber(stats.totalVisits);
    document.getElementById('adminStatDownloads').textContent = formatNumber(stats.totalDownloads);
    renderAdminPosts();
  } catch (err) {
    console.error(err);
    showToast('Không thể tải dữ liệu quản trị: ' + err.message, 'error');
  }
}

function setupFormHandlers() {
  // Image URL live preview
  postImageUrl.addEventListener('input', (e) => {
    updateImagePreview(e.target.value);
  });

  // Upload & compress local image
  postImageFile.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      showToast('Đang tối ưu hóa kích thước ảnh...', 'info');
      const dataUrl = await compressImageFile(file);
      postImageUrl.value = dataUrl;
      updateImagePreview(dataUrl);
      showToast('Đã tải & nén ảnh thành công!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      postImageFile.value = '';
    }
  });

  // Quick formatting buttons
  document.querySelectorAll('.editor-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const snippet = btn.dataset.insert.replace(/\\n/g, '\n');
      const start = postContent.selectionStart;
      const end = postContent.selectionEnd;
      const val = postContent.value;
      postContent.value = val.slice(0, start) + snippet + val.slice(end);
      postContent.focus();
      postContent.selectionStart = postContent.selectionEnd = start + snippet.length;
    });
  });

  cancelEditBtn.addEventListener('click', resetForm);

  document.getElementById('adminSearchInput')?.addEventListener('input', (e) => {
    adminFilter = e.target.value;
    renderAdminPosts();
  });

  postForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      title: postTitle.value,
      category: postCategory.value,
      version: postVersion.value,
      imageUrl: postImageUrl.value,
      downloadUrl: postDownloadUrl.value,
      content: postContent.value
    };

    if (!payload.title.trim() || !payload.content.trim() || !payload.downloadUrl.trim()) {
      showToast('Vui lòng nhập đầy đủ Tiêu đề, Link tải và Nội dung bài viết.', 'error');
      return;
    }

    submitPostBtn.disabled = true;
    const isEditing = Boolean(editingPostId.value);
    submitPostBtn.textContent = isEditing ? 'Đang lưu...' : 'Đang đăng bài...';

    try {
      if (isEditing) {
        await updatePost(editingPostId.value, payload);
        showToast('Đã cập nhật bài đăng thành công!', 'success');
      } else {
        await createPost(payload);
        showToast('Đã đăng bài viết phần mềm mới thành công!', 'success');
      }
      resetForm();
      await loadDashboardData();
    } catch (err) {
      console.error(err);
      showToast('Không thể lưu bài đăng: ' + err.message, 'error');
    } finally {
      submitPostBtn.disabled = false;
      submitPostBtn.textContent = editingPostId.value
        ? 'Lưu thay đổi bài viết'
        : 'Đăng bài viết mới';
    }
  });
}

function setupAuthHandlers() {
  const authError = document.getElementById('authError');

  document.getElementById('googleLoginBtn')?.addEventListener('click', async () => {
    authError.textContent = '';
    try {
      const user = await signInWithGoogle();
      if (!isAuthorizedAdmin(user)) {
        await signOutAdmin();
        authError.textContent = `Tài khoản ${user.email} không có quyền quản trị. Vui lòng dùng email ${STUDIO_INFO.adminEmail}.`;
      }
    } catch (err) {
      authError.textContent = 'Đăng nhập Google thất bại: ' + err.message;
    }
  });

  document.getElementById('emailLoginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    authError.textContent = '';
    const email = document.getElementById('loginEmail').value.trim();
    const pass = document.getElementById('loginPassword').value;
    try {
      const user = await signInWithEmail(email, pass);
      if (!isAuthorizedAdmin(user)) {
        await signOutAdmin();
        authError.textContent = `Chỉ email ${STUDIO_INFO.adminEmail} mới có quyền quản trị.`;
      }
    } catch (err) {
      authError.textContent = 'Sai email hoặc mật khẩu: ' + err.message;
    }
  });

  logoutBtn.addEventListener('click', async () => {
    await signOutAdmin();
    showToast('Đã đăng xuất khỏi trang quản trị.', 'info');
  });
}

async function bootstrap() {
  initThemeToggle('themeToggle');
  setupFormHandlers();
  setupAuthHandlers();

  const mode = getBackendMode();

  if (mode === 'demo') {
    modeBadge.innerHTML = `<span class="mode-dot demo"></span><span>Chế độ Dùng thử (Local)</span>`;
    modeBanner.style.display = 'flex';
    modeBanner.className = 'admin-banner';
    modeBanner.innerHTML = `
      <div>
        <strong>Chế độ Dùng thử (LocalStorage):</strong> Thầy có thể thử Tạo / Sửa / Xóa bài đăng ngay bây giờ.
        Khi đưa lên <strong>GitHub Pages</strong>, hãy dán mã cấu hình Firebase vào tệp <code>js/firebase-config.js</code> để bật lưu trữ đám mây & đăng nhập bảo mật.
      </div>
    `;
    authSection.style.display = 'none';
    dashboardSection.style.display = 'block';
    await loadDashboardData();
    return;
  }

  // Firebase Live Mode
  modeBadge.innerHTML = `<span class="mode-dot"></span><span>Firebase Live</span>`;
  await onAuthChanged(async (user) => {
    if (user && isAuthorizedAdmin(user)) {
      authSection.style.display = 'none';
      dashboardSection.style.display = 'block';
      logoutBtn.style.display = 'inline-flex';
      modeBanner.style.display = 'flex';
      modeBanner.className = 'admin-banner live';
      modeBanner.innerHTML = `
        <div>
          <strong>Đã kết nối Firebase Firestore!</strong> Đang đăng nhập với quyền chủ quản: <strong>${escapeHtml(user.email)}</strong>.
        </div>
      `;
      await loadDashboardData();
    } else {
      if (user) {
        await signOutAdmin();
      }
      dashboardSection.style.display = 'none';
      logoutBtn.style.display = 'none';
      modeBanner.style.display = 'none';
      authSection.style.display = 'block';
    }
  });
}

bootstrap();
