import { cloneElement, useEffect, useId, useMemo, useRef, useState } from 'react';
import { supabase, supabaseConfigured } from './lib/supabase';
import { insertAsset, insertMovement, loadInventory, updateAsset } from './lib/inventoryRepository';

const initialItems = [
  { code: 'PAT-2201', name: 'Bomba Hidráulica #2201', cat: 'Hidráulica', sector: 'Galpão A', prateleira: 'Prateleira 4B', loc: 'Galpão A - Prateleira 4B', status: 'Disponível', employee: '', employeeName: '' },
  { code: 'PAT-0300', name: 'Filtro de Óleo X300', cat: 'Filtros', sector: 'Galpão A', prateleira: 'Prateleira 4B', loc: 'Galpão A - Prateleira 4B', status: 'Disponível', employee: '', employeeName: '' },
  { code: 'PAT-0015', name: 'Válvula Esférica #15', cat: 'Conexões', sector: 'Galpão A', prateleira: 'Prateleira 3B', loc: 'Galpão A - Prateleira 3B', status: 'Disponível', employee: '', employeeName: '' },
  { code: 'PAT-3321', name: 'Torquímetro 1/2"', cat: 'Ferramentas', sector: 'Oficina Central', prateleira: 'Armário 01', loc: 'Oficina Central > Armário 01', status: 'Em Uso', employee: '8820', employeeName: 'Carlos Eduardo' },
  { code: 'PAT-0084', name: 'Bomba Hidráulica de Teste', cat: 'Hidráulica', sector: 'Galpão B', prateleira: 'Prateleira 02', loc: 'Galpão B - Prateleira 02', status: 'Em Manutenção', employee: '', employeeName: 'Manutenção Mecânica' },
  { code: 'PAT-1049', name: 'Esmerilhadeira Angular 7"', cat: 'Ferramentas', sector: 'Oficina Central', prateleira: 'Armário 03', loc: 'Oficina Central > Armário 03', status: 'Disponível', employee: '', employeeName: '' }
];

const initialMovements = [
  { date: '27/10/2026 - 15:42', code: 'PAT-3321', item: 'Torquímetro 1/2"', type: 'Retirada', location: 'Oficina Central > Armário 01', employee: 'Carlos Eduardo', obs: '' },
  { date: '27/10/2026 - 14:10', code: 'PAT-0084', item: 'Bomba Hidráulica de Teste', type: 'Enviado p/ Manutenção', location: 'Galpão B - Prateleira 02', employee: 'Manutenção Mecânica', obs: 'Revisão preventiva' },
  { date: '27/10/2026 - 11:30', code: 'PAT-1049', item: 'Esmerilhadeira Angular 7"', type: 'Devolução', location: 'Oficina Central > Armário 03', employee: 'Marcos Vinícius', obs: 'Entregue em perfeito estado' }
];

const accounts = {
  gerente: { pass: 'localize2026', name: 'Carlos Supervisor', matricula: '8801', role: 'gerente', roleLabel: 'Gerente' },
  almoxarife: { pass: 'localize2026', name: 'Yuri Honorato', matricula: '8822', role: 'almoxarife', roleLabel: 'Almoxarife' },
  funcionario: { pass: 'localize2026', name: 'Filipe Rodrigues', matricula: '8825', role: 'funcionario', roleLabel: 'Funcionário' },
  admin: { pass: 'localize2026', name: 'Administrador Localize', matricula: '8800', role: 'gerente', roleLabel: 'Gerente' },
  yuri: { pass: '1234', name: 'Yuri Honorato', matricula: '8822', role: 'gerente', roleLabel: 'Gerente' },
  filipe: { pass: '1234', name: 'Filipe Rodrigues', matricula: '8825', role: 'almoxarife', roleLabel: 'Almoxarife' },
  davi: { pass: '1234', name: 'Davi Locatel', matricula: '8821', role: 'funcionario', roleLabel: 'Funcionário' },
  anne: { pass: '1234', name: 'Anne Beatriz', matricula: '8823', role: 'funcionario', roleLabel: 'Funcionário' },
  wemilly: { pass: '1234', name: 'Wemilly Vitoria', matricula: '8824', role: 'funcionario', roleLabel: 'Funcionário' },
  bruna: { pass: '1234', name: 'Bruna Weerds', matricula: '8826', role: 'funcionario', roleLabel: 'Funcionário' }
};

const pages = [
  ['dashboard', 'Início'],
  ['search', 'Pesquisar'],
  ['register', 'Cadastrar'],
  ['scanner', 'Leitura de Código'],
  ['history', 'Histórico'],
  ['about', 'Sobre'],
  ['help', 'Ajuda']
];

const categories = ['Ferramentas', 'Hidráulica', 'Filtros', 'Conexões', 'Elétrica', 'EPIs', 'Outros'];
const warehouses = ['Galpão A', 'Galpão B', 'Oficina Central'];
const publicAsset = name => `${import.meta.env.BASE_URL}${name}`;
const warehouseImage = publicAsset('vale.webp');
const yuriImage = publicAsset('imgyuri.jpg');
const filipeImage = publicAsset('imgfilipe.jpg');
const logoImage = publicAsset('Logo localize.jpg');
// Migrate values saved by earlier versions to keep browser data intact.
const legacyStorageNamespace = String.fromCharCode(0x76, 0x61, 0x6c, 0x65);

function readStorageValue(storage, key, legacySuffix) {
  const value = storage.getItem(key);
  if (value !== null) return value;

  const legacyKey = `${legacyStorageNamespace}${legacySuffix}`;
  const legacyValue = storage.getItem(legacyKey);
  if (legacyValue === null) return null;

  storage.setItem(key, legacyValue);
  storage.removeItem(legacyKey);
  return legacyValue;
}

function readStored(key, fallback, legacySuffix) {
  try {
    const value = readStorageValue(localStorage, key, legacySuffix);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error(`Não foi possível carregar ${key} do armazenamento local.`, error);
    return fallback;
  }
}

function readUser() {
  try {
    const localUser = readStorageValue(localStorage, 'localizeUser', 'LocalizaUser');
    const sessionUser = readStorageValue(sessionStorage, 'localizeUser', 'LocalizaUser');
    const raw = localUser || sessionUser;
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error('Não foi possível carregar a sessão salva.', error);
    return null;
  }
}

function formatDate() {
  return new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

function App() {
  const [user, setUser] = useState(readUser);
  const [items, setItems] = useState(() => readStored('localize_items', initialItems, '_items'));
  const [movements, setMovements] = useState(() => readStored('localize_moves', initialMovements, '_moves'));
  const [route, setRoute] = useState(() => window.location.hash.slice(2) || 'dashboard');
  const [accessDenied, setAccessDenied] = useState(false);
  const [connectionError, setConnectionError] = useState('');

  useEffect(() => {
    if (!supabaseConfigured) return;

    let active = true;
    loadInventory()
      .then(({ assets, movements: remoteMovements }) => {
        if (!active) return;
        setItems(assets);
        setMovements(remoteMovements);
      })
      .catch(error => {
        console.error('Não foi possível carregar os dados do Supabase.', error);
        if (active) setConnectionError('Não foi possível conectar ao Supabase. Os dados locais continuarão disponíveis.');
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!supabaseConfigured) return undefined;

    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) return;
      supabase
        .from('profiles')
        .select('username, name, matricula, role, role_label')
        .eq('id', data.session.user.id)
        .single()
        .then(({ data: profile, error }) => {
          if (error || !profile) return;
          setUser({
            username: profile.username,
            name: profile.name,
            matricula: profile.matricula,
            role: profile.role,
            roleLabel: profile.role_label,
            loggedAt: data.session.user.last_sign_in_at
          });
        });
    });
  }, []);

  useEffect(() => {
    const onHashChange = () => setRoute(window.location.hash.slice(2) || 'dashboard');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => localStorage.setItem('localize_items', JSON.stringify(items)), [items]);
  useEffect(() => localStorage.setItem('localize_moves', JSON.stringify(movements)), [movements]);

  const page = route.split('?')[0];

  function navigate(next, query = '') {
    window.location.hash = `/${next}${query}`;
  }

  function addMovement(item, type, employee, obs = '') {
    const movement = {
      date: formatDate(),
      code: item.code,
      item: item.name,
      type,
      location: item.loc,
      employee,
      obs
    };
    setMovements(current => [movement, ...current]);
    if (supabaseConfigured) {
      insertMovement(movement).catch(error => {
        console.error('Não foi possível salvar a movimentação no Supabase.', error);
        setConnectionError('A movimentação foi aplicada localmente, mas não pôde ser enviada ao Supabase.');
      });
    }
  }

  function updateItem(code, status, employeeName = '', employee = '') {
    const item = items.find(entry => entry.code === code);
    if (!item) return;
    setItems(current => current.map(entry => entry.code === code
      ? { ...entry, status, employeeName, employee }
      : entry));
    if (supabaseConfigured) {
      updateAsset(code, status, employeeName, employee).catch(error => {
        console.error('Não foi possível atualizar o ativo no Supabase.', error);
        setConnectionError('A alteração foi aplicada localmente, mas não pôde ser enviada ao Supabase.');
      });
    }
    return item;
  }

  function signOut() {
    localStorage.removeItem('localizeUser');
    sessionStorage.removeItem('localizeUser');
    if (supabaseConfigured) supabase.auth.signOut();
    setUser(null);
    navigate('login');
  }

  useEffect(() => {
    if (page !== 'login' && !user) navigate('login');
    if (page === 'login' && user) navigate('dashboard');
    if (page === 'register' && user?.role === 'funcionario') {
      setAccessDenied(true);
      navigate('dashboard');
    }
  }, [page, user]);

  if (!user || page === 'login') {
    return <Login onLogin={nextUser => {
      setUser(nextUser);
      navigate('dashboard');
    }} />;
  }

  const requestedPage = pages.some(([key]) => key === page) ? page : 'dashboard';
  const activePage = user.role === 'funcionario' && requestedPage === 'register' ? 'dashboard' : requestedPage;
  const pageTitle = pages.find(([key]) => key === activePage)?.[1] || 'Início';

  return (
    <div className="app-shell">
      <header>
        <div className="header-container">
          <a className="logo-area" href="#/dashboard" aria-label="Localize - Início"><h1>Localize</h1></a>
          <input type="checkbox" id="menu-toggle" aria-label="Abrir menu de navegação" />
          <label htmlFor="menu-toggle" className="menu-icon" aria-label="Abrir ou fechar menu">
            <span /><span /><span />
          </label>
          <nav aria-label="Navegação Principal">
            <ul>
              {pages.filter(([key]) => key !== 'register' || user.role !== 'funcionario').map(([key, label]) => (
                <li key={key}><a href={`#/${key}`} className={activePage === key ? 'active' : ''} aria-current={activePage === key ? 'page' : undefined}>{label}</a></li>
              ))}
              <li className="profile-item"><span className={`profile-badge ${user.role}`}>{user.name.split(' ')[0]} · {user.roleLabel}</span></li>
              <li><button className="nav-logout" onClick={signOut}>Sair</button></li>
            </ul>
          </nav>
        </div>
      </header>
      <main>
        {connectionError && <div className="feedback error" role="alert">{connectionError}</div>}
        {accessDenied && <div className="feedback error" role="alert">Acesso restrito: apenas perfis de Almoxarife ou Gerente podem cadastrar novos ativos no inventário.</div>}
        <h1 className="sr-only">{pageTitle}</h1>
        {activePage === 'dashboard' && <InventoryPage items={items} onSearch={navigate} dashboard onOpenSearch={() => navigate('search')} />}
        {activePage === 'search' && <InventoryPage items={items} onSearch={navigate} />}
        {activePage === 'register' && <RegisterPage items={items} user={user} onRegister={(item) => {
          setItems(current => [item, ...current]);
          if (supabaseConfigured) {
            insertAsset(item).catch(error => {
              console.error('Não foi possível cadastrar o ativo no Supabase.', error);
              setConnectionError('O ativo foi aplicado localmente, mas não pôde ser enviado ao Supabase.');
            });
          }
          addMovement(item, 'Cadastro Inicial', `${user.name} (${user.roleLabel})`, 'Novo item adicionado ao sistema');
        }} />}
        {activePage === 'scanner' && <ScannerPage
          items={items}
          user={user}
          onAction={(item, action, employee, note) => {
            updateItem(item.code, action === 'return' && note.toLowerCase().includes('danific') ? 'Em Manutenção' : (action === 'withdraw' ? 'Em Uso' : 'Disponível'), action === 'withdraw' ? employee : '', action === 'withdraw' ? employee : '');
            addMovement(item, action === 'withdraw' ? 'Retirada' : 'Devolução', employee, note);
          }}
          onRegisterCode={code => navigate('register', `?code=${encodeURIComponent(code)}`)}
        />}
        {activePage === 'history' && <HistoryPage movements={movements} user={user} onReturn={(move, damaged) => {
          const item = items.find(entry => entry.code === move.code || entry.name === move.item);
          if (item) updateItem(item.code, damaged ? 'Em Manutenção' : 'Disponível');
          addMovement({ code: move.code, name: move.item, loc: move.location }, 'Devolução', move.employee, damaged ? 'Danificado / Manutenção' : 'Perfeito estado');
        }} />}
        {activePage === 'about' && <AboutPage />}
        {activePage === 'help' && <HelpPage />}
      </main>
      <footer><p>Localize - 2026</p></footer>
    </div>
  );
}

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function submit(event) {
    event.preventDefault();
    const key = username.trim().toLowerCase();
    if (!key || !password) {
      setFeedback({ type: 'error', text: 'Por favor, preencha o nome de usuário e a senha.' });
      return;
    }

    if (supabaseConfigured) {
      const email = key.includes('@') ? key : `${key}@localize.app`;
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (!error && data.user) {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('username, name, matricula, role, role_label')
          .eq('id', data.user.id)
          .single();

        if (!profileError && profile) {
          const session = {
            username: profile.username,
            name: profile.name,
            matricula: profile.matricula,
            role: profile.role,
            roleLabel: profile.role_label,
            loggedAt: data.user.last_sign_in_at
          };
          const storage = remember ? localStorage : sessionStorage;
          storage.setItem('localizeUser', JSON.stringify(session));
          onLogin(session);
          return;
        }
      }
    }

    const account = accounts[key];
    if (!account || account.pass !== password) {
      setFeedback({ type: 'error', text: 'Nome de usuário ou senha inválidos. Verifique os dados e tente novamente.' });
      setPassword('');
      return;
    }
    const session = {
      username: key,
      name: account.name,
      matricula: account.matricula,
      role: account.role,
      roleLabel: account.roleLabel,
      loggedAt: new Date().toISOString()
    };
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem('localizeUser', JSON.stringify(session));
    onLogin(session);
  }

  function fillProfile(name) {
    setUsername(name);
    setPassword('localize2026');
    setFeedback(null);
  }

  return (
    <div className="login-page">
      <div className="login-top-bar"><span>LOCALIZE</span><span className="login-status-pill"><i />Sistema Operacional</span></div>
      <main className="login-wrapper">
        <section className="login-card">
          <div className="login-brand">
            <img src={logoImage} alt="Localize" />
            <h1>Acesso ao Inventário</h1>
            <p>Informe seu usuário e senha conforme seu perfil operacional.</p>
          </div>
          {feedback && <div className={`login-feedback ${feedback.type}`} role="alert">{feedback.text}</div>}
          <form className="login-form" onSubmit={submit}>
            <div className="form-group"><label htmlFor="username">Nome de Usuário</label><input id="username" value={username} onChange={event => setUsername(event.target.value)} placeholder="Digite seu usuário" autoComplete="username" required /></div>
            <div className="form-group"><label htmlFor="password">Senha</label><div className="input-wrapper"><input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={event => setPassword(event.target.value)} placeholder="Digite sua senha" autoComplete="current-password" required /><button type="button" className="toggle-password" onClick={() => setShowPassword(value => !value)}>{showPassword ? 'Ocultar' : 'Mostrar'}</button></div></div>
            <div className="login-options"><label><input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)} /> Manter conectado</label><span>UC7 &amp; UC14</span></div>
            <button type="submit" className="btn-login">Entrar no Sistema</button>
          </form>
          <div className="demo-credentials">
            <strong>Perfis de Acesso (clique para preencher):</strong>
            <div className="role-quick-list">
              <button type="button" className="role-quick-btn" onClick={() => fillProfile('gerente')}><span><b>gerente</b> / localize2026 (Acesso Total)</span><span className="role-badge gerente">Gerente</span></button>
              <button type="button" className="role-quick-btn" onClick={() => fillProfile('almoxarife')}><span><b>almoxarife</b> / localize2026 (Cadastro + Estoque)</span><span className="role-badge almoxarife">Almoxarife</span></button>
              <button type="button" className="role-quick-btn" onClick={() => fillProfile('funcionario')}><span><b>funcionario</b> / localize2026 (Consulta + Retirada)</span><span className="role-badge funcionario">Funcionário</span></button>
            </div>
          </div>
        </section>
      </main>
      <footer className="login-footer">Sistema de Localização de Ativos | 2026</footer>
    </div>
  );
}

function StatusBadge({ status }) {
  const available = status === 'Disponível';
  return <span className="status-badge"><span className={`status-dot ${available ? 'available' : 'in-use'}`} />{status}</span>;
}

function InventoryPage({ items, dashboard, onOpenSearch }) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('pt-BR');
    return items.filter(item => [item.code, item.name, item.cat, item.loc, item.sector].some(value => value.toLocaleLowerCase('pt-BR').includes(term)));
  }, [items, query]);
  const available = items.filter(item => item.status === 'Disponível').length;
  const inUse = items.filter(item => item.status === 'Em Uso').length;
  const maintenance = items.filter(item => item.status === 'Em Manutenção').length;

  return <>
    {dashboard ? <section className="hero-section">
      <div className="hero-text">
        <div className="page-title"><h2>Mapeamento e Localização Rápida de Ativos</h2></div>
        <p>Encontre ferramentas, peças de reposição e insumos de manutenção em tempo real no almoxarifado ou pátio industrial.</p>
        <SearchBox items={items} value={query} onChange={setQuery} placeholder="Digite o nome ou código do item (ex: PAT-2201)..." />
        <button className="primary-button fit-button" onClick={onOpenSearch}>Pesquisa avançada</button>
      </div>
      <div className="hero-image"><img src={warehouseImage} alt="Funcionário organizando o almoxarifado" width="450" height="280" /></div>
    </section> : <section className="hero-section">
      <div className="hero-text full-width">
        <div className="page-title"><h2>Consulta Avançada de Insumos e Ferramentas</h2></div>
        <p>Busque por código de patrimônio, nome, categoria ou localização para encontrar o ativo.</p>
        <SearchBox items={items} value={query} onChange={setQuery} placeholder="Digite o nome, setor ou código (ex: PAT-0300)..." />
      </div>
    </section>}
    <div className="content-flex-container">
      <section className="table-container">
        <h3>{dashboard ? 'Resultados da Pesquisa' : 'Todos os Itens Encontrados'}</h3>
        <InventoryTable items={filtered} extended={!dashboard} />
      </section>
      {dashboard && <aside className="sidebar-card">
        <h3>Inventário Rápido</h3>
        <ul><li><span>Total de Itens:</span><strong>{items.length}</strong></li><li><span>Disponíveis:</span><strong>{available}</strong></li><li><span>Em Uso:</span><strong>{inUse}</strong></li><li><span>Manutenção:</span><strong>{maintenance}</strong></li></ul>
      </aside>}
    </div>
  </>;
}

function SearchBox({ items, value, onChange, placeholder }) {
  return <div className="search-bar-container"><input list="inventory-suggestions" value={value} onChange={event => onChange(event.target.value.includes(' - ') ? event.target.value.split(' - ')[0] : event.target.value)} placeholder={placeholder} aria-label="Pesquisar item" /><datalist id="inventory-suggestions">{items.map(item => <option key={item.code} value={`${item.code} - ${item.name}`} />)}</datalist></div>;
}

function InventoryTable({ items, extended }) {
  return <table>
    <thead><tr><th>Código PAT</th><th>Nome do Item</th>{extended && <th>Categoria</th>}<th>Localização</th><th>Estado</th></tr></thead>
    <tbody>{items.length ? items.map(item => <tr key={item.code}><td><strong>{item.code}</strong></td><td>{item.name}</td>{extended && <td>{item.cat}</td>}<td>{item.loc}</td><td><StatusBadge status={item.status} /></td></tr>) : <tr><td colSpan={extended ? 5 : 4} className="empty-row">Nenhum item encontrado.</td></tr>}</tbody>
  </table>;
}

function RegisterPage({ items, user, onRegister }) {
  const params = new URLSearchParams(window.location.hash.split('?')[1] || '');
  const [code, setCode] = useState((params.get('code') || '').toUpperCase());
  const [feedback, setFeedback] = useState(null);

  function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const normalizedCode = String(form.get('code')).trim().toUpperCase();
    if (items.some(item => item.code.toUpperCase() === normalizedCode)) {
      setFeedback({ error: true, text: `O código "${normalizedCode}" já está cadastrado no sistema.` });
      return;
    }
    const sector = String(form.get('sector'));
    const loc = String(form.get('loc')).trim();
    onRegister({
      code: normalizedCode,
      name: String(form.get('name')).trim(),
      cat: String(form.get('category')),
      sector,
      prateleira: loc,
      loc: loc.toLowerCase().includes(sector.toLowerCase()) ? loc : `${sector} - ${loc}`,
      status: 'Disponível',
      employee: '',
      employeeName: ''
    });
    setFeedback({ error: false, text: `Ativo ${normalizedCode} cadastrado com sucesso.` });
    event.currentTarget.reset();
    setCode('');
  }

  return <>
    <section className="about-header"><h2>Cadastro de Novos Produtos e Ativos</h2><p>Adicione ferramentas, peças de reposição e insumos ao inventário local para rastreamento imediato.</p></section>
    <div className="content-flex-container">
      <section className="table-container form-card">
        <h3>Dados do Equipamento / Material</h3>
        {feedback && <div className={`feedback ${feedback.error ? 'error' : 'success'}`} role="status">{feedback.text}</div>}
        <form className="asset-form" onSubmit={submit}>
          <FormField label="Código PAT / Patrimônio *"><input name="code" value={code} onChange={event => setCode(event.target.value.toUpperCase())} placeholder="Ex: PAT-4050" required /></FormField>
          <FormField label="Nome do Produto / Ferramenta *"><input name="name" placeholder="Ex: Chave de Impacto Pneumática 3/4" required /></FormField>
          <div className="form-row">
            <FormField label="Categoria *"><select name="category">{categories.map(category => <option key={category}>{category}</option>)}</select></FormField>
            <FormField label="Setor / Galpão *"><select name="sector">{warehouses.map(warehouse => <option key={warehouse}>{warehouse}</option>)}</select></FormField>
          </div>
          <FormField label="Localização Exata (Prateleira / Armário) *"><input name="loc" placeholder="Ex: Prateleira 2C" required /></FormField>
          <button type="submit" className="primary-button">+ Cadastrar Produto no Inventário</button>
        </form>
      </section>
      <aside className="sidebar-card">
        <h3>Últimos Itens Cadastrados</h3>
        <ul>{items.slice(0, 6).map(item => <li className="recent-item" key={item.code}><span><strong>{item.code}</strong> — {item.name}<small>{item.loc} ({item.status})</small></span></li>)}</ul>
      </aside>
    </div>
  </>;
}

function FormField({ label, children }) {
  const fieldId = useId();
  return <div className="form-field"><label htmlFor={fieldId}>{label}</label>{cloneElement(children, { id: fieldId })}</div>;
}

function ScannerPage({ items, user, onAction, onRegisterCode }) {
  const [code, setCode] = useState('');
  const [scannedCode, setScannedCode] = useState('');
  const [cameraOn, setCameraOn] = useState(false);
  const [message, setMessage] = useState('Aguardando leitura da etiqueta de patrimônio...');
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    if (!cameraOn) return undefined;
    let active = true;
    let timer;
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } })
      .then(stream => {
        if (!active) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        setMessage('Câmera ativa. Aponte para o código da etiqueta.');
        if ('BarcodeDetector' in window) {
          const detector = new window.BarcodeDetector({ formats: ['qr_code', 'code_128', 'ean_13'] });
          timer = window.setInterval(async () => {
            if (!videoRef.current || videoRef.current.readyState < 2) return;
            try {
              const results = await detector.detect(videoRef.current);
              if (results.length) {
                setScannedCode(results[0].rawValue.toUpperCase());
                setMessage('Código lido com sucesso.');
                setCameraOn(false);
              }
            } catch (error) {
              console.error('Falha ao ler o código da câmera.', error);
              setMessage('Não foi possível ler o código automaticamente. Digite-o abaixo.');
              setCameraOn(false);
            }
          }, 800);
        } else {
          setMessage('Pré-visualização ativa. Este navegador não oferece leitura automática; digite o código abaixo.');
        }
      })
      .catch(error => {
        console.error('Não foi possível acessar a câmera.', error);
        setMessage('Câmera indisponível neste dispositivo ou navegador. Use a simulação ou digite o código.');
        setCameraOn(false);
      });
    return () => {
      active = false;
      window.clearInterval(timer);
      streamRef.current?.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    };
  }, [cameraOn]);

  const item = items.find(entry => entry.code.toUpperCase() === scannedCode.trim().toUpperCase());

  function lookup(value = code) {
    setScannedCode(value.trim().toUpperCase());
    setMessage(value.trim() ? 'Resultado da leitura:' : 'Digite um código para consultar.');
  }

  function action(type) {
    const employee = type === 'withdraw' && user.role !== 'funcionario'
      ? (window.prompt('Nome ou matrícula do colaborador que está retirando:', `${user.name} (Mat. ${user.matricula})`) || '')
      : `${user.name} (Mat. ${user.matricula})`;
    if (!employee) return;
    const note = type === 'return' ? (window.prompt('Estado na devolução (Ex: Perfeito estado, Danificado):', 'Perfeito estado') ?? null) : 'Via Leitor QR';
    if (note === null) return;
    onAction(item, type, employee, note);
    setMessage(type === 'withdraw' ? 'Retirada registrada.' : 'Devolução registrada.');
  }

  return <>
    <section className="hero-section scanner-page">
      <div className="hero-text"><div className="page-title"><h2>Leitor de Código de Patrimônio / QR Code</h2></div><p>Aponte a câmera do dispositivo para a etiqueta do ativo ou insumo para identificação imediata.</p></div>
      <div className="scanner-box">
        <div className="camera-frame">{cameraOn ? <video ref={videoRef} autoPlay playsInline aria-label="Pré-visualização da câmera" /> : <span aria-hidden="true">▦</span>}</div>
        <p className="scanner-message" role="status">{message}</p>
        <div className="scanner-actions">
          <button className="primary-button" onClick={() => setCameraOn(true)}>Ligar Câmera</button>
          <button className="secondary-button" onClick={() => setCameraOn(false)}>Desligar</button>
          <button className="secondary-button" onClick={() => { const randomItem = items[Math.floor(Math.random() * items.length)]; lookup(Math.random() < 0.35 ? `PAT-${Math.floor(5000 + Math.random() * 4999)}` : randomItem.code); }}>Simular Leitura</button>
        </div>
        <form className="manual-scan" onSubmit={event => { event.preventDefault(); lookup(); }}>
          <input value={code} onChange={event => setCode(event.target.value)} placeholder="Ou digite o código (ex: PAT-2201)" aria-label="Código do ativo" />
          <button className="dark-button" type="submit">Consultar Código</button>
        </form>
        {scannedCode && <div className={`scan-result ${item ? '' : 'not-found'}`}>
          {item ? <>
            <h3>✓ Etiqueta Identificada: {item.code}</h3>
            <p><strong>Item:</strong> {item.name}</p><p><strong>Categoria:</strong> {item.cat}</p><p><strong>Localização Exata:</strong> {item.loc}</p><p><strong>Estado Atual:</strong> {item.status}</p>
            {item.status === 'Disponível' && <button className="primary-button" onClick={() => action('withdraw')}>Registrar Retirada</button>}
            {item.status === 'Em Uso' && <button className="primary-button" onClick={() => action('return')}>Registrar Devolução</button>}
            {item.status === 'Em Manutenção' && user.role !== 'funcionario' && <button className="primary-button" onClick={() => action('return')}>Liberar da Manutenção</button>}
          </> : <>
            <h3>Esse código não está cadastrado</h3>
            {user.role === 'funcionario' ? <p>Solicite ao Almoxarife ou Gerente para cadastrar a etiqueta {scannedCode} no inventário.</p> : <button className="primary-button" onClick={() => onRegisterCode(scannedCode)}>+ Cadastrar Código</button>}
          </>}
        </div>}
      </div>
    </section>
  </>;
}

function HistoryPage({ movements, user, onReturn }) {
  const isManager = ['gerente', 'almoxarife'].includes(user.role);
  const [returning, setReturning] = useState(null);
  const visible = isManager ? movements : movements.filter(move => (move.employee || '').toLowerCase().includes(user.name.toLowerCase()) || (move.employee || '').includes(user.matricula));
  return <>
    <section className="about-header"><h2>Histórico de Movimentações</h2><p>Registro completo de retiradas, devoluções e manutenções realizadas pelas equipes nas unidades industriais.</p></section>
    <section className="table-container history-table">
      <h3>Últimas Transações</h3>
      <p className="scope-banner">{isManager ? `Visão de Auditoria (${user.roleLabel}): exibindo todas as movimentações da unidade.` : `Visão Operacional (${user.roleLabel}): exibindo apenas as movimentações vinculadas a ${user.name}.`}</p>
      <table><thead><tr><th>Data / Hora</th><th>Código PAT</th><th>Item</th><th>Colaborador</th><th>Ação</th></tr></thead>
        <tbody>{visible.length ? visible.map((move, index) => <tr key={`${move.code}-${move.date}-${index}`}><td>{move.date}</td><td><strong>{move.code || '-'}</strong></td><td>{move.item}</td><td>{move.employee}</td><td><strong>{move.type}</strong>{move.obs && <small className="movement-note">Obs: {move.obs}</small>}
          {move.type === 'Retirada' && <div className="return-actions">{returning === index ? <><span>Selecione o estado do item:</span><button className="success-button" onClick={() => { onReturn(move, false); setReturning(null); }}>Perfeito Estado (Disponível)</button><button className="warning-button" onClick={() => { onReturn(move, true); setReturning(null); }}>Danificado (Manutenção)</button><button className="secondary-button" onClick={() => setReturning(null)}>Cancelar</button></> : <button className="primary-button compact-button" onClick={() => setReturning(index)}>Registrar Devolução</button>}</div>}
        </td></tr>) : <tr><td colSpan="5" className="empty-row">Nenhuma movimentação encontrada para o seu usuário.</td></tr>}</tbody>
      </table>
    </section>
  </>;
}

function AboutPage() {
  return <>
    <section className="about-header"><h2>Sobre a Equipe</h2><p>Conheça os integrantes responsáveis pelo projeto de Mapeamento e Localização Rápida de Ativos.</p></section>
    <div className="team-grid">
      <TeamCard image={yuriImage} name="Yuri Honorato" role="Back-end Developer" url="https://www.instagram.com/strm.yuri?obrf=MWF0MWQ2czR4MTJveQ==" />
      <TeamCard image={filipeImage} name="Filipe" role="Front-end Developer" url="https://www.instagram.com/rodriguesfilipemartins?dlrf=d2RjcDg1OTJhOHR1" />
    </div>
  </>;
}

function TeamCard({ image, name, role, url }) {
  return <article className="team-card"><figure className="team-figure"><img src={image} alt={`Foto de ${name}`} className="team-img" width="130" height="130" /></figure><h3>{name}</h3><span className="skill-badge">{role}</span><a href={url} target="_blank" rel="noopener noreferrer" className="social-link">Perfil no Instagram</a></article>;
}

const helpQuestions = [
  ['Como consultar a localização rápida de um item na página Inicial?', 'Acesse Início, digite o código do patrimônio ou o nome do item no campo de busca e confira as colunas Localização e Estado.'],
  ['Como fazer uma consulta avançada por categoria de ativo?', 'Acesse Pesquisar e digite o código, nome, setor, localização ou categoria (por exemplo: Hidráulica, Filtros, Conexões ou Ferramentas).'],
  ['Como realizar a leitura de uma etiqueta por QR Code ou câmera?', 'Acesse Leitura de Código, permita o uso da câmera ou digite o código do patrimônio. Se necessário, use Simular Leitura.'],
  ['Como verificar quem retirou ou devolveu um equipamento?', 'Acesse Histórico e consulte as colunas Data / Hora, Código PAT, Item, Colaborador e Ação.'],
  ['Como encontrar os contatos da equipe de desenvolvimento?', 'Acesse Sobre e use o botão Perfil no Instagram no cartão do integrante desejado.'],
  ['Como reportar instabilidade ou dúvidas não cobertas por este guia?', 'Consulte a documentação completa e, se necessário, entre em contato com a equipe pela página Sobre.']
];

function HelpPage() {
  return <>
    <section className="about-header"><h2>Central de Ajuda &amp; Suporte</h2><p>Guia passo a passo para navegação e utilização do Sistema de Localização de Ativos.</p><div className="documentation-link">Para mais informações: <a href="https://docs.google.com/document/d/1EgimmjoR_t6kgV2uXdYvvJAtBf52M0DjRnztHCuvjzs/edit?usp=sharing" target="_blank" rel="noopener noreferrer">Documentação Completa no Google Docs</a></div></section>
    <div className="help-list">{helpQuestions.map(([question, answer]) => <details className="table-container" key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
  </>;
}

export default App;
