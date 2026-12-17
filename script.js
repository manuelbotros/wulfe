const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');

menuButton.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.textContent = isOpen ? '×' : '☰';
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.textContent = '☰';
}));

// Shop category filters
document.querySelectorAll('.filter').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    const category = button.dataset.filter;
    document.querySelectorAll('.product-card').forEach(card => {
      card.hidden = category !== 'all' && card.dataset.category !== category;
    });
  });
});

// Click any campaign, product, or editorial image to view it larger.
const lightbox = document.createElement('div');
lightbox.className = 'image-lightbox';
lightbox.setAttribute('role', 'dialog');
lightbox.setAttribute('aria-modal', 'true');
lightbox.setAttribute('aria-label', 'Expanded image');
lightbox.setAttribute('hidden', '');
lightbox.innerHTML = `
  <button class="lightbox-close" type="button" aria-label="Close enlarged image">×</button>
  <img class="lightbox-image" alt="">
`;
document.body.appendChild(lightbox);
const lightboxImage = lightbox.querySelector('.lightbox-image');
const closeLightboxButton = lightbox.querySelector('.lightbox-close');
let previouslyFocused = null;

function openLightbox(img) {
  previouslyFocused = document.activeElement;
  lightboxImage.src = img.currentSrc || img.src;
  lightboxImage.alt = img.alt || 'Expanded Wulfé image';
  lightbox.hidden = false;
  document.body.classList.add('lightbox-open');
  closeLightboxButton.focus();
}
function closeLightbox() {
  lightbox.hidden = true;
  lightboxImage.removeAttribute('src');
  document.body.classList.remove('lightbox-open');
  if (previouslyFocused && typeof previouslyFocused.focus === 'function') previouslyFocused.focus();
}

document.querySelectorAll('main img:not(.social-instagram-logo)').forEach(img => {
  img.classList.add('zoomable-image');
  img.tabIndex = 0;
  img.setAttribute('role', 'button');
  img.setAttribute('aria-label', `View larger: ${img.alt || 'Wulfé image'}`);
  img.addEventListener('click', () => openLightbox(img));
  img.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openLightbox(img);
    }
  });
});

closeLightboxButton.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', event => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !lightbox.hidden) closeLightbox();
});


// Visitor reviews are stored in this browser using localStorage.
const reviewForm = document.getElementById('review-form');
const reviewList = document.getElementById('review-list');
const reviewFeedback = document.getElementById('review-feedback');

function loadVisitorReviews() {
  try {
    return JSON.parse(localStorage.getItem('wulfeVisitorReviews') || '[]');
  } catch {
    return [];
  }
}

function renderVisitorReviews() {
  if (!reviewList) return;
  loadVisitorReviews().forEach(review => {
    const card = document.createElement('article');
    card.className = 'review-card visitor-review';
    const stars = document.createElement('div');
    stars.className = 'stars';
    stars.textContent = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
    const message = document.createElement('p');
    message.textContent = `“${review.message}”`;
    const author = document.createElement('h3');
    author.textContent = review.name;
    card.append(stars, message, author);
    reviewList.appendChild(card);
  });
}

if (reviewForm && reviewList) {
  renderVisitorReviews();
  reviewForm.addEventListener('submit', event => {
    event.preventDefault();
    const name = document.getElementById('review-name').value.trim();
    const rating = Number(document.getElementById('review-rating').value);
    const message = document.getElementById('review-message').value.trim();

    if (!name || !message || rating < 1 || rating > 5) {
      reviewFeedback.textContent = 'Please complete all fields.';
      return;
    }

    const reviews = loadVisitorReviews();
    reviews.push({ name, rating, message });
    try {
      localStorage.setItem('wulfeVisitorReviews', JSON.stringify(reviews));
      reviewList.querySelectorAll('.visitor-review').forEach(card => card.remove());
      renderVisitorReviews();
      reviewForm.reset();
      reviewFeedback.textContent = 'Thank you! Your review has been added on this device.';
    } catch {
      reviewFeedback.textContent = 'Your browser could not save this review. Please check your browser storage settings.';
    }
  });
}
