/* ============================================================================
 * DHA — Design System & 22 Screens generator (Figma Plugin API, no network)
 * Source of truth: src/constants/theme.ts + the 22 routes in src/app/
 * Clean Vitality palette (light + dark), 390x844 frames, Auto Layout, editable.
 * ========================================================================== */

const W = 390;
const H = 844;

const PALETTES = {
  light: {
    background: '#F7FAF9', card: '#FFFFFF', cardMuted: '#F1F5F4',
    primary: '#10B981', primarySoft: '#D1FAE5', onPrimary: '#FFFFFF',
    secondary: '#F97316', secondarySoft: '#FFEDD5',
    accent: '#0EA5E9', accentSoft: '#E0F2FE',
    text: '#0F172A', textMuted: '#5B6B78', border: '#E2E8E6',
    danger: '#DC2626', dangerSoft: '#FEE2E2',
    success: '#10B981', warning: '#D97706', warningSoft: '#FEF3C7',
    tabBar: '#FFFFFF', tabBarInactive: '#8A9A96',
  },
  dark: {
    background: '#0F1715', card: '#182421', cardMuted: '#1F2E2A',
    primary: '#34D399', primarySoft: '#0E3A2C', onPrimary: '#062B20',
    secondary: '#FB923C', secondarySoft: '#432310',
    accent: '#38BDF8', accentSoft: '#0B2E40',
    text: '#F1F5F9', textMuted: '#94A3B8', border: '#24352F',
    danger: '#F87171', dangerSoft: '#3B1515',
    success: '#34D399', warning: '#FBBF24', warningSoft: '#3A2A08',
    tabBar: '#182421', tabBarInactive: '#7C8F8A',
  },
};
const RADIUS = { sm: 10, md: 14, lg: 18, xl: 22, pill: 999 };
const SP = { xs: 4, sm: 8, md: 12, lg: 20, xl: 28, xxl: 40 };
const TYPO = {
  display: { size: 34, h: 40, bold: true },
  h1: { size: 26, h: 32, bold: true },
  h2: { size: 21, h: 27, bold: true },
  h3: { size: 17, h: 23, bold: true },
  body: { size: 15, h: 22, bold: false },
  bodyStrong: { size: 15, h: 22, bold: true },
  caption: { size: 13, h: 18, bold: false },
  small: { size: 11.5, h: 16, bold: false },
  metric: { size: 44, h: 48, bold: true },
  metricSmall: { size: 22, h: 26, bold: true },
};
let P = PALETTES.light;
let fontRegular = { family: 'Inter', style: 'Regular' };
let fontBold = { family: 'Inter', style: 'Bold' };
let STAGE = 'init';
const WARNINGS = [];
function S(o, k, v) {
  try { o[k] = v; }
  catch (e) { WARNINGS.push(STAGE + ' :: ' + ((o && o.type) || 'style') + '.' + k + ' -> ' + String(e && e.message || e)); }
}

const hex = (h) => {
  const n = parseInt(h.replace('#', ''), 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
};
const solid = (h) => [{ type: 'SOLID', color: hex(h) }];
const col = (name) => (P[name] && P[name].startsWith('#')) ? P[name] : (name && name.startsWith('#') ? name : P.text);

function rect(parent, x, y, w, h, opts = {}) {
  const n = figma.createRectangle();
  S(n, 'name', opts.name || 'Box');
  S(n, 'x', x); S(n, 'y', y); n.resize(w, h);
  S(n, 'fills', opts.fill ? solid(col(opts.fill)) : []);
  if (opts.stroke) { S(n, 'strokes', solid(col(opts.stroke))); S(n, 'strokeWeight', opts.strokeWeight || 1); }
  if (opts.radius) S(n, 'cornerRadius', opts.radius);
  if (opts.opacity !== undefined) S(n, 'opacity', opts.opacity);
  parent.appendChild(n);
  return n;
}
function label(parent, chars, x, y, w, opts = {}) {
  const ty = TYPO[opts.variant || 'body'] || TYPO.body;
  const n = figma.createText();
  S(n, 'name', opts.name || chars.slice(0, 32));
  S(n, 'fontName', (opts.bold || ty.bold) ? fontBold : fontRegular);
  S(n, 'fontSize', opts.size || ty.size);
  S(n, 'characters', chars);
  S(n, 'textAutoResize', 'NONE');
  S(n, 'fills', solid(col(opts.tone || 'text')));
  S(n, 'x', x); S(n, 'y', y);
  if (w) n.resize(w, opts.h || ty.h);
  if (opts.center) S(n, 'textAlignHorizontal', 'CENTER');
  if (opts.right) S(n, 'textAlignHorizontal', 'RIGHT');
  parent.appendChild(n);
  return n;
}
function stack(parent, x, y, w, h, opts = {}) {
  const n = figma.createFrame();
  S(n, 'name', opts.name || 'Stack');
  S(n, 'x', x); S(n, 'y', y); n.resize(w, h);
  S(n, 'fills', opts.fill ? solid(col(opts.fill)) : []);
  if (opts.stroke) { S(n, 'strokes', solid(col(opts.stroke))); S(n, 'strokeWeight', 1); }
  if (opts.radius) S(n, 'cornerRadius', opts.radius);
  if (opts.auto !== false) {
    S(n, 'layoutMode', opts.row ? 'HORIZONTAL' : 'VERTICAL');
    S(n, 'primaryAxisSizingMode', 'FIXED');
    S(n, 'counterAxisSizingMode', 'FIXED');
    S(n, 'itemSpacing', opts.gap === undefined ? SP.md : opts.gap);
    S(n, 'paddingTop', opts.padV === undefined ? (opts.pad || 0) : opts.padV);
    S(n, 'paddingBottom', opts.padV === undefined ? (opts.pad || 0) : opts.padV);
    S(n, 'paddingLeft', opts.padH === undefined ? (opts.pad || 0) : opts.padH);
    S(n, 'paddingRight', opts.padH === undefined ? (opts.pad || 0) : opts.padH);
    S(n, 'clipsContent', false);
  }
  parent.appendChild(n);
  return n;
}
function pill(parent, x, y, textStr, tone = 'primarySoft', textTone = 'primary', h = 26) {
  const w = Math.min(180, Math.max(64, textStr.length * 7 + 22));
  const n = stack(parent, x, y, w, h, { name: 'Badge ' + textStr, fill: tone, radius: RADIUS.pill,
    row: true, padH: 10, gap: 0, auto: false });
  S(n, 'layoutMode', 'HORIZONTAL'); S(n, 'primaryAxisSizingMode', 'FIXED'); S(n, 'counterAxisSizingMode', 'FIXED');
  S(n, 'primaryAxisAlignItems', 'CENTER'); S(n, 'counterAxisAlignItems', 'CENTER');
  label(n, textStr, 0, 0, w, { variant: 'small', bold: true, tone: textTone, center: true, h });
  return w;
}

/* ------------------------- block renderer ------------------------- */
function blockHeight(b) {
  switch (b.t) {
    case 'title': return 34 * String(b.text || '').split('\n').length;
    case 'h1': return 32 * String(b.text || '').split('\n').length;
    case 'h2': return 27;
    case 'h3': return 23;
    case 'body': return 22;
    case 'caption': return 18;
    case 'small': return 16;
    case 'button': return b.sm ? 44 : 52;
    case 'input': return (b.label ? 22 : 0) + 52;
    case 'badge': return 28;
    case 'divider': return 1;
    case 'spacer': return b.h || 8;
    case 'step': return 34;
    case 'segmented': return 44;
    case 'chips': return Math.ceil(b.items.length / 3) * 38 + 6;
    case 'gauge': return 220;
    case 'chart': return 150;
    case 'card': {
      let h = (b.pad === undefined ? 16 : b.pad) * 2;
      b.items.forEach((it, i) => { h += blockHeight(it) + (i ? (b.gap === undefined ? 8 : b.gap) : 0); });
      return h;
    }
    case 'row': {
      let mh = 0;
      b.items.forEach((it) => { mh = Math.max(mh, blockHeight(it)); });
      return mh;
    }
    case 'listrow': return 62;
    case 'note': return 46;
    case 'metricRow': return 52;
    default: return 22;
  }
}
function drawBlock(parent, b, x, y, w) {
  STAGE = 'block:' + b.t + '(' + (b.text || b.title || '') + ')';
  const h = blockHeight(b);
  if (b.t === 'title') label(parent, b.text, x, y, w, { variant: 'h1' });
  else if (b.t === 'h1') label(parent, b.text, x, y, w, { variant: 'h1' });
  else if (b.t === 'h2') label(parent, b.text, x, y, w, { variant: 'h2' });
  else if (b.t === 'h3') label(parent, b.text, x, y, w, { variant: 'h3' });
  else if (b.t === 'body' || b.t === 'caption' || b.t === 'small')
    label(parent, b.text, x, y, w, { variant: b.t, tone: b.tone || 'textMuted', bold: b.bold, center: b.center });
  else if (b.t === 'button') {
    const v = b.variant || 'primary';
    const fill = v === 'primary' ? 'primary' : v === 'secondary' ? 'secondary'
      : v === 'accent' ? 'accent' : v === 'danger' ? 'danger' : v === 'soft' ? 'primarySoft' : 'card';
    const tone = v === 'outline' || v === 'ghost' || v === 'soft' ? 'primary'
      : v === 'danger' ? '#FFFFFF' : v === 'accent' ? '#FFFFFF' : 'onPrimary';
    const n = stack(parent, x, y, w, h, { name: 'Button · ' + b.text, fill, radius: RADIUS.md,
      stroke: v === 'outline' ? 'border' : undefined, auto: false });
    S(n, 'layoutMode', 'HORIZONTAL'); S(n, 'primaryAxisSizingMode', 'FIXED'); S(n, 'counterAxisSizingMode', 'FIXED');
    S(n, 'primaryAxisAlignItems', 'CENTER'); S(n, 'counterAxisAlignItems', 'CENTER');
    label(n, b.text, 0, 0, w, { variant: 'bodyStrong', tone, center: true, h });
  } else if (b.t === 'input') {
    let cy = y;
    if (b.label) { label(parent, b.label, x, cy, w, { variant: 'caption', bold: true }); cy += 22; }
    const n = stack(parent, x, cy, w, 52, { name: 'Input · ' + (b.label || b.placeholder),
      fill: 'card', stroke: b.error ? 'danger' : 'border', radius: RADIUS.md, auto: false });
    S(n, 'layoutMode', 'HORIZONTAL'); S(n, 'primaryAxisSizingMode', 'FIXED'); S(n, 'counterAxisSizingMode', 'FIXED');
    S(n, 'counterAxisAlignItems', 'CENTER'); S(n, 'paddingLeft', 14); S(n, 'paddingRight', 14);
    label(n, b.value || b.placeholder || '', 0, 0, w - 28,
      { variant: 'body', tone: b.value ? 'text' : 'textMuted', h: 22 });
    if (b.suffix) label(n, b.suffix, w - 60, 0, 46, { variant: 'caption', tone: 'textMuted', right: true, h: 22 });
  } else if (b.t === 'badge') {
    pill(parent, x, y, b.text, b.tone || 'primarySoft', b.textTone || 'primary');
  } else if (b.t === 'divider') {
    rect(parent, x, y, w, 1, { fill: 'border' });
  } else if (b.t === 'spacer') {
    /* nothing */
  } else if (b.t === 'step') {
    label(parent, b.text, x, y, w, { variant: 'small', tone: 'textMuted' });
    rect(parent, x, y + 22, w, 5, { fill: 'border', radius: RADIUS.pill });
    rect(parent, x, y + 22, w * (b.progress || 0.33), 5, { fill: 'primary', radius: RADIUS.pill });
  } else if (b.t === 'segmented') {
    const sw = (w - 8) / b.items.length;
    b.items.forEach((it, i) => {
      const active = i === (b.active || 0);
      const n = stack(parent, x + i * (sw + 4), y, sw, 44, { name: 'Segment ' + it,
        fill: active ? 'card' : undefined, radius: RADIUS.md,
        stroke: active ? 'border' : undefined, auto: false });
      S(n, 'layoutMode', 'HORIZONTAL'); S(n, 'primaryAxisAlignItems', 'CENTER'); S(n, 'counterAxisAlignItems', 'CENTER');
      label(n, it, 0, 0, sw, { variant: 'bodyStrong', tone: active ? 'text' : 'textMuted', center: true, h: 22 });
    });
  } else if (b.t === 'chips') {
    let cx = x, cy = y;
    b.items.forEach((it, i) => {
      const cw = Math.min(w, Math.max(72, it.length * 7.2 + 22));
      if (cx + cw > x + w) { cx = x; cy += 38; }
      const selected = (b.active || []).includes(i);
      const n = stack(parent, cx, cy, cw, 34, { name: 'Chip ' + it,
        fill: selected ? 'accentSoft' : 'card', stroke: selected ? 'accent' : 'border',
        radius: RADIUS.pill, auto: false });
      S(n, 'layoutMode', 'HORIZONTAL'); S(n, 'primaryAxisAlignItems', 'CENTER'); S(n, 'counterAxisAlignItems', 'CENTER');
      label(n, it, 0, 0, cw, { variant: 'small', bold: selected,
        tone: selected ? 'accent' : 'text', center: true, h: 18 });
      cx += cw + 8;
    });
  } else if (b.t === 'gauge') {
    const cx = x + w / 2, cy = y + 104, r = 82;
    const outer = figma.createEllipse();
    S(outer, 'name', 'BMI ring track'); S(outer, 'x', cx - r); S(outer, 'y', cy - r); outer.resize(r * 2, r * 2);
    S(outer, 'fills', solid('border'));
    S(outer, 'arcData', { startingAngle: -Math.PI / 2, endingAngle: Math.PI * 1.5, innerRadius: 0.78 });
    parent.appendChild(outer);
    const pct = Math.min(0.95, Math.max(0.15, (b.pct || 0.72)));
    const arc = figma.createEllipse();
    S(arc, 'name', 'BMI ring progress'); S(arc, 'x', cx - r); S(arc, 'y', cy - r); arc.resize(r * 2, r * 2);
    S(arc, 'fills', solid(col(b.tone || 'secondary')));
    S(arc, 'arcData', { startingAngle: -Math.PI / 2, endingAngle: -Math.PI / 2 + Math.PI * 2 * pct, innerRadius: 0.78 });
    parent.appendChild(arc);
    label(parent, b.value || '27.7', cx - 70, cy - 30, 140,
      { variant: 'metric', tone: b.tone || 'secondary', center: true, h: 50 });
    label(parent, 'kg/m²', cx - 50, cy + 22, 100, { variant: 'small', tone: 'textMuted', center: true });
    label(parent, b.category || 'Overweight', cx - 80, cy + 104, 160,
      { variant: 'small', bold: true, tone: b.tone || 'secondary', center: true });
  } else if (b.t === 'chart') {
    const n = stack(parent, x, y, w, h, { name: 'BMI trend chart', fill: 'cardMuted', radius: RADIUS.md, auto: false });
    const vals = b.values || [28.8, 28.2, 27.9, 27.7];
    const bw = (w - 48) / vals.length - 8;
    vals.forEach((v, i) => {
      const bh = Math.max(24, 120 - (v - 24) * 12);
      rect(n, 24 + i * (bw + 8), 150 - bh - 12, bw, bh,
        { fill: i === vals.length - 1 ? 'secondary' : 'primarySoft', radius: 6 });
      label(n, String(v), 24 + i * (bw + 8), 150 - bh - 30, bw,
        { variant: 'small', tone: 'textMuted', center: true });
    });
  } else if (b.t === 'metricRow') {
    const cw = (w - 16) / 3;
    (b.items || []).forEach((it, i) => {
      const n = stack(parent, x + i * (cw + 8), y, cw, h, { name: 'MetricTile ' + it[0],
        fill: 'card', stroke: 'border', radius: RADIUS.md, pad: 10, auto: false });
      label(n, it[0], 0, 8, cw - 20, { variant: 'small', tone: 'textMuted' });
      label(n, it[1], 0, 26, cw - 20, { variant: 'bodyStrong', bold: true });
    });
  } else if (b.t === 'card') {
    const pad = b.pad === undefined ? 16 : b.pad;
    const n = stack(parent, x, y, w, h, { name: b.title ? 'Card · ' + b.title : 'Card',
      fill: b.fill || 'card', stroke: 'border', radius: b.radius || RADIUS.lg,
      pad, gap: b.gap === undefined ? 8 : b.gap });
    if (b.accent) rect(n, -pad, 0, 5, h, { fill: b.accent, radius: 3 });
    let cy = 0;
    b.items.forEach((it) => { drawBlock(n, it, 0, cy, w - 2 * pad); cy += blockHeight(it) + (b.gap === undefined ? 8 : b.gap); });
  } else if (b.t === 'row') {
    const gap = b.gap === undefined ? 10 : b.gap;
    if (b.equal) {
      const cw = (w - gap * (b.items.length - 1)) / b.items.length;
      b.items.forEach((it, i) => drawBlock(parent, it, x + i * (cw + gap), y, cw));
    } else {
      let cx = x;
      b.items.forEach((it) => {
        const cw = it.w || 100;
        drawBlock(parent, it, cx, y, cw);
        cx += cw + gap;
      });
    }
  } else if (b.t === 'listrow') {
    const n = stack(parent, x, y, w, h, { name: 'ListRow · ' + (b.title || ''),
      fill: 'card', stroke: 'border', radius: RADIUS.md, auto: false });
    S(n, 'layoutMode', 'HORIZONTAL'); S(n, 'primaryAxisSizingMode', 'FIXED'); S(n, 'counterAxisSizingMode', 'FIXED');
    S(n, 'counterAxisAlignItems', 'CENTER'); S(n, 'paddingLeft', 12); S(n, 'paddingRight', 12);
    rect(n, 0, 9, 44, 44, { fill: b.tone || 'primarySoft', radius: RADIUS.sm });
    const tx = stack(n, 56, 0, w - 100, h, { auto: false });
    label(tx, b.title || '', 0, 13, w - 100, { variant: 'bodyStrong' });
    if (b.sub) label(tx, b.sub, 0, 34, w - 100, { variant: 'small', tone: 'textMuted' });
    label(n, '›', w - 32, 16, 16, { variant: 'h2', tone: 'textMuted', center: true });
  } else if (b.t === 'note') {
    const n = stack(parent, x, y, w, h, { name: 'Inline notice', fill: b.tone || 'warningSoft',
      radius: RADIUS.md, pad: 12, auto: false });
    label(n, b.text, 0, 12, w - 24, { variant: 'small', h: 24 });
  }
  return h;
}

function tabBar(parent, active) {
  const y = H - 76;
  rect(parent, 0, y, W, 76, { fill: 'tabBar' });
  rect(parent, 0, y, W, 1, { fill: 'border' });
  const tabs = [
    ['Today', 'pulse'], ['Advice', 'nutrition'], ['History', 'trending-up'], ['Profile', 'person'],
  ];
  tabs.forEach((tb, i) => {
    const cx = i * (W / 4) + W / 8;
    const on = i === active;
    rect(parent, cx - 11, y + 12, 22, 22, { fill: on ? 'primary' : 'border', radius: 11 });
    label(parent, tb[0], cx - 44, y + 42, 88,
      { variant: 'small', bold: on, tone: on ? 'primary' : 'tabBarInactive', center: true });
  });
}

function appHeader(parent, title, subtitle, right) {
  label(parent, title, 20, 46, 270, { variant: 'h1' });
  if (subtitle) label(parent, subtitle, 20, 82, 310, { variant: 'caption', tone: 'textMuted' });
  if (right) pill(parent, 290, 52, right, 'secondarySoft', 'secondary');
}

/* ============================ SCREEN SPECS ============================ */
const SCREENS = [
  /* ---------- DHA / 01 Root ---------- */
  { page: 'DHA / 01 Root & Layouts', name: '_layout.tsx · Root providers', route: '/ (layout)',
    file: 'src/app/_layout.tsx',
    role: 'Outer shell: SafeAreaProvider > ThemeProvider > AuthProvider > Stack; hides splash after auth init.',
    blocks: [
      { t: 'title', text: 'Root layout' },
      { t: 'body', text: 'Invisible infrastructure that wraps all 22 routes.', tone: 'textMuted' },
      { t: 'card', title: 'Provider chain', items: [
        { t: 'badge', text: 'SafeAreaProvider', tone: 'primarySoft', textTone: 'primary' },
        { t: 'badge', text: 'ThemeProvider · light / dark / system', tone: 'accentSoft', textTone: 'accent' },
        { t: 'badge', text: 'AuthProvider · session + 2FA', tone: 'secondarySoft', textTone: 'secondary' },
        { t: 'badge', text: 'RootNavigator · Stack', tone: 'cardMuted', textTone: 'text' },
      ]},
      { t: 'card', title: 'Stack options', items: [
        { t: 'body', text: 'headerShown: false · slide_from_right', tone: 'textMuted' },
        { t: 'body', text: '(auth) fade · onboarding gestureEnabled: false', tone: 'textMuted' },
        { t: 'body', text: 'subscription presentation: modal', tone: 'textMuted' },
      ]},
      { t: 'note', text: 'Splash stays visible until initializing === false, then hides after 120 ms.' },
    ]},
  { page: 'DHA / 01 Root & Layouts', name: 'index.tsx · Auth / onboarding gate', route: '/',
    file: 'src/app/index.tsx',
    role: 'Single decision tree that routes every user to the right group; renders only a spinner while initializing.',
    blocks: [
      { t: 'title', text: 'Navigation gate' },
      { t: 'card', title: 'Decision order', items: [
        { t: 'bodyStrong', text: '1. initializing → ActivityIndicator' },
        { t: 'bodyStrong', text: '2. pendingTwoFactor → verify-2fa' },
        { t: 'bodyStrong', text: '3. !user → (auth)/welcome' },
        { t: 'bodyStrong', text: '4. !onboardingComplete → onboarding/health' },
        { t: 'bodyStrong', text: '5. otherwise → (tabs)' },
      ]},
      { t: 'note', text: 'No navigation logic is scattered across screens: <Redirect> lives here.' },
    ]},
  { page: 'DHA / 01 Root & Layouts', name: '(auth)/_layout · Auth stack', route: '/(auth) (layout)',
    file: 'src/app/(auth)/_layout.tsx',
    role: 'Groups the five pre-login screens with a fade transition; parentheses are a URL-less route group.',
    blocks: [
      { t: 'title', text: 'Auth stack' },
      { t: 'listrow', title: 'welcome.tsx', sub: 'Entry + backend badge', tone: 'primarySoft' },
      { t: 'listrow', title: 'register.tsx', sub: 'Create account', tone: 'primarySoft' },
      { t: 'listrow', title: 'login.tsx', sub: 'Sign in', tone: 'primarySoft' },
      { t: 'listrow', title: 'verify-2fa.tsx', sub: 'OTP gate', tone: 'accentSoft' },
      { t: 'listrow', title: 'forgot-password.tsx', sub: 'Reset link', tone: 'primarySoft' },
    ]},
  { page: 'DHA / 01 Root & Layouts', name: '(tabs)/_layout · Tab bar', route: '/(tabs) (layout)',
    file: 'src/app/(tabs)/_layout.tsx',
    role: 'Defines the four main tabs and Clean Vitality bottom bar (86 pt iOS / 66 pt Android).',
    blocks: [{ t: 'title', text: 'Tabs layout' }], tab: 0 },
  { page: 'DHA / 01 Root & Layouts', name: 'onboarding/_layout · Draft context', route: '/onboarding (layout)',
    file: 'src/app/onboarding/_layout.tsx',
    role: 'Shared OnboardingDraft across 4 wizard screens; pre-fills from existing health data on profile edit.',
    blocks: [
      { t: 'title', text: 'Onboarding draft' },
      { t: 'card', title: 'OnboardingContext', items: [
        { t: 'body', text: 'draft · age, height, weight, goal, activityLevel' },
        { t: 'body', text: 'conditions[], customConditions[], familyHistory' },
        { t: 'body', text: 'region, city, income, currency' },
        { t: 'bodyStrong', text: 'update(patch) · toggleCondition(id) · reset()' },
      ]},
      { t: 'note', text: 'Nothing is written to Firestore until the final step (location.tsx).' },
    ]},

  /* ---------- DHA / 02 Auth ---------- */
  { page: 'DHA / 02 Auth', name: 'welcome.tsx', route: '/(auth)/welcome', file: 'src/app/(auth)/welcome.tsx',
    role: 'Product front door: explains the 3 value pillars, shows the live backend badge and medical disclaimer.',
    blocks: [
      { t: 'spacer', h: 18 },
      { t: 'card', title: 'Logo', pad: 20, items: [
        { t: 'body', text: '🍃', center: true },
      ]},
      { t: 'badge', text: 'Connected to Firebase', tone: 'cardMuted', textTone: 'textMuted' },
      { t: 'title', text: 'Daily Health\nAssistant' },
      { t: 'body', text: 'Your daily guide to BMI, affordable nutrition and realistic exercise — built for life in Cameroon.', tone: 'textMuted', center: true },
      { t: 'card', title: 'Know your numbers', accent: 'primary', items: [
        { t: 'bodyStrong', text: 'Know your numbers' },
        { t: 'small', text: 'Instant BMI with the WHO classification, stored safely in your profile.', tone: 'textMuted' },
      ]},
      { t: 'card', title: 'Eat what you can afford', accent: 'accent', items: [
        { t: 'bodyStrong', text: 'Eat what you can afford' },
        { t: 'small', text: 'Local food suggestions filtered by your region and monthly budget.', tone: 'textMuted' },
      ]},
      { t: 'card', title: 'Move within your limits', accent: 'secondary', items: [
        { t: 'bodyStrong', text: 'Move within your limits' },
        { t: 'small', text: 'Exercises matched to your BMI, age, health history and resources.', tone: 'textMuted' },
      ]},
      { t: 'button', text: 'Create my account' },
      { t: 'button', text: 'I already have an account', variant: 'outline' },
      { t: 'small', text: 'DHA gives general wellness guidance based on WHO BMI standards. It is not a medical diagnosis.', tone: 'textMuted', center: true },
    ]},
  { page: 'DHA / 02 Auth', name: 'register.tsx', route: '/(auth)/register', file: 'src/app/(auth)/register.tsx',
    role: 'Creates the Auth account, user profile, 2FA flag and consent, then sends the user into onboarding.',
    blocks: [
      { t: 'title', text: 'Create your account' },
      { t: 'step', text: 'Step 1 of 4 · takes about 2 minutes', progress: 0.25 },
      { t: 'input', label: 'Full name', placeholder: 'e.g. Aïcha Tchamo' },
      { t: 'input', label: 'Email address', placeholder: 'you@example.com' },
      { t: 'input', label: 'Password', placeholder: 'At least 8 characters' },
      { t: 'input', label: 'Confirm password', placeholder: 'Re-enter your password' },
      { t: 'note', text: 'Password strength: letter + number + 8 characters minimum.' },
      { t: 'body', text: '☐  I consent to storing my health data securely in DHA.', tone: 'textMuted' },
      { t: 'button', text: 'Create account' },
    ]},
  { page: 'DHA / 02 Auth', name: 'login.tsx', route: '/(auth)/login', file: 'src/app/(auth)/login.tsx',
    role: 'Signs in with email/password; if 2FA is enabled it issues an OTP challenge before entering the app.',
    blocks: [
      { t: 'title', text: 'Welcome back' },
      { t: 'body', text: 'Sign in to continue your health journey', tone: 'textMuted' },
      { t: 'input', label: 'Email address', placeholder: 'you@example.com' },
      { t: 'input', label: 'Password', placeholder: 'Your password' },
      { t: 'button', text: 'Sign in' },
      { t: 'body', text: 'Forgot password?', tone: 'primary', bold: true, center: true },
      { t: 'body', text: 'New to DHA? Create an account', tone: 'textMuted', center: true },
    ]},
  { page: 'DHA / 02 Auth', name: 'verify-2fa.tsx', route: '/(auth)/verify-2fa', file: 'src/app/(auth)/verify-2fa.tsx',
    role: 'Second-factor gate: validates a 6-digit hashed, single-use OTP (5-min TTL, 5 attempts).',
    blocks: [
      { t: 'title', text: 'Verification code' },
      { t: 'badge', text: 'Demo mode · code shown on screen', tone: 'accentSoft', textTone: 'accent' },
      { t: 'body', text: 'Enter the 6-digit code to finish signing in.', tone: 'textMuted' },
      { t: 'card', title: 'Demo OTP', tone: 'primarySoft', fill: 'primarySoft', items: [
        { t: 'h2', text: '482 916', tone: 'primary', center: true },
      ]},
      { t: 'input', label: '6-digit code', placeholder: '000000' },
      { t: 'button', text: 'Verify and continue' },
      { t: 'body', text: 'Did not receive it? Resend code', tone: 'primary', center: true },
    ]},
  { page: 'DHA / 02 Auth', name: 'forgot-password.tsx', route: '/(auth)/forgot-password',
    file: 'src/app/(auth)/forgot-password.tsx',
    role: 'Sends a Firebase password-reset email and shows a "Check your inbox" confirmation state.',
    blocks: [
      { t: 'title', text: 'Reset password' },
      { t: 'body', text: 'We will email you a secure reset link', tone: 'textMuted' },
      { t: 'input', label: 'Email address', placeholder: 'you@example.com' },
      { t: 'button', text: 'Send reset link' },
      { t: 'button', text: 'Back to sign in', variant: 'outline' },
    ]},

  /* ---------- DHA / 03 Onboarding ---------- */
  { page: 'DHA / 03 Onboarding', name: 'health.tsx · Step 1 body metrics', route: '/onboarding/health',
    file: 'src/app/onboarding/health.tsx',
    role: 'Collects age/height/weight/goal/activity with SRS validation and shows a live WHO BMI preview.',
    blocks: [
      { t: 'title', text: 'Your body metrics' },
      { t: 'step', text: 'Step 1 of 3 · Metrics', progress: 0.33 },
      { t: 'input', label: 'Age', value: '28', suffix: 'years' },
      { t: 'small', text: 'DHA is designed for adults 18 and over.', tone: 'textMuted' },
      { t: 'input', label: 'Height', value: '172', suffix: 'cm' },
      { t: 'input', label: 'Weight', value: '82', suffix: 'kg' },
      { t: 'bodyStrong', text: 'Your goal' },
      { t: 'segmented', items: ['Lose weight', 'Maintain', 'Gain weight'], active: 1 },
      { t: 'bodyStrong', text: 'How active are you on a normal day?' },
      { t: 'chips', items: ['Mostly sitting', 'Light activity', 'Moderately active', 'Very active'], active: [1] },
      { t: 'card', title: 'Live BMI preview', items: [
        { t: 'caption', text: 'Live BMI preview', tone: 'textMuted' },
        { t: 'metricRow', items: [['BMI', '27.7'], ['Class', 'Overweight'], ['Range', '54.7–73.7']] },
        { t: 'small', text: 'BMI 25 – 29.9 · Healthy weight 54.7–73.7 kg', tone: 'textMuted' },
      ]},
      { t: 'button', text: 'Continue' },
    ]},
  { page: 'DHA / 03 Onboarding', name: 'medical.tsx · Step 2 medical history', route: '/onboarding/medical',
    file: 'src/app/onboarding/medical.tsx',
    role: 'Collects predefined conditions, custom conditions and family ancestry for safety filtering.',
    blocks: [
      { t: 'title', text: 'Medical history' },
      { t: 'step', text: 'Step 2 of 3 · Antecedents', progress: 0.66 },
      { t: 'body', text: 'Antecedents shape which foods and exercises we suggest', tone: 'textMuted' },
      { t: 'chips', items: ['Diabetes', 'Heart disease', 'Hypertension', 'Cancer', 'Allergic reactions', 'Surgical history', 'Mental health'], active: [0, 2] },
      { t: 'input', label: 'Add your own condition', placeholder: 'e.g. asthma' },
      { t: 'button', text: 'Add condition', variant: 'outline', sm: true },
      { t: 'input', label: 'Family ancestry / notes (optional)', placeholder: 'e.g. father had hypertension' },
      { t: 'button', text: 'Continue' },
      { t: 'button', text: 'None of these apply to me', variant: 'ghost' },
    ]},
  { page: 'DHA / 03 Onboarding', name: 'location.tsx · Step 3 location & budget', route: '/onboarding/location',
    file: 'src/app/onboarding/location.tsx',
    role: 'Chooses region/currency/income, computes the hard affordability tier, saves all health data and generates the first advice.',
    blocks: [
      { t: 'title', text: 'Location & budget' },
      { t: 'step', text: 'Step 3 of 3 · Affordability', progress: 1 },
      { t: 'body', text: 'So we only suggest food you can actually afford', tone: 'textMuted' },
      { t: 'bodyStrong', text: 'Region' },
      { t: 'chips', items: ['West', 'Littoral', 'Centre', 'Far North', 'North', 'Adamawa', 'East', 'South', 'South West', 'North West'], active: [0] },
      { t: 'input', label: 'City / town (optional)', placeholder: 'e.g. Bafoussam' },
      { t: 'segmented', items: ['XAF', 'NGN', 'USD', 'EUR'], active: 0 },
      { t: 'input', label: 'Amount per month', value: '45000' },
      { t: 'card', title: 'Affordability tier', fill: 'accentSoft', items: [
        { t: 'bodyStrong', text: 'Budget · tier 1 foods only', tone: 'accent' },
        { t: 'small', text: 'FR-017: foods above your tier are never proposed.', tone: 'textMuted' },
      ]},
      { t: 'button', text: 'Finish & generate my advice' },
    ]},
  { page: 'DHA / 03 Onboarding', name: 'result.tsx · Plan ready', route: '/onboarding/result',
    file: 'src/app/onboarding/result.tsx',
    role: 'Completion summary showing BMI, generated advice preview and the entry to Today or Premium.',
    blocks: [
      { t: 'title', text: 'Your plan is ready' },
      { t: 'card', title: 'BMI', items: [
        { t: 'gauge', value: '27.7', category: 'Overweight · BMI 25–29.9', tone: 'secondary', pct: 0.72 },
        { t: 'small', text: 'Healthy weight for your height: 54.7–73.7 kg', tone: 'textMuted', center: true },
      ]},
      { t: 'card', title: 'Advice headline', accent: 'primary', items: [
        { t: 'h3', text: 'Small consistent changes move the needle' },
        { t: 'body', text: 'A deficit of 300–500 kcal per day is enough. Keep portions steady; cut sugary drinks first.', tone: 'textMuted' },
        { t: 'row', equal: true, items: [{ t: 'badge', text: 'BMI 27.7' }, { t: 'badge', text: 'Rule-based' }] },
      ]},
      { t: 'badge', text: 'Premium · 7-day meal plan', tone: 'secondarySoft', textTone: 'secondary' },
      { t: 'button', text: 'Go to my dashboard' },
      { t: 'button', text: 'See plans', variant: 'outline' },
      { t: 'button', text: 'Start over', variant: 'ghost' },
    ]},

  /* ---------- DHA / 04 Main tabs ---------- */
  { page: 'DHA / 04 Main tabs', name: '(tabs)/index.tsx · Today', route: '/(tabs)/index',
    file: 'src/app/(tabs)/index.tsx',
    role: 'Daily home: greeting, BMI gauge with WHO class, healthy-range delta, metrics, quick actions and Today\'s plan.',
    blocks: [
      { t: 'caption', text: 'Good evening', tone: 'textMuted' },
      { t: 'h1', text: 'Aicha' },
      { t: 'card', title: 'BMI gauge', items: [
        { t: 'gauge', value: '27.7', category: 'Overweight', tone: 'secondary', pct: 0.72 },
        { t: 'small', text: 'Above the healthy band. A moderate deficit plus daily movement helps.', tone: 'textMuted', center: true },
        { t: 'divider' },
        { t: 'metricRow', items: [['Healthy range', '54.7–73.7 kg'], ['To lose', '8.3 kg']] },
      ]},
      { t: 'metricRow', items: [['Weight', '82 kg'], ['Height', '172 cm'], ['Budget', 'Moderate']] },
      { t: 'row', equal: true, items: [
        { t: 'button', text: '+ Log weight', variant: 'outline' },
        { t: 'button', text: 'My advice' },
      ]},
      { t: 'card', title: 'Today’s plan', accent: 'primary', items: [
        { t: 'caption', text: 'Today’s plan', tone: 'textMuted' },
        { t: 'h3', text: 'Small consistent changes move the needle' },
        { t: 'body', text: 'A deficit of 300–500 kcal per day is enough. Keep portions steady; cut sugary drinks first.', tone: 'textMuted' },
        { t: 'small', text: 'Your moderate budget in West: Kokı / Nkokı, Njama-njama / Folong, Patê douce.', tone: 'textMuted' },
      ]},
    ], tab: 0 },
  { page: 'DHA / 04 Main tabs', name: '(tabs)/advice.tsx', route: '/(tabs)/advice',
    file: 'src/app/(tabs)/advice.tsx',
    role: 'Personalised feeding and exercise bundle with condition warnings, hard budget filtering and Premium 7-day plan.',
    blocks: [
      { t: 'title', text: 'My advice' },
      { t: 'caption', text: 'Overweight · Moderate budget · West', tone: 'textMuted' },
      { t: 'card', title: 'Summary', accent: 'primary', items: [
        { t: 'h3', text: 'Small consistent changes move the needle' },
        { t: 'body', text: 'Your BMI is 27.7 (Overweight). For a 28-year-old in West on a moderate budget, the plan below uses local foods you can actually buy.', tone: 'textMuted' },
        { t: 'row', equal: true, items: [{ t: 'badge', text: 'BMI 27.7' }, { t: 'badge', text: 'Rule-based' }] },
      ]},
      { t: 'segmented', items: ['Feeding', 'Exercise'], active: 0 },
      { t: 'card', title: 'What to eat', items: [
        { t: 'h3', text: 'What to eat' },
        { t: 'body', text: '✓  A deficit of 300–500 kcal per day is enough.', tone: 'textMuted' },
        { t: 'body', text: '✓  Diabetes: choose low-glycaemic staples (beans, greens, millet, whole rice).', tone: 'textMuted' },
        { t: 'body', text: '✓  Hypertension: keep added salt under one teaspoon a day.', tone: 'textMuted' },
      ]},
      { t: 'h3', text: 'Affordable foods for you' },
      { t: 'listrow', title: 'Koki / Nkokı', sub: 'Koki beans', tone: 'accentSoft' },
      { t: 'listrow', title: 'Njama-njama / Folong', sub: 'Huckleberry greens', tone: 'accentSoft' },
    ], tab: 1 },
  { page: 'DHA / 04 Main tabs', name: '(tabs)/history.tsx', route: '/(tabs)/history',
    file: 'src/app/(tabs)/history.tsx',
    role: 'BMI trend chart, weight log and advice history; free users see 5 BMI rows and 3 advice records.',
    blocks: [
      { t: 'title', text: 'History' },
      { t: 'caption', text: 'Track how your BMI and advice evolve', tone: 'textMuted' },
      { t: 'card', title: 'BMI trend', items: [
        { t: 'row', equal: true, items: [{ t: 'h3', text: 'BMI trend' }, { t: 'badge', text: 'Latest 27.7', tone: 'accentSoft', textTone: 'accent' }] },
        { t: 'chart', values: [29.1, 28.6, 28.1, 27.7] },
      ]},
      { t: 'h3', text: 'Weight log' },
      { t: 'listrow', title: '79.5 kg · BMI 26.9', sub: 'Overweight · today', tone: 'primarySoft' },
      { t: 'listrow', title: '82 kg · BMI 27.7', sub: 'Overweight · earlier', tone: 'primarySoft' },
      { t: 'note', text: 'Free plan shows 5 BMI entries. Upgrade for full history.', tone: 'secondarySoft' },
    ], tab: 2 },
  { page: 'DHA / 04 Main tabs', name: '(tabs)/profile.tsx', route: '/(tabs)/profile',
    file: 'src/app/(tabs)/profile.tsx',
    role: 'Health profile summary, edit shortcuts, Medical documents, Premium status and sign-out.',
    blocks: [
      { t: 'title', text: 'Profile' },
      { t: 'card', title: 'Identity', items: [
        { t: 'h2', text: 'AT', center: true },
        { t: 'bodyStrong', text: 'Aïcha Tchamo', center: true },
        { t: 'badge', text: '2FA on', tone: 'primarySoft', textTone: 'primary' },
      ]},
      { t: 'card', title: 'Health summary', items: [
        { t: 'metricRow', items: [['BMI', '27.7'], ['Age', '28'], ['Budget', 'Moderate']] },
      ]},
      { t: 'listrow', title: 'Edit metrics', sub: 'Age, height, weight, goal', tone: 'primarySoft' },
      { t: 'listrow', title: 'Medical history', sub: 'Diabetes, Hypertension', tone: 'accentSoft' },
      { t: 'listrow', title: 'Location & budget', sub: 'West · 45 000 XAF', tone: 'secondarySoft' },
      { t: 'button', text: 'Upload a document', variant: 'outline', sm: true },
      { t: 'listrow', title: 'Settings & privacy', sub: 'Appearance, security, 2FA, data export', tone: 'cardMuted' },
      { t: 'button', text: 'Sign out', variant: 'outline' },
    ], tab: 3 },

  /* ---------- DHA / 05 Standalone ---------- */
  { page: 'DHA / 05 Standalone', name: 'log-weight.tsx', route: '/log-weight',
    file: 'src/app/log-weight.tsx',
    role: 'Quick weigh-in: validates weight, recalculates WHO BMI, saves healthData + bmiHistory and regenerates advice.',
    blocks: [
      { t: 'title', text: 'Log weight' },
      { t: 'caption', text: 'A new BMI entry is saved with each log', tone: 'textMuted' },
      { t: 'card', title: 'Current weight', items: [
        { t: 'caption', text: 'Current weight', tone: 'textMuted' },
        { t: 'bodyStrong', text: '82 kg · BMI 27.7' },
      ]},
      { t: 'input', label: 'New weight', value: '79.5', suffix: 'kg' },
      { t: 'card', title: 'Preview', fill: 'accentSoft', items: [
        { t: 'bodyStrong', text: 'Preview · 79.5 kg → BMI 26.9 · Overweight', tone: 'accent' },
      ]},
      { t: 'button', text: 'Save entry' },
    ]},
  { page: 'DHA / 05 Standalone', name: 'subscription.tsx · Premium modal', route: '/subscription',
    file: 'src/app/subscription.tsx',
    role: 'Monthly/Annual plans, Mobile Money payment intent, USSD hints and pending activation (server-confirmed in production).',
    blocks: [
      { t: 'title', text: 'Premium' },
      { t: 'caption', text: 'Unlock the full DHA programme', tone: 'textMuted' },
      { t: 'h3', text: 'Choose your plan' },
      { t: 'card', title: 'Monthly', stroke: 'secondary', items: [
        { t: 'row', equal: true, items: [{ t: 'bodyStrong', text: 'Monthly Premium' }, { t: 'badge', text: 'Selected', tone: 'secondarySoft', textTone: 'secondary' }] },
        { t: 'h2', text: '2 000 XAF / month' },
        { t: 'small', text: '✓ 7-day meal plan · 10 foods · 6 exercises', tone: 'textMuted' },
        { t: 'small', text: '✓ Full history · CSV export', tone: 'textMuted' },
      ]},
      { t: 'card', title: 'Annual', items: [
        { t: 'row', equal: true, items: [{ t: 'bodyStrong', text: 'Annual Premium' }, { t: 'badge', text: 'Save 17%', tone: 'primarySoft', textTone: 'primary' }] },
        { t: 'h2', text: '20 000 XAF / year' },
        { t: 'small', text: '✓ Everything monthly + auto-renew', tone: 'textMuted' },
      ]},
      { t: 'h3', text: 'Pay with Mobile Money' },
      { t: 'chips', items: ['MTN MoMo', 'Orange Money'], active: [0] },
      { t: 'input', label: 'Mobile Money number', placeholder: '6XX XXX XXX' },
      { t: 'note', text: 'Dial *126# (MTN) or #150*47# (Orange) to approve the request.' },
      { t: 'button', text: 'I have approved the payment', variant: 'secondary' },
    ]},
  { page: 'DHA / 05 Standalone', name: 'settings.tsx', route: '/settings',
    file: 'src/app/settings.tsx',
    role: 'Appearance, 2FA, password change, reminders, CSV export, privacy policy, account deletion and sign-out.',
    blocks: [
      { t: 'title', text: 'Settings' },
      { t: 'caption', text: 'Appearance, security and privacy', tone: 'textMuted' },
      { t: 'h3', text: 'Appearance' },
      { t: 'segmented', items: ['Light', 'Dark', 'System'], active: 0 },
      { t: 'h3', text: 'Security' },
      { t: 'listrow', title: 'Two-factor authentication', sub: 'Require a 6-digit code at sign-in', tone: 'primarySoft' },
      { t: 'listrow', title: 'Change password', sub: 'Current + new password', tone: 'cardMuted' },
      { t: 'h3', text: 'Your data' },
      { t: 'listrow', title: 'Export my data', sub: 'Share a CSV of your BMI history', tone: 'accentSoft' },
      { t: 'listrow', title: 'Privacy policy', sub: 'How your health data is stored', tone: 'cardMuted' },
      { t: 'listrow', title: 'Delete my account', sub: 'Permanently removes your profile', tone: 'dangerSoft' },
      { t: 'button', text: 'Sign out', variant: 'outline' },
    ]},
  { page: 'DHA / 05 Standalone', name: '+not-found.tsx', route: '/+not-found',
    file: 'src/app/+not-found.tsx',
    role: 'Catch-all fallback for unknown URLs so the user is never stranded on a blank screen.',
    blocks: [
      { t: 'spacer', h: 140 },
      { t: 'h1', text: 'Page not found', center: true },
      { t: 'body', text: 'This screen does not exist in DHA.', tone: 'textMuted', center: true },
      { t: 'button', text: 'Go home' },
    ]},
];

/* ======================= GENERATOR ======================= */
async function deleteOldPages() {
  STAGE = 'deleteOldPages';
  const names = new Set(['DHA / Design System', 'DHA / 01 Root & Layouts', 'DHA / 02 Auth',
    'DHA / 03 Onboarding', 'DHA / 04 Main tabs', 'DHA / 05 Standalone']);
  const isOurs = (p) => names.has(p.name) || p.name.startsWith('DHA / Dark ·');
  let safe = figma.root.children.find((p) => !isOurs(p));
  if (!safe) { safe = figma.createPage(); S(safe, 'name', 'Page 1'); }
  if (figma.currentPage && isOurs(figma.currentPage)) await figma.setCurrentPageAsync(safe);
  for (let i = figma.root.children.length - 1; i >= 0; i--) {
    const p = figma.root.children[i];
    if (isOurs(p) && p !== safe) { try { p.remove(); } catch (e) {} }
  }
}
async function loadFonts() {
  STAGE = 'loadFonts';
  try { await figma.loadFontAsync(fontRegular); await figma.loadFontAsync(fontBold); }
  catch (e) { fontRegular = { family: 'Roboto', style: 'Regular' }; fontBold = { family: 'Roboto', style: 'Bold' };
    await figma.loadFontAsync(fontRegular); await figma.loadFontAsync(fontBold); }
}
function createStyles() {
  STAGE = 'createStyles';
  Object.keys(PALETTES.light).forEach((key) => {
    ['light', 'dark'].forEach((mode) => {
      const s = figma.createPaintStyle();
      S(s, 'name', 'DHA/' + mode[0].toUpperCase() + mode.slice(1) + '/' + key);
      S(s, 'paints', solid(PALETTES[mode][key]));
    });
  });
  Object.keys(TYPO).forEach((key) => {
    const st = figma.createTextStyle();
    S(st, 'name', 'DHA/Type/' + key);
    S(st, 'fontName', (TYPO[key].bold) ? fontBold : fontRegular);
    S(st, 'fontSize', TYPO[key].size);
    S(st, 'fills', solid(P.text));
  });
}
async function buildDesignSystem() {
  STAGE = 'buildDesignSystem';
  const page = figma.createPage(); S(page, 'name', 'DHA / Design System');
  await figma.setCurrentPageAsync(page);
  createStyles();
  let y = 40;
  label(page, 'DHA · Clean Vitality Design System', 40, y, 700, { variant: 'display' }); y += 60;
  label(page, 'Source: src/constants/theme.ts  ·  Light & Dark palettes  ·  Radius 10/14/18/22  ·  Touch target 44',
    40, y, 800, { variant: 'body', tone: 'textMuted' }); y += 40;

  ['light', 'dark'].forEach((mode) => {
    const pal = PALETTES[mode];
    const keys = ['background','card','primary','primarySoft','secondary','secondarySoft','accent','accentSoft','text','textMuted','border'];
    const box = stack(page, 40, y, 760, 190, { name: 'Palette ' + mode, fill: mode === 'dark' ? PALETTES.dark.background : PALETTES.light.background,
      stroke: PALETTES.light.border, radius: RADIUS.lg, pad: 16, gap: 0, auto: false });
    label(box, mode.toUpperCase() + ' PALETTE', 0, 8, 720, { variant: 'h3', tone: mode === 'dark' ? '#F1F5F9' : '#0F172A' });
    keys.forEach((k, i) => {
      const cx = 12 + (i % 6) * 122, cy = 44 + Math.floor(i / 6) * 70;
      rect(box, cx, cy, 110, 34, { fill: pal[k], stroke: '#CBD5D1', radius: 8 });
      label(box, k + ' ' + pal[k], cx, cy + 38, 114, { variant: 'small',
        tone: mode === 'dark' ? '#94A3B8' : '#5B6B78' });
    });
    y += 214;
  });

  const tyBox = stack(page, 40, y, 760, 300, { name: 'Typography scale', fill: 'card', stroke: 'border',
    radius: RADIUS.lg, pad: 18, auto: false });
  label(tyBox, 'TYPOGRAPHY · Inter (tabular numerals on metrics)', 0, 8, 720, { variant: 'h3' });
  let ty = 40;
  ['display','h1','h2','h3','body','caption'].forEach((k) => {
    label(tyBox, k + '  ·  ' + TYPO[k].size + ' pt', 0, ty, 700, { variant: k });
    ty += TYPO[k].h + 8;
  });
  y += 322;

  const cmBox = stack(page, 40, y, 760, 220, { name: 'Core components', fill: 'card', stroke: 'border',
    radius: RADIUS.lg, pad: 18, auto: false });
  label(cmBox, 'CORE COMPONENTS (editable masters)', 0, 8, 720, { variant: 'h3' });
  const btn = figma.createComponent(); S(btn, 'name', 'Button / Primary'); btn.resize(180, 52);
  S(btn, 'fills', solid(P.primary)); S(btn, 'cornerRadius', RADIUS.md);
  label(btn, 'My advice', 0, 0, 180, { variant: 'bodyStrong', tone: 'onPrimary', center: true, h: 52 });
  cmBox.appendChild(btn); S(btn, 'x', 18); S(btn, 'y', 50);
  const cd = figma.createComponent(); S(cd, 'name', 'Card'); cd.resize(200, 92);
  S(cd, 'fills', solid(P.card)); S(cd, 'strokes', solid(P.border)); S(cd, 'cornerRadius', RADIUS.lg);
  label(cd, 'Card title', 14, 16, 170, { variant: 'h3' });
  label(cd, 'Clean Vitality · radius 18', 14, 48, 170, { variant: 'small', tone: 'textMuted' });
  cmBox.appendChild(cd); S(cd, 'x', 220); S(cd, 'y', 50);
  const inp = figma.createComponent(); S(inp, 'name', 'Input'); inp.resize(200, 52);
  S(inp, 'fills', solid(P.card)); S(inp, 'strokes', solid(P.border)); S(inp, 'cornerRadius', RADIUS.md);
  label(inp, 'you@example.com', 14, 0, 172, { variant: 'body', tone: 'textMuted', h: 52 });
  cmBox.appendChild(inp); S(inp, 'x', 442); S(inp, 'y', 50);
  pill(cmBox, 18, 124, 'Budget', 'primarySoft', 'primary');
  pill(cmBox, 110, 124, 'Rule-based', 'accentSoft', 'accent');
  pill(cmBox, 230, 124, 'Premium', 'secondarySoft', 'secondary');
  return page;
}

function buildScreen(spec, suffix) {
  STAGE = 'screen:' + spec.name;
  const frame = figma.createFrame();
  S(frame, 'name', spec.name + suffix);
  frame.resize(W, H);
  S(frame, 'fills', solid(P.background));
  S(frame, 'clipsContent', true);
  frame.setPluginData('route', spec.route);
  frame.setPluginData('file', spec.file);
  frame.setPluginData('role', spec.role);
  let y = 0;
  spec.blocks.forEach((b) => {
    const h = drawBlock(frame, b, 20, y, W - 40);
    y += h + (b.gap === undefined ? 12 : b.gap);
  });
  if (spec.tab !== undefined) tabBar(frame, spec.tab);
  return frame;
}

async function generate(withDark) {
  if (typeof figma.loadAllPagesAsync === 'function') await figma.loadAllPagesAsync();
  await loadFonts();
  await deleteOldPages();
  P = PALETTES.light;
  await buildDesignSystem();
  const pageOrder = ['DHA / 01 Root & Layouts', 'DHA / 02 Auth', 'DHA / 03 Onboarding',
    'DHA / 04 Main tabs', 'DHA / 05 Standalone'];
  const pages = {};
  pageOrder.forEach((n) => { pages[n] = figma.createPage(); pages[n].name = n; });
  let count = 0;
  for (const n of pageOrder) {
    await figma.setCurrentPageAsync(pages[n]);
    let x = 0;
    for (const spec of SCREENS.filter((s) => s.page === n)) {
      const f = buildScreen(spec, '');
      pages[spec.page].appendChild(f);
      S(f, 'x', x); S(f, 'y', 0);
      f.setPluginData('mode', 'light');
      count++;
      x += W + 60;
    }
  }
  if (withDark) {
    P = PALETTES.dark;
    const darkPage = figma.createPage(); S(darkPage, 'name', 'DHA / Dark · 22 screens');
    await figma.setCurrentPageAsync(darkPage);
    let dx = 0;
    SCREENS.forEach((spec) => {
      const f = buildScreen(spec, ' · dark');
      darkPage.appendChild(f);
      S(f, 'x', dx); S(f, 'y', 0); dx += W + 60;
      f.setPluginData('mode', 'dark');
    });
    count += SCREENS.length;
  }
  P = PALETTES.light;
  await figma.setCurrentPageAsync(pages['DHA / 02 Auth']);
  figma.notify('DHA: ' + count + ' screens + design system created');
  figma.ui.postMessage({ type: 'done', count, warnings: WARNINGS.slice(0, 10) });
}

figma.showUI(__html__, { width: 320, height: 330, themeColors: true });
figma.ui.onmessage = async (msg) => {
  if (msg.type === 'generate') {
    try { await generate(Boolean(msg.dark)); }
    catch (err) {
      const detail = String(err && err.message || err) + ' @ ' + STAGE + (WARNINGS.length ? ' | ' + WARNINGS.slice(-3).join(' | ') : '');
      figma.ui.postMessage({ type: 'error', message: detail });
    }
  }
};
