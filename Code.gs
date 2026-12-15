const DESTINATION = 'tako20business@gmail.com';
const BACK_TO_FORM = 'https://runbus-products.com/contact.html';
const TOPICS = ['無料の店舗分析','EC運営代行','広告・販促の改善','新規出店・立ち上げ','SNS運用・業務効率化ツール','その他'];

function doGet() {
  return resultPage_('Runbus Products お問い合わせ', 'お問い合わせはサイトのフォームから送信してください。');
}

function doPost(e) {
  const p=(e&&e.parameter)||{};
  const fields=(e&&e.parameters)||{};
  const names=['version','company','name','email','store','topic','message','website2','consent'];
  if (!e || !e.postData || e.postData.length>24000 ||
      p.version!=='runbus-contact-1' || p.consent!=='yes' ||
      names.some(key=>fields[key]&&fields[key].length!==1)){
    return invalid_();
  }
  if (p.website2) return invalid_();
  const one=(key)=>String(p[key]||'').trim();
  const company=one('company'), name=one('name'), email=one('email');
  const store=one('store'), topic=one('topic'), message=one('message');
  if (!company || company.length>120 || !name || name.length>80 ||
      /[\r\n\x00-\x1f]/.test(company+name) || !email || email.length>254 ||
      !/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(email) ||
      (store && (store.length>400 || !/^https?:\/\/[^\s]+$/i.test(store))) ||
      !TOPICS.includes(topic) || !message || message.length>3000){
    return invalid_();
  }
  const lock=LockService.getScriptLock();
  if (!lock.tryLock(3000)) return retry_();
  try {
    const now=Date.now();
    const cache=CacheService.getScriptCache();
    const key='rate-'+Math.floor(now/600000);
    const count=Number(cache.get(key)||'0');
    const digest=Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify([company,name,email.toLowerCase(),store,topic,message]))).replace(/=+$/,'');
    if(cache.get('sent-'+digest)) return resultPage_('すでに受け付けています','同じ内容の再送は不要です。');
    if(!Number.isFinite(count)||count>=8||MailApp.getRemainingDailyQuota()<1) return retry_();
    MailApp.sendEmail({to:DESTINATION,replyTo:email,
      subject:'【Runbus Products】新しいお問い合わせ：'+topic,
      body:['会社名・屋号：'+company,'お名前：'+name,'メールアドレス：'+email,'店舗URL：'+(store||'（未入力）'),'種類：'+topic,'','ご相談内容',message].join('\n'),
      name:'Runbus Products お問い合わせ'});
    cache.put('sent-'+digest,'1',600);
    cache.put(key,String(count+1),660);
    return resultPage_('お問い合わせを受け付けました','内容を確認のうえ、入力いただいたメールアドレスへご連絡します。');
  } catch (err) {
    return retry_();
  } finally {
    lock.releaseLock();
  }
}

function invalid_() {return resultPage_('送信できませんでした','入力内容を確認して、もう一度お試しください。');}
function retry_() {return resultPage_('送信できませんでした','少し時間をおいてお試しください。お急ぎの場合はメールでご連絡ください。');}
function resultPage_(title,message) {
  return HtmlService.createHtmlOutput('<!doctype html><html lang="ja"><head><base target="_top"><meta charset="utf-8"><title>'+title+'</title><style>body{font:16px/1.6 system-ui,sans-serif;background:#f1f7fd;color:#183451;margin:0;padding:24px}.box{max-width:38rem;margin:7vh auto;background:#fff;border:1px solid #d9e5f0;border-radius:14px;padding:24px}h1{font-size:1.55rem}a{color:#205f95}</style></head><body><main class="box"><h1>'+title+'</h1><p>'+message+'</p><p><a href="'+BACK_TO_FORM+'">お問い合わせページへ戻る</a></p><p><a href="mailto:'+DESTINATION+'">'+DESTINATION+'</a></p></main></body></html>').addMetaTag('viewport','width=device-width, initial-scale=1');
}
