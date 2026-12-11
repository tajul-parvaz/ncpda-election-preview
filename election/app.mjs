import { candidates, election, voterCount } from './data.mjs';
import { renderCommittee } from './committee.mjs';
import { createVoterFlow } from './voter.mjs';

const main = document.querySelector('#content');
const header = document.querySelector('#site-header');
const footer = document.querySelector('#site-footer');
const notice = document.querySelector('#rehearsal-notice');
const skipLink = document.querySelector('.skip-link');

const routes = new Set(['home', 'candidates', 'rules', 'help', 'vote', 'results', 'committee']);
const transitions = { upcoming: 'open', open: 'closed', closed: 'certified' };
let language = document.documentElement.lang === 'bn' ? 'bn' : 'en';
try {
  const preferred = sessionStorage.getItem('ncpda-election-language');
  if (preferred === 'en' || preferred === 'bn') language = preferred;
} catch {
  // The demo works when storage is disabled.
}

let status = 'open';
let tally = new Map();
let voter = newVoter();

function t(en, bn) {
  return language === 'bn' ? bn : en;
}

function localized(value) {
  return value[language];
}

function route() {
  const requested = window.location.hash.slice(1);
  return routes.has(requested) ? requested : 'home';
}

function show(next) {
  if (!routes.has(next)) return;
  if (next === route()) render();
  else window.location.hash = next;
}

function newVoter() {
  return createVoterFlow({
    show,
    t,
    getStatus: () => status,
    onAccepted(candidateId) {
      if (status !== 'open' || !candidates.some(candidate => candidate.id === candidateId)) return;
      tally.set(candidateId, (tally.get(candidateId) ?? 0) + 1);
      render();
    },
  });
}

function getTally() {
  return candidates.map(candidate => ({ ...candidate, votes: tally.get(candidate.id) ?? 0 }));
}

function resetDemo(next = 'open') {
  status = next === 'upcoming' ? 'upcoming' : 'open';
  tally = new Map();
  voter = newVoter();
  render();
  focusMain();
}

function setStatus(next) {
  if (transitions[status] !== next) return;
  status = next;
  render();
  focusMain();
}

function focusMain() {
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function formatDate(value) {
  return new Intl.DateTimeFormat(t('en-GB', 'bn-BD'), {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: election.timeZone,
  }).format(new Date(value));
}

function formatTime(value) {
  return new Intl.DateTimeFormat(t('en-GB', 'bn-BD'), {
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: election.timeZone,
  }).format(new Date(value));
}

function number(value) {
  return new Intl.NumberFormat(t('en-GB', 'bn-BD')).format(value);
}

function statusLabel() {
  return {
    upcoming: t('Voting opens soon', 'শিগগিরই ভোটগ্রহণ শুরু হবে'),
    open: t('Voting open', 'ভোটগ্রহণ চলছে'),
    closed: t('Voting closed', 'ভোটগ্রহণ শেষ'),
    certified: t('Results published', 'ফলাফল প্রকাশিত'),
  }[status];
}

function renderChrome(current) {
  const navigation = [
    ['home', t('Overview', 'সংক্ষিপ্ত বিবরণ')],
    ['candidates', t('Candidates', 'প্রার্থী')],
    ['rules', t('Rules', 'নিয়মাবলি')],
    ['help', t('Help', 'সহায়তা')],
  ];
  document.documentElement.lang = language;
  document.title = t('Election rehearsal | NCP Diaspora Alliance Germany',
    'নির্বাচনী মহড়া | এনসিপি ডায়াসপোরা অ্যালায়েন্স জার্মানি');
  skipLink.textContent = t('Skip to content', 'মূল বিষয়বস্তুতে যান');

  header.innerHTML = `
    <div class="shell header-layout">
      <a class="brand" href="#home" aria-label="${localized(election.chapter)}">
        <img src="./assets/chapter-mark.png" width="48" height="48" alt="">
        <span><strong class="brand-wide">${localized(election.chapter)}</strong>
          <strong class="brand-short">${t('NCPDA Germany', 'এনসিপিডিএ জার্মানি')}</strong>
          <small>${t('Election portal', 'নির্বাচন পোর্টাল')}</small></span>
      </a>
      <nav class="site-nav" aria-label="${t('Main navigation', 'প্রধান নেভিগেশন')}">
        ${navigation.map(([id, label]) => `<a href="#${id}"${current === id ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
      </nav>
      <div class="language-switch" role="group" aria-label="${t('Language', 'ভাষা')}">
        <button type="button" lang="en" data-language="en" aria-pressed="${language === 'en'}">English</button>
        <button type="button" lang="bn" data-language="bn" aria-pressed="${language === 'bn'}">বাংলা</button>
      </div>
    </div>`;
  header.querySelectorAll('[data-language]').forEach(button => {
    button.addEventListener('click', () => {
      language = button.dataset.language;
      try {
        sessionStorage.setItem('ncpda-election-language', language);
      } catch {
        // Language still changes for the current page.
      }
      render();
      header.querySelector(`[data-language="${language}"]`)?.focus({ preventScroll: true });
    });
  });
  notice.innerHTML = `
    <div class="shell notice-content">
      <p><strong>${t('Election rehearsal', 'নির্বাচনী মহড়া')}</strong>
        <span>${t('Fictional candidates and sample ballots.', 'সব প্রার্থী ও ব্যালট নমুনা হিসেবে দেখানো হয়েছে।')}</span></p>
      <a href="#committee"${current === 'committee' ? ' aria-current="page"' : ''}>
        ${t('Committee workspace', 'কমিটির কর্মক্ষেত্র')} <span aria-hidden="true">→</span>
      </a>
    </div>`;
  footer.innerHTML = `
    <div class="shell footer-layout">
      <div class="footer-brand"><img src="./assets/chapter-mark.png" width="38" height="38" alt="">
        <span>${localized(election.chapter)}</span></div>
      <a href="https://ncpdagermany.de/">${t('Main website', 'মূল ওয়েবসাইট')} <span aria-hidden="true">↗</span></a>
    </div>`;
}

function statusMark() {
  return `<span class="status-mark status-${status}"><span aria-hidden="true"></span>${statusLabel()}</span>`;
}

function calendarItem(label, date, isCurrent) {
  return `<li${isCurrent ? ' aria-current="step"' : ''}>
    <span class="calendar-dot" aria-hidden="true"></span>
    <div><strong>${label}</strong>
      <time datetime="${date}">${formatDate(date)} <span aria-hidden="true">·</span> ${formatTime(date)}</time>
    </div>
  </li>`;
}

function home() {
  const primary = status === 'certified'
    ? ['results', t('View sample results', 'নমুনা ফলাফল দেখুন')]
    : status === 'open'
      ? ['vote', voter.isAccepted() ? t('View confirmation', 'নিশ্চিতকরণ দেখুন') : t('Try the demo ballot', 'নমুনা ব্যালটে ভোট দিন')]
      : ['rules', t('View election rules', 'নির্বাচনের নিয়ম দেখুন')];
  const description = {
    upcoming: t('Read the rules, meet the candidates and check the voting window for this sample election.',
      'এই নমুনা নির্বাচনের নিয়ম পড়ুন, প্রার্থীদের পরিচয় জানুন ও ভোটগ্রহণের সময় দেখুন।'),
    open: t('Try an online ballot for chapter coordinator, from opening your demo invitation to confirming your vote.',
      'চ্যাপ্টার সমন্বয়ক নির্বাচনের অনলাইন ব্যালট পরীক্ষা করুন। নমুনা আমন্ত্রণ খোলা থেকে ভোটের নিশ্চিতকরণ পর্যন্ত সব ধাপ দেখুন।'),
    closed: t('Voting has ended. The committee is reviewing the rehearsal tally before publishing the result.',
      'ভোটগ্রহণ শেষ। ফলাফল প্রকাশের আগে কমিটি মহড়ার ভোট গণনা পর্যালোচনা করছে।'),
    certified: t('The committee has certified the rehearsal tally. View the sample results and the number of ballots counted.',
      'কমিটি মহড়ার ভোট গণনা অনুমোদন করেছে। নমুনা ফলাফল ও গণনা করা ব্যালটের সংখ্যা দেখুন।'),
  }[status];

  return `
    <div class="shell home-layout">
      <section class="hero" aria-labelledby="election-title">
        <div class="hero-copy">
          ${statusMark()}
          <h1 id="election-title">${localized(election.name)}</h1>
          <p>${description}</p>
          <a class="button button-hero" href="#${primary[0]}">${primary[1]} <span aria-hidden="true">→</span></a>
        </div>
        <section class="calendar-panel" aria-labelledby="calendar-title">
          <h2 id="calendar-title">${t('Election calendar', 'নির্বাচনের সময়সূচি')}</h2>
          <p class="calendar-zone">${t('Berlin time', 'বার্লিন সময়')}</p>
          <ol class="calendar-list">
            ${calendarItem(t('Nominations close', 'মনোনয়ন শেষ'), election.schedule.nominationsClose, false)}
            ${calendarItem(t('Voting opens', 'ভোটগ্রহণ শুরু'), election.schedule.opens, status === 'upcoming')}
            ${calendarItem(t('Voting closes', 'ভোটগ্রহণ শেষ'), election.schedule.closes, status === 'open')}
          </ol>
        </section>
      </section>
      <section class="home-resources" aria-labelledby="resources-title">
        <h2 id="resources-title">${t('Election information', 'নির্বাচনের তথ্য')}</h2>
        <div class="resource-grid">
          ${resource('candidates', 'people', t('Meet the candidates', 'প্রার্থীদের পরিচয়'),
            t('Read the sample candidate statements.', 'নমুনা প্রার্থীদের বক্তব্য পড়ুন।'))}
          ${resource('rules', 'document', t('Read the election rules', 'নির্বাচনের নিয়ম দেখুন'),
            t('Review the ballot and how the count is approved.', 'ব্যালট ও ভোট গণনা অনুমোদনের পদ্ধতি দেখুন।'))}
          ${resource('help', 'help', t('Get voting help', 'ভোট দিতে সহায়তা নিন'),
            t('Find answers about invitations and confirmation.', 'আমন্ত্রণ ও ভোটের নিশ্চিতকরণ সম্পর্কে জানুন।'))}
        </div>
      </section>
    </div>`;
}

function resource(url, icon, title, copy) {
  return `<a class="resource" href="#${url}">
    <span class="resource-icon icon-${icon}" aria-hidden="true">${icon === 'help' ? '?' : ''}</span>
    <div><h3>${title}</h3><p>${copy}</p></div>
    <span class="resource-arrow" aria-hidden="true">→</span>
  </a>`;
}

function pageIntro(title, copy) {
  return `<a class="back-link" href="#home"><span aria-hidden="true">←</span> ${t('Election home', 'নির্বাচনের মূল পাতা')}</a>
    <header class="page-intro"><h1>${title}</h1><p>${copy}</p></header>`;
}

function candidatePage() {
  return `<section class="shell interior">
    ${pageIntro(t('Candidates', 'প্রার্থী'), t('Sample statements for the chapter coordinator election.',
      'চ্যাপ্টার সমন্বয়ক নির্বাচনের নমুনা প্রার্থীদের বক্তব্য।'))}
    <div class="candidate-grid">
      ${candidates.map(candidate => `<article class="candidate-card">
        <span aria-hidden="true" class="candidate-mark ${candidate.color}">${t(candidate.initials, localized(candidate.name).slice(-1))}</span>
        <h2>${localized(candidate.name)}</h2>
        <p class="candidate-statement">${localized(candidate.statement)}</p>
        <p>${localized(candidate.detail)}</p>
      </article>`).join('')}
    </div>
    ${status === 'open' ? `<a class="button button-primary interior-action" href="#vote">${t('Try the demo ballot', 'নমুনা ব্যালটে ভোট দিন')} <span aria-hidden="true">→</span></a>` : ''}
  </section>`;
}

function rulesPage() {
  const sections = [
    [t('Who can vote', 'কারা ভোট দিতে পারবেন'), t(
      'The rehearsal uses a fictional roll of eligible members. Use the sample invitation to try the ballot.',
      'মহড়ায় যোগ্য সদস্যদের একটি কাল্পনিক তালিকা ব্যবহার করা হয়েছে। নমুনা আমন্ত্রণ দিয়ে ব্যালট পরীক্ষা করুন।')],
    [t('How to vote', 'ভোট দেওয়ার পদ্ধতি'), t(
      'Choose one candidate, review your choice, and submit your ballot. To try another ballot, refresh or reset the rehearsal.',
      'একজন প্রার্থী বেছে নিয়ে আপনার পছন্দ যাচাই করুন, তারপর ব্যালট জমা দিন। পাতা রিফ্রেশ করলে বা মহড়া আবার শুরু করলে নতুন ব্যালট জমা দেওয়া যাবে।')],
    [t('Count, review and publication', 'গণনা, পর্যালোচনা ও প্রকাশ'), t(
      'The committee workspace shows the sample count after voting closes. A simulated review precedes certification and publication.',
      'ভোটগ্রহণ শেষ হলে কমিটির কর্মক্ষেত্রে নমুনা গণনা দেখা যায়। মহড়ায় পর্যালোচনার পর ফলাফল অনুমোদন ও প্রকাশ করা হয়।')],
    [t('Access problems and appeals', 'প্রবেশের সমস্যা ও আপিল'), t(
      'A live election would have an online process for eligibility corrections and appeals. Here you can try the sample invitation and read the support guidance.',
      'বাস্তব নির্বাচনে যোগ্যতা সংশোধন ও আপিলের জন্য অনলাইন প্রক্রিয়া থাকবে। এখানে নমুনা আমন্ত্রণ পরীক্ষা ও সহায়তার নির্দেশনা পড়তে পারবেন।')],
  ];
  return `<section class="shell interior">
    ${pageIntro(t('Election rules', 'নির্বাচনের নিয়মাবলি'), t('The rules used for this online rehearsal.',
      'এই অনলাইন মহড়ায় ব্যবহৃত নিয়মাবলি।'))}
    <div class="reading-list">
      ${sections.map(([title, copy]) => `<section><h2>${title}</h2><p>${copy}</p></section>`).join('')}
    </div>
  </section>`;
}

function helpPage() {
  const items = [
    [t('Where is my invitation?', 'আমার আমন্ত্রণপত্র কোথায়?'), t(
      'Open the ballot page and choose “Use demo invitation”. The rehearsal does not ask for your name, email or membership number.',
      'ব্যালটের পাতায় গিয়ে “নমুনা আমন্ত্রণ ব্যবহার করুন” বেছে নিন। মহড়ায় আপনার নাম, ইমেইল বা সদস্য নম্বর দিতে হয় না।')],
    [t('How do I know my ballot was accepted?', 'আমার ব্যালট গৃহীত হয়েছে কি না কীভাবে জানব?'), t(
      'Look for the ballot confirmation after submission. You can reopen it from the election homepage while this page stays open.',
      'ব্যালট জমা দেওয়ার পর নিশ্চিতকরণ বার্তা দেখুন। এই পাতা খোলা থাকা অবস্থায় নির্বাচনের মূল পাতা থেকে তা আবার দেখতে পারবেন।')],
    [t('How do I change language?', 'ভাষা কীভাবে পরিবর্তন করব?'), t(
      'Choose English or বাংলা in the header at any step. The rehearsal keeps your current place and any selection you are reviewing.',
      'যেকোনো ধাপে ওপর থেকে English বা বাংলা বেছে নিন। আপনি যে ধাপে আছেন এবং যে পছন্দ পর্যালোচনা করছেন, তা বদলাবে না।')],
    [t('Can I test a different election stage?', 'নির্বাচনের অন্য ধাপ পরীক্ষা করা যাবে?'), t(
      'Open the committee workspace to try setting up, closing or certifying the rehearsal. Refreshing the page resets the example.',
      'প্রস্তুতি, ভোটগ্রহণ শেষ করা বা ফলাফল অনুমোদনের ধাপ পরীক্ষা করতে কমিটির কর্মক্ষেত্র খুলুন। পাতা রিফ্রেশ করলে মহড়া আবার শুরু হবে।')],
  ];
  return `<section class="shell interior">
    ${pageIntro(t('Voting help', 'ভোট দিতে সহায়তা'), t('Answers for the online election rehearsal.', 'অনলাইন নির্বাচনী মহড়ার প্রশ্নের উত্তর।'))}
    <div class="faq-list">
      ${items.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join('')}
    </div>
  </section>`;
}

function resultsPage() {
  if (status !== 'certified') {
    return `<section class="shell interior">
      ${pageIntro(t('Election results', 'নির্বাচনের ফলাফল'), t('Results appear here after the committee certifies the rehearsal tally.',
        'কমিটি মহড়ার ভোট গণনা অনুমোদন করার পর এখানে ফলাফল দেখা যাবে।'))}
      <p class="inline-note">${t('The committee can certify the rehearsal after voting closes.', 'ভোটগ্রহণ শেষ হলে কমিটি মহড়ার ফল অনুমোদন করতে পারে।')}</p>
    </section>`;
  }

  const rows = getTally();
  return `<section class="shell interior">
    ${pageIntro(t('Certified sample results', 'অনুমোদিত নমুনা ফলাফল'), t('The totals below come from this browser’s rehearsal.',
      'নিচে এই ব্রাউজারে দেওয়া নমুনা ভোটের হিসাব দেখা যাচ্ছে।'))}
    <div class="results-card">
      <h2>${localized(election.seat)}</h2>
      <p>${t('Ballots counted', 'গণনা করা ব্যালট')} <strong>${number(ballotCount())}</strong>
        <span aria-hidden="true">/</span> ${number(voterCount)} ${t('sample voters', 'নমুনা ভোটার')}</p>
      <table class="results-table">
        <thead><tr><th scope="col">${t('Candidate', 'প্রার্থী')}</th><th scope="col">${t('Votes', 'ভোট')}</th></tr></thead>
        <tbody>${rows.map(candidate => `<tr><th scope="row">${localized(candidate.name)}</th><td>${number(candidate.votes)}</td></tr>`).join('')}</tbody>
      </table>
    </div>
  </section>`;
}

function ballotCount() {
  return Array.from(tally.values()).reduce((total, count) => total + count, 0);
}

function render() {
  const current = route();
  renderChrome(current);
  if (current === 'vote') {
    voter.render(main);
    return;
  }
  if (current === 'committee') {
    renderCommittee(main, { t, getStatus: () => status, setStatus, getDemoBallots: ballotCount, getTally, resetDemo });
    return;
  }
  const pages = { home, candidates: candidatePage, rules: rulesPage, help: helpPage, results: resultsPage };
  main.innerHTML = pages[current]();
}

window.addEventListener('hashchange', () => {
  render();
  focusMain();
});
skipLink.addEventListener('click', event => {
  event.preventDefault();
  focusMain();
});

render();
