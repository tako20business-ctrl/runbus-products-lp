(()=>{
'use strict';
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
const nav=$('#panel'),menu=$('.hamb');
function toggle(open){menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'メニューを閉じる':'メニューを開く');nav.classList.toggle('open',open)}
menu.addEventListener('click',()=>toggle(!nav.classList.contains('open')));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}});
$('#mast').addEventListener('focusout',e=>{if(e.relatedTarget&&!$('#mast').contains(e.relatedTarget))toggle(false)});
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches){
 const obs=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(!e.isIntersecting)return;
  if(e.boundingClientRect.top>0)e.target.classList.add('visible-now');
  obs.unobserve(e.target);
 }),{rootMargin:"0px 0px 2% 0px"});
 all('.sequence,.chapter,.stories article,.ask,.note-block h2,.law-row dl,.sim').forEach(node=>obs.observe(node))
}
const search=$('#note-query');
if(search){
 const items=all('li[data-note]').map(a=>[a,a.dataset.note.normalize("NFKC").toLocaleLowerCase()]);
 const groups=all('.note-block');
 const update=function(){
  const terms=search.value.normalize('NFKC').toLocaleLowerCase().trim().split(/[\s、,]+/).filter(Boolean);
  let count=0;
  for(const [item,words] of items){item.hidden=!terms.every(term=>words.includes(term));if(!item.hidden)count++}
  for(const group of groups){
    const number=group.querySelectorAll('li[data-note]:not([hidden])').length;
    group.hidden=number===0;
    const link=$('.note-tools a[href="#'+group.id+'"]');
    link.querySelector('small').textContent=number;link.hidden=number===0
  }
  $('.topicnav').hidden=count===0;
  $('#note-empty').hidden=!!count;
  $('#note-count').textContent=count+'本';
 };
 $('.search-line').hidden=false;
 search.addEventListener('input',update);
 $('#resetNotes').addEventListener('click',()=>{search.value='';update();search.focus()});
 window.addEventListener('pageshow',update);
 update();
}
const up=$('.upward'),progress=$('.meter'),article=$('#article-body');
if(up){
 const draw=()=>{up.hidden=scrollY<620;if(progress&&article){
 const rect=article.getBoundingClientRect(),fraction=(scrollY/Math.max(1,scrollY+rect.bottom-innerHeight*0.8));
 progress.style.transform='scaleX('+Math.min(1,Math.max(0,fraction))+')'}};
 addEventListener('scroll',draw,{passive:true});addEventListener('resize',draw);draw()
}

const fee=$('#fee'),months=$('#months');
if(fee&&months){
 const money=v=>Number(v).toLocaleString('ja-JP');
 function reward(){
  const full=Number(fee.value)*10000,term=Number(months.value),monthly=full/5;
  $('#fee-text').textContent=money(full)+'円';$('#term').textContent=term+'カ月';
  $('#per').textContent=money(monthly)+'円';$('#amt').textContent=money(monthly*term);
  fee.setAttribute('aria-valuetext',money(full)+'円');months.setAttribute('aria-valuetext',term+'カ月');
  [fee,months].forEach(el=>$('.sim').style.setProperty('--'+el.id,(el.value-el.min)/(el.max-el.min)*100+'%'));
 }
 [fee,months].forEach(el=>{el.disabled=false;el.addEventListener('input',reward)});
 window.addEventListener('pageshow',reward);reward();
}
const topic=$('#topic'),copy=$('#copy');
if(topic&&copy){
 const draft=$('#draft'),feedback=$('#copied');
 const examples=[draft.textContent,
 '楽天の運営を店長として任せたいです。社内では購入者対応と発送ができます。日々の運営をお願いした場合の分担と費用を教えてください。',
 'RPP広告の費用が増えた一方で、店舗全体の利益が伸びていません。入札やセール時の値引きをどこから見直すべきか相談したいです。',
 '楽天市場に出店予定です。最初にどの商品を掲載するか、出店までに何を準備するかを相談したいです。',
 'セールのたびに商品ページの更新に時間がかかります。作業をまとめて処理できるツールの制作について相談したいです。',
 '自社ECと楽天市場を運営しています。販促の進め方と、両方の店舗をまとめて相談できるかを伺いたいです。'
 ];
 function show(){feedback.textContent='';draft.textContent=examples[topic.selectedIndex]||examples[0]}
 topic.addEventListener('change',show);window.addEventListener('pageshow',show);
 copy.hidden=false;
 copy.addEventListener('click',async()=>{
  const sample=draft.textContent;
  try{await navigator.clipboard.writeText(sample);if(sample===draft.textContent)feedback.textContent='コピーしました。'}
  catch{
   const range=document.createRange();range.selectNodeContents(draft);
   const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
   feedback.textContent='選択した例文を手動でコピーしてください。';
  }
 });show();
}
})();
