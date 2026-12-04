import './style.css';

const app = document.querySelector('#app');
const TOKEN_KEY = 'ong_unimar_token';
const USER_KEY = 'ong_unimar_user';
let token = localStorage.getItem(TOKEN_KEY);
let user = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
let donationDraft = [];
let editingDonorId = null;
let currentPage = 'dashboard';

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const formatDate = value => value ? new Date(`${String(value).slice(0, 10)}T12:00:00`).toLocaleDateString('pt-BR') : '—';
const roleName = role => ({ admin: 'Administrador', gerente: 'Gerente', voluntario: 'Voluntário' }[role] || 'Usuário');

async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`/api${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401 && path !== '/auth/login') {
    logout(false);
    throw new Error(data.message || 'Sua sessão expirou. Entre novamente.');
  }
  if (!response.ok) throw new Error(data.message || 'Não foi possível concluir a operação.');
  return data;
}

function toast(message, type = 'success') {
  const old = document.querySelector('.toast');
  if (old) old.remove();
  const node = document.createElement('div');
  node.className = `toast ${type}`;
  node.textContent = message;
  document.body.append(node);
  setTimeout(() => node.remove(), 3500);
}

function renderLogin(message = '') {
  app.innerHTML = `
    <main class="login-screen">
      <section class="login-panel">
        <div class="brand-mark">+</div>
        <p class="eyebrow">PROJETO INTEGRADOR EXTENSIONISTA II</p>
        <h1>Gestão de <span>Doações</span></h1>
        <p class="muted">Organize doadores, itens recebidos e o registro das doações em um só lugar.</p>
        <form id="login-form" class="form-stack">
          <label>E-mail<input name="email" type="email" autocomplete="username" required value="voluntario@exemplo.com"></label>
          <label>Senha<input name="password" type="password" autocomplete="current-password" required value="conectadoa123"></label>
          ${message ? `<p class="form-error">${escapeHtml(message)}</p>` : ''}
          <button class="button primary full" type="submit">Entrar no sistema</button>
        </form>
        <div class="demo-hint"><strong>Acesso para demonstração</strong><br>voluntario@exemplo.com · conectadoa123</div>
        <p class="login-foot">Sistema acadêmico demonstrativo · Unimar</p>
      </section>
      <aside class="login-aside"><div class="aside-content"><span class="aside-kicker">SOLIDARIEDADE EM MOVIMENTO</span><h2>Cada doação conta.<br><em>Cada gesto transforma.</em></h2><p>Uma ferramenta simples para apoiar o trabalho de quem faz a diferença na comunidade.</p><div class="aside-stats"><div><strong>01</strong><span>Cadastre doadores</span></div><div><strong>02</strong><span>Registre itens</span></div><div><strong>03</strong><span>Acompanhe doações</span></div></div></div></aside>
    </main>`;
  document.querySelector('#login-form').addEventListener('submit', login);
}

async function login(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const button = event.currentTarget.querySelector('button');
  button.disabled = true;
  button.textContent = 'Entrando...';
  try {
    const result = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email: form.get('email'), password: form.get('password') }) });
    token = result.token;
    user = result.user;
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    renderShell();
    await navigate('dashboard');
  } catch (error) {
    renderLogin(error.message);
  }
}

function logout(showMessage = true) {
  token = null;
  user = null;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  renderLogin(showMessage ? 'Você saiu do sistema.' : 'Sua sessão terminou. Entre novamente.');
}

function renderShell() {
  app.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar" id="sidebar">
        <div class="sidebar-brand"><div class="brand-mark small">+</div><div><strong>Projeto Social</strong><span>Gestão de doações</span></div></div>
        <div class="side-label">MENU PRINCIPAL</div>
        <nav class="main-nav">
          <button data-page="dashboard" class="nav-link active"><span>▦</span> Visão geral</button>
          <button data-page="donors" class="nav-link"><span>♧</span> Doadores</button>
          <button data-page="donations" class="nav-link"><span>♡</span> Doações</button>
          <button data-page="items" class="nav-link"><span>▤</span> Itens e categorias</button>
        </nav>
        <div class="sidebar-bottom"><div class="side-note"><strong>Um impacto de cada vez</strong><span>Organização que fortalece a solidariedade.</span></div><button id="logout-button" class="nav-link logout-link"><span>↪</span> Sair</button></div>
      </aside>
      <main class="main-area">
        <header class="topbar"><button id="menu-toggle" class="mobile-menu" aria-label="Abrir menu">☰</button><div><span class="top-eyebrow">PAINEL DE CONTROLE</span><strong id="page-title">Visão geral</strong></div><div class="top-user"><div class="avatar">${escapeHtml((user?.name || 'U').slice(0, 1).toUpperCase())}</div><div><strong>${escapeHtml(user?.name || 'Usuário')}</strong><span>${escapeHtml(roleName(user?.role))}</span></div></div></header>
        <section id="page-content" class="page-content"><div class="loading-state">Carregando...</div></section>
      </main>
    </div>`;
  document.querySelectorAll('[data-page]').forEach(button => button.addEventListener('click', () => navigate(button.dataset.page)));
  document.querySelector('#logout-button').addEventListener('click', () => logout());
  document.querySelector('#menu-toggle').addEventListener('click', () => document.querySelector('#sidebar').classList.toggle('open'));
}

function setPageTitle(page) {
  const titles = { dashboard: 'Visão geral', donors: 'Doadores', donations: 'Doações', items: 'Itens e categorias' };
  document.querySelector('#page-title').textContent = titles[page] || 'Painel';
  document.querySelectorAll('[data-page]').forEach(button => button.classList.toggle('active', button.dataset.page === page));
  document.querySelector('#sidebar')?.classList.remove('open');
}

async function navigate(page) {
  currentPage = page;
  setPageTitle(page);
  const content = document.querySelector('#page-content');
  content.innerHTML = '<div class="loading-state">Carregando informações...</div>';
  try {
    if (page === 'dashboard') await renderDashboard(content);
    if (page === 'donors') await renderDonors(content);
    if (page === 'items') await renderItems(content);
    if (page === 'donations') await renderDonations(content);
  } catch (error) {
    content.innerHTML = `<div class="empty-state"><strong>Não foi possível carregar esta área</strong><p>${escapeHtml(error.message)}</p><button class="button secondary" id="retry-button">Tentar novamente</button></div>`;
    document.querySelector('#retry-button')?.addEventListener('click', () => navigate(page));
  }
}

function statCard(label, value, note, symbol) {
  return `<article class="stat-card"><div class="stat-top"><span>${label}</span><b>${symbol}</b></div><strong>${value ?? 0}</strong><small>${note}</small></article>`;
}

async function renderDashboard(target) {
  const { data } = await api('/reports/summary');
  const recent = await api('/donations');
  const rows = recent.data.slice(0, 5);
  target.innerHTML = `
    <div class="welcome-row"><div><p class="eyebrow">BEM-VINDO(A) DE VOLTA</p><h1>Olá, ${escapeHtml((user?.name || '').split(' ')[0])}!</h1><p class="muted">Aqui está um resumo do que está acontecendo no projeto.</p></div><span class="date-chip">${new Date().toLocaleDateString('pt-BR', { dateStyle: 'full' })}</span></div>
    <div class="stats-grid">
      ${statCard('Doadores cadastrados', data.donors.total, `${data.donors.active || 0} ativos`, '♧')}
      ${statCard('Itens disponíveis', data.items.total, 'No catálogo de doações', '▤')}
      ${statCard('Doações registradas', data.donations.total, `${data.donations.registered || 0} aguardando conclusão`, '♡')}
      ${statCard('Itens recebidos', data.total_items, 'Quantidade total registrada', '＋')}
    </div>
    <div class="section-heading"><div><p class="eyebrow">ACOMPANHAMENTO</p><h2>Doações recentes</h2></div><button class="button secondary" data-go="donations">Ver todas</button></div>
    ${rows.length ? donationTable(rows, false) : '<div class="empty-state">Ainda não há doações registradas. Comece cadastrando a primeira.</div>'}
    <div class="quick-actions"><button class="quick-card" data-go="donors"><span>♧</span><strong>Novo doador</strong><small>Cadastre uma pessoa que contribuiu</small></button><button class="quick-card" data-go="donations"><span>♡</span><strong>Registrar doação</strong><small>Registre os itens recebidos</small></button><button class="quick-card" data-go="items"><span>▤</span><strong>Gerenciar itens</strong><small>Organize o catálogo de itens</small></button></div>`;
  target.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => navigate(button.dataset.go)));
}

function donorTable(rows) {
  return `<div class="table-wrap"><table><thead><tr><th>Nome</th><th>CPF</th><th>E-mail</th><th>Telefone</th><th>Status</th><th>Ações</th></tr></thead><tbody>${rows.map(row => `<tr><td><strong>${escapeHtml(row.name)}</strong></td><td>${escapeHtml(row.cpf)}</td><td>${escapeHtml(row.email || '—')}</td><td>${escapeHtml(row.phone || '—')}</td><td><span class="status-pill ${row.is_active ? 'active' : 'inactive'}">${row.is_active ? 'Ativo' : 'Inativo'}</span></td><td class="actions"><button class="text-button" data-edit-donor="${row.id}">Editar</button>${['admin','gerente'].includes(user?.role) ? `<button class="text-button danger" data-toggle-donor="${row.id}" data-active="${row.is_active ? 0 : 1}">${row.is_active ? 'Inativar' : 'Reativar'}</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
}

async function renderDonors(target) {
  const { data: rows } = await api('/donors');
  target.innerHTML = `
    <div class="section-heading page-heading"><div><p class="eyebrow">CADASTRO E CONTROLE</p><h1>Doadores</h1><p class="muted">Gerencie as pessoas que contribuem com o projeto.</p></div><span class="count-chip">${rows.length} registro(s)</span></div>
    <div class="content-grid"><section class="panel form-panel"><div class="panel-heading"><h2 id="donor-form-title">Cadastrar doador</h2><span class="panel-icon">＋</span></div><form id="donor-form" class="form-stack compact"><label>Nome completo<input name="name" required minlength="3" placeholder="Nome do doador"></label><label>CPF<input name="cpf" required inputmode="numeric" maxlength="14" placeholder="000.000.000-00"></label><label>E-mail<input name="email" type="email" placeholder="email@exemplo.com"></label><label>Telefone<input name="phone" placeholder="(14) 99999-9999"></label><div class="form-actions"><button class="button primary" type="submit" id="donor-submit">Salvar doador</button><button class="button ghost" type="button" id="donor-cancel" hidden>Cancelar</button></div></form></section>
    <section class="panel list-panel"><div class="panel-heading"><h2>Lista de doadores</h2><span class="muted small-text">${rows.length} cadastrados</span></div><div class="toolbar"><input id="donor-search" type="search" placeholder="Buscar por nome, CPF ou e-mail"><select id="donor-active"><option value="">Todos os status</option><option value="1">Ativos</option><option value="0">Inativos</option></select></div><div id="donor-table">${rows.length ? donorTable(rows) : '<div class="empty-state">Nenhum doador cadastrado.</div>'}</div></section></div>`;
  const form = document.querySelector('#donor-form');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    try {
      await api(editingDonorId ? `/donors/${editingDonorId}` : '/donors', { method: editingDonorId ? 'PUT' : 'POST', body: JSON.stringify(values) });
      toast(editingDonorId ? 'Doador atualizado.' : 'Doador cadastrado.');
      editingDonorId = null;
      await renderDonors(document.querySelector('#page-content'));
    } catch (error) { toast(error.message, 'error'); }
  });
  document.querySelector('#donor-cancel').addEventListener('click', () => { editingDonorId = null; renderDonors(document.querySelector('#page-content')); });
  document.querySelector('#donor-search').addEventListener('input', filterDonors);
  document.querySelector('#donor-active').addEventListener('change', filterDonors);
  target.querySelectorAll('[data-edit-donor]').forEach(button => button.addEventListener('click', async () => {
    try {
      const { data } = await api(`/donors/${button.dataset.editDonor}`);
      editingDonorId = data.id;
      form.elements.name.value = data.name;
      form.elements.cpf.value = data.cpf;
      form.elements.email.value = data.email || '';
      form.elements.phone.value = data.phone || '';
      document.querySelector('#donor-form-title').textContent = 'Editar doador';
      document.querySelector('#donor-submit').textContent = 'Salvar alterações';
      document.querySelector('#donor-cancel').hidden = false;
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (error) { toast(error.message, 'error'); }
  }));
  target.querySelectorAll('[data-toggle-donor]').forEach(button => button.addEventListener('click', async () => {
    try { await api(`/donors/${button.dataset.toggleDonor}/status`, { method: 'PATCH', body: JSON.stringify({ is_active: button.dataset.active === '1' }) }); toast('Status atualizado.'); await renderDonors(document.querySelector('#page-content')); }
    catch (error) { toast(error.message, 'error'); }
  }));
}

async function filterDonors() {
  const search = document.querySelector('#donor-search').value;
  const active = document.querySelector('#donor-active').value;
  const params = new URLSearchParams({ search, ...(active ? { active } : {}) });
  try {
    const { data } = await api(`/donors?${params}`);
    document.querySelector('#donor-table').innerHTML = data.length ? donorTable(data) : '<div class="empty-state">Nenhum resultado encontrado.</div>';
    document.querySelectorAll('[data-edit-donor]').forEach(button => button.addEventListener('click', async () => {
      try {
        const { data } = await api(`/donors/${button.dataset.editDonor}`);
        editingDonorId = data.id;
        const form = document.querySelector('#donor-form');
        form.elements.name.value = data.name;
        form.elements.cpf.value = data.cpf;
        form.elements.email.value = data.email || '';
        form.elements.phone.value = data.phone || '';
        document.querySelector('#donor-form-title').textContent = 'Editar doador';
        document.querySelector('#donor-submit').textContent = 'Salvar alterações';
        document.querySelector('#donor-cancel').hidden = false;
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (error) { toast(error.message, 'error'); }
    }));
    document.querySelectorAll('[data-toggle-donor]').forEach(button => button.addEventListener('click', async () => {
      try { await api(`/donors/${button.dataset.toggleDonor}/status`, { method: 'PATCH', body: JSON.stringify({ is_active: button.dataset.active === '1' }) }); await filterDonors(); }
      catch (error) { toast(error.message, 'error'); }
    }));
  } catch (error) { toast(error.message, 'error'); }
}

async function renderItems(target) {
  const [itemsResult, categoriesResult] = await Promise.all([api('/items'), api('/categories')]);
  const items = itemsResult.data;
  const categories = categoriesResult.data;
  const canManage = ['admin', 'gerente'].includes(user?.role);
  target.innerHTML = `
    <div class="section-heading page-heading"><div><p class="eyebrow">CATÁLOGO</p><h1>Itens e categorias</h1><p class="muted">Mantenha organizado o que pode ser recebido nas doações.</p></div><span class="count-chip">${items.length} item(ns)</span></div>
    <div class="content-grid"><section class="panel form-panel"><div class="panel-heading"><h2>Novo item</h2><span class="panel-icon">＋</span></div>${canManage ? `<form id="item-form" class="form-stack compact"><label>Nome do item<input name="name" required placeholder="Ex.: Cesta básica"></label><label>Categoria<select name="category_id"><option value="">Sem categoria</option>${categories.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('')}</select></label><label>Unidade<input name="unit" value="unidade" required placeholder="unidade, kg, litro..."></label><button class="button primary" type="submit">Cadastrar item</button></form><div class="sub-divider"></div><h3>Nova categoria</h3><form id="category-form" class="form-stack compact"><label>Nome<input name="name" required placeholder="Nome da categoria"></label><label>Descrição<input name="description" placeholder="Descrição (opcional)"></label><button class="button secondary" type="submit">Adicionar categoria</button></form>` : '<p class="muted">Seu perfil pode consultar o catálogo. Para cadastrar itens ou categorias, solicite acesso de gerente.</p>'}</section>
    <section class="panel list-panel"><div class="panel-heading"><h2>Itens cadastrados</h2><span class="muted small-text">${items.length} disponíveis</span></div>${items.length ? `<div class="item-list">${items.map(item => `<div class="item-row"><div class="item-icon">▤</div><div class="item-info"><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.category_name || 'Sem categoria')} · ${escapeHtml(item.unit)}</span></div><span class="status-pill active">Ativo</span>${canManage ? `<button class="text-button danger" data-toggle-item="${item.id}">Inativar</button>` : ''}</div>`).join('')}</div>` : '<div class="empty-state">Nenhum item cadastrado.</div>'}<div class="sub-divider"></div><div class="panel-heading"><h2>Categorias</h2></div><div class="category-chips">${categories.map(c => `<span>${escapeHtml(c.name)}</span>`).join('') || '<span>Nenhuma categoria</span>'}</div></section></div>`;
  document.querySelector('#item-form')?.addEventListener('submit', async event => {
    event.preventDefault(); const values = Object.fromEntries(new FormData(event.currentTarget));
    try { await api('/items', { method: 'POST', body: JSON.stringify(values) }); toast('Item cadastrado.'); await renderItems(document.querySelector('#page-content')); }
    catch (error) { toast(error.message, 'error'); }
  });
  document.querySelector('#category-form')?.addEventListener('submit', async event => {
    event.preventDefault(); const values = Object.fromEntries(new FormData(event.currentTarget));
    try { await api('/categories', { method: 'POST', body: JSON.stringify(values) }); toast('Categoria cadastrada.'); await renderItems(document.querySelector('#page-content')); }
    catch (error) { toast(error.message, 'error'); }
  });
  target.querySelectorAll('[data-toggle-item]').forEach(button => button.addEventListener('click', async () => {
    try { await api(`/items/${button.dataset.toggleItem}/status`, { method: 'PATCH', body: JSON.stringify({ is_active: false }) }); toast('Item inativado.'); await renderItems(document.querySelector('#page-content')); }
    catch (error) { toast(error.message, 'error'); }
  }));
}

function donationTable(rows, showDetails = true) {
  return `<div class="table-wrap"><table><thead><tr><th>Código</th><th>Doador</th><th>Data</th><th>Itens</th><th>Status</th>${showDetails ? '<th>Ação</th>' : ''}</tr></thead><tbody>${rows.map(row => `<tr><td><strong>#${row.id}</strong></td><td>${escapeHtml(row.donor_name)}</td><td>${formatDate(row.donation_date)}</td><td>${row.total_quantity ?? row.item_count ?? 0}</td><td><span class="status-pill ${row.status === 'concluida' ? 'active' : row.status === 'cancelada' ? 'inactive' : 'pending'}">${row.status === 'concluida' ? 'Concluída' : row.status === 'cancelada' ? 'Cancelada' : 'Registrada'}</span></td>${showDetails ? `<td><button class="text-button" data-donation-details="${row.id}">Detalhes</button></td>` : ''}</tr>`).join('')}</tbody></table></div>`;
}

async function renderDonations(target) {
  const [donorsResult, itemsResult, donationsResult] = await Promise.all([api('/donors?active=1'), api('/items'), api('/donations')]);
  const donors = donorsResult.data;
  const items = itemsResult.data;
  const donations = donationsResult.data;
  donationDraft = [];
  target.innerHTML = `
    <div class="section-heading page-heading"><div><p class="eyebrow">ENTRADAS RECEBIDAS</p><h1>Doações</h1><p class="muted">Registre uma nova doação e acompanhe o histórico.</p></div><span class="count-chip">${donations.length} registro(s)</span></div>
    <div class="content-grid donation-grid"><section class="panel form-panel"><div class="panel-heading"><h2>Registrar doação</h2><span class="panel-icon">＋</span></div><form id="donation-form" class="form-stack compact"><label>Doador<select name="donor_id" required><option value="">Selecione um doador</option>${donors.map(d => `<option value="${d.id}">${escapeHtml(d.name)}</option>`).join('')}</select></label><label>Data da doação<input name="donation_date" type="date" required value="${new Date().toISOString().slice(0,10)}"></label><div class="form-row"><label class="grow">Item<select id="draft-item"><option value="">Selecione um item</option>${items.map(i => `<option value="${i.id}">${escapeHtml(i.name)} (${escapeHtml(i.unit)})</option>`).join('')}</select></label><label class="quantity-field">Qtd.<input id="draft-quantity" type="number" min="0.01" step="0.01" value="1"></label></div><button type="button" class="button secondary" id="add-draft-item">Adicionar item à doação</button><div id="draft-list" class="draft-list"><p class="muted small-text">Nenhum item adicionado.</p></div><label>Observações<textarea name="notes" rows="2" placeholder="Informações adicionais (opcional)"></textarea></label><button class="button primary" type="submit">Salvar doação</button></form></section>
    <section class="panel list-panel"><div class="panel-heading"><h2>Histórico de doações</h2><span class="muted small-text">Mais recentes primeiro</span></div>${donations.length ? donationTable(donations) : '<div class="empty-state">Ainda não há doações registradas.</div>'}</section></div>`;
  document.querySelector('#add-draft-item').addEventListener('click', () => {
    const id = Number(document.querySelector('#draft-item').value);
    const quantity = Number(document.querySelector('#draft-quantity').value);
    const item = items.find(row => row.id === id);
    if (!item || !Number.isFinite(quantity) || quantity <= 0) return toast('Selecione um item e informe uma quantidade válida.', 'error');
    const existing = donationDraft.find(row => row.item_id === id);
    if (existing) existing.quantity += quantity;
    else donationDraft.push({ item_id: id, name: item.name, unit: item.unit, quantity });
    renderDraftList();
  });
  document.querySelector('#donation-form').addEventListener('submit', async event => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (!donationDraft.length) return toast('Adicione pelo menos um item à doação.', 'error');
    try {
      await api('/donations', { method: 'POST', body: JSON.stringify({ ...values, items: donationDraft.map(({ item_id, quantity }) => ({ item_id, quantity })) }) });
      toast('Doação registrada com sucesso.');
      await renderDonations(document.querySelector('#page-content'));
    } catch (error) { toast(error.message, 'error'); }
  });
  target.querySelectorAll('[data-donation-details]').forEach(button => button.addEventListener('click', async () => {
    try {
      const { data } = await api(`/donations/${button.dataset.donationDetails}`);
      const details = data.items.map(i => `${i.name}: ${i.quantity} ${i.unit}`).join('\n');
      window.alert(`Doação #${data.id}\nDoador: ${data.donor_name}\nData: ${formatDate(data.donation_date)}\nStatus: ${data.status}\n\nItens:\n${details}\n\nObservações: ${data.notes || '—'}`);
    } catch (error) { toast(error.message, 'error'); }
  }));
}

function renderDraftList() {
  const target = document.querySelector('#draft-list');
  if (!donationDraft.length) { target.innerHTML = '<p class="muted small-text">Nenhum item adicionado.</p>'; return; }
  target.innerHTML = donationDraft.map((item, index) => `<div class="draft-item"><span><strong>${escapeHtml(item.name)}</strong><small>${item.quantity} ${escapeHtml(item.unit)}</small></span><button type="button" class="remove-draft" data-remove-draft="${index}" aria-label="Remover item">×</button></div>`).join('');
  target.querySelectorAll('[data-remove-draft]').forEach(button => button.addEventListener('click', () => { donationDraft.splice(Number(button.dataset.removeDraft), 1); renderDraftList(); }));
}

async function start() {
  if (!token) return renderLogin();
  try {
    const result = await api('/auth/me');
    user = result.user;
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    renderShell();
    await navigate('dashboard');
  } catch {
    logout(false);
  }
}

start();
