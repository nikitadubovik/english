// ============================================================
// The books of the library and the numbers of the tests in each.
// The content of a test lives in content/<id>/test<number>/.
// To add a book, add a line here.
// ============================================================

window.C1_BOOKS = [
  { id: 'cae1', title: 'Cambridge English Advanced 1', tests: [1, 2, 3, 4] },
  { id: 'cae2', title: 'Cambridge English Advanced 2', tests: [5, 6, 7, 8] },
  { id: 'cae3', title: 'Cambridge English Advanced 3', tests: [1, 2, 3, 4] },
  { id: 'cae4', title: 'Cambridge English Advanced 4', tests: [1, 2, 3, 4] },
  { id: 'cae5', title: 'Cambridge English Advanced 5', tests: [1, 2, 3, 4] },
  { id: 'trainer1', title: 'Advanced Trainer', tests: [1, 2, 3, 4, 5, 6] },
  { id: 'trainer2', title: 'C1 Advanced Trainer 2', tests: [1, 2, 3, 4, 5, 6] },
  { id: 'pearson', title: 'Pearson tests', tests: [1, 2] },
  { id: 'pearson-plus2', title: 'Pearson Cambridge English Plus 2', tests: [] },
  { id: 'oxford', title: 'Oxford Cambridge English', tests: [] },
  { id: 'ng-essentials1', title: 'National Geographic Exam Essentials 1', tests: [] },
  { id: 'ng-essentials2', title: 'National Geographic Exam Essentials 2', tests: [] },
];

window.C1_BOOK = function (id) {
  return window.C1_BOOKS.find(function (b) { return b.id === id; }) || null;
};

// Check the published files. Unavailable books and tests must not be links.
window.C1_PAPERS = ['rue.json', 'wri.json', 'lis.json'];
const c1FileChecks = new Map();
window.C1_HAS_PAPER = function (book, test, file) {
  const url = `content/${encodeURIComponent(book)}/test${encodeURIComponent(test)}/${file}`;
  if (!c1FileChecks.has(url)) {
    c1FileChecks.set(url, fetch(url, { method: 'HEAD', cache: 'no-cache' })
      .then(r => r.ok && !r.headers.get('content-type')?.includes('text/html'))
      .catch(() => false));
  }
  return c1FileChecks.get(url);
};
window.C1_ANY = function (checks) {
  return Promise.any(checks.map(check => check.then(ok => {
    if (!ok) throw new Error('Unavailable');
    return true;
  }))).catch(() => false);
};
window.C1_HAS_TEST = function (book, test) {
  return C1_ANY(C1_PAPERS.map(file => C1_HAS_PAPER(book, test, file)));
};
window.C1_HAS_BOOK = function (book) {
  return C1_ANY(book.tests.map(test => C1_HAS_TEST(book.id, test)));
};
window.C1_CARD_READY = function (card, href, check, readyText = '') {
  card.removeAttribute('href');
  card.classList.add('disabled');
  card.setAttribute('aria-disabled', 'true');
  let meta = card.querySelector('.card-meta');
  if (!meta) {
    meta = document.createElement('span');
    meta.className = 'card-meta';
    card.appendChild(meta);
  }
  meta.hidden = false;
  meta.textContent = 'Checking availability…';
  return check.then(ok => {
    if (ok) {
      card.href = href;
      card.classList.remove('disabled');
      card.removeAttribute('aria-disabled');
      meta.textContent = readyText;
      meta.hidden = !readyText;
    } else meta.textContent = 'Coming soon';
  });
};
