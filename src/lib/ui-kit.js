import { PLUS } from './ui-kit-plus.js';
/* Skyee kit catalogue — every component the web app shows. Add a component = add one c(...) line. */
const list = [];
const c = (id, title, cat, desc, html, tags = '') => list.push({ id, title, cat, desc, html: html.trim(), tags });

/* ═════ Buttons ═════ */
c('button', 'Buttons', 'Buttons', 'Solid, outline, soft and ghost buttons in every semantic colour.', `
<div class="sky-row">
  <button class="sky-btn">Primary</button>
  <button class="sky-btn sky-accent">Accent</button>
  <button class="sky-btn sky-success">Success</button>
  <button class="sky-btn sky-danger">Danger</button>
  <button class="sky-btn sky-warning">Warning</button>
  <button class="sky-btn sky-info">Info</button>
</div>
<div class="sky-row sky-mt-4">
  <button class="sky-btn sky-outline">Outline</button>
  <button class="sky-btn sky-soft">Soft</button>
  <button class="sky-btn sky-ghost">Ghost</button>
  <button class="sky-btn" disabled>Disabled</button>
</div>`, 'button cta primary');
c('button-sizes', 'Button sizes & icons', 'Buttons', 'Small, large, block and icon-only buttons using Skyee.', `
<div class="sky-stack">
  <div class="sky-row">
    <button class="sky-btn sky-sm">Small</button>
    <button class="sky-btn">Default</button>
    <button class="sky-btn sky-lg">Large</button>
    <button class="sky-btn sky-square" aria-label="Heart"><i class="sky-icon sky-icon-heart"></i></button>
    <button class="sky-btn sky-soft sky-square sky-rounded-full" aria-label="Add"><i class="sky-icon sky-icon-plus"></i></button>
  </div>
  <button class="sky-btn sky-block"><i class="sky-icon sky-icon-download"></i> Block button</button>
</div>`, 'size icon block');
c('button-loading', 'Loading button', 'Buttons', 'Shows a spinner and blocks double clicks.', `
<div class="sky-row">
  <button class="sky-btn sky-loading">Saving</button>
  <button class="sky-btn sky-outline sky-loading">Saving</button>
  <span class="sky-spinner" role="status" aria-label="Loading"></span>
</div>`, 'spinner busy');
c('button-group', 'Button group', 'Buttons', 'Join buttons into a single control.', `
<div class="sky-btn-group" role="group">
  <button class="sky-btn sky-outline">Left</button>
  <button class="sky-btn sky-outline">Middle</button>
  <button class="sky-btn sky-outline">Right</button>
</div>
<div class="sky-mt-4"><div class="sky-toggle-group"><button aria-pressed="true" data-value="day">Day</button><button aria-pressed="false" data-value="week">Week</button><button aria-pressed="false" data-value="month">Month</button></div></div>`, 'segmented toggle');

/* ═════ Forms ═════ */
c('input', 'Text input', 'Forms', 'Inputs with label, hint and error state.', `
<div class="sky-stack" style="max-width:380px">
  <div class="sky-field"><label class="sky-label" for="a">Full name</label><input class="sky-input" id="a" placeholder="Anjali Menon"></div>
  <div class="sky-field"><label class="sky-label" for="b">Email</label><input class="sky-input" id="b" type="email" placeholder="you@example.com"><span class="sky-hint">We never share your email.</span></div>
  <div class="sky-field"><label class="sky-label" for="c2">Password</label><input class="sky-input" id="c2" type="password" aria-invalid="true" value="123"><span class="sky-hint sky-text-danger">Use at least 8 characters.</span></div>
</div>`, 'field text email password');
c('input-group', 'Input group', 'Forms', 'Attach a button to an input.', `
<div class="sky-input-group" style="max-width:420px"><input class="sky-input" placeholder="Search icons…"><button class="sky-btn"><i class="sky-icon sky-icon-search"></i> Search</button></div>`, 'search addon');
c('select-textarea', 'Select & textarea', 'Forms', 'Native controls with Skyee styling.', `
<div class="sky-stack" style="max-width:380px">
  <select class="sky-select"><option>Choose a theme</option><option>Ocean</option><option>Forest</option></select>
  <textarea class="sky-textarea" placeholder="Your message"></textarea>
</div>`, 'dropdown message');
c('checks', 'Checkbox, radio & switch', 'Forms', 'Custom controls that stay fully accessible.', `
<div class="sky-stack">
  <label class="sky-check"><input type="checkbox" checked> Remember me</label>
  <label class="sky-check"><input type="radio" name="x" checked> Monthly</label>
  <label class="sky-check"><input type="radio" name="x"> Yearly</label>
  <label class="sky-switch"><input type="checkbox" checked> Email notifications</label>
  <input class="sky-range" type="range" aria-label="Volume">
</div>`, 'toggle slider range');
c('otp', 'OTP input', 'Forms', 'One-time-code boxes that auto-advance.', `
<div class="sky-otp"><input inputmode="numeric" maxlength="1" aria-label="Digit 1"><input inputmode="numeric" maxlength="1" aria-label="Digit 2"><input inputmode="numeric" maxlength="1" aria-label="Digit 3"><input inputmode="numeric" maxlength="1" aria-label="Digit 4"><input inputmode="numeric" maxlength="1" aria-label="Digit 5"><input inputmode="numeric" maxlength="1" aria-label="Digit 6"></div>`, 'code pin verify');
c('dropzone', 'File dropzone', 'Forms', 'Drag-and-drop upload area.', `
<label class="sky-dropzone"><i class="sky-icon sky-icon-upload" style="font-size:28px"></i><strong>Drop files here</strong><span class="sky-text-sm">or click to browse · SVG, PNG up to 5 MB</span><input type="file" hidden multiple></label>`, 'upload file drag');
c('chip-input', 'Tag input', 'Forms', 'Chips inside an input.', `
<div class="sky-chip-input" style="max-width:420px"><span class="sky-chip">design <i class="sky-icon sky-icon-x"></i></span><span class="sky-chip">icons <i class="sky-icon sky-icon-x"></i></span><input placeholder="Add tag…" aria-label="Add tag"></div>`, 'tags chips');
c('login-form', 'Login form', 'Forms', 'A complete sign-in card.', `
<div class="sky-card sky-card-body sky-stack" style="max-width:380px;margin-inline:auto">
  <h3 class="sky-mb-0">Welcome back</h3><p class="sky-text-muted sky-mb-0">Sign in to continue</p>
  <div class="sky-field"><label class="sky-label">Email</label><input class="sky-input" type="email"></div>
  <div class="sky-field"><label class="sky-label">Password</label><input class="sky-input" type="password"></div>
  <div class="sky-row sky-between"><label class="sky-check"><input type="checkbox"> Remember</label><a href="#">Forgot?</a></div>
  <button class="sky-btn sky-block">Sign in</button>
  <div class="sky-divider">or</div>
  <button class="sky-btn sky-outline sky-block"><i class="sky-icon sky-icon-github"></i> Continue with GitHub</button>
</div>`, 'sign in auth');

/* ═════ Data display ═════ */
c('card', 'Cards', 'Data display', 'Content cards with hover lift.', `
<div class="sky-auto-grid">
  <div class="sky-card sky-hover"><div class="sky-card-body"><span class="sky-badge">New</span><h3 class="sky-card-title sky-mt-2">Pixel perfect</h3><p class="sky-text-muted">Every icon on a 24px grid.</p><a href="#">Read more →</a></div></div>
  <div class="sky-card sky-hover"><div class="sky-card-body"><h3 class="sky-card-title">Themeable</h3><p class="sky-text-muted">One attribute changes everything.</p></div><div class="sky-card-foot sky-text-sm sky-text-muted">Updated today</div></div>
</div>`, 'panel box');
c('stat', 'Stat cards', 'Data display', 'KPI numbers with trend.', `
<div class="sky-auto-grid" style="--sky-min:180px">
  <div class="sky-card sky-stat"><span class="sky-stat-label">Downloads</span><span class="sky-stat-value">48.2k</span><span class="sky-stat-delta">▲ 12.4%</span></div>
  <div class="sky-card sky-stat"><span class="sky-stat-label">Bounce rate</span><span class="sky-stat-value">31%</span><span class="sky-stat-delta sky-down">▼ 3.1%</span></div>
  <div class="sky-card sky-stat"><span class="sky-stat-label">Icons</span><span class="sky-stat-value">1125</span><span class="sky-stat-delta">▲ 922</span></div>
</div>`, 'kpi metric dashboard');
c('table', 'Table', 'Data display', 'Responsive scrolling table.', `
<div class="sky-table-wrap"><table class="sky-table"><thead><tr><th>Name</th><th>Role</th><th>Status</th></tr></thead><tbody>
<tr><td>Anjali</td><td>Designer</td><td><span class="sky-badge sky-success">Active</span></td></tr>
<tr><td>Rahul</td><td>Developer</td><td><span class="sky-badge sky-warning">Away</span></td></tr>
<tr><td>Meera</td><td>Writer</td><td><span class="sky-badge sky-danger">Offline</span></td></tr></tbody></table></div>`, 'data grid rows');
c('list', 'List group', 'Data display', 'Rows with icons, links and meta.', `
<ul class="sky-list" style="max-width:420px">
  <li><i class="sky-icon sky-icon-user"></i><span class="sky-grow">Profile</span><span class="sky-badge">3</span></li>
  <li><i class="sky-icon sky-icon-bell"></i><span class="sky-grow">Notifications</span><i class="sky-icon sky-icon-chevron-right"></i></li>
  <li><i class="sky-icon sky-icon-lock"></i><span class="sky-grow">Security</span><i class="sky-icon sky-icon-chevron-right"></i></li>
</ul>`, 'menu settings rows');
c('badge', 'Badges, chips & avatars', 'Data display', 'Small status indicators.', `
<div class="sky-stack">
  <div class="sky-row"><span class="sky-badge">Default</span><span class="sky-badge sky-solid sky-success">Live</span><span class="sky-badge sky-danger">Hot</span><span class="sky-badge sky-solid sky-warning">Beta</span><span class="sky-chip"><i class="sky-icon sky-icon-tag"></i> Design</span></div>
  <div class="sky-row"><span class="sky-avatar">SY</span><span class="sky-avatar sky-bg-accent">AM</span><div class="sky-stack-avatars"><span class="sky-avatar">A</span><span class="sky-avatar sky-bg-accent">B</span><span class="sky-avatar sky-bg-success">C</span></div></div>
</div>`, 'tag label user');
c('timeline', 'Timeline', 'Data display', 'Vertical event history.', `
<ul class="sky-timeline"><li><time>Today</time><strong>Released v0.2</strong><p class="sky-text-muted sky-mb-0">Carousel, palette, OTP.</p></li><li><time>Last week</time><strong>1125 icons</strong></li><li><time>Last month</time><strong>Project started</strong></li></ul>`, 'history steps');
c('rating', 'Rating & testimonial', 'Data display', 'Stars and a quote card.', `
<div class="sky-card sky-testimonial" style="max-width:460px"><span class="sky-rating"><i class="sky-icon sky-icon-star"></i><i class="sky-icon sky-icon-star"></i><i class="sky-icon sky-icon-star"></i><i class="sky-icon sky-icon-star"></i><i class="sky-icon sky-icon-star sky-off"></i></span><blockquote>The cleanest library I have used. Themes took five minutes.</blockquote><div class="sky-media"><span class="sky-avatar">AM</span><div><strong>Anjali Menon</strong><div class="sky-text-sm sky-text-muted">Product designer</div></div></div></div>`, 'review quote');
c('tree', 'Tree view', 'Data display', 'Nested folders using details.', `
<ul class="sky-tree"><li><details open><summary><i class="sky-icon sky-icon-folder-open"></i> src</summary><ul><li><a href="#"><i class="sky-icon sky-icon-file-code"></i> app.js</a></li><li><details><summary><i class="sky-icon sky-icon-folder"></i> styles</summary><ul><li><a href="#">main.css</a></li></ul></details></li></ul></details></li></ul>`, 'files folders');
c('empty', 'Empty state', 'Data display', 'Friendly placeholder.', `
<div class="sky-empty"><span class="sky-empty-ico"><i class="sky-icon sky-icon-inbox"></i></span><h3 class="sky-mb-0">Nothing here yet</h3><p>Create your first project to get started.</p><button class="sky-btn"><i class="sky-icon sky-icon-plus"></i> New project</button></div>`, 'blank placeholder');
c('skeleton', 'Skeleton loaders', 'Data display', 'Shimmering placeholders.', `
<div class="sky-stack" style="max-width:360px"><div class="sky-row"><div class="sky-skeleton" style="width:48px;height:48px;border-radius:50%"></div><div class="sky-grow sky-stack sky-gap-2"><div class="sky-skeleton" style="height:14px;width:60%"></div><div class="sky-skeleton" style="height:12px"></div></div></div><div class="sky-skeleton" style="height:120px"></div></div>`, 'loading shimmer');
c('code', 'Code block', 'Data display', 'Code with a copy button.', `
<div class="sky-code"><button class="sky-btn sky-sm sky-soft sky-copy" data-sky-copy="#snip">Copy</button><pre id="snip">npm i skyee</pre></div>`, 'pre copy snippet');

/* ═════ Feedback ═════ */
c('alert', 'Alerts', 'Feedback', 'Inline messages in four tones.', `
<div class="sky-stack">
  <div class="sky-alert"><i class="sky-icon sky-icon-info"></i><div><strong>Heads up.</strong> A new version is available.</div></div>
  <div class="sky-alert sky-success"><i class="sky-icon sky-icon-check-circle"></i><div><strong>Saved.</strong> Your changes are live.</div></div>
  <div class="sky-alert sky-warning"><i class="sky-icon sky-icon-alert-triangle"></i><div><strong>Careful.</strong> This cannot be undone.</div></div>
  <div class="sky-alert sky-danger"><i class="sky-icon sky-icon-alert-circle"></i><div class="sky-grow"><strong>Error.</strong> Upload failed.</div><button class="sky-btn sky-ghost sky-sm sky-square" data-sky-dismiss aria-label="Dismiss"><i class="sky-icon sky-icon-x"></i></button></div>
</div>`, 'message notice error');
c('progress', 'Progress', 'Feedback', 'Bars, spinners and steps.', `
<div class="sky-stack"><div class="sky-progress"><span style="--sky-value:72%"></span></div><div class="sky-progress"><span style="--sky-value:30%"></span></div><ol class="sky-steps"><li class="sky-done">Account</li><li class="sky-current">Theme</li><li>Launch</li></ol></div>`, 'loading steps bar');
c('toast', 'Toasts', 'Feedback', 'Stackable notifications from one line of JS.', `
<div class="sky-row"><button class="sky-btn" onclick="Skyee.toast('Saved to your library')">Show toast</button><button class="sky-btn sky-outline" data-sky-toggle="toast" data-sky-message="Link copied">Via attribute</button></div>`, 'snackbar notification');
c('banner', 'Banner & cookie bar', 'Feedback', 'Announcement strip.', `
<div class="sky-banner"><i class="sky-icon sky-icon-sparkles"></i> Skyee 0.2 is here — <a href="#" style="color:inherit;text-decoration:underline">see what is new</a></div>`, 'announcement');

/* ═════ Navigation ═════ */
c('navbar', 'Navbar — standard', 'Navigation', 'Sticky bar that collapses into an offcanvas on mobile.', `
<header class="sky-nav" style="position:relative"><div class="sky-container sky-nav-in">
  <a class="sky-brand" href="#"><i class="sky-icon sky-icon-skyee" style="font-size:26px"></i> Brand</a>
  <ul class="sky-nav-links sky-collapse"><li><a href="#" aria-current="page">Home</a></li><li><a href="#">Products</a></li><li><a href="#">Pricing</a></li><li><a href="#">Docs</a></li></ul>
  <div class="sky-nav-end"><a class="sky-btn sky-ghost sky-sm" href="#">Log in</a><a class="sky-btn sky-sm" href="#">Sign up</a>
  <button class="sky-btn sky-ghost sky-square sky-nav-burger" data-sky-toggle="offcanvas" data-sky-target="#nav-oc" aria-label="Menu"><i class="sky-icon sky-icon-menu"></i></button></div>
</div></header>
<aside class="sky-offcanvas sky-start" id="nav-oc"><div class="sky-modal-head"><strong>Menu</strong><button class="sky-btn sky-ghost sky-square sky-sm" data-sky-dismiss aria-label="Close"><i class="sky-icon sky-icon-x"></i></button></div><nav class="sky-modal-body sky-stack sky-gap-1"><a class="sky-btn sky-ghost" href="#">Home</a><a class="sky-btn sky-ghost" href="#">Products</a><a class="sky-btn sky-ghost" href="#">Pricing</a></nav></aside>`, 'header menu top');
c('navbar-solid', 'Navbar — solid & centered', 'Navigation', 'Brand-coloured bar with centred links.', `
<header class="sky-nav sky-solid sky-center" style="position:relative"><div class="sky-container sky-nav-in"><ul class="sky-nav-links"><li><a href="#">Work</a></li><li><a class="sky-brand" href="#"><i class="sky-icon sky-icon-skyee" style="font-size:24px"></i></a></li><li><a href="#">About</a></li></ul></div></header>`, 'header dark centre');
c('navbar-float', 'Navbar — floating pill', 'Navigation', 'Rounded floating navigation.', `
<div style="min-height:140px;background:var(--sky-surface-2);padding-top:6px"><header class="sky-nav sky-float" style="position:relative;top:0"><div class="sky-nav-in"><a class="sky-brand" href="#"><i class="sky-icon sky-icon-skyee" style="font-size:24px"></i> SY</a><ul class="sky-nav-links sky-collapse"><li><a href="#" aria-current="page">Home</a></li><li><a href="#">Blog</a></li></ul><div class="sky-nav-end"><a class="sky-btn sky-sm" href="#">Get started</a></div></div></header></div>`, 'header pill rounded');
c('navbar-mega', 'Navbar — mega menu', 'Navigation', 'Hover mega menu with columns.', `
<header class="sky-nav" style="position:relative;overflow:visible"><div class="sky-container sky-nav-in"><a class="sky-brand" href="#">Brand</a><ul class="sky-nav-links"><li class="sky-has-mega"><a href="#">Products ▾</a>
<div class="sky-mega"><div class="sky-container sky-auto-grid" style="--sky-min:180px"><div><strong>Design</strong><p class="sky-text-sm sky-text-muted">Icons, themes, kits</p></div><div><strong>Build</strong><p class="sky-text-sm sky-text-muted">Components, templates</p></div><div><strong>Ship</strong><p class="sky-text-sm sky-text-muted">CDN, npm, docs</p></div></div></div></li><li><a href="#">Pricing</a></li></ul></div></header><div style="height:150px"></div>`, 'dropdown header large');
c('sidebar', 'Sidebar layout', 'Navigation', 'App shell with side navigation.', `
<div class="sky-sidebar-layout"><nav class="sky-sidebar"><a href="#" aria-current="page"><i class="sky-icon sky-icon-home"></i> Overview</a><a href="#"><i class="sky-icon sky-icon-bar-chart"></i> Analytics</a><a href="#"><i class="sky-icon sky-icon-users"></i> Team</a><a href="#"><i class="sky-icon sky-icon-sliders"></i> Settings</a></nav><div class="sky-p-4"><h3>Overview</h3><p class="sky-text-muted">Main content goes here.</p></div></div>`, 'dashboard admin shell');
c('tabs', 'Tabs', 'Navigation', 'Underline and pill tabs with keyboard support.', `
<div data-sky-tabs><div class="sky-tablist" role="tablist"><button class="sky-tab" role="tab" aria-selected="true" aria-controls="t1">Overview</button><button class="sky-tab" role="tab" aria-selected="false" aria-controls="t2" tabindex="-1">Usage</button><button class="sky-tab" role="tab" aria-selected="false" aria-controls="t3" tabindex="-1">API</button></div>
<div class="sky-tabpanel" id="t1" role="tabpanel">Overview content. Try the arrow keys.</div><div class="sky-tabpanel" id="t2" role="tabpanel" hidden>Usage content.</div><div class="sky-tabpanel" id="t3" role="tabpanel" hidden>API content.</div></div>
<div class="sky-tabs-pills sky-mt-4" data-sky-tabs><div class="sky-tablist" role="tablist"><button class="sky-tab" role="tab" aria-selected="true" aria-controls="p1">Day</button><button class="sky-tab" role="tab" aria-selected="false" aria-controls="p2" tabindex="-1">Week</button></div><div class="sky-tabpanel" id="p1" role="tabpanel">Day view</div><div class="sky-tabpanel" id="p2" role="tabpanel" hidden>Week view</div></div>`, 'tablist pills');
c('breadcrumb', 'Breadcrumb & pagination', 'Navigation', 'Location trail and page numbers.', `
<div class="sky-stack"><ol class="sky-breadcrumb"><li><a href="#">Home</a></li><li><a href="#">Library</a></li><li>Icons</li></ol>
<ul class="sky-pagination"><li><a href="#" aria-label="Previous"><i class="sky-icon sky-icon-chevron-left"></i></a></li><li><a href="#" aria-current="page">1</a></li><li><a href="#">2</a></li><li><a href="#">3</a></li><li><a href="#" aria-label="Next"><i class="sky-icon sky-icon-chevron-right"></i></a></li></ul></div>`, 'trail pager');
c('bottom-nav', 'Bottom navigation', 'Navigation', 'Mobile tab bar (shown under 820px).', `
<div style="position:relative;height:90px;overflow:hidden;border:1px solid var(--sky-line);border-radius:12px"><nav class="sky-bottom-nav" style="display:flex;position:absolute"><a href="#" aria-current="page"><i class="sky-icon sky-icon-home"></i>Home</a><a href="#"><i class="sky-icon sky-icon-search"></i>Search</a><a href="#"><i class="sky-icon sky-icon-heart"></i>Saved</a><a href="#"><i class="sky-icon sky-icon-user"></i>Me</a></nav></div>`, 'mobile app tabs');
c('accordion', 'Accordion', 'Navigation', 'Pure CSS expand/collapse using details.', `
<div class="sky-accordion"><details open><summary>Is it free?</summary><div>Yes — MIT licensed.</div></details><details><summary>Does it need JavaScript?</summary><div>Only for overlays, tabs and toasts.</div></details><details><summary>Can I theme it?</summary><div>Set <code>data-sky-theme</code> on any element.</div></details></div>`, 'faq collapse');
c('dropdown', 'Dropdown menu', 'Navigation', 'Click menu with icons and divider.', `
<div class="sky-dropdown"><button class="sky-btn sky-soft" data-sky-toggle="dropdown" aria-expanded="false">Account <i class="sky-icon sky-icon-chevron-down"></i></button><div class="sky-menu"><a href="#"><i class="sky-icon sky-icon-user"></i> Profile</a><a href="#"><i class="sky-icon sky-icon-sliders"></i> Settings</a><hr><button><i class="sky-icon sky-icon-trash"></i> Delete</button></div></div><div style="height:170px"></div>`, 'menu popover');

/* ═════ Overlays ═════ */
c('modal', 'Modal', 'Overlays', 'Centred dialog with focus trap and Escape to close.', `
<button class="sky-btn" data-sky-toggle="modal" data-sky-target="#m-basic">Open modal</button>
<div class="sky-modal" id="m-basic"><div class="sky-modal-box"><div class="sky-modal-head"><h3>Welcome</h3><button class="sky-btn sky-ghost sky-square sky-sm" data-sky-dismiss aria-label="Close"><i class="sky-icon sky-icon-x"></i></button></div><div class="sky-modal-body"><p>Focus is trapped, Escape closes, and the page behind stays still.</p></div><div class="sky-modal-foot"><button class="sky-btn sky-ghost" data-sky-dismiss>Cancel</button><button class="sky-btn" data-sky-dismiss>Continue</button></div></div></div>`, 'dialog popup');
c('modal-sizes', 'Modal sizes', 'Overlays', 'Small, large and full-screen modals.', `
<div class="sky-row"><button class="sky-btn sky-outline" data-sky-toggle="modal" data-sky-target="#m-sm">Small</button><button class="sky-btn sky-outline" data-sky-toggle="modal" data-sky-target="#m-lg">Large</button><button class="sky-btn sky-outline" data-sky-toggle="modal" data-sky-target="#m-full">Full screen</button></div>
<div class="sky-modal sky-sm" id="m-sm"><div class="sky-modal-box"><div class="sky-modal-body">Small modal.</div><div class="sky-modal-foot"><button class="sky-btn" data-sky-dismiss>OK</button></div></div></div>
<div class="sky-modal sky-lg" id="m-lg"><div class="sky-modal-box"><div class="sky-modal-head"><h3>Large</h3><button class="sky-btn sky-ghost sky-square sky-sm" data-sky-dismiss aria-label="Close"><i class="sky-icon sky-icon-x"></i></button></div><div class="sky-modal-body">Wide content area for forms and tables.</div></div></div>
<div class="sky-modal sky-full" id="m-full"><div class="sky-modal-box"><div class="sky-modal-head"><h3>Full screen</h3><button class="sky-btn sky-ghost sky-square sky-sm" data-sky-dismiss aria-label="Close"><i class="sky-icon sky-icon-x"></i></button></div><div class="sky-modal-body">Takes the whole viewport.</div></div></div>`, 'dialog size fullscreen');
c('modal-sheet', 'Bottom sheet', 'Overlays', 'Mobile-style sheet that slides up.', `
<button class="sky-btn" data-sky-toggle="modal" data-sky-target="#m-sheet">Open sheet</button>
<div class="sky-modal sky-sheet" id="m-sheet"><div class="sky-modal-box"><div class="sky-modal-head"><h3>Share</h3><button class="sky-btn sky-ghost sky-square sky-sm" data-sky-dismiss aria-label="Close"><i class="sky-icon sky-icon-x"></i></button></div><div class="sky-modal-body sky-row"><button class="sky-btn sky-soft"><i class="sky-icon sky-icon-link"></i> Copy link</button><button class="sky-btn sky-soft"><i class="sky-icon sky-icon-mail"></i> Email</button><button class="sky-btn sky-soft"><i class="sky-icon sky-icon-whatsapp"></i> WhatsApp</button></div></div></div>`, 'sheet drawer mobile');
c('modal-glass', 'Glass & confirm modal', 'Overlays', 'Frosted modal and a confirm dialog.', `
<div class="sky-row"><button class="sky-btn sky-outline" data-sky-toggle="modal" data-sky-target="#m-glass">Glass</button><button class="sky-btn sky-danger" data-sky-toggle="modal" data-sky-target="#m-conf">Delete…</button></div>
<div class="sky-modal sky-glass" id="m-glass"><div class="sky-modal-box"><div class="sky-modal-body"><h3>Frosted glass</h3><p>Blurs what is behind it.</p></div><div class="sky-modal-foot"><button class="sky-btn" data-sky-dismiss>Nice</button></div></div></div>
<div class="sky-modal sky-sm sky-confirm" id="m-conf"><div class="sky-modal-box"><div class="sky-modal-body"><span class="sky-empty-ico" style="margin:0 auto 12px;color:var(--sky-danger)"><i class="sky-icon sky-icon-trash"></i></span><h3>Delete project?</h3><p class="sky-text-muted sky-mb-0">This cannot be undone.</p></div><div class="sky-modal-foot"><button class="sky-btn sky-ghost" data-sky-dismiss>Cancel</button><button class="sky-btn sky-danger" data-sky-dismiss>Delete</button></div></div></div>`, 'frosted blur confirm');
c('offcanvas', 'Offcanvas — all sides', 'Overlays', 'Slide-in panels from start, end, top or bottom.', `
<div class="sky-row"><button class="sky-btn sky-outline" data-sky-toggle="offcanvas" data-sky-target="#oc-s">← Start</button><button class="sky-btn sky-outline" data-sky-toggle="offcanvas" data-sky-target="#oc-e">End →</button><button class="sky-btn sky-outline" data-sky-toggle="offcanvas" data-sky-target="#oc-t">↑ Top</button><button class="sky-btn sky-outline" data-sky-toggle="offcanvas" data-sky-target="#oc-b">↓ Bottom</button></div>
<aside class="sky-offcanvas sky-start" id="oc-s"><div class="sky-modal-head"><h3>Start</h3><button class="sky-btn sky-ghost sky-square sky-sm" data-sky-dismiss aria-label="Close"><i class="sky-icon sky-icon-x"></i></button></div><div class="sky-modal-body">Left panel (right in RTL).</div></aside>
<aside class="sky-offcanvas sky-end" id="oc-e"><div class="sky-modal-head"><h3>End</h3><button class="sky-btn sky-ghost sky-square sky-sm" data-sky-dismiss aria-label="Close"><i class="sky-icon sky-icon-x"></i></button></div><div class="sky-modal-body">Right panel.</div></aside>
<aside class="sky-offcanvas sky-top" id="oc-t"><div class="sky-modal-head"><h3>Top</h3><button class="sky-btn sky-ghost sky-square sky-sm" data-sky-dismiss aria-label="Close"><i class="sky-icon sky-icon-x"></i></button></div><div class="sky-modal-body">Top panel.</div></aside>
<aside class="sky-offcanvas sky-bottom" id="oc-b"><div class="sky-modal-head"><h3>Bottom</h3><button class="sky-btn sky-ghost sky-square sky-sm" data-sky-dismiss aria-label="Close"><i class="sky-icon sky-icon-x"></i></button></div><div class="sky-modal-body">Bottom panel.</div></aside>`, 'drawer sidebar panel slide');
c('tooltip', 'Tooltip', 'Overlays', 'Pure CSS — no JavaScript.', `
<div class="sky-row"><button class="sky-btn sky-soft" data-sky-tip="Saved to cloud">Hover me</button><button class="sky-btn sky-ghost sky-square" data-sky-tip="More info" aria-label="Info"><i class="sky-icon sky-icon-info"></i></button></div><div style="height:30px"></div>`, 'hint title');
c('palette', 'Command palette', 'Overlays', 'Ctrl/⌘ K search dialog.', `
<button class="sky-btn sky-outline" data-sky-palette><i class="sky-icon sky-icon-search"></i> Search <kbd class="sky-kbd">Ctrl K</kbd></button>
<div class="sky-palette"><div class="sky-palette-box"><input placeholder="Type a command…" aria-label="Command"><ul><li data-href="#"><i class="sky-icon sky-icon-home"></i> Go to Home</li><li data-href="#"><i class="sky-icon sky-icon-palette"></i> Change theme</li><li data-href="#"><i class="sky-icon sky-icon-download"></i> Download</li><li data-href="#"><i class="sky-icon sky-icon-book"></i> Open docs</li></ul></div></div>`, 'cmdk spotlight search');
c('carousel', 'Carousel', 'Overlays', 'Swipeable scroll-snap carousel.', `
<div class="sky-carousel"><button class="sky-carousel-btn" data-dir="prev" aria-label="Previous"><i class="sky-icon sky-icon-chevron-left"></i></button><div class="sky-carousel-track">
<div class="sky-card sky-card-body sky-gradient"><h3>Slide 1</h3><p>Swipe or use arrows.</p></div><div class="sky-card sky-card-body sky-bg-soft"><h3>Slide 2</h3><p>Scroll-snap, no JS needed.</p></div><div class="sky-card sky-card-body sky-bg-soft"><h3>Slide 3</h3></div><div class="sky-card sky-card-body sky-bg-soft"><h3>Slide 4</h3></div></div><button class="sky-carousel-btn" data-dir="next" aria-label="Next"><i class="sky-icon sky-icon-chevron-right"></i></button></div>`, 'slider gallery swipe');
c('collapse', 'Collapse', 'Overlays', 'Show / hide a block.', `
<button class="sky-btn sky-outline" data-sky-toggle="collapse" data-sky-target="#col" aria-expanded="false">Toggle details</button><div id="col" hidden class="sky-callout sky-mt-4">Hidden content revealed.</div>`, 'expand hide show');

/* ═════ Layout ═════ */
c('grid', '12-column grid', 'Layout', 'Responsive grid with breakpoints.', `
<div class="sky-grid"><div class="sky-card sky-card-body sky-sm-6 sky-md-4">.sky-md-4</div><div class="sky-card sky-card-body sky-sm-6 sky-md-4">.sky-md-4</div><div class="sky-card sky-card-body sky-md-4">.sky-md-4</div></div>
<div class="sky-grid sky-mt-4"><div class="sky-card sky-card-body sky-md-8">.sky-md-8</div><div class="sky-card sky-card-body sky-md-4">.sky-md-4</div></div>`, 'columns responsive');
c('auto-grid', 'Auto grid', 'Layout', 'Fills the row — no breakpoints.', `
<div class="sky-auto-grid" style="--sky-min:150px"><div class="sky-card sky-card-body">1</div><div class="sky-card sky-card-body">2</div><div class="sky-card sky-card-body">3</div><div class="sky-card sky-card-body">4</div></div>`, 'cards fluid');
c('stack', 'Stack, row & cluster', 'Layout', 'Spacing without margins.', `
<div class="sky-stack sky-gap-4"><div class="sky-row sky-between sky-card sky-card-body"><strong>Row between</strong><span class="sky-badge">3</span></div><div class="sky-cluster"><span class="sky-chip">a</span><span class="sky-chip">b</span><span class="sky-chip">c</span></div></div>`, 'flex gap');
c('divider', 'Dividers', 'Layout', 'Lines with optional label.', `
<div class="sky-stack"><div class="sky-divider">or continue with</div><hr class="sky-hr"></div>`, 'separator hr');

/* ═════ Marketing ═════ */
c('hero', 'Hero', 'Marketing', 'Big headline with call to action.', `
<section class="sky-hero" style="padding-block:56px"><div class="sky-container"><span class="sky-eyebrow"><i class="sky-icon sky-icon-sparkles"></i> New release</span><h1 style="font-size:clamp(1.8rem,5vw,3rem)">Build beautiful sites<br><span class="sky-gradient-text">without writing CSS</span></h1><p class="sky-lead">Themes, components and icons in one lightweight kit.</p><div class="sky-row sky-center"><a class="sky-btn sky-lg" href="#">Get started</a><a class="sky-btn sky-lg sky-outline" href="#">Live demo</a></div></div></section>`, 'landing header cta');
c('features', 'Feature grid', 'Marketing', 'Icon + title + text cards.', `
<div class="sky-auto-grid"><div class="sky-card sky-card-body sky-feature"><span class="sky-feature-ico"><i class="sky-icon sky-icon-zap" style="font-size:24px"></i></span><h3>Fast</h3><p class="sky-text-muted sky-mb-0">One small file.</p></div><div class="sky-card sky-card-body sky-feature"><span class="sky-feature-ico"><i class="sky-icon sky-icon-palette" style="font-size:24px"></i></span><h3>Themeable</h3><p class="sky-text-muted sky-mb-0">50 themes built in.</p></div><div class="sky-card sky-card-body sky-feature"><span class="sky-feature-ico"><i class="sky-icon sky-icon-shield" style="font-size:24px"></i></span><h3>Accessible</h3><p class="sky-text-muted sky-mb-0">ARIA and focus handling.</p></div></div>`, 'benefits grid');
c('pricing', 'Pricing table', 'Marketing', 'Three plans with a featured tier.', `
<div class="sky-auto-grid" style="--sky-min:230px;align-items:center"><div class="sky-card sky-price"><h3 class="sky-mb-0">Free</h3><div class="sky-price-amt">₹0</div><ul><li><i class="sky-icon sky-icon-check"></i> All components</li><li><i class="sky-icon sky-icon-check"></i> 50 themes</li></ul><button class="sky-btn sky-outline sky-block">Start free</button></div>
<div class="sky-card sky-price sky-featured"><span class="sky-badge sky-solid">Popular</span><h3 class="sky-mb-0">Pro</h3><div class="sky-price-amt">₹499<small class="sky-text-sm sky-text-muted">/mo</small></div><ul><li><i class="sky-icon sky-icon-check"></i> Everything in Free</li><li><i class="sky-icon sky-icon-check"></i> Priority support</li></ul><button class="sky-btn sky-block">Choose Pro</button></div>
<div class="sky-card sky-price"><h3 class="sky-mb-0">Team</h3><div class="sky-price-amt">₹1999</div><ul><li><i class="sky-icon sky-icon-check"></i> 10 seats</li><li><i class="sky-icon sky-icon-check"></i> Custom themes</li></ul><button class="sky-btn sky-outline sky-block">Contact us</button></div></div>`, 'plans subscription');
c('cta', 'Call to action', 'Marketing', 'Full-width conversion block.', `
<div class="sky-cta"><h2>Ready to build?</h2><p>Add one stylesheet and start designing.</p><a class="sky-btn sky-lg" href="#">Get Skyee</a></div>`, 'conversion banner');
c('logo-cloud', 'Marquee', 'Marketing', 'Endlessly scrolling logos or words.', `
<div class="sky-marquee"><div><span>Kochi</span><span>Munnar</span><span>Alleppey</span><span>Wayanad</span><span>Kovalam</span><span>Thekkady</span></div><div aria-hidden="true"><span>Kochi</span><span>Munnar</span><span>Alleppey</span><span>Wayanad</span><span>Kovalam</span><span>Thekkady</span></div></div>`, 'logos brands scroll');
c('footer', 'Footer', 'Marketing', 'Multi-column footer.', `
<footer class="sky-footer" style="border-radius:12px;padding-block:32px"><div class="sky-container"><div class="sky-grid"><div class="sky-md-6"><strong>Skyee</strong><p style="opacity:.75;max-width:320px">Free open-source CSS library.</p></div><div class="sky-md-3 sky-stack sky-gap-2"><strong>Library</strong><a href="#">Components</a><a href="#">Themes</a></div><div class="sky-md-3 sky-stack sky-gap-2"><strong>Company</strong><a href="#">About</a><a href="#">Contact</a></div></div></div></footer>`, 'bottom links');

/* ═════ Utilities ═════ */
c('colors', 'Colour utilities', 'Utilities', 'Semantic text, background and border helpers.', `
<div class="sky-stack"><div class="sky-row"><span class="sky-text-primary">primary</span><span class="sky-text-accent">accent</span><span class="sky-text-success">success</span><span class="sky-text-danger">danger</span><span class="sky-text-warning">warning</span><span class="sky-text-info">info</span><span class="sky-text-muted">muted</span></div>
<div class="sky-row"><span class="sky-bg-primary sky-p-4 sky-rounded">bg-primary</span><span class="sky-bg-success sky-p-4 sky-rounded">bg-success</span><span class="sky-bg-danger sky-p-4 sky-rounded">bg-danger</span><span class="sky-gradient sky-p-4 sky-rounded">gradient</span></div></div>`, 'text background');
c('spacing', 'Spacing & typography', 'Utilities', 'm-*, p-*, gap-*, text-*, fw-*.', `
<div class="sky-stack"><p class="sky-text-3xl sky-fw-black sky-mb-0">Big &amp; bold</p><p class="sky-text-sm sky-text-muted sky-mb-0">Small muted text</p><div class="sky-p-4 sky-bg-soft sky-rounded">sky-p-4 sky-rounded</div><div class="sky-flex sky-justify-between sky-items-center sky-gap-4"><span>left</span><span>right</span></div></div>`, 'margin padding font');
c('effects', 'Effects & animation', 'Utilities', 'Glass, lift, float and entrance animations.', `
<div class="sky-auto-grid" style="--sky-min:150px"><div class="sky-card sky-card-body sky-hover-lift">Lift</div><div class="sky-card sky-card-body sky-anim-float">Float</div><div class="sky-card sky-card-body sky-anim-pop">Pop</div><div class="sky-glass sky-p-4 sky-rounded">Glass</div></div>`, 'hover shadow motion');

PLUS.forEach((r) => c(...r));

export const KIT = list;
export const CATS = ['Buttons', 'Forms', 'Data display', 'Feedback', 'Navigation', 'Overlays', 'Media', 'Layout', 'Marketing', 'Utilities'];

/* ═════ Full-page templates (open in the playground) ═════ */
export const TEMPLATES = [
  { id: 'landing', title: 'Landing page', desc: 'Nav, hero, features, pricing, CTA, footer.', ic: 'rocket', html: `
<header class="sky-nav"><div class="sky-container sky-nav-in"><a class="sky-brand" href="#"><i class="sky-icon sky-icon-skyee" style="font-size:26px"></i> Acme</a><ul class="sky-nav-links sky-collapse"><li><a href="#f">Features</a></li><li><a href="#p">Pricing</a></li></ul><div class="sky-nav-end"><a class="sky-btn sky-sm" href="#p">Get started</a><button class="sky-btn sky-ghost sky-square sky-nav-burger" data-sky-toggle="offcanvas" data-sky-target="#oc" aria-label="Menu"><i class="sky-icon sky-icon-menu"></i></button></div></div></header>
<aside class="sky-offcanvas sky-start" id="oc"><div class="sky-modal-head"><strong>Acme</strong><button class="sky-btn sky-ghost sky-square sky-sm" data-sky-dismiss aria-label="Close"><i class="sky-icon sky-icon-x"></i></button></div><nav class="sky-modal-body sky-stack"><a href="#f">Features</a><a href="#p">Pricing</a></nav></aside>
<section class="sky-hero"><div class="sky-container"><span class="sky-eyebrow"><i class="sky-icon sky-icon-sparkles"></i> Now in beta</span><h1>Ship your idea<br><span class="sky-gradient-text">this weekend.</span></h1><p class="sky-lead">Everything you need to design and launch, no CSS required.</p><div class="sky-row sky-center"><a class="sky-btn sky-lg" href="#p">Start free</a><a class="sky-btn sky-lg sky-outline" href="#f">See features</a></div></div></section>
<section class="sky-section" id="f"><div class="sky-container"><h2 class="sky-center-text">Features</h2><div class="sky-auto-grid sky-mt-6"><div class="sky-card sky-card-body sky-feature" data-sky-reveal><span class="sky-feature-ico"><i class="sky-icon sky-icon-zap" style="font-size:24px"></i></span><h3>Fast</h3><p class="sky-text-muted sky-mb-0">Loads instantly.</p></div><div class="sky-card sky-card-body sky-feature" data-sky-reveal><span class="sky-feature-ico"><i class="sky-icon sky-icon-shield" style="font-size:24px"></i></span><h3>Secure</h3><p class="sky-text-muted sky-mb-0">Safe by default.</p></div><div class="sky-card sky-card-body sky-feature" data-sky-reveal><span class="sky-feature-ico"><i class="sky-icon sky-icon-palette" style="font-size:24px"></i></span><h3>Beautiful</h3><p class="sky-text-muted sky-mb-0">50 themes.</p></div></div></div></section>
<section class="sky-section sky-bg-soft" id="p"><div class="sky-container"><h2 class="sky-center-text">Pricing</h2><div class="sky-auto-grid sky-mt-6" style="--sky-min:240px;align-items:center"><div class="sky-card sky-price"><h3>Free</h3><div class="sky-price-amt">₹0</div><button class="sky-btn sky-outline sky-block">Start</button></div><div class="sky-card sky-price sky-featured"><h3>Pro</h3><div class="sky-price-amt">₹499</div><button class="sky-btn sky-block">Choose</button></div></div></div></section>
<section class="sky-section"><div class="sky-container"><div class="sky-cta"><h2>Ready when you are</h2><a class="sky-btn sky-lg" href="#">Get started</a></div></div></section>
<footer class="sky-footer"><div class="sky-container sky-center-text">© Acme · Built with Skyee</div></footer>` },
  { id: 'dashboard', title: 'Admin dashboard', desc: 'Sidebar, stats, table and activity.', ic: 'bar-chart', html: `
<div class="sky-sidebar-layout" style="min-height:100dvh;border-radius:0;border:0"><nav class="sky-sidebar"><a class="sky-brand sky-mb-4" href="#"><i class="sky-icon sky-icon-skyee" style="font-size:24px"></i> Admin</a><a href="#" aria-current="page"><i class="sky-icon sky-icon-home"></i> Overview</a><a href="#"><i class="sky-icon sky-icon-bar-chart"></i> Analytics</a><a href="#"><i class="sky-icon sky-icon-users"></i> Customers</a><a href="#"><i class="sky-icon sky-icon-sliders"></i> Settings</a></nav>
<main class="sky-p-4"><div class="sky-row sky-between sky-mb-4"><h2 class="sky-mb-0">Overview</h2><button class="sky-btn sky-sm" data-sky-toggle="toast" data-sky-message="Report exported"><i class="sky-icon sky-icon-download"></i> Export</button></div>
<div class="sky-auto-grid" style="--sky-min:180px"><div class="sky-card sky-stat"><span class="sky-stat-label">Revenue</span><span class="sky-stat-value">₹4.2L</span><span class="sky-stat-delta">▲ 8%</span></div><div class="sky-card sky-stat"><span class="sky-stat-label">Orders</span><span class="sky-stat-value">1,284</span><span class="sky-stat-delta">▲ 3%</span></div><div class="sky-card sky-stat"><span class="sky-stat-label">Refunds</span><span class="sky-stat-value">12</span><span class="sky-stat-delta sky-down">▼ 2%</span></div></div>
<div class="sky-grid sky-mt-4"><div class="sky-md-8"><div class="sky-table-wrap"><table class="sky-table"><thead><tr><th>Order</th><th>Customer</th><th>Status</th></tr></thead><tbody><tr><td>#1042</td><td>Anjali</td><td><span class="sky-badge sky-success">Paid</span></td></tr><tr><td>#1041</td><td>Rahul</td><td><span class="sky-badge sky-warning">Pending</span></td></tr></tbody></table></div></div><div class="sky-md-4"><div class="sky-card sky-card-body"><h3>Activity</h3><ul class="sky-timeline"><li><time>2m ago</time>New order</li><li><time>1h ago</time>Refund issued</li></ul></div></div></div></main></div>` },
  { id: 'login', title: 'Sign-in page', desc: 'Centered auth card.', ic: 'lock', html: `
<div class="sky-min-h-screen sky-flex sky-items-center sky-justify-center sky-p-4 sky-bg-soft"><div class="sky-card sky-card-body sky-stack sky-w-full sky-max-w-sm"><div class="sky-center-text"><i class="sky-icon sky-icon-skyee" style="font-size:40px"></i><h2 class="sky-mt-2 sky-mb-0">Welcome back</h2><p class="sky-text-muted">Sign in to your account</p></div><div class="sky-field"><label class="sky-label">Email</label><input class="sky-input" type="email" placeholder="you@example.com"></div><div class="sky-field"><label class="sky-label">Password</label><input class="sky-input" type="password"></div><button class="sky-btn sky-block" onclick="Skyee.toast('Signed in!')">Sign in</button><p class="sky-text-sm sky-text-muted sky-center-text sky-mb-0">New here? <a href="#">Create account</a></p></div></div>` },
  { id: 'blog', title: 'Blog / article', desc: 'Readable article with sidebar.', ic: 'book', html: `
<header class="sky-nav"><div class="sky-container sky-nav-in"><a class="sky-brand" href="#">The Journal</a><div class="sky-nav-end"><button class="sky-btn sky-ghost sky-square" data-sky-palette aria-label="Search"><i class="sky-icon sky-icon-search"></i></button></div></div></header>
<div class="sky-palette"><div class="sky-palette-box"><input placeholder="Search articles…"><ul><li>Designing with themes</li><li>Why no build step?</li></ul></div></div>
<main class="sky-container sky-section"><div class="sky-grid"><article class="sky-md-8"><ol class="sky-breadcrumb sky-mb-4"><li><a href="#">Home</a></li><li>Design</li></ol><h1 style="font-size:clamp(1.8rem,4vw,2.8rem)">Designing with a single attribute</h1><div class="sky-media sky-mb-4"><span class="sky-avatar">AM</span><div><strong>Anjali Menon</strong><div class="sky-text-sm sky-text-muted">6 min read</div></div></div><p>Switching a whole site's look used to mean rewriting stylesheets. With CSS variables and cascade layers it takes one attribute.</p><div class="sky-callout sky-mb-4">Tip: add <code>data-sky-theme="ocean"</code> to the html element.</div><p>Everything else inherits.</p></article><aside class="sky-md-4"><div class="sky-card sky-card-body"><h3>Topics</h3><div class="sky-row"><span class="sky-chip">Design</span><span class="sky-chip">CSS</span><span class="sky-chip">Icons</span></div></div></aside></div></main>` },
  { id: 'portfolio', title: 'Portfolio', desc: 'Personal site with project cards.', ic: 'user', html: `
<header class="sky-nav sky-float"><div class="sky-nav-in"><a class="sky-brand" href="#">Anjali</a><div class="sky-nav-end"><a class="sky-btn sky-sm" href="#c">Hire me</a></div></div></header>
<section class="sky-hero" style="text-align:left"><div class="sky-container"><span class="sky-avatar" style="width:72px;height:72px;font-size:1.4rem">AM</span><h1 class="sky-mt-4">Hi, I design<br>friendly interfaces.</h1><p class="sky-lead" style="margin-inline:0">Product designer based in Kochi.</p></div></section>
<section class="sky-section"><div class="sky-container"><h2>Selected work</h2><div class="sky-auto-grid sky-mt-4"><div class="sky-card sky-hover"><div class="sky-gradient" style="height:140px"></div><div class="sky-card-body"><h3 class="sky-card-title">Spice Route app</h3><p class="sky-text-muted sky-mb-0">Mobile ordering</p></div></div><div class="sky-card sky-hover"><div class="sky-gradient" style="height:140px;filter:hue-rotate(80deg)"></div><div class="sky-card-body"><h3 class="sky-card-title">Backwater booking</h3><p class="sky-text-muted sky-mb-0">Web platform</p></div></div></div></div></section>
<section class="sky-section sky-bg-soft" id="c"><div class="sky-container-sm sky-stack"><h2>Let's talk</h2><input class="sky-input" placeholder="Your email"><textarea class="sky-textarea" placeholder="Project details"></textarea><button class="sky-btn" onclick="Skyee.toast('Message sent')">Send</button></div></section>` },
  { id: 'docs', title: 'Docs layout', desc: 'Sidebar navigation plus content.', ic: 'file-text', html: `
<header class="sky-nav"><div class="sky-container sky-nav-in"><a class="sky-brand" href="#">Docs</a><div class="sky-nav-end"><button class="sky-btn sky-outline sky-sm" data-sky-palette><i class="sky-icon sky-icon-search"></i> Search <kbd class="sky-kbd">Ctrl K</kbd></button></div></div></header>
<div class="sky-palette"><div class="sky-palette-box"><input placeholder="Search docs…"><ul><li>Installation</li><li>Themes</li><li>Modals</li></ul></div></div>
<div class="sky-container sky-section"><div class="sky-grid"><nav class="sky-md-3 sky-stack sky-gap-1"><strong class="sky-uppercase sky-text-xs sky-text-muted">Start</strong><a href="#">Installation</a><a href="#">Themes</a><strong class="sky-uppercase sky-text-xs sky-text-muted sky-mt-4">Components</strong><a href="#">Buttons</a><a href="#">Modals</a></nav><article class="sky-md-9 sky-stack"><h1>Installation</h1><p>Add the stylesheet to your page.</p><div class="sky-code"><button class="sky-btn sky-sm sky-soft sky-copy" data-sky-copy="#i">Copy</button><pre id="i">&lt;link rel="stylesheet" href="skyee.min.css"&gt;</pre></div><div class="sky-alert"><i class="sky-icon sky-icon-info"></i><div>No build step needed.</div></div></article></div></div>` },
  { id: 'pricing', title: 'Pricing page', desc: 'Plans, FAQ and CTA.', ic: 'tag', html: `
<section class="sky-section"><div class="sky-container"><div class="sky-center-text"><h1>Simple pricing</h1><p class="sky-text-muted">Start free. Upgrade when you grow.</p><div class="sky-toggle-group"><button aria-pressed="true">Monthly</button><button aria-pressed="false">Yearly −20%</button></div></div>
<div class="sky-auto-grid sky-mt-6" style="--sky-min:240px;align-items:center"><div class="sky-card sky-price"><h3>Starter</h3><div class="sky-price-amt">₹0</div><ul><li><i class="sky-icon sky-icon-check"></i> 1 project</li></ul><button class="sky-btn sky-outline sky-block">Start</button></div><div class="sky-card sky-price sky-featured"><span class="sky-badge sky-solid">Popular</span><h3>Pro</h3><div class="sky-price-amt">₹499</div><ul><li><i class="sky-icon sky-icon-check"></i> Unlimited</li></ul><button class="sky-btn sky-block">Choose</button></div><div class="sky-card sky-price"><h3>Team</h3><div class="sky-price-amt">₹1999</div><ul><li><i class="sky-icon sky-icon-check"></i> 10 seats</li></ul><button class="sky-btn sky-outline sky-block">Contact</button></div></div>
<div class="sky-container-sm sky-mt-6"><div class="sky-accordion"><details open><summary>Can I cancel anytime?</summary><div>Yes.</div></details><details><summary>Do you offer refunds?</summary><div>Within 14 days.</div></details></div></div></div></section>` },
  { id: '404', title: '404 page', desc: 'Friendly not-found screen.', ic: 'compass', html: `
<div class="sky-min-h-screen sky-flex sky-items-center sky-justify-center sky-p-4"><div class="sky-empty"><span class="sky-empty-ico"><i class="sky-icon sky-icon-compass"></i></span><h1 class="sky-gradient-text sky-mb-0" style="font-size:4rem">404</h1><p>We could not find that page.</p><a class="sky-btn" href="#"><i class="sky-icon sky-icon-home"></i> Back home</a></div></div>` },
];

export const THEMES = [
  ['navy', '#051329'], ['midnight', '#9db8ff'], ['ocean', '#0369a1'], ['forest', '#166534'], ['sunset', '#c2410c'], ['rose', '#be123c'], ['lavender', '#6d28d9'], ['kasavu', '#b8892b'], ['backwater', '#0f766e'], ['mono', '#111111'],
  ['ruby', '#b91c1c'], ['crimson', '#9f1239'], ['coral', '#e2563d'], ['amber', '#b45309'], ['lime', '#4d7c0f'], ['emerald', '#047857'], ['jade', '#0f8b6d'], ['teal', '#0d9488'], ['cyan', '#0e7490'], ['sky', '#0284c7'],
  ['azure', '#1d4ed8'], ['indigo', '#4338ca'], ['violet', '#7c3aed'], ['purple', '#9333ea'], ['fuchsia', '#a21caf'], ['pink', '#db2777'], ['slate', '#334155'], ['stone', '#57534e'], ['chocolate', '#78350f'], ['ink', '#0b1220'],
].flatMap(([n, c], i) => (i < 10 ? [{ id: n, color: c, dark: n === 'midnight' }] : [{ id: n, color: c, dark: false }, { id: n + '-dark', color: c, dark: true }]));
