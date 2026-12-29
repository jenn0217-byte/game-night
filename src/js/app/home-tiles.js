(function () {
  if (window.homeTilesReady) return;
  window.homeTilesReady = 1;
  function done() {
    const element = document.querySelector('#view .chsave');
    let makerDone = document.querySelector('.maker-done');
    if (!element) {
      if (makerDone) makerDone.remove();
      return;
    }
    if (!makerDone) {
      makerDone = document.createElement('button');
      makerDone.type = 'button';
      makerDone.className = 'maker-done';
      makerDone.textContent = 'All done!';
      document.body.appendChild(makerDone);
      makerDone.addEventListener('click', () => {
        const element = document.querySelector('#view .chsave');
        const back = () => {
          const element = document.querySelector('#view .bar .back');
          if (element) element.click();
          else {
            const button = document.createElement('button');
            button.dataset.act = 'home';
            document.body.appendChild(button);
            button.click();
            button.remove();
          }
        };
        navigator.vibrate(12);
        if (element && !element.disabled) {
          element.click();
          setTimeout(back, 450);
        } else back();
      });
    }
  }
  let busy = 0;
  function run() {
    if (busy) return;
    busy = 1;
    attempt(() => done());
    busy = 0;
  }
  function hook() {
    const view = document.getElementById('view');
    if (!view) return setTimeout(hook, 300);
    new MutationObserver(run).observe(view, { childList: true });
    run();
  }
  hook();
})();
window.islandTipsScript =
  "/* island: one tip at a time */(function(){\nfunction one(h){if(h.dataset.tipped)return;h.dataset.tipped=1;const g=h.querySelector('.ihg');if(!g)return;const tips=[...g.children];if(tips.length<2)return;h.classList.add('one-tip');\n let k=0;const dots=document.createElement('div');dots.className='tip-dots';dots.innerHTML=tips.map(()=>'<i><\/i>').join('');g.after(dots);\n const p=h.querySelector('p');const show=()=>{tips.forEach((t,i)=>t.classList.toggle('on',i===k));[...dots.children].forEach((d,i)=>d.classList.toggle('on',i===k));if(p)p.innerHTML=k<tips.length-1?'Tap for the next tip \u00b7 press <b class=\"ia\">A<\/b> to play':'Tap or press <b class=\"ia\">A<\/b> to play'};show();\n let tm=setInterval(()=>{if(!h.isConnected)return clearInterval(tm);if(k<tips.length-1){k++;show()}},5000);\n h.addEventListener('click',e=>{if(k<tips.length-1){e.stopImmediatePropagation();e.preventDefault();k++;show();clearInterval(tm);tm=setInterval(()=>{if(!h.isConnected)return clearInterval(tm);if(k<tips.length-1){k++;show()}},5000)}},true)}\nnew MutationObserver(()=>{const h=document.querySelector('.ihelp');if(h)one(h)}).observe(document.documentElement,{childList:true,subtree:true});\n})();\n\n/* island: the 7 top buttons fold into one Menu button (clock + tokens stay) */\n(function(){\nfunction mk(){const m=document.querySelector('.menu');if(!m||document.querySelector('.island-menu-button'))return;const b=document.createElement('button');b.className='island-menu-button';b.setAttribute('aria-label','Menu');b.setAttribute('aria-expanded','false');\n b.innerHTML='<i><\/i><i><\/i><i><\/i><span>Menu<\/span>';m.parentNode.insertBefore(b,m);\n const set=o=>{document.documentElement.classList.toggle('island-menu-open',o);b.setAttribute('aria-expanded',o?'true':'false')};\n b.addEventListener('click',e=>{e.stopPropagation();set(!document.documentElement.classList.contains('island-menu-open'))});\n m.addEventListener('click',()=>set(false));\n document.addEventListener('pointerdown',e=>{if(!e.target.closest('.menu,.island-menu-button'))set(false)},true)}\nnew MutationObserver(mk).observe(document.documentElement,{childList:true,subtree:true});mk();\n})();\n\n/* island: the tip bubble fades away 4 s after its last tip (or 14 s in all) */\n(function(){let t0=0,done=0;setInterval(()=>{const h=document.querySelector('.ihelp.one-tip');if(!h){t0=0;done=0;return}if(!t0)t0=Date.now();const d=h.querySelectorAll('.tip-dots i'),last=d.length&&d[d.length-1].classList.contains('on');if(last&&!done)done=Date.now();if(!h.classList.contains('tip-gone')&&((done&&Date.now()-done>4000)||Date.now()-t0>14000))h.classList.add('tip-gone')},500)})();\n";
