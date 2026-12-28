const $ = selector => document.querySelector(selector);
const main = $('main');
const dialog = $('dialog');
const modes = {map: ['Map','地图'], subjects: ['Subjects','题材'], years: ['Years','年份']};
const years = [...new Set(works.map(p => p.year))].sort((a,b) => b-a);
const groups = {
  subjects: Object.entries(subjects).map(([key, name]) => ({
    key, name, photos: works.filter(p => p.tags.includes(key))
      .sort((a,b) => a.tags.indexOf(key) - b.tags.indexOf(key))
  })),
  map: Object.entries(countries).map(([key, name]) => ({
    key, name, photos: works.filter(p => p.country === key)
      .sort((a,b) => a.region.localeCompare(b.region))
  })),
  years: years.map(year => ({
    key: String(year), name: [year,year], photos: works.filter(p => p.year === year)
  }))
};
let language = navigator.language.startsWith('zh') ? 'zh' : 'en';
try {
  const saved = localStorage.getItem('hao-language');
  if (['en','zh'].includes(saved)) language = saved;
} catch {}
const t = pair => pair[language === 'en' ? 0 : 1];
const label = (en, zh) => t([en, zh]);
const number = n => String(n).padStart(2, '0');
const count = n => label(n + ' photographs', n + ' 张作品');
const place = p => t(regions[p.region].slice(1)) || t(countries[p.country]);
const url = (p, size) => 'images/' + p.id + '-' + size + '.webp';
const arrow = '<svg viewBox="0 0 28 20" aria-hidden="true"><path d="M1 10h25M18 2l8 8-8 8"/></svg>';
const pager = '<button data-step="-1">' + arrow + '</button><span></span><button data-step="1">' + arrow + '</button>';
let mode, group, index;

function worldMap(interactive) {
  const shapes = Object.entries(outlines).map(([code,d]) => {
    const path = '<path d="' + d + '"/>';
    if (!countries[code]) return path;
    if (!interactive) return '<g data-country="' + code + '">' + path + '</g>';
    return '<a href="#map/' + code + '" data-country="' + code + '" aria-label="' +
      t(countries[code]) + '"><title>' + t(countries[code]) + '</title>' + path + '</a>';
  });
  return '<svg class="world" viewBox="0 0 1200 540" ' +
    (interactive ? 'aria-label="' + label('World map','世界地图') + '"' : 'aria-hidden="true"') +
    '>' + shapes.join('') + '</svg>';
}

function showIndex() {
  const heading = label('World map','世界地图');
  if (mode === 'map') {
    main.innerHTML = `<section class="atlas">
      <div>${worldMap(true)}</div>
      <div><h1>${heading}</h1>
        ${groups.map.map(g => `<a class="country" data-country="${g.key}" href="#map/${g.key}">
          ${t(g.name)}<small>${number(g.photos.length)}</small>${arrow}</a>`).join('')}
      </div></section>`;
    main.querySelectorAll('[data-country]').forEach(link => {
      const highlight = on => main.querySelectorAll('[data-country="' + link.dataset.country + '"]')
        .forEach(item => item.classList.toggle('hot',on));
      link.onpointerenter = link.onfocus = () => highlight(true);
      link.onpointerleave = link.onblur = () => highlight(false);
    });
    return;
  }
  main.innerHTML = `<h1>${t(modes[mode])}</h1><div class="shelves">${groups[mode].map(g => {
    const cover = g.photos[0];
    return `<a href="#${mode}/${g.key}"><img src="${url(cover,800)}" alt="">
      <div>${t(g.name)}<small>${count(g.photos.length)}</small></div></a>`;
  }).join('')}</div>`;
}

function showBook() {
  const all = groups[mode];
  const next = all[(all.findIndex(g => g.key === group.key) + 1) % all.length];
  const areas = mode === 'map' ? [...new Set(groups.map.find(g => g.key === group.key).photos.map(p => p.region))] : [];
  main.innerHTML = `<article class="book" data-key="${group.key}">
    <button class="print"><img alt="" draggable="false"></button>
    <div class="margin">
      <button class="locator" aria-expanded="false">
        <span></span>${worldMap(false)}
      </button>
      <div class="caption">
        <h1>${t(group.name)}</h1>
        ${areas.length > 1 ? `<select aria-label="${label('Region','地区')}">
          <option value="">${label('All regions','所有地区')}</option>
          ${areas.map(key => `<option value="${key}">${t(regions[key].slice(1)) || label('Other','其他')}</option>`).join('')}
        </select>` : ''}
        <div aria-live="polite" aria-atomic="true"><a class="where"></a><p></p></div>
        <div class="paging">${pager}</div>
      </div>
    </div>
    <div class="strip">${group.photos.map((p,i) =>
      `<button data-index="${i}" aria-label="${i+1}. ${t(p.note)}"><img loading="lazy" src="${url(p,800)}" alt=""></button>`
    ).join('')}</div>
    <a class="next" href="#${mode}/${next.key}">${label('Next','下一组')}<strong>${t(next.name)}</strong>${arrow}</a>
  </article>`;
  const locator = $('.locator');
  const area = $('.caption select');
  if (area) {
    area.value = group.area || '';
    area.onchange = () => { location.hash = 'map/' + group.key + (area.value ? '/region/' + area.value : ''); };
  }
  $('.print img').onload = function() {
    this.parentNode.classList.toggle('portrait', this.naturalHeight > this.naturalWidth);
  };
  locator.onclick = () => locator.setAttribute('aria-expanded', String(locator.getAttribute('aria-expanded') !== 'true'));
  $('.print').onclick = () => {
    dialog.setAttribute('aria-label',t(group.name));
    dialog.showModal();
    updateDialog();
  };
  showPhoto();
}

function updateDialog() {
  const p = group.photos[index];
  $('dialog img').src = url(p,1600);
  $('dialog img').alt = t(p.note);
  $('.bar > span').textContent = place(p) + ' · ' + p.year;
}

function showPhoto() {
  const p = group.photos[index];
  const img = $('.print img');
  img.sizes = '(max-width: 800px) 95vw, 65vw';
  img.srcset = url(p,800) + ' 800w, ' + url(p,1600) + ' 1600w';
  img.src = url(p,1600);
  img.alt = t(p.note);
  $('.print').setAttribute('aria-label',label('Enlarge photograph','放大照片') + ' · ' + t(p.note));
  $('.where').href = mode === 'map' ? '#map' : '#map/' + p.country + '/' + p.id;
  $('.where').textContent = place(p) + ' · ' + p.year;
  $('.caption p').textContent = t(p.note);
  $('.locator span').textContent = t(countries[p.country]);
  const locator = $('.locator');
  locator.setAttribute('aria-label',label('Location map','地点地图') + ' · ' + t(countries[p.country]));
  locator.querySelectorAll('g').forEach(g => g.classList.toggle('lit', g.dataset.country === p.country));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    locator.querySelector('.lit').animate([{opacity:0.25},{opacity:1}], {duration:540});
  }
  document.querySelectorAll('.paging').forEach(nav => {
    nav.hidden = group.photos.length === 1;
    nav.firstElementChild.setAttribute('aria-label',label('Previous photograph','上一张'));
    nav.lastElementChild.setAttribute('aria-label',label('Next photograph','下一张'));
    nav.querySelector('span').textContent = number(index+1) + ' / ' + number(group.photos.length);
  });
  const strip = $('.strip');
  const active = strip.children[index];
  strip.querySelector('[aria-current]')?.removeAttribute('aria-current');
  active.setAttribute('aria-current','true');
  strip.scrollLeft = active.offsetLeft - (strip.clientWidth - active.offsetWidth)/2;
  if (dialog.open) updateDialog();
}

function jump(i) {
  if (!group) return;
  index = (i + group.photos.length) % group.photos.length;
  const region = group.area ? '/region/' + group.area : '';
  history.replaceState(null,'','#' + mode + '/' + group.key + region + '/' + group.photos[index].id);
  showPhoto();
}

function render() {
  const [view,key,part,area,frame] = (location.hash.slice(1) || 'subjects/water').split('/');
  mode = Object.hasOwn(modes, view) ? view : 'subjects';
  group = groups[mode].find(g => g.key === key);
  const inRegion = mode === 'map' && group && part === 'region';
  if (inRegion) {
    const photos = group.photos.filter(p => p.region === area);
    if (photos.length) group = {...group, area, photos};
  }
  const id = inRegion ? frame : part;
  index = group ? Math.max(0, group.photos.findIndex(p => p.id === id)) : 0;
  document.documentElement.lang = language;
  document.title = t(group?.name || modes[mode]) + ' | ' + label('Between Frames','取景之间') + ' | Hao Chen';
  $('.brand').textContent = label('Between Frames','取景之间');
  $('.home').setAttribute('aria-label',label('Back to Hao Chen','返回 Hao Chen 主页'));
  $('nav').innerHTML = Object.entries(modes).map(([k,v]) =>
    `<a href="#${k}" ${mode === k ? 'aria-current="page"' : ''}>${t(v)}</a>`).join('');
  $('#language').textContent = label('中文','EN');
  $('.close').setAttribute('aria-label',label('Close','关闭'));
  if (group) showBook();
  else showIndex();
}

$('dialog .paging').innerHTML = pager;
$('.close').onclick = () => dialog.close();
$('#language').onclick = () => {
  language = label('zh','en');
  try { localStorage.setItem('hao-language', language); } catch {}
  render();
};
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button?.matches('.locator')) $('.locator')?.setAttribute('aria-expanded','false');
  if (button?.hasAttribute('data-index')) jump(Number(button.dataset.index));
  if (button?.dataset.step) jump(index + Number(button.dataset.step));
});
document.addEventListener('keydown', event => {
  if (!group || event.target.matches("select") || event.metaKey || event.altKey || event.ctrlKey) return;
  if (event.key === 'Escape') $('.locator').setAttribute('aria-expanded','false');
  if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  jump(index + (event.key === 'ArrowRight' ? 1 : -1));
  if (event.target.closest('.strip')) $('.strip [aria-current]').focus({preventScroll:true});
});
let touch;
document.addEventListener('touchstart', e => {
  touch = e.touches.length === 1 && e.target.closest('.print, dialog img') ? e.touches[0] : null;
}, {passive:true});
document.addEventListener('touchend', e => {
  if (!touch) return;
  const x = e.changedTouches[0].clientX - touch.clientX;
  const y = e.changedTouches[0].clientY - touch.clientY;
  if (Math.abs(x) > Math.max(45, Math.abs(y)*1.5)) jump(index + (x < 0 ? 1 : -1));
  touch = null;
});
window.addEventListener('hashchange', () => {
  dialog.close();
  render();
  window.scrollTo(0,0);
  main.focus({preventScroll:true});
});
render();
