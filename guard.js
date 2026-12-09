/* 페이허그 화면 보호: 오른쪽 클릭·선택·복사·단축키·인쇄 제한, 캡처 대비 가림, 워터마크 유지 */
(function(){
  'use strict';
  var d=document,w=window,isPrint=d.body&&d.body.classList.contains('print');
  var ep=(d.currentScript&&d.currentScript.src||'').replace(/assets\/guard\.js.*$/,'')+'api/guard';
  var sent={};
  function report(k){if(sent[k]&&Date.now()-sent[k]<15000)return;sent[k]=Date.now();try{var f=new FormData();f.append('k',k);f.append('p',location.pathname);if(navigator.sendBeacon)navigator.sendBeacon(ep,f);else fetch(ep,{method:'POST',body:f,keepalive:true})}catch(e){}}
  var st=d.createElement('style');
  st.textContent='html,body{-webkit-user-select:none;-ms-user-select:none;user-select:none;-webkit-touch-callout:none}input,textarea,select,[contenteditable],.sel{-webkit-user-select:text;user-select:text}img,video{-webkit-user-drag:none}'
    +(isPrint?'':'@media print{html,body{display:none!important}}')
    +'#pgs{position:fixed;inset:0;z-index:2147483646;display:none;align-items:center;justify-content:center;flex-direction:column;gap:10px;background:rgba(11,20,16,.72);-webkit-backdrop-filter:blur(22px);backdrop-filter:blur(22px);color:#fff;font:600 16px/1.6 Pretendard,system-ui,sans-serif;text-align:center;padding:24px}#pgs small{font-weight:400;opacity:.8;font-size:13px}#pgs.on{display:flex}';
  d.head.appendChild(st);
  var sh=d.createElement('div');sh.id='pgs';sh.innerHTML='<div class="t">보안 화면</div><small class="s"></small>';
  d.body.appendChild(sh);
  function shield(t,s,ms){sh.querySelector('.t').textContent=t;sh.querySelector('.s').textContent=s||'';sh.classList.add('on');if(ms)setTimeout(function(){sh.classList.remove('on')},ms)}
  function unshield(){sh.classList.remove('on')}
  function ok(e){var t=e.target;return t&&t.closest&&t.closest('input,textarea,select,[contenteditable],.sel')}
  d.addEventListener('contextmenu',function(e){if(!ok(e)){e.preventDefault();report('rightclick')}},true);
  ['selectstart','dragstart'].forEach(function(ev){d.addEventListener(ev,function(e){if(!ok(e))e.preventDefault()},true)});
  ['copy','cut'].forEach(function(ev){d.addEventListener(ev,function(e){if(!ok(e)){e.preventDefault();report(ev)}},true)});
  d.addEventListener('keydown',function(e){
    var k=(e.key||'').toLowerCase(),c=e.ctrlKey||e.metaKey,s=e.shiftKey,a=e.altKey;
    var bad=k==='f12'||(c&&s&&/^(i|j|c|k)$/.test(k))||(e.metaKey&&a&&/^(i|j|c|u)$/.test(k))||(c&&/^(u|s)$/.test(k))||(c&&k==='p'&&!isPrint)||(c&&s&&/^(s|3|4|5)$/.test(k))||k==='printscreen';
    if(bad){e.preventDefault();e.stopPropagation();report('key:'+k);if(k==='printscreen')cap()}
  },true);
  d.addEventListener('keyup',function(e){if((e.key||'').toLowerCase()==='printscreen'){cap();report('printscreen')}},true);
  function cap(){try{if(navigator.clipboard)navigator.clipboard.writeText('')}catch(x){}shield('화면 캡처가 제한된 페이지입니다','이 화면에는 접속자 정보 워터마크가 들어 있습니다',1600)}
  if(!isPrint){
    w.addEventListener('blur',function(){shield('보안 화면','다시 보려면 화면을 눌러 주세요')});
    w.addEventListener('focus',unshield);
    d.addEventListener('visibilitychange',function(){if(d.hidden)shield('보안 화면','');else unshield()});
    sh.addEventListener('click',unshield);
  }
  var cs=d.currentScript||d.querySelector('script[data-wm]');
  function mkwm(line2){var t1='열람 기록 · '+(cs.getAttribute('data-wm-label')||'페이허그 시안');var t2=line2;var esc=function(x){return String(x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
    var svg='<svg xmlns="http://www.w3.org/2000/svg" width="340" height="190"><g transform="rotate(-22 170 95)" fill="#0b1410" fill-opacity="'+(cs.getAttribute('data-wm-op')||'0.07')+'" font-family="Pretendard,sans-serif" font-size="13" font-weight="600"><text x="20" y="90">'+esc(t1)+'</text><text x="20" y="110" font-size="11">'+esc(t2)+'</text></g></svg>';
    var x=d.createElement('div');x.id='pwm';x.setAttribute('style','position:fixed;inset:0;pointer-events:none;z-index:2147483000;background-image:url("data:image/svg+xml;base64,'+btoa(unescape(encodeURIComponent(svg)))+'");background-repeat:repeat');d.body.appendChild(x);return x}
  if(!d.getElementById('pwm')&&cs&&cs.getAttribute('data-wm')){
    var n=new Date(),p2=function(v){return(v<10?'0':'')+v},ts=n.getFullYear()+'-'+p2(n.getMonth()+1)+'-'+p2(n.getDate())+' '+p2(n.getHours())+':'+p2(n.getMinutes());
    var dev=(/Mobi|Android|iPhone/.test(navigator.userAgent)?'모바일':'PC')+' '+screen.width+'x'+screen.height;
    var el=mkwm(ts+' · '+dev);
    try{fetch(cs.getAttribute('data-wm'),{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){if(j&&j.ip){if(setup.mo)setup.mo.disconnect();clearInterval(setup.iv);el.remove();mkwm((j.ip)+' · '+ts+' · '+dev);setup()}}).catch(function(){})}catch(x){}
  }
  var wm;function setup(){wm=d.getElementById('pwm');
  if(wm){var sig=wm.getAttribute('style');
    var chk=function(){var x=d.getElementById('pwm');if(!x||x.getAttribute('style')!==sig){report('watermark');location.reload()}};
    var mo=new MutationObserver(chk);mo.observe(d.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class','id']});
    setup.mo&&setup.mo.disconnect();setup.mo=mo;clearInterval(setup.iv);setup.iv=setInterval(chk,2000)}}
  setup();
})();
