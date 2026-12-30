/* Stratify Insights website: menus, layers, labs and forms */
class Part {
  constructor(p) { this.props = p || {}; this.state = {}; }
  setState(n) { Object.assign(this.state, n); this.render(); }
  mount(root) {
    this.root = root;
    const own = (sel) => [...root.querySelectorAll(sel)].filter((e) => e.parentElement.closest('[data-part]') === root);
    this.ifs = own('[data-if]'); this.ats = own('[data-at]'); this.txs = own('[data-tx]');
    own('[data-ev]').forEach((el) => el.dataset.ev.split(';').forEach((b) => {
      const [ev, key] = b.split(':');
      el.addEventListener(ev, (e) => this.vals[key](e));
    }));
    this.render();
  }
  render() {
    const v = this.vals = this.renderVals();
    this.ifs.forEach((el) => { el.hidden = !el.dataset.if.split(' ').every((k) => v[k]); });
    this.ats.forEach((el) => el.dataset.at.split(';').forEach((b) => {
      const i = b.indexOf(':'), a = b.slice(0, i), x = v[b.slice(i + 1)];
      if (a === 'hidden' || a === 'disabled') el[a] = !!x; else if (el.getAttribute(a) !== String(x)) el.setAttribute(a, String(x));
    }));
    this.txs.forEach((el) => { const t = String(v[el.dataset.tx] ?? ''); if (el.textContent !== t) el.textContent = t; });
  }
}
const TO = 'naresh@stratifyinsights.co.uk';
const mailLink = (d) => `mailto:${TO}?subject=${encodeURIComponent('Website enquiry: ' + d.topic)}&body=${encodeURIComponent(`Name: ${d.name}\nCompany: ${d.organisation}\nEmail: ${d.email}\nAbout: ${d.topic}\n\n${d.message}`)}`;
async function sendForm(form) {
  try {
    const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() });
    return r.ok;
  } catch { return false; }
}
const Header = class extends Part {
  constructor(p) { super(p); this.state = { open: null }; }
  renderVals() {
    const open = this.state.open === null ? (this.props.show ?? '') : this.state.open;
    const cur = this.props.current ?? '';
    const v = { shut: () => this.setState({ open: '' }) };
    ['Services', 'Products', 'Menu'].forEach((k) => {
      v['o' + k] = open === k;
      v['c' + k] = cur === k;
      v['t' + k] = () => this.setState({ open: open === k ? '' : k });
    });
    v.cAcademy = cur === 'Academy';
    v.cAbout = cur === 'About';
    return v;
  }
};
const Main = class extends Part {
  constructor(p) { super(p); this.state = { sel: 4, it: false }; }
  renderVals() {
    const s = this.state.sel, v = {};
    [0, 1, 2, 3, 4].forEach((k) => {
      v['c' + k] = 'lay' + (k === s ? ' on' : '') + (k < s ? ' up' : '');
      v['l' + k] = 'lb' + (k === s ? (k < 3 ? ' on' : ' on dk') : '') + (k < s ? ' up' : ''); v['s' + k] = k === s; v['o' + k] = k === s; v['p' + k] = k === s;
      v['g' + k] = () => this.setState({ sel: k });
    });
    v.step = 5 - s; v.oIT = this.state.it; v.it = () => this.setState({ it: !this.state.it });
    v.nextLabel = s === 0 ? 'Start again' : 'Next layer up';
    v.next = () => this.setState({ sel: s === 0 ? 4 : s - 1 });
    return v;
  }
};
const Academy = class extends Part {
  constructor(p) { super(p); this.state = { lab: 'Fpa', bad: {}, done: false, busy: false, fail: false, mail: '#' }; }
  renderVals() {
    const s = this.state, labs = ['Fpa', 'Rep', 'Cash', 'Ops'], v = {};
    labs.forEach((k) => {
      v['s' + k] = s.lab === k ? 'true' : 'false';
      v['i' + k] = s.lab === k ? 0 : -1;
      v['t' + k] = () => this.setState({ lab: k });
      v[(k === 'Fpa' ? 'lab' : 'o') + k] = s.lab === k;
    });
    v.tabKey = (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = (labs.indexOf(s.lab) + d + 4) % 4;
      e.currentTarget.parentElement.children[n].focus();
      this.setState({ lab: labs[n] });
    };
    v.openWeek = (e) => {
      const a = e.currentTarget, w = a.getRootNode().getElementById(a.getAttribute('href').split('#')[1]);
      if (!w) return;
      e.preventDefault();
      w.open = true;
      requestAnimationFrame(() => w.scrollIntoView({ block: 'start' }));
    };
    const fields = { Name: 'name', Org: 'organisation', Email: 'email', Note: 'note' };
    Object.keys(fields).forEach((k) => {
      const bad = !!s.bad[fields[k]];
      v['f' + k] = bad ? 'field err' : 'field';
      v['x' + k] = bad ? 'true' : 'false';
      v['oErr' + k] = bad;
    });
    const fine = (n, t) => n === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t.trim()) : !!t.trim();
    v.typed = (e) => {
      const n = e.target.name;
      if (s.bad[n] && fine(n, e.target.value)) this.setState({ bad: { ...s.bad, [n]: false } });
    };
    v.prepare = (e) => {
      e.preventDefault();
      const f = e.currentTarget.elements, bad = {};
      const wrong = Object.values(fields).filter((n) => !fine(n, f[n].value));
      wrong.forEach((n) => { bad[n] = true; });
      if (wrong.length) { f[wrong[0]].focus(); this.setState({ bad }); return; }
      const g = (n) => f[n].value.trim();
      const d = { name: g('name'), organisation: g('organisation'), email: g('email'), topic: 'Academy: ' + g('kind'), message: g('note'), website: f.website.value };
      this.setState({ bad, busy: true, fail: false });
      sendForm(e.currentTarget).then((ok) => this.setState({ busy: false, done: ok, fail: !ok, mail: mailLink(d) }));
    };
    v.done = s.done;
    v.busy = s.busy; v.fail = s.fail; v.mail = s.mail; v.sendLabel = s.busy ? 'Sending…' : 'Send enquiry';
    return v;
  }
};
const Demo = class extends Part {
  constructor(p) { super(p); this.state = { done: false, name: '', busy: false, fail: false, mail: '#' }; }
  renderVals() {
    const s = this.state;
    return { form: !s.done, done: s.done, name: s.name, busy: s.busy, fail: s.fail, mail: s.mail, sendLabel: s.busy ? 'Sending…' : 'Send',
      setName: (e) => this.setState({ name: e.target.value }),
      send: (e) => {
        e.preventDefault();
        const form = e.currentTarget, d = Object.fromEntries(new FormData(form));
        this.setState({ busy: true, fail: false });
        sendForm(form).then((ok) => { if (ok) form.reset(); this.setState({ busy: false, done: ok, fail: !ok, mail: mailLink(d) }); });
      },
      again: () => this.setState({ done: false, name: '' }) };
  }
};

const pickNeuli = () => { const r = document.getElementById('role'); if (location.hash === '#neuli' && r) r.value = 'Neuli Advisory'; };
pickNeuli(); addEventListener('hashchange', pickNeuli);
const PARTS = { Header, Main, Academy, Demo };
document.querySelectorAll('[data-part]').forEach((r) => {
  const C = PARTS[r.dataset.part];
  if (!C) return;
  const p = new C({ current: r.dataset.current });
  p.mount(r);
  if (r.dataset.part === 'Header') {
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && p.state.open) p.setState({ open: '' }); });
    document.addEventListener('click', (e) => { if (p.state.open && !r.contains(e.target)) p.setState({ open: '' }); });
  }
});
