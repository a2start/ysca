const fs = require('fs');

let html = fs.readFileSync('manager/updates.html', 'utf8');

const coachJsLogic = `
let coachesList = [];

async function loadCoaches(){
 $('coaches-count').textContent = 'Loading coaches…';
 try {
  const r = await call('/coaches');
  coachesList = r.coaches || [];
  renderCoaches();
 } catch(e) {
  $('coaches-count').textContent = 'Failed to load coaches: ' + e.message;
 }
}

function renderCoaches(){
 const list = $('coaches-list');
 list.replaceChildren();
 $('coaches-count').textContent = coachesList.length + ' coach' + (coachesList.length === 1 ? '' : 'es') + ' configured';
 if(!coachesList.length){
  list.append(node('div', 'No coaches found. Click "+ Add Coach" to create the first profile.', 'empty'));
  return;
 }

 coachesList.forEach(c => {
  const row = node('div', undefined, 'recent-row');
  row.style.alignItems = 'center';
  row.style.padding = '14px 16px';
  row.style.background = '#ffffff';
  row.style.border = '1px solid #e2e8f0';
  row.style.borderRadius = '10px';

  const avatar = node('img', undefined);
  avatar.src = c.image || 'assets/images/kps.jpg';
  avatar.alt = c.name;
  avatar.style.width = '48px';
  avatar.style.height = '48px';
  avatar.style.borderRadius = '50%';
  avatar.style.objectFit = 'cover';
  avatar.style.marginRight = '14px';
  avatar.style.flexShrink = '0';
  avatar.style.border = '2px solid #e2e8f0';

  const info = node('div', undefined, 'rowmain');
  info.style.flex = '1';
  
  const titleRow = node('div', undefined);
  titleRow.style.display = 'flex';
  titleRow.style.alignItems = 'center';
  titleRow.style.gap = '8px';
  
  const nameEl = node('strong', c.name);
  nameEl.style.fontSize = '15px';
  titleRow.append(nameEl);

  if (c.badge) {
   const badge = node('span', c.badge, 'pill private');
   badge.style.fontSize = '11px';
   badge.style.padding = '2px 8px';
   titleRow.append(badge);
  }

  const orderBadge = node('span', '#' + (c.sort_order || 1), 'pill');
  orderBadge.style.fontSize = '10px';
  orderBadge.style.padding = '1px 6px';
  orderBadge.style.background = '#f1f5f9';
  orderBadge.style.color = '#475569';
  titleRow.append(orderBadge);

  const roleEl = node('small', c.role);
  roleEl.style.display = 'block';
  roleEl.style.color = '#64748b';
  roleEl.style.marginTop = '2px';

  const bioEl = node('p', c.bio);
  bioEl.style.fontSize = '12.5px';
  bioEl.style.color = '#334155';
  bioEl.style.margin = '4px 0 0 0';
  bioEl.style.lineHeight = '1.4';

  const tagsArray = Array.isArray(c.tags) ? c.tags : [];
  if (tagsArray.length) {
   const tagsRow = node('div', undefined);
   tagsRow.style.display = 'flex';
   tagsRow.style.flexWrap = 'wrap';
   tagsRow.style.gap = '4px';
   tagsRow.style.marginTop = '6px';
   tagsArray.forEach(t => {
    const tPill = node('span', t, 'tiny');
    tPill.style.background = '#eff6ff';
    tPill.style.color = '#1d4ed8';
    tPill.style.borderRadius = '4px';
    tPill.style.padding = '1px 6px';
    tPill.style.fontSize = '11px';
    tagsRow.append(tPill);
   });
   info.append(titleRow, roleEl, bioEl, tagsRow);
  } else {
   info.append(titleRow, roleEl, bioEl);
  }

  const actions = node('div', undefined);
  actions.style.display = 'flex';
  actions.style.gap = '8px';
  actions.style.alignItems = 'center';
  actions.style.marginLeft = '12px';

  const editBtn = node('button', 'Edit', 'btn');
  editBtn.style.padding = '4px 10px';
  editBtn.style.fontSize = '12px';
  editBtn.addEventListener('click', () => openEditCoach(c));

  const delBtn = node('button', 'Delete', 'btn');
  delBtn.style.padding = '4px 10px';
  delBtn.style.fontSize = '12px';
  delBtn.style.color = '#ef4444';
  delBtn.addEventListener('click', () => deleteCoach(c));

  actions.append(editBtn, delBtn);

  row.append(avatar, info, actions);
  list.append(row);
 });
}

function openEditCoach(c){
 $('coach-form-card').classList.remove('hidden');
 $('coach-form-title').textContent = c ? 'Edit Coach: ' + c.name : 'Add New Coach';
 $('coach-id').value = c ? c.id : '';
 $('coach-name').value = c ? c.name : '';
 $('coach-role').value = c ? c.role : '';
 $('coach-badge').value = c ? c.badge || '' : '';
 $('coach-slug').value = c ? c.slug || '' : '';
 $('coach-image').value = c ? c.image || 'assets/images/kps.jpg' : 'assets/images/kps.jpg';
 $('coach-order').value = c ? c.sort_order || 1 : (coachesList.length + 1);
 $('coach-tags').value = c ? (Array.isArray(c.tags) ? c.tags.join(', ') : c.tags || '') : '';
 $('coach-bio').value = c ? c.bio || '' : '';
 status('coach-form-status', '');
 $('coach-name').focus();
}

async function deleteCoach(c){
 if(!confirm('Are you sure you want to remove coach "' + c.name + '"?')) return;
 try {
  await call('/coaches/' + c.id, { method: 'DELETE' });
  await loadCoaches();
 } catch(e) {
  alert('Failed to delete coach: ' + e.message);
 }
}

$('btn-toggle-add-coach')?.addEventListener('click', () => {
 const card = $('coach-form-card');
 if (card.classList.contains('hidden')) {
  openEditCoach(null);
 } else {
  card.classList.add('hidden');
 }
});

$('btn-cancel-coach')?.addEventListener('click', () => {
 $('coach-form-card').classList.add('hidden');
 $('coach-form').reset();
 status('coach-form-status', '');
});

$('refresh-coaches')?.addEventListener('click', () => loadCoaches());

$('coach-form')?.addEventListener('submit', async e => {
 e.preventDefault();
 status('coach-form-status', 'Saving coach profile…');
 $('btn-save-coach').disabled = true;

 const id = $('coach-id').value;
 const payload = {
  name: $('coach-name').value.trim(),
  role: $('coach-role').value.trim(),
  badge: $('coach-badge').value.trim(),
  slug: $('coach-slug').value.trim(),
  image: $('coach-image').value.trim(),
  sort_order: parseInt($('coach-order').value, 10) || 1,
  tags: $('coach-tags').value.split(',').map(t => t.trim()).filter(Boolean),
  bio: $('coach-bio').value.trim()
 };

 try {
  if (id) {
   await call('/coaches/' + id, { method: 'PATCH', body: JSON.stringify(payload) });
   status('coach-form-status', 'Coach updated successfully!');
  } else {
   await call('/coaches', { method: 'POST', body: JSON.stringify(payload) });
   status('coach-form-status', 'Coach added successfully!');
  }
  setTimeout(() => {
   $('coach-form-card').classList.add('hidden');
   $('coach-form').reset();
   status('coach-form-status', '');
  }, 1000);
  await loadCoaches();
 } catch(err) {
  alertErr(err, 'coach-form-status');
 } finally {
  $('btn-save-coach').disabled = false;
 }
});
`;

const marker = "if(location.hostname==='youngstarcricketacademy.com'";
if (!html.includes('async function loadCoaches')) {
  html = html.replace(marker, coachJsLogic + '\r\n' + marker);
}

fs.writeFileSync('manager/updates.html', html, 'utf8');
console.log('Successfully injected loadCoaches into manager/updates.html!');
