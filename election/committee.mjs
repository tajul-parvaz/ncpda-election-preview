import { election, voterCount } from './data.mjs';

function element(tag, className = '', contents = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...contents);
  return node;
}

export function renderCommittee(container, { t, getStatus, setStatus, getDemoBallots, getTally, resetDemo }) {
  const phases = [
    { key: 'upcoming', label: t('Set up', 'প্রস্তুতি') },
    { key: 'open', label: t('Voting open', 'ভোটগ্রহণ চলছে') },
    { key: 'closed', label: t('Tally review', 'ভোট গণনা পর্যালোচনা') },
    { key: 'certified', label: t('Results published', 'ফলাফল প্রকাশিত') },
  ];
  const actions = {
    upcoming: {
      next: 'open',
      button: t('Open demo voting', 'অনুশীলনের ভোটগ্রহণ শুরু করুন'),
      check: t('I reviewed the sample voter roll and ballot.', 'আমি নমুনা ভোটার তালিকা ও ব্যালট পর্যালোচনা করেছি।'),
    },
    open: {
      next: 'closed',
      button: t('Close demo voting', 'অনুশীলনের ভোটগ্রহণ শেষ করুন'),
      check: t('I confirm the rehearsal voting window can close.', 'আমি নিশ্চিত করছি যে অনুশীলনের ভোটগ্রহণ শেষ করা যাবে।'),
    },
    closed: {
      next: 'certified',
      button: t('Certify and publish sample results', 'নমুনা ফলাফল অনুমোদন করে প্রকাশ করুন'),
      check: t('I completed the simulated tally and appeals review.', 'আমি ভোট গণনা ও আপিল পর্যালোচনার অনুশীলন সম্পন্ন করেছি।'),
    },
  };
  const status = getStatus();
  const activePhase = phases.findIndex(phase => phase.key === status);
  const formatter = new Intl.DateTimeFormat(t('en-GB', 'bn-BD'), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: election.timeZone,
    timeZoneName: 'short',
  });
  const formatNumber = new Intl.NumberFormat(t('en-GB', 'bn-BD'));

  const intro = element('header', 'committee-intro', [
    element('h1', '', [t('Election committee', 'নির্বাচন কমিটি')]),
    element('p', 'committee-note', [t(
      'Use this rehearsal workspace to try opening, closing and certifying an election with fictional data.',
      'কাল্পনিক তথ্য দিয়ে ভোটগ্রহণ শুরু, শেষ ও ফলাফল অনুমোদনের অনুশীলন করুন।',
    )]),
  ]);
  const metrics = element('dl', 'committee-metrics', [
    element('div', 'committee-metric', [
      element('dt', '', [t('Members on the sample roll', 'নমুনা তালিকায় ভোটার')]),
      element('dd', '', [formatNumber.format(voterCount)]),
    ]),
    element('div', 'committee-metric', [
      element('dt', '', [t('Ballots cast in this browser', 'এই ব্রাউজারে জমা দেওয়া ব্যালট')]),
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
    [t('Nominations close', 'মনোনয়ন শেষ'), election.schedule.nominationsClose],
    [t('Voting opens', 'ভোটগ্রহণ শুরু'), election.schedule.opens],
    [t('Voting closes', 'ভোটগ্রহণ শেষ'), election.schedule.closes],
  ].map(([label, date]) => {
    const time = element('time', '', [formatter.format(new Date(date))]);
    time.dateTime = date;
    return element('div', '', [element('dt', '', [label]), element('dd', '', [time])]);
  }));
  const schedulePanel = element('section', 'committee-card', [
    element('h2', '', [t('Election schedule', 'নির্বাচনের সময়সূচি')]),
    schedule,
  ]);

  const actionPanel = element('section', 'committee-card', [
    element('h2', '', [t('Committee action', 'কমিটির করণীয়')]),
  ]);
  const action = actions[status];
  if (action) {
    const confirmation = element('input');
    confirmation.type = 'checkbox';
    const label = element('label', 'committee-checklist', [
      confirmation, element('span', '', [action.check]),
    ]);
    const advance = element('button', 'button button-primary', [action.button]);
    advance.type = 'button';
    advance.disabled = true;
    confirmation.addEventListener('change', () => {
      advance.disabled = !confirmation.checked;
    });
    advance.addEventListener('click', () => {
      if (confirmation.checked && getStatus() === status) setStatus(action.next);
    });

    if (status === 'closed') {
      actionPanel.append(element('p', 'committee-note', [t(
        'Certification publishes the fictional results on the election site.',
        'অনুমোদনের পর নির্বাচনের সাইটে কাল্পনিক ফলাফল প্রকাশ হবে।',
      )]));
    }
    actionPanel.append(label, element('div', 'committee-actions', [advance]));
  } else {
    actionPanel.append(element('p', 'committee-note', [t(
      'The sample results are available from the election homepage.',
      'নির্বাচনের মূল পাতায় নমুনা ফলাফল দেখা যাবে।',
    )]));
  }

  const reset = element('button', 'button button-secondary', [
    t('Reset this rehearsal', 'এই অনুশীলন পুনরায় শুরু করুন'),
  ]);
  reset.type = 'button';
  reset.addEventListener('click', () => resetDemo());
  const resetActions = element('div', 'committee-actions', [reset]);
  if (status !== 'upcoming') {
    const setup = element('button', 'button button-secondary', [
      t('Start from setup', 'প্রস্তুতির ধাপ থেকে শুরু করুন'),
    ]);
    setup.type = 'button';
    setup.addEventListener('click', () => resetDemo('upcoming'));
    resetActions.append(setup);
  }
  const panels = [phasePanel, schedulePanel];
  if (status === 'closed' && getTally) {
    const tally = element('dl', 'committee-table', getTally().map(({ name, votes }) =>
      element('div', '', [
        element('dt', '', [t(name.en, name.bn)]),
        element('dd', '', [formatNumber.format(votes)]),
      ]),
    ));
    panels.push(element('section', 'committee-card', [
      element('h2', '', [t('Tally for review', 'পর্যালোচনার জন্য ভোট গণনা')]),
      tally,
    ]));
  }
  panels.push(actionPanel);
  container.replaceChildren(element('section', 'committee', [
    intro,
    metrics,
    element('div', 'committee-grid', panels),
    resetActions,
  ]));
}
