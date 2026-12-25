import { FIREBASE_CONFIG, STUDIO_INFO, isFirebaseConfigured } from './firebase-config.js';

const STORAGE_POSTS_KEY = 'hoang_studio_posts_v1';
const STORAGE_STATS_KEY = 'hoang_studio_stats_v1';
const SESSION_VISIT_KEY = 'hoang_studio_visit_counted';

// SVG placeholder data URI (fallback if an image fails to load)
export const FALLBACK_IMAGE =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1e1b4b"/>
          <stop offset="50%" stop-color="#312e81"/>
          <stop offset="100%" stop-color="#0ea5e9"/>
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#g)"/>
      <text x="50%" y="48%" fill="#ffffff" font-family="sans-serif" font-size="36" font-weight="700" text-anchor="middle">HOANG STUDIO</text>
      <text x="50%" y="58%" fill="#cbd5e1" font-family="sans-serif" font-size="18" text-anchor="middle">Software Showcase</text>
    </svg>`
  );

// 3 bài mẫu ban đầu cho chế độ Demo để thầy xem trước bố cục
const SEED_POSTS = [
  {
    id: 'demo-1',
    title: 'HS-Exam Pro — Phần mềm Trộn Đề & Chấm Điểm Trắc Nghiệm Thông Minh',
    category: 'Giáo dục',
    version: 'v2.4',
    imageUrl:
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80',
    content:
      '## Giới thiệu chung\nHS-Exam Pro là công cụ hỗ trợ giáo viên trộn đề thi trắc nghiệm từ file Word cực nhanh, giữ nguyên công thức Toán/Lý/Hóa (MathType & Equation).\n\n## Tính năng nổi bật\n- **Trộn đề siêu tốc:** Tạo 24 mã đề chỉ trong 3 giây, không lỗi định dạng.\n- **Xuất đáp án tự động:** Xuất bảng đáp án Excel và phiếu tô trắc nghiệm chuẩn Bộ GD&ĐT.\n- **Hoạt động Offline 100%:** Bảo mật đề thi tuyệt đối, không cần kết nối Internet.\n\n## Yêu cầu hệ thống\nWindows 10 / 11 (64-bit), Microsoft Word 2016 trở lên.',
    downloadUrl: 'https://drive.google.com/',
    downloads: 342,
    author: STUDIO_INFO.ownerName,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5,
    updatedAt: Date.now() - 1000 * 60 * 60 * 24 * 2
  },
  {
    id: 'demo-2',
    title: 'HoangClass Manager — Trợ Lý Quản Lý Lớp Chủ Nhiệm Toàn Diện',
    category: 'Giáo dục',
    version: 'v1.8',
    imageUrl:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
    content:
      '## Giải pháp dành riêng cho Giáo viên Chủ nhiệm\nGiúp thầy cô theo dõi chuyên cần, điểm rèn luyện, sơ đồ chỗ ngồi và xuất báo cáo gửi phụ huynh chỉ với 1 cú nhấp chuột.\n\n## Điểm nổi bật\n- **Sơ đồ lớp trực quan:** Kéo thả xếp chỗ ngồi thông minh, tự động đảo vị trí định kỳ.\n- **Thống kê biểu đồ:** Trực quan hóa tiến độ học tập của từng học sinh theo tháng.\n- **Sao lưu gọn nhẹ:** Xuất nhập dữ liệu trực tiếp từ file Excel có sẵn.',
    downloadUrl: 'https://drive.google.com/',
    downloads: 218,
    author: STUDIO_INFO.ownerName,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 12,
    updatedAt: Date.now() - 1000 * 60 * 60 * 24 * 10
  },
  {
    id: 'demo-3',
    title: 'HS-QuickTools — Bộ Tiện Ích Tự Động Hóa Văn Phòng & Xử Lý PDF',
    category: 'Tiện ích',
    version: 'v3.0',
    imageUrl:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=80',
    content:
      '## Tất cả công cụ văn phòng trong 1 ứng dụng nhẹ\nHS-QuickTools gộp hơn 15 tiện ích thường dùng mỗi ngày: ghép/tách PDF, chuyển đổi Word sang PDF hàng loạt, nén ảnh, đổi tên file tự động.\n\n## Ưu điểm vượt trội\n- **Không cần cài đặt (Portable):** Tải về giải nén là chạy ngay.\n- **Giao diện Tiếng Việt 100%:** Dễ sử dụng cho mọi đối tượng.\n- **Miễn phí hoàn toàn:** Không quảng cáo, không giới hạn số lượng file.',
    downloadUrl: 'https://drive.google.com/',
    downloads: 486,
    author: STUDIO_INFO.ownerName,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 20,
    updatedAt: Date.now() - 1000 * 60 * 60 * 24 * 18
  }
];

const SEED_STATS = {
  totalVisits: 1284,
  totalDownloads: 1046
};

// =========================================================================
// FIREBASE LAZY INITIALIZATION
// =========================================================================
let fb = null;

async function initFirebase() {
  if (fb) return fb;
  if (!isFirebaseConfigured()) return null;

  const [appMod, fsMod, authMod] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js'),
    import('https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js')
  ]);

  const app = appMod.getApps().length
    ? appMod.getApp()
    : appMod.initializeApp(FIREBASE_CONFIG);

  const db = fsMod.getFirestore(app);
  const auth = authMod.getAuth(app);

  fb = { app, db, auth, fsMod, authMod };
  return fb;
}

export function getBackendMode() {
  return isFirebaseConfigured() ? 'firebase' : 'demo';
}

// =========================================================================
// LOCAL STORAGE HELPERS (DEMO MODE)
// =========================================================================
function readLocalPosts() {
  try {
    const raw = localStorage.getItem(STORAGE_POSTS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_POSTS_KEY, JSON.stringify(SEED_POSTS));
      return [...SEED_POSTS];
    }
    return JSON.parse(raw);
  } catch {
    return [...SEED_POSTS];
  }
}

function writeLocalPosts(posts) {
  localStorage.setItem(STORAGE_POSTS_KEY, JSON.stringify(posts));
}

function readLocalStats() {
  try {
    const raw = localStorage.getItem(STORAGE_STATS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_STATS_KEY, JSON.stringify(SEED_STATS));
      return { ...SEED_STATS };
    }
    return JSON.parse(raw);
  } catch {
    return { ...SEED_STATS };
  }
}

function writeLocalStats(stats) {
  localStorage.setItem(STORAGE_STATS_KEY, JSON.stringify(stats));
}

// =========================================================================
// PUBLIC DATA API (WORKS FOR BOTH FIREBASE & DEMO MODE)
// =========================================================================
export async function getPosts() {
  const ctx = await initFirebase();
  if (!ctx) {
    return readLocalPosts().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  const { db, fsMod } = ctx;
  const q = fsMod.query(fsMod.collection(db, 'posts'), fsMod.orderBy('createdAt', 'desc'));
  const snap = await fsMod.getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      ...data,
      createdAt: data.createdAt?.toMillis ? data.createdAt.toMillis() : data.createdAt || Date.now(),
      updatedAt: data.updatedAt?.toMillis ? data.updatedAt.toMillis() : data.updatedAt || Date.now()
    };
  });
}

export async function createPost(payload) {
  const clean = {
    title: payload.title.trim(),
    category: (payload.category || 'Phần mềm').trim(),
    version: (payload.version || 'v1.0').trim(),
    imageUrl: normalizeImageUrl(payload.imageUrl || ''),
    content: payload.content.trim(),
    downloadUrl: payload.downloadUrl.trim(),
    author: STUDIO_INFO.ownerName,
    downloads: 0
  };

  const ctx = await initFirebase();
  if (!ctx) {
    const posts = readLocalPosts();
    const newPost = {
      id: 'post-' + Date.now(),
      ...clean,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    posts.unshift(newPost);
    writeLocalPosts(posts);
    return newPost;
  }

  const { db, fsMod } = ctx;
  const docRef = await fsMod.addDoc(fsMod.collection(db, 'posts'), {
    ...clean,
    createdAt: fsMod.serverTimestamp(),
    updatedAt: fsMod.serverTimestamp()
  });
  return { id: docRef.id, ...clean, createdAt: Date.now(), updatedAt: Date.now() };
}

export async function updatePost(id, payload) {
  const clean = {
    title: payload.title.trim(),
    category: (payload.category || 'Phần mềm').trim(),
    version: (payload.version || 'v1.0').trim(),
    imageUrl: normalizeImageUrl(payload.imageUrl || ''),
    content: payload.content.trim(),
    downloadUrl: payload.downloadUrl.trim()
  };

  const ctx = await initFirebase();
  if (!ctx) {
    const posts = readLocalPosts();
    const idx = posts.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Không tìm thấy bài viết để cập nhật.');
    posts[idx] = { ...posts[idx], ...clean, updatedAt: Date.now() };
    writeLocalPosts(posts);
    return posts[idx];
  }

  const { db, fsMod } = ctx;
  const ref = fsMod.doc(db, 'posts', id);
  await fsMod.updateDoc(ref, {
    ...clean,
    updatedAt: fsMod.serverTimestamp()
  });
  return { id, ...clean, updatedAt: Date.now() };
}

export async function deletePost(id) {
  const ctx = await initFirebase();
  if (!ctx) {
    const posts = readLocalPosts().filter((p) => p.id !== id);
    writeLocalPosts(posts);
    return true;
  }

  const { db, fsMod } = ctx;
  await fsMod.deleteDoc(fsMod.doc(db, 'posts', id));
  return true;
}

export async function getSiteStats() {
  const ctx = await initFirebase();
  if (!ctx) {
    return readLocalStats();
  }

  const { db, fsMod } = ctx;
  const ref = fsMod.doc(db, 'stats', 'site');
  const snap = await fsMod.getDoc(ref);
  if (!snap.exists()) {
    return { totalVisits: 0, totalDownloads: 0 };
  }
  const data = snap.data();
  return {
    totalVisits: Number(data.totalVisits || 0),
    totalDownloads: Number(data.totalDownloads || 0)
  };
}

export async function trackVisit() {
  const alreadyCounted = sessionStorage.getItem(SESSION_VISIT_KEY);
  const ctx = await initFirebase();

  if (!alreadyCounted) {
    sessionStorage.setItem(SESSION_VISIT_KEY, '1');
    if (!ctx) {
      const stats = readLocalStats();
      stats.totalVisits = Number(stats.totalVisits || 0) + 1;
      writeLocalStats(stats);
      return stats;
    }

    const { db, fsMod } = ctx;
    const ref = fsMod.doc(db, 'stats', 'site');
    try {
      await fsMod.setDoc(
        ref,
        { totalVisits: fsMod.increment(1) },
        { merge: true }
      );
    } catch (err) {
      console.warn('Không thể ghi lượt truy cập lên Firestore:', err);
    }
  }

  return getSiteStats();
}

export async function trackDownload(postId) {
  const ctx = await initFirebase();
  if (!ctx) {
    const posts = readLocalPosts();
    const target = posts.find((p) => p.id === postId);
    if (target) {
      target.downloads = Number(target.downloads || 0) + 1;
      writeLocalPosts(posts);
    }
    const stats = readLocalStats();
    stats.totalDownloads = Number(stats.totalDownloads || 0) + 1;
    writeLocalStats(stats);
    return { postDownloads: target ? target.downloads : 0, stats };
  }

  const { db, fsMod } = ctx;
  const postRef = fsMod.doc(db, 'posts', postId);
  const siteRef = fsMod.doc(db, 'stats', 'site');

  await Promise.all([
    fsMod.updateDoc(postRef, { downloads: fsMod.increment(1) }),
    fsMod.setDoc(siteRef, { totalDownloads: fsMod.increment(1) }, { merge: true })
  ]);

  const stats = await getSiteStats();
  return { stats };
}

// =========================================================================
// AUTHENTICATION API (ADMIN)
// =========================================================================
export function isAuthorizedAdmin(user) {
  if (!user || !user.email) return false;
  return user.email.toLowerCase() === STUDIO_INFO.adminEmail.toLowerCase();
}

export async function onAuthChanged(callback) {
  const ctx = await initFirebase();
  if (!ctx) {
    // Demo mode không cần Firebase Auth
    callback(null);
    return () => {};
  }
  return ctx.authMod.onAuthStateChanged(ctx.auth, callback);
}

export async function signInWithGoogle() {
  const ctx = await initFirebase();
  if (!ctx) throw new Error('Firebase chưa được cấu hình.');
  const provider = new ctx.authMod.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const res = await ctx.authMod.signInWithPopup(ctx.auth, provider);
  return res.user;
}

export async function signInWithEmail(email, password) {
  const ctx = await initFirebase();
  if (!ctx) throw new Error('Firebase chưa được cấu hình.');
  const res = await ctx.authMod.signInWithEmailAndPassword(ctx.auth, email, password);
  return res.user;
}

export async function signOutAdmin() {
  const ctx = await initFirebase();
  if (!ctx) return;
  await ctx.authMod.signOut(ctx.auth);
}

// =========================================================================
// UTILITIES
// =========================================================================
export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Hỗ trợ link ảnh Google Drive tự động chuyển sang link hiển thị trực tiếp
 */
export function normalizeImageUrl(url = '') {
  const trimmed = url.trim();
  if (!trimmed) return FALLBACK_IMAGE;

  // Dạng https://drive.google.com/file/d/FILE_ID/view...
  const matchFile = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (matchFile) {
    return `https://lh3.googleusercontent.com/d/${matchFile[1]}=w1200`;
  }

  // Dạng https://drive.google.com/open?id=FILE_ID hoặc uc?id=FILE_ID
  const matchId = trimmed.match(/drive\.google\.com\/(?:open|uc)\?[^#]*id=([a-zA-Z0-9_-]+)/);
  if (matchId) {
    return `https://lh3.googleusercontent.com/d/${matchId[1]}=w1200`;
  }

  return trimmed;
}

/**
 * Nén ảnh tải lên từ máy tính để lưu trực tiếp trong Firestore miễn phí (< 180KB)
 */
export function compressImageFile(file, maxWidth = 960, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không đọc được file ảnh.'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('File không phải là hình ảnh hợp lệ.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Định dạng bài viết an toàn (hỗ trợ ## tiêu đề, **in đậm**, - gạch đầu dòng)
 */
export function formatArticleHtml(raw = '') {
  const escaped = escapeHtml(raw);
  const lines = escaped.split('\n');
  return lines
    .map((line) => {
      let formatted = line.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      if (formatted.startsWith('## ')) {
        return `<h3 style="color:var(--text-primary);margin:18px 0 8px;font-size:1.1rem;font-family:var(--font-display)">${formatted.slice(3)}</h3>`;
      }
      if (formatted.startsWith('- ')) {
        return `<div style="padding-left:16px;position:relative;margin-bottom:4px"><span style="position:absolute;left:0;color:var(--accent-secondary)">•</span>${formatted.slice(2)}</div>`;
      }
      return formatted ? `<p style="margin-bottom:8px">${formatted}</p>` : '<div style="height:6px"></div>';
    })
    .join('');
}

export function formatDate(ts) {
  if (!ts) return 'Mới cập nhật';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(new Date(ts));
}

export function formatNumber(num) {
  return new Intl.NumberFormat('vi-VN').format(Number(num || 0));
}

export function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = '0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 3200);
}

export function initThemeToggle(btnId = 'themeToggle') {
  const saved = localStorage.getItem('hoang_studio_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);

  const btn = document.getElementById(btnId);
  if (!btn) return;

  const updateIcon = (theme) => {
    btn.title = theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối';
    btn.innerHTML =
      theme === 'dark'
        ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
  };

  updateIcon(saved);
  btn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('hoang_studio_theme', next);
    updateIcon(next);
  });
}
