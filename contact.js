(() => {
  'use strict';
  const form = document.getElementById('inquiry-form');
  if (!form) return;
  const hr = document.documentElement.lang === 'hr';
  const service = form.elements.service;
  const selected = new URLSearchParams(location.search).get('service');
  if (Array.from(service.options).some(option => option.value === selected)) service.value = selected;
  try {
    const stored = sessionStorage.getItem('linaworks-inquiry');
    sessionStorage.removeItem('linaworks-inquiry');
    const draft = JSON.parse(stored || 'null');
    if (draft && typeof draft.description === 'string' && Number.isFinite(draft.createdAt) && Date.now() >= draft.createdAt && Date.now() - draft.createdAt <= 30*60*1000) {
      form.elements.problem.value = draft.description.slice(0, 4000);
      if (!selected && Array.from(service.options).some(option => option.value === draft.service)) service.value = draft.service;
    }
  } catch { /* Contact works normally when browser storage is unavailable. */ }
  const status = document.getElementById('inquiry-status');
  function prepare() {
    if (!form.reportValidity()) return null;
    const data = new FormData(form);
    const body = `${hr ? 'Ime' : 'Name'}: ${String(data.get('name') || '').trim()}\nEmail: ${String(data.get('email') || '').trim()}\n${hr ? 'Područje' : 'Service'}: ${service.options[service.selectedIndex].text}\n\n${String(data.get('problem')).trim()}`;
    document.getElementById('prepared-message').value = body;
    document.getElementById('inquiry-preview').hidden = false;
    return body;
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!prepare()) return;
    status.textContent = hr ? 'Upit je pripremljen. Kopirajte tekst i pošaljite ga putem LinkedIna.' : 'Your inquiry is ready. Copy the text and send it via LinkedIn.';
    document.getElementById('copy-inquiry').focus();
  });
  document.getElementById('copy-inquiry').addEventListener('click', async () => {
    const body = prepare();
    if (!body) return;
    try {
      await navigator.clipboard.writeText(body);
      status.textContent = hr ? 'Tekst je kopiran. Zalijepite ga u LinkedIn poruku.' : 'Text copied. Paste it into a LinkedIn message.';
    } catch {
      document.getElementById('prepared-message').focus();
      document.getElementById('prepared-message').select();
      status.textContent = hr ? 'Kopirajte označeni tekst i pošaljite ga putem LinkedIna.' : 'Copy the selected text and send it via LinkedIn.';
    }
  });
  const controls = document.getElementById('inquiry-controls');
  if (controls) controls.disabled = false;
})();
