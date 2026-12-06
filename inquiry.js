(() => {
  'use strict';
  const form = document.querySelector('#inquiry-form');
  if (!form) return;
  const area = document.querySelector('#draft-result');
  const preview = document.querySelector('#draft-preview');
  const email = document.querySelector('#open-mail');
  const audienceValues = new Set(['partner', 'store']);
  const validServices = new Set(Array.from(form.elements.service.options, option => option.value));
  const params = new URLSearchParams(location.search);
  if (audienceValues.has(params.get('for'))) form.elements.audience.value = params.get('for');
  if (validServices.has(params.get('service'))) form.elements.service.value = params.get('service');
  form.addEventListener('input', () => {
    if (!area.hidden) {
      area.hidden = true;
      email.removeAttribute('href');
      preview.textContent = '';
    }
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const audience = form.elements.audience.value;
    if (!audienceValues.has(audience)) return;
    const rawService = form.elements.service.value;
    const service = validServices.has(rawService) && rawService ? rawService : '未定';
    const organization = form.elements.organization.value.trim();
    const shop = form.elements.shop.value.trim();
    const need = form.elements.need.value.trim();
    const title = audience === 'partner' ? '業務委託・協業' : '楽天店舗支援';
    const subject = '【' + title + 'のご相談】' + service;
    const body = ['Runbus Products 曽田様', '', '楽天市場の運用について相談したく、ご連絡しました。', '',
      '会社名・店舗名：' + (organization || '未記入'),
      '楽天店舗URL：' + (shop || '未記入'),
      '相談したいサービス：' + service, '',
      'ご相談内容：', need || 'まず状況を相談したいです。', '', 'よろしくお願いいたします。'].join('\r\n');
    preview.textContent = subject + '\n\n' + body;
    email.href = 'mailto:tako20business@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    area.hidden = false;
    preview.focus();
  });
  form.hidden = false;
})();
