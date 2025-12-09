// Jquery/nutrition.js  (phiên bản sửa lại)
// Mục tiêu:
// - Hiển thị 6 bài đầu (PER_PAGE) theo mặc định
// - Khi bấm "XEM THÊM" sẽ hiện thêm từng nhóm PER_PAGE
// - Filter tag giữ nguyên, chỉ hiển thị tối đa PER_PAGE bài của category hiện tại
// - Không dùng đoạn "show all" khi load trang (đã loại bỏ)

(function () {
  // cấu hình
  const PER_PAGE = 6;
  const loadMoreBtn = document.getElementById('load-more-btn');
  const tagElements = Array.from(document.querySelectorAll('.tag'));
  const allCards = Array.from(document.querySelectorAll('.blog-card'));

  // Helpers
  function visibleCardsOf(filter = 'all') {
    return allCards.filter(card => {
      if (filter === 'all') return !card.classList.contains('hidden');
      return card.dataset.category === filter && !card.classList.contains('hidden');
    });
  }

  function updateButton() {
    if (!loadMoreBtn) return;
    // có card chưa visible và chưa hidden hay không?
    const hasMore = allCards.some(card => !card.classList.contains('visible') && !card.classList.contains('hidden'));
    loadMoreBtn.style.display = hasMore ? 'inline-block' : 'none';
  }

  // Thiết lập ban đầu: ẩn tất cả (remove visible), rồi set visible cho PER_PAGE đầu tiên
  function initCards() {
    allCards.forEach(card => {
      card.classList.remove('visible', 'hidden');
      // remove inline opacity if có
      card.style.opacity = '';
    });

    // show PER_PAGE đầu tiên (không tính hidden vì chưa có filter)
    let count = 0;
    for (let i = 0; i < allCards.length && count < PER_PAGE; i++) {
      allCards[i].classList.add('visible');
      count++;
    }

    updateButton();
  }

  // Hiện thêm PER_PAGE bài (chỉ trong các card không hidden và chưa visible)
  function showMore() {
    const remaining = allCards.filter(card => !card.classList.contains('visible') && !card.classList.contains('hidden'));
    let count = 0;
    for (let i = 0; i < remaining.length && count < PER_PAGE; i++) {
      const card = remaining[i];
      // thêm class visible (CSS xử animation)
      card.classList.add('visible');
      // optional: nhẹ nhàng force reflow để animation chạy luôn
      void card.offsetWidth;
      count++;
    }
    updateButton();
    // smooth scroll tới nút (nếu muốn UX)
    // loadMoreBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // Xử lý click filter tag
  function onTagClick(e) {
    e.preventDefault();
    const clicked = e.currentTarget;
    const filter = clicked.getAttribute('data-filter') || 'all';

    // cập nhật active UI
    tagElements.forEach(t => t.classList.remove('active'));
    clicked.classList.add('active');

    // bước 1: đánh dấu hidden cho card không thuộc filter, bỏ hidden cho card cùng filter
    allCards.forEach(card => {
      const cat = card.getAttribute('data-category');
      if (filter !== 'all' && cat !== filter) {
        // ẩn hẳn
        card.classList.add('hidden');
        card.classList.remove('visible');
      } else {
        // thuộc filter => hiển thị (tùy quantity)
        card.classList.remove('hidden');
        card.classList.remove('visible');
      }
    });

    // bước 2: set visible cho tối đa PER_PAGE card thuộc filter (không bị hidden)
    const visibleCandidates = visibleCardsOf(filter);
    for (let i = 0; i < visibleCandidates.length; i++) {
      const card = visibleCandidates[i];
      if (i < PER_PAGE) {
        card.classList.add('visible');
      } else {
        card.classList.remove('visible');
      }
    }

    updateButton();
  }

  // Gắn event listeners
  function bindEvents() {
    if (loadMoreBtn) loadMoreBtn.addEventListener('click', showMore);
    tagElements.forEach(tag => tag.addEventListener('click', onTagClick));
  }

  // Khởi động khi DOM sẵn sàng
  document.addEventListener('DOMContentLoaded', function () {
    initCards();
    bindEvents();
  });

  // Export cho debug (nếu cần)
  window.__GymFit_nutrition = {
    initCards,
    showMore,
    updateButton
  };
})();
