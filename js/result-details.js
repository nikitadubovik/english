// Shared result metadata and browser print filename suggestions.
(function () {
  'use strict';
  const originalTitle = document.title;
  const listeningNotice = 'For supplementary practice only. These tasks differ from the Cambridge digital exam in presentation and task style. Use them for general listening practice rather than exam simulation.';
  function bookInfo() {
    const params = new URLSearchParams(location.search);
    const id = params.get('book') || 'cae1';
    const test = params.get('test') || '1';
    const info = typeof window.C1_BOOK === 'function' ? window.C1_BOOK(id) : null;
    return { id, title: info ? info.title : id, test };
  }
  function isNationalGeographic(id, title = '') {
    return /^ng(?:-|$)/i.test(id) || /national geographic/i.test(title);
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function dateCode(date) {
    return pad(date.getDate()) + pad(date.getMonth() + 1) + pad(date.getFullYear() % 100);
  }
  function localDateTime(date) {
    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} · ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }
  function show(prefix) {
    const screen = document.getElementById('finalResults');
    if (!screen) return;
    const info = bookInfo();
    const date = new Date();
    let details = screen.querySelector('.result-details');
    if (!details) {
      details = document.createElement('div');
      details.className = 'result-details';
      screen.querySelector('.lead').after(details);
    }
    details.replaceChildren();
    const source = document.createElement('div');
    source.textContent = `Source: ${info.title} · Test ${info.test}`;
    const timestamp = document.createElement('div');
    timestamp.textContent = `Date and time: ${localDateTime(date)}`;
    details.append(source, timestamp);
    if (prefix === 'L' && isNationalGeographic(info.id, info.title)) {
      const notice = document.createElement('p');
      notice.className = 'practice-notice';
      notice.textContent = listeningNotice;
      details.appendChild(notice);
    }
    // Chromium and other browsers generally use the document title as the
    // suggested Save as PDF filename. The browser adds the .pdf extension.
    document.title = prefix + dateCode(date);
  }
  function hide() { document.title = originalTitle; }
  window.C1ResultDetails = { show, hide, isNationalGeographic, listeningNotice };
})();
