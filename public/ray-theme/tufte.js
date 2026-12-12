/* Ray Tufte Academic — progressive enhancement, no runtime dependency. */
(() => {
  'use strict';
  const root = document.documentElement;
  root.setAttribute('data-tufte-blog','');
  const key='ray-logic-theme-v2-blog';
  let saved; try { saved=localStorage.getItem(key); } catch (_) {}
  root.dataset.tufteTheme=saved==='dark'?'dark':'light';
  const zh=root.lang.toLowerCase().startsWith('zh');
  const tr=(en,cn)=>zh?cn:en;
  const make=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el;};
  const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ready(){
    if(document.querySelector('.tf-toggle'))return;
    const host=document.querySelector('.site-header .nav-links');
    if(host){
      const toggle=make('button','tf-toggle');toggle.type='button';host.append(toggle);
      function sync(){const dark=root.dataset.tufteTheme==='dark';toggle.textContent=dark?'☀':'☾';toggle.title=tr(dark?'Switch to light mode':'Switch to dark mode',dark?'切换到亮色模式':'切换到暗色模式');toggle.setAttribute('aria-label',toggle.title);}
      toggle.addEventListener('click',()=>{root.dataset.tufteTheme=root.dataset.tufteTheme==='dark'?'light':'dark';try{localStorage.setItem(key,root.dataset.tufteTheme);}catch(_){}sync();});sync();
      addEventListener('storage',e=>{if(e.key===key&&['light','dark'].includes(e.newValue)){root.dataset.tufteTheme=e.newValue;sync();}});
    }
    const list=document.querySelector('.blog-index .post-list');
    if(list){
      const rows=[...list.children].filter(x=>x.matches('li'));
      const controls=make('div','tf-index-tools');controls.setAttribute('role','search');
      const input=make('input');input.type='search';input.placeholder=tr('Search titles, summaries or tags…','搜索标题、摘要或标签……');input.setAttribute('aria-label',input.placeholder);
      const select=make('select');select.setAttribute('aria-label',tr('Filter by tag','按标签筛选'));select.append(new Option(tr('All subjects','全部主题'),''));
      const tags=el=>[...el.querySelectorAll('.tag')].map(t=>t.textContent.trim());
      [...new Set(rows.flatMap(tags))].filter(Boolean).sort((a,b)=>a.localeCompare(b,zh?'zh':'en')).forEach(t=>select.append(new Option(t,t)));
      const output=make('output');output.setAttribute('aria-live','polite');controls.append(input,select,output);list.before(controls);
      function filter(){const q=input.value.trim().toLocaleLowerCase();let n=0;rows.forEach(row=>{row.hidden=!(row.textContent.toLocaleLowerCase().includes(q)&&(!select.value||tags(row).includes(select.value)));if(!row.hidden)n++;});output.textContent=tr(`${n} of ${rows.length} articles`,`${n} / ${rows.length} 篇文章`);}
      input.addEventListener('input',filter);select.addEventListener('change',filter);filter();
    }
    const article=document.querySelector('.blog-post'), prose=article?.querySelector('.article-content');
    let headings=[],tocLinks=[];
    if(prose){
      headings=[...prose.querySelectorAll(':scope > h2,:scope > h3,:scope > h4,:scope > section > h2,:scope > section > h3,:scope > section > h4')];
      if(headings.length>=2){
        const details=make('details','tf-toc');details.open=matchMedia('(min-width:1121px)').matches;
        details.append(make('summary','',tr('Contents','文章目录')));const ol=make('ol');details.append(ol);
        headings.forEach((h,i)=>{if(!h.id){let id='tf-section-'+(i+1);while(document.getElementById(id))id+='x';h.id=id;}const li=make('li');li.dataset.level=h.tagName.slice(1);const a=make('a','',h.textContent.trim());a.href='#'+encodeURIComponent(h.id);li.append(a);ol.append(li);tocLinks.push(a);});prose.before(details);
      }
      const text=prose.textContent||'';const han=(text.match(/\p{Script=Han}/gu)||[]).length;const words=(text.replace(/\p{Script=Han}/gu,' ').match(/\S+/g)||[]).length;const mins=Math.max(1,Math.ceil(han/350+words/220));
      const header=article.querySelector('.article-header');if(header)header.append(make('p','tf-reading-meta',tr(`Approx. ${mins} min read`,`预计阅读 ${mins} 分钟`)));
    }
    const progress=make('div','tf-progress');progress.setAttribute('aria-hidden','true');document.body.append(progress);
    const back=make('button','tf-backtop','↑');back.type='button';back.hidden=true;back.title=tr('Back to top','返回顶部');back.setAttribute('aria-label',back.title);document.body.append(back);back.addEventListener('click',()=>scrollTo({top:0,behavior:reduce()?'auto':'smooth'}));
    let scheduled=false;function update(){scheduled=false;const max=document.documentElement.scrollHeight-innerHeight;progress.style.transform=`scaleX(${max>0?Math.max(0,Math.min(1,scrollY/max)):0})`;back.hidden=scrollY<500;
      let active=0;const offset=(document.querySelector('.site-header')?.getBoundingClientRect().height||0)+110;headings.forEach((h,i)=>{if(h.getBoundingClientRect().top<=offset)active=i;});tocLinks.forEach((a,i)=>{if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
    function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update);}}addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);schedule();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();
