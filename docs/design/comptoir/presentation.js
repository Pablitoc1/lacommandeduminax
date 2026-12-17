const d=document.querySelector('dialog')
for(const b of document.querySelectorAll('[data-ouvre]'))b.onclick=()=>{b.classList.remove('sonne');void b.offsetWidth;b.classList.add('sonne');if(d)setTimeout(()=>d.showModal(),320)}
for(const b of document.querySelectorAll('[data-ferme]'))b.onclick=()=>d?.close()
for(const b of document.querySelectorAll('.pastille'))b.onclick=()=>{for(const o of b.parentNode.children)o.setAttribute('aria-pressed',o===b)}
for(const b of document.querySelectorAll('[role=switch]'))b.onclick=()=>b.setAttribute('aria-checked',b.getAttribute('aria-checked')!=='true')
for(const a of document.querySelectorAll('a[href="#"]'))a.onclick=e=>e.preventDefault()
