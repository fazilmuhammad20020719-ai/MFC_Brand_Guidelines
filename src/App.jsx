import React, { useState, useEffect, useMemo } from 'react'
import lockup from './MFC_logo_lockup.svg'
import lockupRev from './MFC_logo_lockup_reversed_on_navy.svg'
import mark from './MFC_mark.svg'
import markRev from './MFC_mark_reversed_on_navy.svg'

/* ---------- data ---------- */
const COLORS = [
  { group: 'Core', name: 'MFC Blue', hex: '#1A4B8F', role: 'Primary. Headlines, buttons, text on light.', status: 'Confirmed (website CSS)' },
  { group: 'Core', name: 'Logo Blue', hex: '#0055A5', role: 'The logo hexagon and frame only.', status: 'Confirmed (website CSS)' },
  { group: 'Core', name: 'Lavender', hex: '#A6A9D5', role: 'Logo "C" panel, accents, taglines on dark.', status: 'Sampled from logo' },
  { group: 'Neutrals', name: 'Charcoal', hex: '#222222', role: 'Body text on light backgrounds.', status: 'Confirmed' },
  { group: 'Neutrals', name: 'Grey Light', hex: '#EAEAEA', role: 'Dividers, borders.', status: 'Confirmed' },
  { group: 'Neutrals', name: 'Grey BG', hex: '#F4F4F4', role: 'Section backgrounds.', status: 'Confirmed' },
  { group: 'Neutrals', name: 'White', hex: '#FFFFFF', role: 'Backgrounds, text on blue and navy.', status: 'Confirmed' },
  { group: 'Proposed', name: 'Navy', hex: '#0E2D5A', role: 'Video and dark-mode backgrounds.', status: 'Needs client approval' },
  { group: 'Proposed', name: 'Amber', hex: '#F2A900', role: 'Rare highlights. Never on large areas.', status: 'Needs client approval' },
  { group: 'Proposed', name: 'Ice', hex: '#E2E8FA', role: 'Light glass tint, subtle fills.', status: 'Motion kit tint' },
]
const hexToRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const lum = h => { const [r, g, b] = hexToRgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b }
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05) }
const rgbStr = h => hexToRgb(h).join(', ')

const NAV = [
  ['overview', 'Overview'], ['logo', 'Logo'], ['colour', 'Colour'], ['type', 'Typography'], ['hierarchy', 'Text styles'],
  ['textanim', 'Text animation'], ['logoanim', 'Logo animation'], ['motion', 'Motion principles'], ['transitions', 'Transitions'],
  ['visuals', 'Visual elements'], ['templates', 'Motion kit'], ['checklist', 'Checklist'],
]

/* ---------- helpers ---------- */
function copy(text, set) {
  const done = () => { set && set(true); setTimeout(() => set && set(false), 1200) }
  try { navigator.clipboard.writeText(text).then(done, fallback) } catch { fallback() }
  function fallback() { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy') } catch {} t.remove(); done() }
}
function Section({ id, num, title, intro, children, tone }) {
  return (
    <section id={id} className={'scroll-mt-4 px-6 md:px-14 py-16 ' + (tone === 'grey' ? 'bg-[#F4F4F4]' : '')}>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-3 text-xs font-semibold tracking-[.25em] text-logo uppercase mb-3"><span>{num}</span><span className="h-px w-10 bg-lav" /></div>
        <h2 className="text-3xl md:text-4xl font-semibold text-mfc tracking-tight">{title}</h2>
        {intro && <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink/75">{intro}</p>}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  )
}
const H3 = ({ children }) => <h3 className="text-lg font-semibold text-mfc mt-12 mb-4 first:mt-0">{children}</h3>
const Card = ({ children, className = '' }) => <div className={'rounded-2xl border border-black/10 bg-white p-6 ' + className}>{children}</div>
const Tag = ({ children, tone = 'blue' }) => <span className={'inline-block text-[11px] font-medium px-2.5 py-1 rounded-full ' + (tone === 'bad' ? 'bg-red-50 text-red-700' : tone === 'good' ? 'bg-emerald-50 text-emerald-700' : tone === 'amber' ? 'bg-amber-50 text-amber-700' : 'bg-ice text-mfc')}>{children}</span>

function Replay({ title, children, dark, h = 150, note }) {
  const [k, setK] = useState(0)
  return (
    <div className="rounded-2xl overflow-hidden border border-black/10 bg-white">
      <div className={'relative flex items-center justify-center ' + (dark ? 'bg-navy text-white' : 'bg-[#F4F4F4] text-mfc')} style={{ height: h }}>
        <div key={k} className="w-full px-6 text-center">{children}</div>
        <button onClick={() => setK(k + 1)} className="absolute right-3 top-3 text-[11px] font-medium rounded-full px-3 py-1 bg-white/80 text-mfc border border-black/10 hover:bg-white cursor-pointer">▶ Replay</button>
      </div>
      <div className="px-4 py-3"><div className="text-sm font-semibold text-mfc">{title}</div>{note && <div className="text-xs text-ink/65 mt-1 leading-relaxed">{note}</div>}</div>
    </div>
  )
}
const E = 'cubic-bezier(.65,0,.35,1)'
const anim = (name, d = .9, delay = 0) => ({ animation: `${name} ${d}s ${E} ${delay}s both` })

/* ---------- animated logo mark ---------- */
const HEX = '430,0 755,150 755,405 430,490 105,405 105,150'
const PANEL = '432,55 725,185 725,370 432,490'
const TXT = "'Poppins',sans-serif"
function LogoStage({ dark, label, note }) {
  const [k, setK] = useState(0)
  const u = dark ? 'd' : 'l'
  const P = dark
    ? { bg: 'radial-gradient(ellipse at 50% 38%, #1A4B8F 0%, #0E2D5A 72%)', frame: '#FFFFFF', hex: '#FFFFFF', letters: '#1A4B8F', wm: '#FFFFFF', tag: '#A6A9D5' }
    : { bg: 'radial-gradient(ellipse at 50% 39%, #FFFFFF 0%, #D5E1F2 100%)', frame: '#0055A5', hex: '#0055A5', letters: '#FFFFFF', wm: '#0055A5', tag: '#1A4B8F' }
  const A = (n, dur, delay) => ({ animation: n + ' ' + dur + 's cubic-bezier(.45,0,.25,1) ' + delay + 's both' })
  const trim = (dur, delay) => ({ strokeDasharray: 1, ...A('trimIn', dur, delay) })
  return (
    <div className="rounded-2xl overflow-hidden border border-black/10 bg-white">
      <div className="relative aspect-video" style={{ background: P.bg }}>
        <svg key={k} viewBox="0 0 1920 1080" className="absolute inset-0 w-full h-full">
          <defs>
            <clipPath id={'halo' + u}><rect x="0" y="-20" width="900" height="510" /></clipPath>
            <mask id={'gap' + u} maskUnits="userSpaceOnUse" x="-50" y="-60" width="1000" height="680"><rect x="-50" y="-60" width="1000" height="680" fill="#fff" /><polygon points={HEX} fill="#000" stroke="#000" strokeWidth="36" strokeLinejoin="miter" clipPath={'url(#halo' + u + ')'} /></mask>
            <clipPath id={'rise' + u}><rect x="0" y="-20" width="900" height="510" style={{ transformBox: 'fill-box', transformOrigin: 'bottom', ...A('growY', .55, .7) }} /></clipPath>
            <clipPath id={'door' + u}><rect x="432" y="40" width="300" height="470" style={{ transformBox: 'fill-box', transformOrigin: 'left', ...A('growX', .6, 1.1) }} /></clipPath>
            <clipPath id={'base' + u}><rect x="150" y="150" width="560" height="216" /></clipPath>
            <clipPath id={'band' + u}><rect x="300" y="770" width="1320" height="92" /></clipPath>
          </defs>
          <g transform="translate(614.4 187) scale(.8)">
            <g style={{ transformOrigin: '432px 260px', ...A('settle', 3, 0) }}>
              <g mask={'url(#gap' + u + ')'}><path d="M65 95H798V510H65V95H120" fill="none" stroke={P.frame} strokeWidth="40" pathLength="1" style={trim(.95, .2)} /></g>
              <g clipPath={'url(#rise' + u + ')'}><polygon points={HEX} fill={P.hex} style={{ filter: 'drop-shadow(0 22px 22px rgba(14,45,90,.28))' }} /></g>
              <g style={A('drift', .7, 1.1)}><g clipPath={'url(#door' + u + ')'}><polygon points={PANEL} fill="#A6A9D5" /></g></g>
              <g clipPath={'url(#base' + u + ')'}>
                <path d="M162 358V178H210L257 290L304 178H352V358H312V245L273 340H241L202 245V358Z" fill={P.letters} style={A('riseY', .42, 1.4)} />
                <path d="M395 358V178H490V215H437V250H478V285H437V358Z" fill={P.letters} style={A('riseY', .42, 1.5)} />
              </g>
              <path d="M650.5 219.8A72 72 0 1 0 650.5 316.2" fill="none" stroke={P.letters} strokeWidth="42" pathLength="1" style={trim(.55, 1.5)} />
              <g style={A('fadeOut', .45, 1.0)}><g fill="none" stroke="#5AA0E6" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 10px rgba(90,160,230,.7))' }}>
                <path d="M430 0L105 150V405L430 490" pathLength="1" style={trim(.95, 0)} /><path d="M430 0L755 150V405L430 490" pathLength="1" style={trim(.95, 0)} />
              </g></g>
              <polygon points={HEX} fill="none" stroke="#5AA0E6" strokeWidth="5" strokeLinejoin="round" style={{ transformOrigin: '430px 245px', ...A('echo', .9, .5) }} />
            </g>
          </g>
          <g clipPath={'url(#band' + u + ')'}><text x="960" y="830" textAnchor="middle" fontSize="70" fontWeight="500" fill={P.wm} style={{ fontFamily: TXT, ...A('wmIn', .75, 2.0) }}>Modern Freight Company</text></g>
          <line x1="760" y1="880" x2="1160" y2="880" stroke="#A6A9D5" strokeWidth="3" strokeLinecap="round" style={{ transformBox: 'fill-box', transformOrigin: 'center', ...A('growX', .65, 2.1) }} />
          <text x="960" y="946" textAnchor="middle" fontSize="36" fontWeight="400" fill={P.tag} style={{ fontFamily: TXT, ...A('tagIn', .65, 2.35) }}>YOUR TRUSTED PARTNER</text>
        </svg>
        <button onClick={() => setK(k + 1)} className="absolute right-3 top-3 text-[11px] font-medium rounded-full px-3 py-1 bg-white/85 text-mfc border border-black/10 hover:bg-white cursor-pointer">▶ Replay</button>
      </div>
      <div className="px-4 py-3"><div className="text-sm font-semibold text-mfc">{label}</div><div className="text-xs text-ink/65 mt-1 leading-relaxed">{note}</div></div>
    </div>
  )
}

/* ---------- icons ---------- */
const ICONS = {
  Warehousing: <><path d="M4 20V9l8-5 8 5v11" /><path d="M4 20h16" /><rect x="8" y="12" width="8" height="8" /><path d="M8 16h8" /></>,
  'Air Freight': <path d="M3 13l18-9-4 16-5-5-3 4-1-5z" />,
  'Ocean Freight': <><path d="M3 15l2 4h14l2-4z" /><path d="M6 15V9h12v6" /><path d="M9 9V6h6v3" /><path d="M2 22c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 4-1" /></>,
  'Road Freight': <><rect x="2" y="7" width="12" height="9" /><path d="M14 10h4l3 3v3h-7" /><circle cx="6" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></>,
  'Customs Clearance': <><path d="M6 3h9l4 4v14H6z" /><path d="M15 3v4h4" /><path d="M9 14l2 2 4-4" /></>,
  'Project Cargo': <><path d="M3 20h18" /><path d="M7 20V8l5-3 5 3v12" /><path d="M12 5V2" /><path d="M10 12h4M10 16h4" /></>,
}
const Icon = ({ name, size = 44, color = 'currentColor', draw }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" style={draw ? { strokeDasharray: 100, ...anim('drawLine', 1.6) , ['--len']: 100 } : null}>
    {React.Children.map(ICONS[name].props.children ?? ICONS[name], c => React.cloneElement(c, draw ? { pathLength: 100, strokeDasharray: 100, style: { ['--len']: 100, ...anim('drawLine', 1.6) } } : {}))}
  </svg>
)

/* ---------- sections ---------- */
function Hero() {
  return (
    <header id="top" className="relative overflow-hidden bg-navy text-white px-6 md:px-14 pt-20 pb-24">
      <div className="absolute -right-40 -top-40 w-[640px] h-[640px] rounded-full bg-logo/40 blur-[120px]" />
      <div className="absolute -left-32 bottom-0 w-[460px] h-[460px] rounded-full bg-lav/20 blur-[120px]" />
      <svg className="absolute right-6 top-10 opacity-20" width="420" height="420" viewBox="0 0 755 490" fill="none" stroke="#A6A9D5" strokeWidth="3"><polygon points={HEX} /><polygon points="430,60 700,180 700,375 430,445 160,375 160,180" /></svg>
      <div className="relative max-w-5xl mx-auto">
        <img src={markRev} alt="MFC mark" className="h-24 mb-10" style={anim('scaleIn', 1)} />
        <div className="text-xs tracking-[.3em] uppercase text-lav font-medium" style={anim('fadeUp', .9, .2)}>Modern Freight Company · Hytham Studios</div>
        <h1 className="mt-4 text-5xl md:text-7xl font-semibold tracking-tight" style={anim('fadeUp', 1, .35)}>Brand Guidelines</h1>
        <p className="mt-6 max-w-xl text-lg text-white/75 font-light leading-relaxed" style={anim('fadeUp', 1, .5)}>One reference for logo, colour, type, motion and visual style, so every MFC video, graphic and template looks like it came from the same hand.</p>
        <div className="mt-8 flex flex-wrap gap-3 text-xs" style={anim('fadeUp', 1, .65)}>
          {['Version 1.0 · working guidelines', 'Dubai, Jebel Ali Free Zone', 'Since 1977'].map(t => <span key={t} className="rounded-full border border-white/25 px-3 py-1.5 text-white/80">{t}</span>)}
        </div>
      </div>
    </header>
  )
}

function Overview() {
  const principles = [['Confident', 'Say it plainly. Short lines, no hype.'], ['Warm', 'Professional, never cold. Human footage first.'], ['Steady', 'Smooth ease in/out. Nothing bounces, glitches or shouts.'], ['Premium', 'Glass, thin lines and generous space.']]
  return (
    <Section id="overview" num="01" title="Brand at a glance" intro="Modern Freight Company LLC (MFC) is a Dubai-based logistics provider, founded 1977, part of the Dutco Group. The brand should feel established, calm and capable.">
      <div className="grid md:grid-cols-4 gap-4">
        {principles.map(([t, d], i) => <Card key={t}><div className="text-xs font-semibold text-lav tracking-widest">0{i + 1}</div><div className="mt-2 text-lg font-semibold text-mfc">{t}</div><p className="text-sm text-ink/70 mt-1 leading-relaxed">{d}</p></Card>)}
      </div>
      <div className="grid md:grid-cols-2 gap-4 mt-6">
        <Card>
          <H3>Key facts for graphics</H3>
          <ul className="text-sm space-y-2 text-ink/80">
            {[['Founded', '1977 (49 years)'], ['Employees', '175+'], ['Pallet positions', '20,000+'], ['Warehouse area', '50,000+ sqm'], ['Certifications', 'ISO 9001:2015 · 14001:2015 · 45001:2018']].map(([a, b]) => <li key={a} className="flex justify-between gap-4 border-b border-black/5 pb-2"><span className="text-ink/55">{a}</span><span className="font-medium text-right">{b}</span></li>)}
          </ul>
        </Card>
        <Card>
          <H3>Voice and taglines</H3>
          <ul className="space-y-2 text-sm">
            {['Your Trusted Partner', 'Clearly. Efficiently. Safely.', 'A Long Legacy, backed by expertise & capability', 'Getting Stronger. Since 1977.', 'We are just a call away. And we mean it.'].map(t => <li key={t} className="rounded-lg bg-ice/60 text-mfc font-medium px-3 py-2">{t}</li>)}
          </ul>
          <p className="text-xs text-ink/55 mt-3">Contact: +971 4 881 9600 · WhatsApp +971 50 756 6267 · mfc.ae</p>
        </Card>
      </div>
    </Section>
  )
}

function Logo() {
  const [bg, setBg] = useState('white')
  const bgs = { white: ['#FFFFFF', lockup, 'White'], grey: ['#F4F4F4', lockup, 'Grey BG'], navy: ['#0E2D5A', lockupRev, 'Navy'], blue: ['#1A4B8F', lockupRev, 'MFC Blue'] }
  const misuse = [
    ['Don\'t stretch or squash', { transform: 'scaleX(1.5)' }], ['Don\'t rotate', { transform: 'rotate(-14deg)' }],
    ['Don\'t recolour', { filter: 'hue-rotate(150deg) saturate(2)' }], ['Don\'t add shadows or effects', { filter: 'drop-shadow(6px 8px 4px rgba(0,0,0,.45))' }],
    ['Don\'t use low contrast', { opacity: .25 }], ['Don\'t retype the wordmark', null],
  ]
  return (
    <Section id="logo" num="02" title="Logo" intro="The hexagon is a door: the gateway for cargo. Always use the supplied files. Never redraw or retype the logo." tone="grey">
      <H3>Variations</H3>
      <div className="grid md:grid-cols-2 gap-4">
        {[['Primary lockup', 'Default on white and light grey.', lockup, '#fff'], ['Reversed lockup', 'On navy or MFC Blue.', lockupRev, '#0E2D5A'], ['Mark (hexagon)', 'Small spaces, avatars, favicons, watermarks.', mark, '#fff'], ['Reversed mark', 'Dark backgrounds, small sizes.', markRev, '#0E2D5A']].map(([t, d, src, bgc]) => (
          <div key={t} className="rounded-2xl overflow-hidden border border-black/10 bg-white">
            <div className="h-56 flex items-center justify-center p-6" style={{ background: bgc }}><img src={src} alt={t} className="max-h-full max-w-full" /></div>
            <div className="p-4"><div className="font-semibold text-mfc text-sm">{t}</div><div className="text-xs text-ink/65 mt-1">{d}</div></div>
          </div>
        ))}
      </div>
      <p className="text-xs text-ink/60 mt-3">Files: <code>01_Brand/Logos/Vector/MFC_logo_lockup.svg</code>, <code>MFC_logo_lockup_reversed_on_navy.svg</code>, <code>MFC_mark.svg</code>, <code>MFC_mark_reversed_on_navy.svg</code>. These are a rebuild from the web logo. Replace with client vectors when supplied.</p>

      <H3>Background picker</H3>
      <div className="flex gap-2 mb-3 flex-wrap">{Object.entries(bgs).map(([k, v]) => <button key={k} onClick={() => setBg(k)} className={'text-xs px-3 py-1.5 rounded-full border cursor-pointer ' + (bg === k ? 'bg-mfc text-white border-mfc' : 'bg-white border-black/15')}>{v[2]}</button>)}</div>
      <div className="rounded-2xl h-52 flex items-center justify-center border border-black/10 transition-colors duration-500" style={{ background: bgs[bg][0] }}><img src={bgs[bg][1]} alt="" className="h-36" /></div>

      <H3>Clear space and minimum size</H3>
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <div className="relative mx-auto w-64 py-10 flex justify-center"><div className="absolute inset-0 border-2 border-dashed border-lav bg-ice/40 rounded-md" /><img src={lockup} alt="" className="relative h-28" /><span className="absolute left-1/2 -translate-x-1/2 top-1 text-[10px] font-semibold text-mfc">M</span><span className="absolute left-1 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-mfc">M</span></div>
          <p className="text-sm text-ink/75 mt-4">Keep a margin of at least the height of the letter <b>M</b> on every side. No text, edges or imagery inside it.</p>
        </Card>
        <Card>
          <div className="flex items-end gap-8 justify-center h-28"><img src={lockup} style={{ width: 160 }} alt="" /><img src={lockup} style={{ width: 96 }} alt="" /><img src={mark} style={{ width: 28 }} alt="" /></div>
          <ul className="text-sm text-ink/75 mt-4 space-y-1"><li>Full lockup: <b>96 px</b> wide minimum on screen, 25 mm in print.</li><li>Below that, use the <b>mark</b> alone (minimum 24 px).</li><li>Video 1080p: lockup 240 px wide or larger.</li></ul>
        </Card>
      </div>

      <H3>Incorrect use</H3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {misuse.map(([t, st]) => (
          <div key={t} className="rounded-2xl border border-red-200 bg-white overflow-hidden">
            <div className="h-32 flex items-center justify-center overflow-hidden relative">{st ? <img src={lockup} className="h-16" style={st} alt="" /> : <div className="text-center"><div className="text-2xl font-bold text-logo">Modern Freight Co.</div><div className="text-xs text-ink/50">(typed in another font)</div></div>}<span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-red-600 text-white text-xs grid place-items-center">×</span></div>
            <div className="px-3 py-2 text-xs font-medium text-red-700 bg-red-50">{t}</div>
          </div>
        ))}
      </div>
      <p className="text-xs text-ink/60 mt-3">Sub-brands (MFC Trading, MFC Extreme) have their own badges in <code>01_Brand/Logos</code>. Partner and certification logos belong to third parties and need permission before they are animated.</p>
    </Section>
  )
}

function Swatch({ c }) {
  const [ok, setOk] = useState(false)
  const onLight = lum(c.hex) > .4
  return (
    <button onClick={() => copy(c.hex, setOk)} className="block w-full h-full text-left rounded-2xl overflow-hidden border border-black/10 bg-white hover:shadow-lg transition-shadow cursor-pointer">
      <div className="h-28 p-3 flex justify-between items-start" style={{ background: c.hex, color: onLight ? '#222' : '#fff' }}>
        <span className="text-xs font-semibold">{c.name}</span><span className="text-[10px] opacity-80">{ok ? 'Copied ✓' : 'Click to copy'}</span>
      </div>
      <div className="p-4 text-xs space-y-1">
        <div className="font-mono text-sm font-semibold text-mfc">{c.hex}</div>
        <div className="text-ink/60 font-mono">RGB {rgbStr(c.hex)}</div>
        <p className="text-ink/75 pt-1 leading-relaxed">{c.role}</p>
        <div className="pt-1"><Tag tone={c.status.includes('approval') ? 'amber' : 'blue'}>{c.status}</Tag></div>
      </div>
    </button>
  )
}
function Colour() {
  const pairs = [['#FFFFFF', '#1A4B8F'], ['#FFFFFF', '#0E2D5A'], ['#1A4B8F', '#FFFFFF'], ['#222222', '#F4F4F4'], ['#A6A9D5', '#0E2D5A'], ['#FFFFFF', '#A6A9D5'], ['#0E2D5A', '#F2A900']]
  return (
    <Section id="colour" num="03" title="Colour palette" intro="Blue leads. Lavender supports. Neutrals keep it clean. Navy and amber are proposals for video and are not yet client-approved. Click any swatch to copy its code.">
      {['Core', 'Neutrals', 'Proposed'].map(g => (
        <div key={g} className="mt-10 first:mt-0"><H3>{g}</H3><div className="grid grid-cols-2 md:grid-cols-4 gap-4">{COLORS.filter(c => c.group === g).map(c => <Swatch key={c.hex} c={c} />)}</div></div>
      ))}
      <H3>Proportion</H3>
      <div className="flex h-14 rounded-xl overflow-hidden border border-black/10 text-[11px] font-medium">
        {[['White / Grey 50%', '#FFFFFF', 50, '#222'], ['MFC Blue 25%', '#1A4B8F', 25, '#fff'], ['Navy 12%', '#0E2D5A', 12, '#fff'], ['Lavender 10%', '#A6A9D5', 10, '#222'], ['', '#F2A900', 3, '#222']].map(([t, c, w, f], i) => <div key={i} className="grid place-items-center px-1 text-center" style={{ width: w + '%', background: c, color: f }}>{t}</div>)}
      </div>
      <p className="text-xs text-ink/60 mt-2">Amber is 3% or less: a single underline, dot or key figure.</p>
      <H3>Gradients and overlays</H3>
      <div className="grid md:grid-cols-3 gap-4">
        {[['Brand gradient', 'linear-gradient(135deg,#0E2D5A,#1A4B8F 60%,#0055A5)', '#0E2D5A → #1A4B8F → #0055A5', '#fff'], ['Light wash', 'linear-gradient(135deg,#FFFFFF,#E2E8FA)', '#FFFFFF → #E2E8FA', '#1A4B8F'], ['Photo overlay', 'linear-gradient(rgba(26,75,143,.9),rgba(26,75,143,.9)),linear-gradient(45deg,#888,#ddd)', 'rgba(26,75,143,0.90) over photos', '#fff']].map(([t, bgv, d, f]) => <div key={t} className="rounded-2xl p-5 h-32 flex flex-col justify-end" style={{ background: bgv, color: f }}><div className="font-semibold text-sm">{t}</div><div className="text-[11px] opacity-80 font-mono">{d}</div></div>)}
      </div>
      <H3>Accessible pairings (WCAG contrast)</H3>
      <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
        {pairs.map(([f, b]) => { const r = contrast(f, b); return <div key={f + b} className="rounded-xl p-4 border border-black/10" style={{ background: b, color: f }}><div className="text-lg font-semibold">Aa Text</div><div className="text-[11px] mt-1 opacity-90">{f} on {b}</div><div className="mt-2 text-xs font-semibold">{r.toFixed(1)}:1 · {r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'Large text only' : 'Fail'}</div></div> })}
      </div>
    </Section>
  )
}

function Type() {
  const weights = [[300, 'Light', 'Large captions, subtle labels'], [400, 'Regular', 'Body text, lower-third titles'], [500, 'Medium', 'UI labels, wordmark'], [600, 'SemiBold', 'Headlines, stat numbers'], [700, 'Bold', 'Rare emphasis, big figures']]
  const glyph = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 & % + . , ! ? @ #'
  return (
    <Section id="type" num="04" title="Typography" intro="Poppins is the brand typeface (free, open font licence). The website uses it for headings and body. The logo wordmark is a separate humanist sans: never retype it." tone="grey">
      <Card className="!p-8">
        <div className="flex flex-wrap items-end gap-8">
          <div className="text-[120px] leading-none font-semibold text-mfc">Aa</div>
          <div><div className="text-3xl font-semibold text-mfc">Poppins</div><div className="text-sm text-ink/65 mt-1">Geometric sans-serif · Indian Type Foundry · SIL OFL</div><div className="mt-3 text-lg tracking-wide text-ink/80 max-w-xl leading-relaxed break-words">{glyph}</div></div>
        </div>
      </Card>
      <H3>Weights in use</H3>
      <div className="grid gap-3">
        {weights.map(([w, n, u]) => <div key={w} className="rounded-xl bg-white border border-black/10 px-5 py-4 flex flex-wrap items-center justify-between gap-3"><div className="text-2xl text-mfc" style={{ fontWeight: w }}>Modern Freight Company</div><div className="text-right text-xs"><div className="font-semibold text-mfc">{n} · {w}</div><div className="text-ink/60">{u}</div></div></div>)}
      </div>
      <H3>Secondary and fallback</H3>
      <div className="grid md:grid-cols-2 gap-4">
        <Card><div className="font-semibold text-mfc">Roboto, Work Sans</div><p className="text-sm text-ink/70 mt-1">Loaded on the website; treat as secondary only. Don't mix with Poppins in the same layout.</p></Card>
        <Card><div className="font-semibold text-mfc">System fallback</div><p className="text-sm text-ink/70 mt-1 font-mono">Poppins, "Segoe UI", Arial, sans-serif</p><p className="text-xs text-ink/55 mt-2">For documents and email where Poppins is not installed.</p></Card>
      </div>
      <H3>Rules</H3>
      <div className="grid md:grid-cols-2 gap-3 text-sm">
        {[['Do', 'good', ['Left-align body text', 'Title Case for names and titles, sentence case for body', 'UPPERCASE with tracking for small labels (e.g. OUR EXPERIENCE)', 'Blue #1A4B8F on white or light grey; white on blue or navy']], ['Don\'t', 'bad', ['Stretch, outline or add shadows to type', 'Use more than two weights in one block', 'Set long paragraphs in all caps', 'Place amber text on white']]].map(([t, tone, items]) => <Card key={t}><Tag tone={tone}>{t}</Tag><ul className="mt-3 space-y-2 text-ink/80">{items.map(i => <li key={i}>· {i}</li>)}</ul></Card>)}
      </div>
    </Section>
  )
}

function Hierarchy() {
  const rows = [
    ['Display', 'Poppins SemiBold', '72–96 px', 'Hero statement, end-card headline', 'text-7xl font-semibold text-mfc', 'We are just a call away.'],
    ['Heading 1', 'Poppins SemiBold', '56–72 px', 'Section titles, video titles', 'text-5xl font-semibold text-mfc', 'Freight, delivered.'],
    ['Heading 2', 'Poppins SemiBold', '40–48 px', 'Sub-titles', 'text-3xl font-semibold text-mfc', 'Warehousing & Distribution'],
    ['Lower-third name', 'Poppins SemiBold', '50 px', 'Speaker name', 'text-2xl font-semibold text-mfc', 'Speaker Name'],
    ['Lower-third title', 'Poppins Regular', '27 px', 'Job title, caption line', 'text-lg text-logo', 'Job Title, Modern Freight Company'],
    ['Body', 'Poppins Regular', '48 px min on 1080p', 'Video body copy; 16 px on web', 'text-base text-ink', 'Located in Jebel Ali Free Zone, we offer 20,000+ pallet positions.'],
    ['Label / eyebrow', 'Poppins Medium, caps, +20% tracking', '24–28 px', 'Small tags and card headers', 'text-xs uppercase tracking-[.22em] font-medium text-logo', 'Our experience'],
    ['Stat figure', 'Poppins Bold', '160–220 px', 'Counter numbers', 'text-6xl font-bold text-mfc', '49+'],
  ]
  return (
    <Section id="hierarchy" num="05" title="Text styles and hierarchy" intro="Keep the hierarchy to three levels per screen: one headline, one support line, one small label. Sizes are for 1920×1080 video unless noted.">
      <div className="rounded-2xl border border-black/10 overflow-hidden bg-white">
        {rows.map(([n, f, s, u, cls, sample], i) => (
          <div key={n} className={'grid md:grid-cols-[210px_1fr] gap-4 p-5 ' + (i ? 'border-t border-black/5' : '')}>
            <div className="text-xs"><div className="font-semibold text-mfc text-sm">{n}</div><div className="text-ink/60 mt-1">{f}</div><div className="text-ink/60">{s}</div><div className="text-ink/45 mt-1">{u}</div></div>
            <div className={cls + ' leading-tight self-center'}>{sample}</div>
          </div>
        ))}
      </div>
      <H3>Video text rules</H3>
      <div className="grid md:grid-cols-3 gap-4 text-sm">
        {[['Safe area', 'Keep all text inside 90% of the frame (title safe). Margin 132 px left on 1920 wide.'], ['Leading and line length', 'Leading 1.2 for titles, 1.5 for body. Max 42 characters per line on screen.'], ['Reading time', 'Allow about 0.3 s per word, minimum 2 s on screen. Hold lower thirds 4 to 5 s.']].map(([t, d]) => <Card key={t}><div className="font-semibold text-mfc">{t}</div><p className="text-ink/70 mt-1 leading-relaxed">{d}</p></Card>)}
      </div>
    </Section>
  )
}

function Chars({ text, delay = .04 }) {
  return <>{[...text].map((c, i) => <span key={i} style={{ display: 'inline-block', whiteSpace: 'pre', ...anim('charIn', .6, i * delay) }}>{c}</span>)}</>
}
function TextAnim() {
  const styles = [
    ['Fade up', 'Default for headlines. Opacity 0→100 with a 28 px rise.', '0.9 s · ease in/out', <div className="text-2xl font-semibold" style={anim('fadeUp')}>Freight, delivered.</div>],
    ['Mask rise', 'Line rises from behind an invisible mask. Best for lower thirds and titles.', '0.8 s · stagger 0.12 s/line', <div className="overflow-hidden"><div className="text-2xl font-semibold" style={anim('maskRise', .8)}>Your Trusted Partner</div></div>],
    ['Character stagger', 'Letters arrive one by one. Short phrases only (under 25 characters).', '0.6 s per char · 0.04 s offset', <div className="text-2xl font-semibold"><Chars text="Since 1977" /></div>],
    ['Tracking reveal', 'Wide letter-spacing tightens as text fades in. For small caps labels.', '1.0 s', <div className="text-sm font-medium uppercase" style={anim('track', 1.1)}>Our Experience</div>],
    ['Wipe reveal', 'Left-to-right reveal, matches the wipe of the transition.', '0.9 s', <div className="text-2xl font-semibold" style={anim('wipe', 1)}>Clearly. Efficiently. Safely.</div>],
    ['Blur in', 'Soft focus pull for hero statements on glass or footage.', '1.0 s', <div className="text-2xl font-semibold" style={anim('blurIn', 1.1)}>A Long Legacy</div>],
  ]
  return (
    <Section id="textanim" num="06" title="Text animation styles" intro="Text arrives smoothly and leaves quietly. Pick one entrance style per video and reuse it. Press Replay on any card.">
      <div className="grid md:grid-cols-3 gap-4">
        {styles.map(([t, d, tm, el], i) => <Replay key={t} title={t} note={d + ' Timing: ' + tm} dark={i % 2 === 1}>{el}</Replay>)}
      </div>
      <H3>Rules</H3>
      <div className="grid md:grid-cols-2 gap-4 text-sm">
        <Card><Tag tone="good">Do</Tag><ul className="mt-3 space-y-2 text-ink/80"><li>· Enter over 0.6–1.0 s, hold at least 2 s, exit over 0.5 s (fade or reverse of the entrance).</li><li>· Stagger multi-line text 0.1–0.15 s per line.</li><li>· Use the same ease (see motion section) on every text move.</li></ul></Card>
        <Card><Tag tone="bad">Don't</Tag><ul className="mt-3 space-y-2 text-ink/80"><li>· Typewriter, bounce, spin, glitch, shake or elastic effects.</li><li>· Animate more than one text style on the same screen.</li><li>· Move text while the speaker is delivering a key point.</li></ul></Card>
      </div>
      <H3>Numbers</H3>
      <p className="text-sm text-ink/75 mb-4 max-w-2xl">Stat figures count up with an ease-out over 2 to 2.5 s, then hold. Suffix (+, %) stays fixed. Use the <b>Count</b> slider on the <b>Counter</b> layer in the master template.</p>
      <Replay title="Stat counter" note="Years in logistics: 0 → 49+" h={170}><Counter /></Replay>
    </Section>
  )
}
function Counter() {
  const [n, setN] = useState(0)
  useEffect(() => { const t0 = performance.now(); let id; const f = t => { const p = Math.min((t - t0) / 2200, 1); setN(Math.round(49 * (1 - (1 - p) ** 3))); if (p < 1) id = requestAnimationFrame(f) }; id = requestAnimationFrame(f); return () => cancelAnimationFrame(id) }, [])
  return <div><div className="text-7xl font-bold text-mfc">{n}<span className="text-lav">+</span></div><div className="text-xs uppercase tracking-[.25em] font-medium text-logo mt-1">Years in logistics</div></div>
}

function LogoAnim() {
  const steps = [['0.2 – 1.15 s', 'Blue frame draws on around the mark. A gap is cut out around the hexagon so the two never touch.'], ['0.7 – 1.25 s', 'Hexagon rises from the bottom edge to the top with a soft shadow. A thin light-blue outline traces it and fades, and one echo ring expands.'], ['1.1 – 1.7 s', 'Lavender door panel opens left to right, drifting 26 px as it opens.'], ['1.4 – 2.05 s', 'M and F rise from a baseline clip, then the C arc draws on.'], ['2.0 – 3.0 s', 'Wordmark rises through a mask with tracking tightening, a centre-out rule draws, then YOUR TRUSTED PARTNER fades in with tracking tightening.'], ['3.0 – 4.0 s', 'Calm hold. The mark has been settling slowly from 105% to 100% since the start.']]
  return (
    <Section id="logoanim" num="07" title="Logo animation guidelines" intro="The logo reveal is the door opening: a hexagon, a frame that draws on, then the name. Every logo animation is calm, takes 3–4 seconds and ends on a clear hold." tone="grey">
      <div className="grid md:grid-cols-2 gap-4">
        <LogoStage label="Logo C · light" note="White background with a soft blue radial. Blue frame and hexagon, white letters." />
        <LogoStage dark label="Logo C · dark (reversed)" note="Navy background. White frame and hexagon, MFC Blue letters, white wordmark, lavender tagline. Identical timing." />
      </div>
      <H3>Timeline</H3>
      <div className="grid md:grid-cols-3 gap-3">
        {steps.map(([t, d]) => <div key={t} className="rounded-xl bg-white border border-black/10 p-4"><div className="text-xs font-semibold text-logo tracking-widest">{t}</div><p className="text-sm text-ink/75 mt-1">{d}</p></div>)}
      </div>
      <H3>Variants in the kit</H3>
      <div className="grid md:grid-cols-4 gap-3 text-sm">
        {[['Master 4 s', 'Intro + hold, light and dark'], ['Intro 3.4 s', 'For the start of the video'], ['Transparent', 'ProRes 4444 with alpha, for overlays'], ['End card 7 s', 'Logo + contact panel + tagline']].map(([t, d]) => <Card key={t}><div className="font-semibold text-mfc">{t}</div><div className="text-ink/65 mt-1 text-xs">{d}</div></Card>)}
      </div>
      <H3>Rules</H3>
      <ul className="grid md:grid-cols-2 gap-x-8 gap-y-2 text-sm text-ink/80">
        {['Always animate from the supplied vector. Never rebuild or retype the logo.', 'Keep the clear-space margin throughout the animation.', 'Use the light version on white or footage with bright areas; the reversed version on navy or dark footage.', 'Hold the final frame at least 1 s before cutting or fading.', 'No glow, lens flare, particles, shine sweeps, bounce or overshoot.', 'Sound: a soft single tone or none. Never a whoosh stack.'].map(i => <li key={i}>· {i}</li>)}
      </ul>
    </Section>
  )
}

function EaseCurve() {
  return <svg viewBox="0 0 100 100" className="w-40 h-40"><rect width="100" height="100" fill="none" stroke="#E2E8FA" /><path d="M0 100 L100 0" stroke="#EAEAEA" strokeDasharray="3" fill="none" /><path d="M0 100 C65 100 35 0 100 0" stroke="#1A4B8F" strokeWidth="3" fill="none" /><line x1="0" y1="100" x2="65" y2="100" stroke="#A6A9D5" /><line x1="100" y1="0" x2="35" y2="0" stroke="#A6A9D5" /><circle cx="65" cy="100" r="3" fill="#0055A5" /><circle cx="35" cy="0" r="3" fill="#0055A5" /></svg>
}
function Motion() {
  const principles = [['Smooth ease in/out', 'Every move starts and ends gently. The house curve is cubic-bezier(0.65, 0, 0.35, 1), an ease-in-out with about 65% influence at both ends.'], ['One thing at a time', 'Stagger elements 0.1–0.15 s apart. Never everything at once, never three types of movement together.'], ['Draw-on lines', 'Thin lines (2 to 4 px) draw on rather than appear. They frame and connect, never decorate.'], ['Door / hexagon motif', 'Wipes, masks and reveals follow the hexagon and the slanted door edge from the logo.'], ['Calm hold', 'After each entrance, hold still. Stillness reads as confidence.'], ['Clean exit', 'Leave in 0.5 s with a fade or the reverse of the entrance. No flourishes.']]
  const [k, setK] = useState(0)
  return (
    <Section id="motion" num="08" title="Motion graphics principles" intro="Clean, steady and corporate. If a movement draws attention to itself instead of the message, remove it.">
      <div className="grid md:grid-cols-3 gap-4">
        {principles.map(([t, d], i) => <Card key={t}><div className="text-xs font-semibold text-lav tracking-widest">0{i + 1}</div><div className="font-semibold text-mfc mt-1">{t}</div><p className="text-sm text-ink/70 mt-1 leading-relaxed">{d}</p></Card>)}
      </div>
      <H3>Easing and timing</H3>
      <div className="grid md:grid-cols-[auto_1fr] gap-6 items-center rounded-2xl bg-[#F4F4F4] p-6">
        <EaseCurve />
        <div>
          <div className="relative h-14 rounded-full bg-white border border-black/10 overflow-hidden">
            <div key={k} className="absolute top-2 left-2 w-10 h-10 hex bg-logo" style={{ animation: `slide 1.6s ${E} both` }} />
            <style>{`@keyframes slide{from{left:8px}to{left:calc(100% - 48px)}}`}</style>
          </div>
          <button onClick={() => setK(k + 1)} className="mt-3 text-xs rounded-full bg-mfc text-white px-4 py-1.5 cursor-pointer">▶ Replay ease</button>
          <table className="mt-4 w-full text-sm"><tbody>
            {[['Frame rate', '30 fps (use 25 fps if the footage is 25)'], ['Resolution', '1920×1080 (16:9). Deliver 1080×1920 for vertical.'], ['Entrance', '0.6–1.0 s'], ['Hold', '2–5 s'], ['Exit', '0.4–0.5 s'], ['Stagger', '0.1–0.15 s']].map(([a, b]) => <tr key={a} className="border-b border-black/5"><td className="py-1.5 pr-4 text-ink/55 w-32">{a}</td><td className="font-medium">{b}</td></tr>)}
          </tbody></table>
        </div>
      </div>
      <H3>Avoid</H3>
      <div className="flex flex-wrap gap-2">{['Bounce', 'Elastic', 'Glitch', 'Shake', 'Spin', 'Heavy drop shadows', 'Lens flares', 'Particles', 'Stock whooshes', 'Loud colour panels'].map(t => <Tag key={t} tone="bad">{t}</Tag>)}</div>
      <p className="text-xs text-ink/60 mt-3">Lesson learned: a transition built from solid colour panels was rejected as heavy. Use glass and thin lines instead.</p>
    </Section>
  )
}

function Transitions() {
  const [k, setK] = useState(0)
  return (
    <Section id="transitions" num="09" title="Transitions" intro="The brand transition is a glass wipe: a slanted band of frosted glass slides across the frame, with thin white edge lines. The cut to the next scene happens under the band." tone="grey">
      <div className="rounded-2xl overflow-hidden relative h-72 border border-black/10" style={{ background: 'linear-gradient(135deg,#0E2D5A,#1A4B8F 55%,#0055A5)' }}>
        <div className="absolute inset-0 grid place-items-center text-white/90 text-3xl font-semibold" key={'a' + k}><span style={anim('fadeUp', .8)}>Scene A → B</span></div>
        <div key={k} className="absolute inset-y-[-10%] w-1/3 glass" style={{ left: 0, animation: `sweep 1.5s ${E} both` }}>
          <div className="absolute inset-y-0 left-0 w-px bg-white/80" /><div className="absolute inset-y-0 right-0 w-px bg-white/80" />
        </div>
        <button onClick={() => setK(k + 1)} className="absolute right-3 top-3 text-[11px] font-medium rounded-full px-3 py-1 bg-white/90 text-mfc cursor-pointer">▶ Replay</button>
      </div>
      <div className="grid md:grid-cols-3 gap-4 mt-6">
        {[['Glass wipe', '1.5 s total, cut at 0.72 s. Slanted frost band with white edge lines and a hexagon outline. The main brand transition.'], ['Fade', '0.5 s cross-dissolve. Use between talking-head segments.'], ['Cut', 'Preferred between shots of the same scene. No transition needed.']].map(([t, d]) => <Card key={t}><div className="font-semibold text-mfc">{t}</div><p className="text-sm text-ink/70 mt-1 leading-relaxed">{d}</p></Card>)}
      </div>
      <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"><b>Technical note:</b> the frost is a Gaussian blur applied to the footage underneath, so it only works when the glass piece sits in the same After Effects comp as the footage with Collapse Transformations on. Exported overlays do not carry the frost.</div>
    </Section>
  )
}

function Visuals() {
  return (
    <Section id="visuals" num="10" title="Supporting visual elements" intro="A small, consistent kit of shapes, lines, glass surfaces and icons.">
      <H3>Glass lower third (our style)</H3>
      <p className="text-sm text-ink/70 mb-4 max-w-2xl">The glass lower third is a sharp rectangle with a slim accent bar on the left and thin white lines on the top and bottom edges. No rounded corners, no heavy shadow.</p>
      <div className="grid md:grid-cols-2 gap-4">
        {[['light', 'Light glass', { bg: 'linear-gradient(135deg,#5B7FB8,#8E9BCB 55%,#B8BCE0)', tint: 'rgba(255,255,255,.52)', bar: '#0055A5', line: 'rgba(255,255,255,.75)', name: '#0E2D5A', title: '#0055A5', textShadow: 'none' }], ['dark', 'Dark glass', { bg: 'linear-gradient(135deg,#0E2D5A,#1A4B8F 60%,#0055A5)', tint: 'rgba(14,45,90,.58)', bar: '#5AA0E6', line: 'rgba(255,255,255,.55)', name: '#FFFFFF', title: '#E2E8FA', textShadow: '0 1px 6px rgba(0,0,0,.45)' }]].map(([k, label, c]) => (
          <div key={k}>
            <div className="rounded-2xl relative overflow-hidden h-60" style={{ background: c.bg }}>
              <div className="absolute -left-10 top-0 w-72 h-72 rounded-full bg-logo blur-3xl opacity-80" />
              <div className="absolute right-0 -top-10 w-72 h-72 rounded-full bg-lav blur-3xl opacity-60" />
              <div className="absolute right-24 bottom-4 w-40 h-40 rounded-full bg-[#5AA0E6] blur-2xl opacity-40" />
              <div className="absolute left-[7%] right-[12%] bottom-[14%]">
                <div className="absolute -left-[7px] top-0 bottom-0 w-[6px]" style={{ background: c.bar }} />
                <div className="relative px-6 py-5" style={{ background: c.tint, backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' }}>
                  <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: c.line }} />
                  <div className="absolute inset-x-0 bottom-0 h-[2px]" style={{ background: c.line }} />
                  <div className="font-semibold text-[26px] leading-tight" style={{ color: c.name, textShadow: c.textShadow }}>Speaker Name</div>
                  <div className="text-[14px] mt-1" style={{ color: c.title, textShadow: c.textShadow }}>Job Title, Modern Freight Company</div>
                </div>
              </div>
            </div>
            <div className="text-xs font-semibold text-mfc mt-2">{label}</div>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-black/10 bg-white mt-4 overflow-hidden">
        <table className="w-full text-sm"><tbody>
          {[['Shape', 'Sharp rectangle, no corner radius. 760 × 140 px at 1080p, left edge at x 132, 140 px above the bottom margin.'], ['Accent bar', '12 px wide on the left edge, a little taller than the card. Logo Blue on light, light blue #5AA0E6 on dark.'], ['Edge lines', '3 px white lines on the top and bottom edges (about 75% light, 55% dark). No full outline.'], ['Glass', 'Backdrop blur 34, tint white 52% (light) or Navy 58% (dark).'], ['Name', 'Poppins SemiBold 50 px. Navy on light, white on dark.'], ['Title', 'Poppins Regular 27 px. Logo Blue on light, Ice on dark.'], ['Motion', 'The card wipes in from left to right over 0.75 s and the bar grows first. Hold 3 s, then wipe out in reverse.']].map(([t, d]) => <tr key={t} className="border-b border-black/5 last:border-0"><td className="py-2.5 px-4 font-semibold text-mfc w-32 align-top">{t}</td><td className="py-2.5 px-4 text-ink/75">{d}</td></tr>)}
        </tbody></table>
      </div>
      <p className="text-xs text-ink/60 mt-2">The same glass recipe is used on the stat counter card, services bar and end card panel. Only the proportions change.</p>
      <H3>Hexagon motif</H3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[['Solid', 'bg-logo'], ['Lavender', 'bg-lav'], ['Navy', 'bg-navy']].map(([t, c]) => <div key={t} className="text-center"><div className={'hex w-24 h-24 mx-auto ' + c} /><div className="text-xs mt-2 text-ink/65">{t}</div></div>)}
        <div className="text-center"><svg width="96" height="96" viewBox="0 0 100 100" className="mx-auto"><polygon points="50,2 98,30 98,80 50,98 2,80 2,30" fill="none" stroke="#1A4B8F" strokeWidth="2" /><polygon points="50,14 86,36 86,74 50,88 14,74 14,36" fill="none" stroke="#A6A9D5" strokeWidth="2" /></svg><div className="text-xs mt-2 text-ink/65">Outline (backgrounds)</div></div>
      </div>
      <p className="text-sm text-ink/70 mt-3 max-w-2xl">Hexagon outlines sit large and low-contrast (10–20% opacity) behind content, partly off-frame. Lines are 2 to 4 px, never filled with strong colour.</p>
      <H3>Service icons</H3>
      <p className="text-sm text-ink/70 mb-4">Thin line icons: 1.4 px stroke on a 24 px grid, round caps and joins, one colour. They draw on one after another, 0.15 s apart. Hover to replay.</p>
      <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
        {Object.keys(ICONS).map(n => <IconTile key={n} name={n} />)}
      </div>
      <div className="grid md:grid-cols-3 gap-4 mt-4">
        {[['Warehousing', 'Distribution, packaging, chemical storage'], ['Freight forwarding', 'Air, ocean, sea-air, road, LCL'], ['Also', 'E-commerce, customs, project cargo, containers, chartering, sports & events']].map(([t, d]) => <Card key={t}><div className="font-semibold text-mfc">{t}</div><div className="text-xs text-ink/65 mt-1">{d}</div></Card>)}
      </div>
      <H3>Photography</H3>
      <div className="grid md:grid-cols-3 gap-4 text-sm">
        {[['Real operations', 'Warehouses, trucks, ports, aircraft and people at work. Authentic over stock.'], ['Blue wash', 'Place rgba(26,75,143,0.90) over photos when text sits on them.'], ['Framing', 'Leave space on the left for text. Avoid busy, high-contrast areas under captions.']].map(([t, d]) => <Card key={t}><div className="font-semibold text-mfc">{t}</div><p className="text-ink/70 mt-1">{d}</p></Card>)}
      </div>
    </Section>
  )
}
function IconTile({ name }) {
  const [k, setK] = useState(0)
  return <div onMouseEnter={() => setK(k + 1)} className="rounded-2xl bg-white border border-black/10 p-4 text-center text-mfc"><div key={k} className="grid place-items-center"><Icon name={name} draw /></div><div className="text-[11px] mt-2 text-ink/70 font-medium">{name}</div></div>
}

function Templates() {
  const rows = [['01 Logo + Glass End Card', 'Logo C 4 s (light, dark), 3.4 s intro, transparent versions; 7 s end card'], ['02 Lower Thirds (Glass)', 'Name + title card, light and dark, 5 s'], ['03 Transition (Glass)', 'Glass wipe, 1.5 s'], ['04 Stat Counters', 'Years (0→49+) and Since 1977, light and dark, 5 s'], ['05 Services Row', 'Six services with line icons, light and dark, 6 s'], ['00 Storyboard', 'One-page storyboard of the whole kit']]
  return (
    <Section id="templates" num="11" title="Motion kit and files" intro="Every approved piece lives in one After Effects project." tone="grey">
      <Card><div className="font-mono text-sm text-mfc break-all">03_Motion/Master-Templates/MFC_Brand_Motion_Kit.aep</div><p className="text-xs text-ink/60 mt-1">After Effects 2026 · 1920×1080 · 30 fps · open the 00_START_HERE comp first · install Poppins</p></Card>
      <div className="rounded-2xl border border-black/10 bg-white overflow-hidden mt-4">{rows.map(([a, b], i) => <div key={a} className={'flex flex-wrap justify-between gap-2 px-5 py-3 text-sm ' + (i ? 'border-t border-black/5' : '')}><span className="font-semibold text-mfc">{a}</span><span className="text-ink/65">{b}</span></div>)}</div>
      <H3>Folder map</H3>
      <pre className="rounded-2xl bg-navy text-ice p-5 text-xs leading-6 overflow-x-auto">{`MFC/
├─ 01_Brand/    Logos, Colors, Typography, Guidelines
├─ 02_Assets/   Icons, Illustrations, Images, Partner-Logos, Backgrounds
├─ 03_Motion/   Master-Templates (the kit)  ·  _Archive (reference only)
├─ 04_Video/    Raw-Footage, Audio, Project-Files, Exports, Subtitles
├─ 05_Docs/     Research and asset brief
└─ 06_Reference/ Website snapshot`}</pre>
    </Section>
  )
}

function Checklist() {
  const items = ['Uses an official logo file, correct version for the background', 'Clear space around the logo respected', 'Colours only from the palette, amber under 3%', 'Poppins only, max two weights per block', 'Text inside the safe area, readable size for 1080p', 'One text animation style, house easing, no bounce or glitch', 'Glass pieces have light and dark variants matching the footage', 'Entrance, hold (calm), exit timings followed', 'Partner and certification logos have permission', 'Contact details and figures confirmed with the client']
  const [done, setDone] = useState({})
  const n = Object.values(done).filter(Boolean).length
  return (
    <Section id="checklist" num="12" title="Final checklist" intro="Run through this before delivering any MFC graphic or video.">
      <div className="grid md:grid-cols-2 gap-3">
        {items.map((t, i) => <label key={t} className={'flex gap-3 items-start rounded-xl border px-4 py-3 text-sm cursor-pointer transition-colors ' + (done[i] ? 'bg-ice border-lav' : 'bg-white border-black/10')}><input type="checkbox" className="mt-1 accent-[#1A4B8F]" checked={!!done[i]} onChange={e => setDone({ ...done, [i]: e.target.checked })} />{t}</label>)}
      </div>
      <div className="mt-4 h-2 rounded-full bg-[#EAEAEA] overflow-hidden"><div className="h-full bg-mfc transition-all duration-500" style={{ width: (n / items.length * 100) + '%' }} /></div>
      <p className="text-xs text-ink/55 mt-2">{n} of {items.length} checked</p>
      <H3>Open client confirmations</H3>
      <ul className="text-sm text-ink/80 space-y-1">{['Vector logo (AI/SVG/PDF) from the client', 'Approve proposed Navy #0E2D5A and Amber #F2A900', 'Confirm end card contact details', 'Confirm "Since 1977" wording and the "49+ years" figure', 'Speaker name, title, language and aspect ratios'].map(t => <li key={t}>☐ {t}</li>)}</ul>
    </Section>
  )
}

export default function App() {
  const [active, setActive] = useState('overview')
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-30% 0px -60% 0px' })
    NAV.forEach(([id]) => { const el = document.getElementById(id); el && io.observe(el) })
    return () => io.disconnect()
  }, [])
  return (
    <div className="lg:pl-60">
      <button onClick={() => setOpen(!open)} className="lg:hidden fixed top-3 right-3 z-50 rounded-full bg-mfc text-white text-xs px-4 py-2 shadow cursor-pointer">{open ? 'Close' : 'Menu'}</button>
      <aside className={'fixed inset-y-0 left-0 w-60 z-40 bg-white border-r border-black/10 p-5 overflow-y-auto transition-transform duration-300 ' + (open ? '' : '-translate-x-full lg:translate-x-0')}>
        <a href="#top" className="flex items-center gap-2 mb-6"><img src={mark} className="h-9" alt="" /><div className="leading-tight"><div className="text-sm font-semibold text-mfc">MFC</div><div className="text-[10px] text-ink/50">Brand Guidelines</div></div></a>
        <nav className="space-y-0.5">
          {NAV.map(([id, label], i) => <a key={id} href={'#' + id} onClick={() => setOpen(false)} className={'flex gap-2 text-[13px] rounded-lg px-3 py-2 transition-colors ' + (active === id ? 'bg-ice text-mfc font-semibold' : 'text-ink/65 hover:bg-[#F4F4F4]')}><span className="text-lav w-5">{String(i + 1).padStart(2, '0')}</span>{label}</a>)}
        </nav>
      </aside>
      <main>
        <Hero /><Overview /><Logo /><Colour /><Type /><Hierarchy /><TextAnim /><LogoAnim /><Motion /><Transitions /><Visuals /><Templates /><Checklist />
        <footer className="bg-navy text-white/70 text-xs px-6 md:px-14 py-10"><div className="max-w-5xl mx-auto flex flex-wrap justify-between gap-4"><span>MFC Brand Guidelines v1.0 · Prepared by Hytham Studios · Working guidelines, not an official client document</span><span>Modern Freight Company LLC · +971 4 881 9600 · mfc.ae</span></div></footer>
      </main>
    </div>
  )
}
