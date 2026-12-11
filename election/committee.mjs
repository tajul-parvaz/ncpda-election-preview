import { election } from './data.mjs';
import { importRoster } from './rosters.mjs';
import { DEFAULT_VOTING_MINUTES } from './timing.mjs';

const pendingImports = new WeakMap();

function element(tag, className = '', contents = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...contents);
  return node;
}

function importMessage(error, t, formatNumber) {
  const messages = {
    'missing-header': t('The PDF header was not found. Use the same columns as the sample.', 'পিডিএফের শিরোনাম সারি পাওয়া যায়নি। নমুনার মতো একই কলাম ব্যবহার করুন।'),
    'invalid-row': t('One or more values are missing or invalid.', 'কিছু তথ্য নেই বা ভুল আছে।'),
    duplicate: t('The list contains a duplicate entry.', 'একই তথ্য তালিকায় একাধিকবার আছে।'),
    scanned: t('The PDF contains an image. Export a PDF with selectable text.', 'পিডিএফে ছবি রয়েছে। লেখা নির্বাচন করা যায় এমন পিডিএফ তৈরি করুন।'),
    encrypted: t('Use a PDF that opens without a password.', 'পাসওয়ার্ড ছাড়া খোলা যায় এমন পিডিএফ ব্যবহার করুন।'),
    unsupported: t('Use a text PDF that follows the sample format.', 'নমুনার মতো পিডিএফ দিন, যার লেখা কপি করা যায়।'),
    'too-large': t('The PDF is too large for this preview.', 'ডেমোর জন্য পিডিএফটি খুব বড়।'),
    empty: t('The PDF has no data rows.', 'পিডিএফে কোনো নাম পাওয়া যায়নি।'),
  };
  const message = messages[error.code] ?? t('The PDF could not be read. Try a sample PDF.', 'পিডিএফটি পড়া যায়নি। একটি নমুনা পিডিএফ দিয়ে চেষ্টা করুন।');
  if (!Number.isInteger(error.row)) return message;
  const row = formatNumber.format(error.row);
  return t(`Row ${row}. ${message}`, `${row} নম্বর সারি। ${message}`);
}

function setupPanels(container, {
  t, formatNumber, setup, canEdit, canStart, setRoster, setObservers, loadSamples, setStatus,
}) {
  const sampleButton = element('button', 'button button-secondary', [
    t('Load sample setup', 'নমুনা তথ্য ব্যবহার করুন'),
  ]);
  sampleButton.type = 'button';
  sampleButton.addEventListener('click', () => {
    if (canEdit() && !pendingImports.has(container)) loadSamples();
  });
  const heading = element('header', 'committee-setup-intro', [
    element('h2', '', [t('Set up the rehearsal', 'ডেমো সেটআপ করুন')]),
    element('p', 'committee-note', [t(
      'Use fictional data for this rehearsal. Start with the sample records or import the lists below.',
      'ডেমোতে আসল তথ্য দেবেন না। নমুনা ব্যবহার করুন অথবা নিচে নিজের নমুনা PDF দিন।',
    )]),
    element('div', 'committee-actions', [sampleButton]),
  ]);

  const rosterInputs = [];
  const importStatuses = new Map();
  function showImportError(kind, error) {
    importStatuses.get(kind).textContent = importMessage(error, t, formatNumber);
  }
  function rosterPanel(kind, title, pickLabel, downloadLabel) {
    const rows = setup[kind];
    const link = element('a', 'committee-sample-link', [downloadLabel]);
    link.href = new URL(`./assets/sample-${kind}.pdf`, import.meta.url).href;
    link.download = `sample-${kind}.pdf`;
    const input = element('input');
    input.type = 'file';
    input.accept = 'application/pdf,.pdf';
    rosterInputs.push(input);
    const storedCount = formatNumber.format(rows.length);
    const statusText = pendingImports.get(container)?.kind === kind ? t('Reading the PDF…', 'পিডিএফ পড়া হচ্ছে…') :
      rows.length ? t(`${storedCount} records ready.`, `${storedCount}টি তথ্য প্রস্তুত।`) :
        t('Waiting for a PDF.', 'পিডিএফ যোগ করুন।');
    const status = element('p', 'committee-status', [statusText]);
    status.setAttribute('role', 'status');
    importStatuses.set(kind, status);
    input.addEventListener('change', async () => {
      const file = input.files[0];
      if (!file || !canEdit() || pendingImports.has(container)) return;
      const request = { kind, syncControls, showImportError };
      pendingImports.set(container, request);
      status.textContent = t('Reading the PDF…', 'পিডিএফ পড়া হচ্ছে…');
      syncControls();
      try {
        const imported = await importRoster(file, kind);
        pendingImports.delete(container);
        if (canEdit()) setRoster(kind, imported);
      } catch (error) {
        pendingImports.delete(container);
        request.showImportError(kind, error);
      } finally {
        input.value = '';
        request.syncControls();
      }
    });
    const panel = element('section', 'committee-card', [
      element('h3', '', [title]),
      link,
      element('label', 'committee-upload', [element('span', '', [pickLabel]), input]),
      status,
    ]);
    if (rows.length) {
      const list = element('ul', '', rows.slice(0, 5).map(row => {
        const label = kind === 'voters' ? `${row.firstName} ${row.lastName}` : `${row.name}, ${row.position}`;
        return element('li', '', [label]);
      }));
      const preview = element('details', 'committee-roster-preview', [
        element('summary', '', [t('Review imported names', 'তালিকার নাম দেখুন')]),
        list,
      ]);
      if (rows.length > 5) {
        const remaining = formatNumber.format(rows.length - 5);
        preview.append(element('p', 'committee-note', [t(`And ${remaining} more.`, `আরও ${remaining} জন।`)]));
      }
      panel.append(preview);
    }
    return panel;
  }
  const voterPanel = rosterPanel('voters', t('1. Voter list', '১. ভোটার তালিকা'),
    t('Upload voter list PDF', 'ভোটার তালিকার পিডিএফ আপলোড করুন'), t('Download sample voter list', 'নমুনা ভোটার তালিকা ডাউনলোড করুন'));
  const candidatePanel = rosterPanel('candidates', t('2. Candidate list', '২. প্রার্থী তালিকা'),
    t('Upload candidate list PDF', 'প্রার্থী তালিকার পিডিএফ আপলোড করুন'), t('Download sample candidate list', 'নমুনা প্রার্থী তালিকা ডাউনলোড করুন'));

  const observerField = element('textarea');
  observerField.rows = 3;
  observerField.spellcheck = false;
  observerField.autocomplete = 'off';
  observerField.setAttribute('aria-describedby', 'committee-observers-help');
  const savedObservers = setup.observers.join('\n');
  const priorObserverField = container.querySelector('.committee-observers textarea');
  observerField.dataset.saved = savedObservers;
  observerField.value = priorObserverField?.dataset.saved === savedObservers ? priorObserverField.value : savedObservers;
  const observerHelp = element('p', 'committee-note', [
    t('Enter 3 to 5 different fictional email addresses, one per line.',
      'প্রতি লাইনে একটি করে ৩ থেকে ৫টি আলাদা কাল্পনিক ইমেইল ঠিকানা লিখুন।'),
  ]);
  observerHelp.id = 'committee-observers-help';
  const save = element('button', 'button button-secondary', [t('Save observers', 'পর্যবেক্ষক যোগ করুন')]);
  save.type = 'button';
  const observerStatus = element('p', 'committee-status', [
    setup.observers.length ?
      t(`${formatNumber.format(setup.observers.length)} observers saved.`, `${formatNumber.format(setup.observers.length)} জন পর্যবেক্ষক যোগ হয়েছে।`) :
      t('Waiting for observer addresses.', 'পর্যবেক্ষকদের ইমেইল ঠিকানা যোগ করুন।'),
  ]);
  observerStatus.setAttribute('role', 'status');
  const observerAddresses = () => observerField.value.trim().split(/[\s,;]+/u).filter(Boolean);
  const observersChanged = () => observerAddresses().join('\n') !== savedObservers;
  save.addEventListener('click', () => {
    if (!canEdit() || pendingImports.has(container)) return;
    const addresses = observerAddresses();
    const distinct = new Set(addresses.map(address => address.toLowerCase()));
    if (addresses.length < 3 || addresses.length > 5 || distinct.size !== addresses.length ||
        addresses.some(address => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(address)) ||
        !setObservers(addresses)) {
      observerStatus.textContent = t('Enter 3 to 5 distinct email addresses, then save them.',
        '৩ থেকে ৫টি আলাদা ইমেইল ঠিকানা লিখে যোগ করুন।');
    }
  });

  const duration = element('input');
  duration.type = 'number';
  duration.min = '1';
  duration.step = '1';
  duration.value = container.querySelector('.committee-duration input')?.value ?? String(DEFAULT_VOTING_MINUTES);
  duration.setAttribute('aria-describedby', 'committee-duration-help');
  const durationHelp = element('p', 'committee-note', [
    t('The countdown starts when you open voting.', 'ভোট চালু করলেই সময় গোনা শুরু হবে।'),
  ]);
  durationHelp.id = 'committee-duration-help';
  const confirmation = element('input');
  confirmation.type = 'checkbox';
  const start = element('button', 'button button-primary', [
    t('Open demo voting', 'ডেমো ভোট চালু করুন'),
  ]);
  start.type = 'button';
  const canLaunch = () => {
    const minutes = duration.valueAsNumber;
    return canEdit() && !pendingImports.has(container) && canStart() && !observersChanged() &&
      confirmation.checked && Number.isSafeInteger(minutes) && minutes > 0 &&
      Number.isFinite(new Date(Date.now() + minutes * 60_000).getTime());
  };
  function syncControls() {
    const busy = pendingImports.has(container);
    sampleButton.disabled = busy;
    for (const input of rosterInputs) input.disabled = busy;
    save.disabled = busy || !observersChanged();
    start.disabled = !canLaunch();
  }
  const pending = pendingImports.get(container);
  if (pending) {
    pending.syncControls = syncControls;
    pending.showImportError = showImportError;
  }
  observerField.addEventListener('input', syncControls);
  duration.addEventListener('input', syncControls);
  confirmation.addEventListener('change', syncControls);
  start.addEventListener('click', () => {
    if (canLaunch()) setStatus('open', duration.valueAsNumber);
  });
  syncControls();

  const launch = element('section', 'committee-card', [
    element('h3', '', [t('3. Observers and launch', '৩. পর্যবেক্ষক ও ভোট চালু')]),
    element('div', 'committee-launch', [
      element('div', '', [
        element('label', 'committee-observers', [
          element('span', '', [t('Observer email addresses', 'পর্যবেক্ষকদের ইমেইল ঠিকানা')]),
          observerField,
        ]),
        observerHelp,
        element('div', 'committee-actions', [save]),
        observerStatus,
      ]),
      element('div', '', [
        element('label', 'committee-duration', [
          element('span', '', [t('Voting duration in minutes', 'কত মিনিট ভোট চলবে')]),
          duration,
        ]),
        durationHelp,
        element('label', 'committee-checklist', [
          confirmation,
          element('span', '', [t('I reviewed the sample voter list, candidates and observers.', 'আমি তালিকা আর পর্যবেক্ষকদের নাম মিলিয়ে দেখেছি।')]),
        ]),
        element('p', 'committee-status', [canStart() ?
          t('All three setup steps are ready.', 'তিনটি ধাপই শেষ। এখন ভোট চালু করতে পারবেন।') :
          t('Import both lists and save the observers to enable voting.', 'ভোট চালু করতে দুই তালিকা আর পর্যবেক্ষকদের যোগ করুন।')]),
        element('div', 'committee-actions', [start]),
      ]),
    ]),
  ]);
  return element('section', 'committee-setup', [
    heading, element('div', 'committee-grid', [voterPanel, candidatePanel, launch]),
  ]);
}

export function renderCommittee(container, {
  t, getStatus, setStatus, getDemoBallots, getTally, resetDemo, isSuperAdmin, setSuperAdmin, getTiming,
  getSetup, setRoster, setObservers, loadSamples, canStart,
}) {
  const phases = [
    { key: 'upcoming', label: t('Set up', 'প্রস্তুতি') },
    { key: 'open', label: t('Voting open', 'ভোট চলছে') },
    { key: 'closed', label: t('Tally review', 'ভোটের হিসাব মিলছে') },
    { key: 'certified', label: t('Results published', 'ফলাফল প্রকাশিত') },
  ];
  const actions = {
    open: {
      next: 'closed',
      button: t('Close demo voting', 'ডেমো ভোট বন্ধ করুন'),
      check: t('I confirm the rehearsal voting window can close.', 'আমি এখন ভোট বন্ধ করতে চাই।'),
    },
    closed: {
      next: 'certified',
      button: t('Certify and publish sample results', 'নমুনা ফল প্রকাশ করুন'),
      check: t('I completed the simulated tally and appeals review.', 'আমি ডেমোর ভোটের হিসাব আর আপিল মিলিয়ে দেখেছি।'),
    },
  };
  const status = getStatus();
  const hasSuperAdmin = typeof isSuperAdmin === 'function' ? isSuperAdmin : () => Boolean(isSuperAdmin);
  const superAdmin = hasSuperAdmin();
  const setup = getSetup();
  const { startedAt, deadlineAt, endedAt, closeReason } = getTiming();
  const activePhase = phases.findIndex(phase => phase.key === status);
  const formatter = new Intl.DateTimeFormat(t('en-GB', 'bn-BD'), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
    timeZone: election.timeZone,
    timeZoneName: 'short',
  });
  const formatNumber = new Intl.NumberFormat(t('en-GB', 'bn-BD'));

  const roleSwitch = element('button', 'button button-secondary', [
    superAdmin ? t('Switch to observer', 'পর্যবেক্ষকের ভূমিকায় ফিরুন') :
      t('Switch to demo super admin', 'সুপার অ্যাডমিন ডেমো খুলুন'),
  ]);
  roleSwitch.type = 'button';
  roleSwitch.addEventListener('click', () => setSuperAdmin(!hasSuperAdmin()));
  const intro = element('header', 'committee-intro', [
    element('h1', '', [t('Election committee', 'নির্বাচন কমিটি')]),
    element('p', 'committee-note', [t(
      'Use this rehearsal workspace to try opening, closing and certifying an election with fictional data.',
      'নমুনা তথ্য দিয়ে ভোট চালু, বন্ধ আর ফল প্রকাশ করে দেখুন।',
    )]),
    element('div', 'committee-actions', [
      element('span', 'committee-role', [
        superAdmin ? t('Super admin preview', 'সুপার অ্যাডমিন ডেমো') :
          t('Observer preview', 'পর্যবেক্ষকের ভিউ'),
      ]),
      roleSwitch,
    ]),
  ]);
  const metrics = element('dl', 'committee-metrics', [
    element('div', 'committee-metric', [
      element('dt', '', [t('Members on the sample roll', 'নমুনা তালিকায় ভোটার')]),
      element('dd', '', [formatNumber.format(setup.voters.length)]),
    ]),
    element('div', 'committee-metric', [
      element('dt', '', [t('Ballots cast in this browser', 'এই ট্যাবে জমা ভোট')]),
      element('dd', '', [formatNumber.format(getDemoBallots())]),
    ]),
  ]);
  const progress = element('ol', 'committee-progress', phases.map((phase, index) => {
    const item = element('li', 'committee-step', [phase.label]);
    if (index === activePhase) {
      item.classList.add('is-current');
      item.setAttribute('aria-current', 'step');
    }
    if (index < activePhase) item.classList.add('is-complete');
    return item;
  }));
  const phasePanel = element('section', 'committee-card', [
    element('h2', '', [t('Election stage', 'নির্বাচনের ধাপ')]),
    progress,
  ]);

  const schedule = element('dl', 'committee-table', [
    [t('Actual start', 'ভোট শুরুর সময়'), startedAt],
    [t('Planned cutoff', 'ভোট শেষের সময়'), deadlineAt],
    [t('Actual close', 'ভোট শেষের সময়'), endedAt],
  ].map(([label, timestamp]) => {
    let value = t('Pending', 'এখনো হয়নি');
    if (Number.isFinite(timestamp)) {
      const date = new Date(timestamp);
      value = element('time', '', [formatter.format(date)]);
      value.dateTime = date.toISOString();
    }
    return element('div', '', [element('dt', '', [label]), element('dd', '', [value])]);
  }));
  if (closeReason) {
    const reason = closeReason === 'deadline' ?
      t('Automatic at the deadline', 'সময় শেষ হলে নিজে থেকেই') :
      t('Ended by super admin', 'সুপার অ্যাডমিন শেষ করেছেন');
    schedule.append(element('div', '', [
      element('dt', '', [t('How voting ended', 'যেভাবে ভোট শেষ হয়েছে')]),
      element('dd', '', [reason]),
    ]));
  }
  const schedulePanel = element('section', 'committee-card', [
    element('h2', '', [t('Voting times (Berlin)', 'ভোটের সময় (বার্লিন)')]),
    schedule,
  ]);

  const actionPanel = element('section', 'committee-card', [
    element('h2', '', [t('Committee action', 'কমিটির করণীয়')]),
  ]);
  const action = actions[status];
  if (!superAdmin) {
    actionPanel.append(element('p', 'committee-note', [t(
      'Observers can see the recorded voting times. A super admin controls the voting period.',
      'পর্যবেক্ষকেরা ভোটের সময় দেখতে পান। সুপার অ্যাডমিন ভোট চালু বা বন্ধ করেন।',
    )]));
  } else if (action) {
    const confirmation = element('input');
    confirmation.type = 'checkbox';
    const label = element('label', 'committee-checklist', [
      confirmation, element('span', '', [action.check]),
    ]);
    const advance = element('button', 'button button-primary', [action.button]);
    advance.type = 'button';
    advance.disabled = true;
    confirmation.addEventListener('change', () => { advance.disabled = !confirmation.checked; });
    advance.addEventListener('click', () => {
      if (hasSuperAdmin() && confirmation.checked && getStatus() === status) setStatus(action.next);
    });

    if (status === 'closed') {
      actionPanel.append(element('p', 'committee-note', [t(
        'Certification publishes the fictional results on the election site.',
        'ফল প্রকাশ করলে সবাই ডেমোর হিসাব দেখতে পাবেন।',
      )]));
    }
    actionPanel.append(label, element('div', 'committee-actions', [advance]));
  } else if (status === 'certified') {
    actionPanel.append(element('p', 'committee-note', [t(
      'The sample results are available from the election homepage.',
      'শুরুর পাতায় নমুনা ফলাফল দেখা যাবে।',
    )]));
  }

  const panels = [phasePanel, schedulePanel];
  if (status === 'closed' && getTally) {
    const tally = element('dl', 'committee-table', getTally().map(({ name, position, votes }) =>
      element('div', '', [
        element('dt', '', [position ? `${t(name.en, name.bn)} (${t(position.en, position.bn)})` : t(name.en, name.bn)]),
        element('dd', '', [formatNumber.format(votes)]),
      ]),
    ));
    panels.push(element('section', 'committee-card', [
      element('h2', '', [t('Tally for review', 'ভোটের হিসাব মিলিয়ে দেখুন')]),
      tally,
    ]));
  }
  if (status !== 'upcoming' || !superAdmin) panels.push(actionPanel);
  if (superAdmin && (status === 'closed' || status === 'certified')) {
    panels.push(element('section', 'committee-card', [
      element('h2', '', [t('Email routing preview', 'ইমেইল কে পাবেন')]),
      element('p', 'committee-note', [
        t('Private per-vote copy to the super admin only. This rehearsal sends no messages.',
          'আসল ভোটে ভোটারের নাম ও পছন্দ শুধু সুপার অ্যাডমিনের ইমেইলে যাবে। এই ডেমো থেকে কোনো ইমেইল যায় না।'),
      ]),
    ]));
  }
  const workspace = element('section', 'committee', [intro, metrics]);
  if (superAdmin && status === 'upcoming') {
    workspace.append(setupPanels(container, {
      t, formatNumber, setup, canEdit: () => hasSuperAdmin() && getStatus() === 'upcoming',
      canStart, setRoster, setObservers, loadSamples, setStatus,
    }));
  }
  if (status !== 'upcoming' || !superAdmin) workspace.append(element('div', 'committee-grid', panels));
  if (superAdmin && status !== 'upcoming') {
    const reset = element('button', 'button button-secondary', [
      t('Reset this rehearsal', 'ডেমো আবার শুরু করুন'),
    ]);
    reset.type = 'button';
    reset.addEventListener('click', () => { if (hasSuperAdmin()) resetDemo(); });
    workspace.append(element('div', 'committee-actions', [reset]));
  }
  container.replaceChildren(workspace);
}
