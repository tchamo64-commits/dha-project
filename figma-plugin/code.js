/* ============================================================================
 * DHA — Design System & 22 Screens generator (Figma Plugin API, no network)
 * Source of truth: src/constants/theme.ts + the 22 routes in src/app/
 * Clean Vitality palette (light + dark), 390x844 frames, true Auto Layout.
 * Every flow container uses Figma Auto Layout + auto-height text, so blocks
 * cannot overlap even when copy wraps onto extra lines.
 * ========================================================================== */

const W = 390;
const H = 844;
const CW = W - 40; // content width inside screen padding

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

function fillW(n) { S(n, 'layoutSizingHorizontal', 'FILL'); return n; }
function fillAll(n) { S(n, 'layoutSizingHorizontal', 'FILL'); S(n, 'layoutSizingVertical', 'FILL'); return n; }

/** Auto Layout frame. sizing = [primaryAxisSizingMode, counterAxisSizingMode]. */
function box(parent, opts = {}) {
  const n = figma.createFrame();
  S(n, 'name', opts.name || 'Frame');
  n.resize(opts.w || CW, opts.h || 40);
  S(n, 'fills', opts.fill ? solid(col(opts.fill)) : []);
  if (opts.stroke) { S(n, 'strokes', solid(col(opts.stroke))); S(n, 'strokeWeight', opts.strokeWeight || 1); }
  if (opts.radius !== undefined) S(n, 'cornerRadius', opts.radius);
  S(n, 'clipsContent', opts.clip === true);
  if (opts.layout !== false) {
    S(n, 'layoutMode', opts.row ? 'HORIZONTAL' : 'VERTICAL');
    S(n, 'itemSpacing', opts.gap === undefined ? 8 : opts.gap);
    if (opts.pad !== undefined) {
      S(n, 'paddingTop', opts.pad); S(n, 'paddingBottom', opts.pad);
      S(n, 'paddingLeft', opts.pad); S(n, 'paddingRight', opts.pad);
    }
    if (opts.padH !== undefined) { S(n, 'paddingLeft', opts.padH); S(n, 'paddingRight', opts.padH); }
    if (opts.padV !== undefined) { S(n, 'paddingTop', opts.padV); S(n, 'paddingBottom', opts.padV); }
    if (opts.sizing) { S(n, 'primaryAxisSizingMode', opts.sizing[0]); S(n, 'counterAxisSizingMode', opts.sizing[1]); }
    else if (opts.row) { S(n, 'primaryAxisSizingMode', 'HUG'); S(n, 'counterAxisSizingMode', 'HUG'); }
    else { S(n, 'primaryAxisSizingMode', 'AUTO'); S(n, 'counterAxisSizingMode', 'FIXED'); }
    if (opts.middle) S(n, 'counterAxisAlignItems', 'CENTER');
    if (opts.centerBoth) { S(n, 'primaryAxisAlignItems', 'CENTER'); S(n, 'counterAxisAlignItems', 'CENTER'); }
    if (opts.wrap) { S(n, 'layoutWrap', 'WRAP'); S(n, 'counterAxisSpacing', opts.rowGap === undefined ? 8 : opts.rowGap); }
  }
  parent.appendChild(n);
  if (opts.fillW) fillW(n);
  if (opts.fillAll) fillAll(n);
  if (opts.abs) { S(n, 'x', opts.abs[0]); S(n, 'y', opts.abs[1]); S(n, 'layoutPositioning', 'ABSOLUTE'); }
  return n;
}

function rule(parent, w, h, fill, radius) {
  const n = figma.createRectangle();
  S(n, 'name', fill || 'Shape');
  n.resize(w, h);
  S(n, 'fills', fill ? solid(col(fill)) : []);
  if (radius !== undefined) S(n, 'cornerRadius', radius);
  parent.appendChild(n);
  return n;
}

/** Auto-height text: Figma computes the height from wrapped lines. */
function txt(parent, chars, opts = {}) {
  const ty = TYPO[opts.variant || 'body'] || TYPO.body;
  const n = figma.createText();
  const str = String(chars === undefined || chars === null ? '' : chars);
  S(n, 'name', opts.name || str.slice(0, 32) || 'Text');
  S(n, 'fontName', (opts.bold || ty.bold) ? fontBold : fontRegular);
  S(n, 'fontSize', opts.size || ty.size);
  S(n, 'characters', str);
  S(n, 'textAutoResize', opts.hug ? 'WIDTH_AND_HEIGHT' : 'HEIGHT');
  S(n, 'fills', solid(col(opts.tone || 'text')));
  if (opts.center) S(n, 'textAlignHorizontal', 'CENTER');
  if (opts.right) S(n, 'textAlignHorizontal', 'RIGHT');
  parent.appendChild(n);
  if (!opts.hug) { if (opts.w) n.resize(opts.w, ty.h); else S(n, 'layoutSizingHorizontal', 'FILL'); }
  return n;
}

function pill(parent, textStr, tone = 'primarySoft', textTone = 'primary', h = 26) {
  const n = box(parent, { name: 'Badge ' + textStr, row: true, h, fill: tone,
    radius: RADIUS.pill, padH: 10, gap: 0, middle: true, sizing: ['HUG', 'FIXED'] });
  txt(n, textStr, { variant: 'small', bold: true, tone: textTone, hug: true });
  return n;
}

/* ------------------------- block renderer (Auto Layout) ------------------------- */
function drawBlock(parent, b, w) {
  const t = b.t;
  STAGE = 'block:' + t + '(' + String(b.text || b.title || '').slice(0, 30) + ')';

  if (t === 'title' || t === 'h1') txt(parent, b.text, { variant: 'h1', center: !!b.center });
  else if (t === 'h2') txt(parent, b.text, { variant: 'h2', center: !!b.center });
  else if (t === 'h3') txt(parent, b.text, { variant: 'h3', center: !!b.center });
  else if (t === 'body' || t === 'caption' || t === 'small') {
    const link = txt(parent, b.text, { variant: t, tone: b.tone || 'textMuted', bold: b.bold, center: b.center });
    if (b.nav) link.setPluginData('dhaHotspot', b.nav);
  }

  else if (t === 'button') {
    const v = b.variant || 'primary';
    const fill = v === 'primary' ? 'primary' : v === 'secondary' ? 'secondary'
      : v === 'accent' ? 'accent' : v === 'danger' ? 'danger' : v === 'soft' ? 'primarySoft' : 'card';
    const tone = (v === 'outline' || v === 'ghost' || v === 'soft') ? 'primary'
      : v === 'danger' ? '#FFFFFF' : v === 'accent' ? '#FFFFFF' : 'onPrimary';
    const n = box(parent, { name: 'Button · ' + b.text, row: true, w, h: b.sm ? 44 : 52,
      fill, radius: RADIUS.md, stroke: v === 'outline' ? 'border' : undefined,
      middle: true, centerBoth: true, sizing: ['FIXED', 'FIXED'] });
    n.setPluginData('dhaHotspot', b.text);
    txt(n, b.text, { variant: 'bodyStrong', tone, center: true });
  }

  else if (t === 'input') {
    const wrap = box(parent, { name: 'Input group', w, gap: 4, sizing: ['AUTO', 'FIXED'] });
    if (b.label) txt(wrap, b.label, { variant: 'caption', bold: true, tone: 'text' });
    const n = box(wrap, { name: 'Input · ' + (b.label || b.placeholder), row: true,
      w, h: 52, fill: 'card', stroke: b.error ? 'danger' : 'border', radius: RADIUS.md,
      padH: 14, gap: 8, middle: true, sizing: ['FIXED', 'FIXED'] });
    txt(n, b.value || b.placeholder || '', { variant: 'body', tone: b.value ? 'text' : 'textMuted' });
    if (b.suffix) txt(n, b.suffix, { variant: 'caption', tone: 'textMuted', right: true, hug: true });
  }

  else if (t === 'badge') {
    const p = pill(parent, b.text, b.tone || 'primarySoft', b.textTone || 'primary');
    p.setPluginData('dhaHotspot', b.nav || ('BADGE:' + b.text));
  }

  else if (t === 'divider') rule(parent, w, 1, 'border');

  else if (t === 'spacer') box(parent, { name: 'Spacer', layout: false, w, h: b.h || 8 });

  else if (t === 'step') {
    const g = box(parent, { name: 'Progress step', w, gap: 6, sizing: ['AUTO', 'FIXED'] });
    txt(g, b.text, { variant: 'small', tone: 'textMuted' });
    const bar = box(g, { name: 'Progress track', layout: false, w, h: 5, fill: 'border', radius: RADIUS.pill });
    rule(bar, Math.max(8, w * (b.progress || 0.33)), 5, 'primary', RADIUS.pill);
  }

  else if (t === 'segmented') {
    const n = box(parent, { name: 'Segmented control', row: true, w, h: 44, gap: 4, pad: 4,
      fill: 'cardMuted', radius: RADIUS.md, sizing: ['FIXED', 'FIXED'] });
    b.items.forEach((it, i) => {
      const active = i === (b.active || 0);
      const seg = box(n, { name: 'Segment ' + it, row: true, h: 36, fill: active ? 'card' : undefined,
        stroke: active ? 'border' : undefined, radius: RADIUS.sm, centerBoth: true,
        sizing: ['FIXED', 'FIXED'], fillW: true });
      seg.setPluginData('dhaHotspot', 'SEG:' + it);
      txt(seg, it, { variant: 'bodyStrong', tone: active ? 'text' : 'textMuted', center: true });
    });
  }

  else if (t === 'chips') {
    const n = box(parent, { name: 'Chips', row: true, w, gap: 8, rowGap: 8, wrap: true,
      sizing: ['FIXED', 'AUTO'] });
    b.items.forEach((it, i) => {
      const selected = (b.active || []).includes(i);
      const chip = box(n, { name: 'Chip ' + it, row: true, h: 34, padH: 12,
        fill: selected ? 'accentSoft' : 'card', stroke: selected ? 'accent' : 'border',
        radius: RADIUS.pill, middle: true, sizing: ['HUG', 'FIXED'] });
      chip.setPluginData('dhaHotspot', 'CHIP:' + it);
      txt(chip, it, { variant: 'small', bold: selected, tone: selected ? 'accent' : 'text', hug: true });
    });
  }

  else if (t === 'gauge') {
    const n = box(parent, { name: 'BMI gauge', layout: false, w, h: 192 });
    const cx = w / 2, cy = 88, r = 70;
    const outer = figma.createEllipse();
    S(outer, 'name', 'BMI ring track'); outer.resize(r * 2, r * 2);
    S(outer, 'x', cx - r); S(outer, 'y', cy - r); S(outer, 'fills', solid('border'));
    S(outer, 'arcData', { startingAngle: -Math.PI / 2, endingAngle: Math.PI * 1.5, innerRadius: 0.78 });
    n.appendChild(outer);
    const pct = Math.min(0.95, Math.max(0.15, (b.pct || 0.72)));
    const arc = figma.createEllipse();
    S(arc, 'name', 'BMI ring progress'); arc.resize(r * 2, r * 2);
    S(arc, 'x', cx - r); S(arc, 'y', cy - r); S(arc, 'fills', solid(col(b.tone || 'secondary')));
    S(arc, 'arcData', { startingAngle: -Math.PI / 2, endingAngle: -Math.PI / 2 + Math.PI * 2 * pct, innerRadius: 0.78 });
    n.appendChild(arc);
    const v = txt(n, b.value || '27.7', { variant: 'metric', tone: b.tone || 'secondary', center: true });
    S(v, 'x', cx - 70); S(v, 'y', cy - 30); v.resize(140, 48);
    const u = txt(n, 'kg/m²', { variant: 'small', tone: 'textMuted', center: true });
    S(u, 'x', cx - 50); S(u, 'y', cy + 22); u.resize(100, 16);
    const c = txt(n, b.category || 'Overweight', { variant: 'small', bold: true, tone: b.tone || 'secondary', center: true });
    S(c, 'x', 10); S(c, 'y', 166); c.resize(w - 20, 18);
  }

  else if (t === 'chart') {
    const n = box(parent, { name: 'BMI trend chart', layout: false, w, h: 132, fill: 'cardMuted', radius: RADIUS.md });
    const vals = b.values || [28.8, 28.2, 27.9, 27.7];
    const bw = (w - 48) / vals.length - 8;
    vals.forEach((v, i) => {
      const bh = Math.max(22, Math.min(76, 96 - (v - 24) * 10));
      const bx = 24 + i * (bw + 8);
      const bar = rule(n, bw, bh, i === vals.length - 1 ? 'secondary' : 'primarySoft', 6);
      S(bar, 'x', bx); S(bar, 'y', 118 - bh);
      const lb = txt(n, String(v), { variant: 'small', tone: 'textMuted', center: true });
      S(lb, 'x', bx); S(lb, 'y', 120 - bh - 18); lb.resize(bw, 16);
    });
  }

  else if (t === 'metricRow') {
    const n = box(parent, { name: 'Metrics row', row: true, w, h: 64, gap: 8, sizing: ['FIXED', 'FIXED'] });
    (b.items || []).forEach((it) => {
      const tile = box(n, { name: 'MetricTile ' + it[0], pad: 10, gap: 3, fill: 'card',
        stroke: 'border', radius: RADIUS.md, fillW: true });
      txt(tile, it[0], { variant: 'small', tone: 'textMuted' });
      txt(tile, it[1], { variant: 'bodyStrong', bold: true });
    });
  }

  else if (t === 'card') {
    const pad = b.pad === undefined ? 14 : b.pad;
    const card = box(parent, { name: b.title ? 'Card · ' + b.title : 'Card',
      w, pad, gap: b.gap === undefined ? 8 : b.gap,
      fill: b.fill || 'card', stroke: 'border', radius: b.radius || RADIUS.lg,
      sizing: ['AUTO', 'FIXED'] });
    if (b.accent) rule(card, w - 2 * pad, 4, b.accent, 3);
    b.items.forEach((it) => drawBlock(card, it, w - 2 * pad));
  }

  else if (t === 'row') {
    const gap = b.gap === undefined ? 10 : b.gap;
    if (b.equal) {
      const n = box(parent, { name: 'Equal row', row: true, w, gap, sizing: ['FIXED', 'AUTO'] });
      b.items.forEach((it) => {
        const cell = box(n, { name: 'Column', sizing: ['AUTO', 'FIXED'], fillW: true });
        drawBlock(cell, it, (w - gap * (b.items.length - 1)) / b.items.length);
      });
    } else {
      let used = 0;
      b.items.forEach((it) => { used += (it.w || 100) + gap; });
      const n = box(parent, { name: 'Row', row: true, w, gap, sizing: ['FIXED', 'AUTO'] });
      b.items.forEach((it) => {
        const cw = it.w || Math.max(60, (w - used + (it.w || 100)) / b.items.length);
        const cell = box(n, { name: 'Column', w: cw, sizing: ['AUTO', 'FIXED'] });
        drawBlock(cell, it, cw);
      });
    }
  }

  else if (t === 'listrow') {
    const n = box(parent, { name: 'ListRow · ' + (b.title || ''), row: true, w, h: 62,
      fill: 'card', stroke: 'border', radius: RADIUS.md, padH: 12, gap: 12,
      middle: true, sizing: ['FIXED', 'FIXED'] });
    n.setPluginData('dhaHotspot', b.title || '');
    box(n, { name: 'Icon tile', layout: false, w: 44, h: 44, fill: b.tone || 'primarySoft', radius: RADIUS.sm });
    const tx = box(n, { name: 'Text', gap: 2, sizing: ['AUTO', 'FIXED'], fillW: true });
    txt(tx, b.title || '', { variant: 'bodyStrong' });
    if (b.sub) txt(tx, b.sub, { variant: 'small', tone: 'textMuted' });
    txt(n, '›', { variant: 'h2', tone: 'textMuted', hug: true });
  }

  else if (t === 'note') {
    const n = box(parent, { name: 'Inline notice', pad: 12,
      fill: b.tone || 'warningSoft', radius: RADIUS.md, sizing: ['AUTO', 'FIXED'] });
    n.setPluginData('dhaHotspot', b.nav || ('NOTE:' + b.text));
    txt(n, b.text, { variant: 'small' });
  }
}

function tabBar(parent, active) {
  const n = box(parent, { name: 'Bottom tab bar', row: true, w: W, h: 76,
    fill: 'tabBar', padH: 8, padV: 10, gap: 0, sizing: ['FIXED', 'FIXED'], fillW: true });
  S(n, 'marginLeft', -20); S(n, 'marginRight', -20);
  const tabs = [['Today', 'pulse'], ['Advice', 'nutrition'], ['History', 'trending-up'], ['Profile', 'person']];
  tabs.forEach((tb, i) => {
    const on = i === active;
    const cell = box(n, { name: 'Tab ' + tb[0], gap: 5, centerBoth: true, fillW: true });
    cell.setPluginData('dhaHotspot', 'TAB:' + tb[0]);
    box(cell, { name: 'Icon ' + tb[1], layout: false, w: 22, h: 22, fill: on ? 'primary' : 'border', radius: 11 });
    txt(cell, tb[0], { variant: 'small', bold: on, tone: on ? 'primary' : 'tabBarInactive', center: true });
  });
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
      { t: 'body', text: 'Forgot password?', tone: 'primary', bold: true, center: true, nav: 'forgot-password.tsx' },
      { t: 'body', text: 'New to DHA? Create an account', tone: 'textMuted', center: true, nav: 'register.tsx' },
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
      { t: 'note', text: 'Free plan shows 5 BMI entries. Upgrade for full history.', tone: 'secondarySoft', nav: 'subscription.tsx' },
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
  const isOurs = (p) => p.name.startsWith('DHA /');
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
  const root = box(page, { name: 'Clean Vitality board', w: 900, pad: 32, gap: 24,
    sizing: ['AUTO', 'FIXED'] });
  S(root, 'x', 40); S(root, 'y', 40);
  txt(root, 'DHA · Clean Vitality Design System', { variant: 'display' });
  txt(root, 'Source: src/constants/theme.ts  ·  Light & Dark palettes  ·  Radius 10/14/18/22  ·  Touch target 44',
    { variant: 'body', tone: 'textMuted' });

  ['light', 'dark'].forEach((mode) => {
    const pal = PALETTES[mode];
    const sec = box(root, { name: 'Palette ' + mode, w: 836, pad: 16, gap: 14,
      fill: mode === 'dark' ? PALETTES.dark.background : PALETTES.light.background,
      stroke: 'border', radius: RADIUS.lg, sizing: ['AUTO', 'FIXED'] });
    txt(sec, mode.toUpperCase() + ' PALETTE', { variant: 'h3',
      tone: mode === 'dark' ? '#F1F5F9' : '#0F172A' });
    const grid = box(sec, { name: 'Swatches', row: true, w: 804, gap: 12, rowGap: 12,
      wrap: true, sizing: ['FIXED', 'AUTO'] });
    ['background','card','cardMuted','primary','primarySoft','secondary','secondarySoft',
      'accent','accentSoft','text','textMuted','border'].forEach((k) => {
      const sw = box(grid, { name: 'Swatch ' + k, w: 120, gap: 4, sizing: ['AUTO', 'FIXED'] });
      box(sw, { name: 'Fill ' + k, layout: false, w: 120, h: 40,
        fill: pal[k], stroke: '#CBD5D1', radius: 8 });
      txt(sw, k + ' ' + pal[k], { variant: 'small',
        tone: mode === 'dark' ? '#94A3B8' : '#5B6B78', w: 120 });
    });
  });

  const tyBox = box(root, { name: 'Typography scale', w: 836, pad: 18, gap: 8,
    fill: 'card', stroke: 'border', radius: RADIUS.lg, sizing: ['AUTO', 'FIXED'] });
  txt(tyBox, 'TYPOGRAPHY · Inter (tabular numerals on metrics)', { variant: 'h3' });
  ['display','h1','h2','h3','body','caption'].forEach((k) =>
    txt(tyBox, k + '  ·  ' + TYPO[k].size + ' pt', { variant: k }));

  const cmBox = box(root, { name: 'Core components', w: 836, pad: 18, gap: 16,
    fill: 'card', stroke: 'border', radius: RADIUS.lg, sizing: ['AUTO', 'FIXED'] });
  txt(cmBox, 'CORE COMPONENTS (editable masters)', { variant: 'h3' });
  const mr = box(cmBox, { name: 'Component masters', row: true, gap: 14, sizing: ['HUG', 'HUG'] });

  const btn = figma.createComponent(); S(btn, 'name', 'Button / Primary'); btn.resize(180, 52);
  S(btn, 'fills', solid(P.primary)); S(btn, 'cornerRadius', RADIUS.md);
  S(btn, 'layoutMode', 'HORIZONTAL'); S(btn, 'primaryAxisAlignItems', 'CENTER');
  S(btn, 'counterAxisAlignItems', 'CENTER');
  mr.appendChild(btn);
  txt(btn, 'My advice', { variant: 'bodyStrong', tone: 'onPrimary', center: true });

  const cd = figma.createComponent(); S(cd, 'name', 'Card'); cd.resize(200, 92);
  S(cd, 'fills', solid(P.card)); S(cd, 'strokes', solid(P.border)); S(cd, 'cornerRadius', RADIUS.lg);
  S(cd, 'layoutMode', 'VERTICAL'); S(cd, 'paddingTop', 16); S(cd, 'paddingLeft', 14); S(cd, 'itemSpacing', 10);
  mr.appendChild(cd);
  txt(cd, 'Card title', { variant: 'h3', w: 172 });
  txt(cd, 'Clean Vitality · radius 18', { variant: 'small', tone: 'textMuted', w: 172 });

  const inp = figma.createComponent(); S(inp, 'name', 'Input'); inp.resize(200, 52);
  S(inp, 'fills', solid(P.card)); S(inp, 'strokes', solid(P.border)); S(inp, 'cornerRadius', RADIUS.md);
  S(inp, 'layoutMode', 'HORIZONTAL'); S(inp, 'paddingLeft', 14); S(inp, 'counterAxisAlignItems', 'CENTER');
  mr.appendChild(inp);
  txt(inp, 'you@example.com', { variant: 'body', tone: 'textMuted', w: 172 });

  const pr = box(cmBox, { name: 'Badges', row: true, gap: 10, sizing: ['HUG', 'HUG'] });
  pill(pr, 'Budget', 'primarySoft', 'primary');
  pill(pr, 'Rule-based', 'accentSoft', 'accent');
  pill(pr, 'Premium', 'secondarySoft', 'secondary');
  return page;
}

function buildScreen(spec, suffix) {
  STAGE = 'screen:' + spec.name;
  const hasTabs = spec.tab !== undefined;
  const frame = box(figma.currentPage, { name: spec.name + suffix, w: W, h: H,
    fill: P.background, clip: !hasTabs, gap: 8, padH: 20, padV: 0,
    sizing: hasTabs ? ['AUTO', 'FIXED'] : ['FIXED', 'FIXED'] });
  S(frame, 'paddingTop', 36);
  S(frame, 'paddingBottom', hasTabs ? 0 : 24);
  if (hasTabs) S(frame, 'minHeight', H);
  frame.setPluginData('route', spec.route);
  frame.setPluginData('file', spec.file);
  frame.setPluginData('role', spec.role);
  spec.blocks.forEach((b) => drawBlock(frame, b, CW));
  if (hasTabs) {
    const spacer = box(frame, { name: 'Flexible space', layout: false, w: CW, h: 8, fillW: true });
    S(spacer, 'layoutSizingVertical', 'FILL');
    tabBar(frame, spec.tab);
  }
  return frame;
}

/* --------------------- PROTOTYPE NAVIGATION MAP ---------------------
 * Key: "<screen short name>|<hotspot label>" or "<hotspot label>" (global).
 * Every destination is a top-level frame on the same prototype page.
 * -------------------------------------------------------------------- */
const ROUTES = {
  'welcome.tsx|Create my account': 'register.tsx',
  'welcome.tsx|I already have an account': 'login.tsx',
  'register.tsx|Create account': 'verify-2fa.tsx',
  'login.tsx|Sign in': 'verify-2fa.tsx',
  'login.tsx|forgot-password.tsx': 'forgot-password.tsx',
  'login.tsx|register.tsx': 'register.tsx',
  'verify-2fa.tsx|Verify and continue': 'health.tsx',
  'forgot-password.tsx|Send reset link': 'login.tsx',
  'forgot-password.tsx|Back to sign in': 'login.tsx',
  'health.tsx|Continue': 'medical.tsx',
  'medical.tsx|Continue': 'location.tsx',
  'medical.tsx|None of these apply to me': 'location.tsx',
  'location.tsx|Finish & generate my advice': 'result.tsx',
  'result.tsx|Go to my dashboard': '(tabs)/index.tsx',
  'result.tsx|See plans': 'subscription.tsx',
  'result.tsx|Start over': 'health.tsx',
  'result.tsx|BADGE:Premium · 7-day meal plan': 'subscription.tsx',
  '(tabs)/index.tsx|+ Log weight': 'log-weight.tsx',
  '(tabs)/index.tsx|My advice': '(tabs)/advice.tsx',
  '(tabs)/advice.tsx|SEG:Exercise': '(tabs)/advice.tsx',
  '(tabs)/history.tsx|subscription.tsx': 'subscription.tsx',
  '(tabs)/profile.tsx|Edit metrics': 'health.tsx',
  '(tabs)/profile.tsx|Medical history': 'medical.tsx',
  '(tabs)/profile.tsx|Location & budget': 'location.tsx',
  '(tabs)/profile.tsx|Upload a document': 'settings.tsx',
  '(tabs)/profile.tsx|Settings & privacy': 'settings.tsx',
  '(tabs)/profile.tsx|Sign out': 'welcome.tsx',
  'log-weight.tsx|Save entry': '(tabs)/index.tsx',
  'subscription.tsx|I have approved the payment': '(tabs)/index.tsx',
  'settings.tsx|Sign out': 'welcome.tsx',
  'settings.tsx|Two-factor authentication': 'verify-2fa.tsx',
  'settings.tsx|Change password': 'forgot-password.tsx',
  '+not-found.tsx|Go home': '(tabs)/index.tsx',
  '(auth)/_layout|welcome.tsx': 'welcome.tsx',
  '(auth)/_layout|register.tsx': 'register.tsx',
  '(auth)/_layout|login.tsx': 'login.tsx',
  '(auth)/_layout|verify-2fa.tsx': 'verify-2fa.tsx',
  '(auth)/_layout|forgot-password.tsx': 'forgot-password.tsx',
  'TAB:Today': '(tabs)/index.tsx',
  'TAB:Advice': '(tabs)/advice.tsx',
  'TAB:History': '(tabs)/history.tsx',
  'TAB:Profile': '(tabs)/profile.tsx',
};

async function generate(withDark) {
  STAGE = 'init'; WARNINGS.length = 0;
  if (typeof figma.loadAllPagesAsync === 'function') await figma.loadAllPagesAsync();
  await loadFonts();
  await deleteOldPages();
  P = PALETTES.light;
  await buildDesignSystem();

  // All 22 editable screens on ONE page, so every prototype connection
  // has a valid top-level destination frame on the same page.
  const proto = figma.createPage(); S(proto, 'name', 'DHA / ▶ Clickable Prototype');
  await figma.setCurrentPageAsync(proto);
  const groups = [];
  SCREENS.forEach((s) => { if (!groups.includes(s.page)) groups.push(s.page); });
  const frames = {};
  let row = 0;
  for (const g of groups) {
    const hdr = txt(proto, g.replace('DHA / ', ''), { variant: 'h2', tone: 'textMuted' });
    S(hdr, 'x', 0); S(hdr, 'y', row * (H + 140) - 44); hdr.resize(600, 30);
    let col = 0;
    for (const spec of SCREENS.filter((s) => s.page === g)) {
      const f = buildScreen(spec, '');
      proto.appendChild(f);
      S(f, 'x', col * (W + 60)); S(f, 'y', row * (H + 140));
      f.setPluginData('mode', 'light');
      frames[spec.name.split(' · ')[0]] = f;
      col++;
    }
    row++;
  }

  // Wire native Figma prototype interactions (On click -> Navigate to).
  STAGE = 'wirePrototype';
  let wired = 0;
  for (const spec of SCREENS) {
    const short = spec.name.split(' · ')[0];
    const f = frames[short];
    const hs = (typeof f.findAllWithCriteria === 'function')
      ? f.findAllWithCriteria({ types: ['FRAME', 'TEXT'] })
      : f.findAll(() => true);
    for (const h of hs) {
      const label = (typeof h.getPluginData === 'function') && h.getPluginData('dhaHotspot');
      if (!label) continue;
      const destName = ROUTES[short + '|' + label] || ROUTES[label];
      if (!destName || !frames[destName]) continue;
      try {
        await h.setReactionsAsync([{
          trigger: { type: 'ON_CLICK' },
          actions: [{
            type: 'NODE', destinationId: frames[destName].id, navigation: 'NAVIGATE',
            transition: { type: 'SMART_ANIMATE', easing: { type: 'EASE_OUT' }, duration: 0.25 },
          }],
        }]);
        wired++;
      } catch (e) { WARNINGS.push('reaction ' + short + '|' + label + ': ' + String(e && e.message || e)); }
    }
  }
  try { proto.flowStartingPoints = [{ nodeId: frames['welcome.tsx'].id, name: 'DHA · full app flow' }]; }
  catch (e) { WARNINGS.push('flowStartingPoints: ' + String(e && e.message || e)); }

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
  }
  P = PALETTES.light;
  await figma.setCurrentPageAsync(proto);
  figma.notify('DHA: ' + SCREENS.length + ' editable screens · ' + wired + ' prototype clicks');
  figma.ui.postMessage({ type: 'done', count: SCREENS.length, wired, warnings: WARNINGS.slice(0, 10) });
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
