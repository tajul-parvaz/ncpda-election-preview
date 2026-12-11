import { candidates, election } from './data.mjs';

function node(tag, className = '', text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function action(label, className, handler) {
  const button = node('button', className, label);
  button.type = 'button';
  button.addEventListener('click', handler);
  return button;
}

export function createVoterFlow({ show, t, getStatus, onAccepted }) {
  const steps = ['invitation', 'ballot', 'review', 'accepted'];
  let step = 'invitation';
  let selectedId = null;

  function progress() {
    const labels = [
      t('Invitation', 'আমন্ত্রণ'),
      t('Ballot', 'ব্যালট'),
      t('Review', 'পর্যালোচনা'),
      t('Confirmation', 'নিশ্চিতকরণ'),
    ];
    const currentIndex = steps.indexOf(step);
    const list = node('ol', 'voter-progress');
    list.setAttribute('aria-label', t('Voting steps', 'ভোট দেওয়ার ধাপ'));
    labels.forEach((label, index) => {
      const item = node('li');
      item.dataset.state = index === currentIndex ? 'current' : index < currentIndex ? 'complete' : 'pending';
      if (index === currentIndex) item.setAttribute('aria-current', 'step');
      const number = node('span', 'voter-step-number', t(String(index + 1), '১২৩৪'[index]));
      number.setAttribute('aria-hidden', 'true');
      item.append(number, node('span', 'voter-step-label', label));
      list.append(item);
    });
    return list;
  }

  function heading(card, title, copy) {
    const titleElement = node('h1', 'voter-heading', title);
    titleElement.tabIndex = -1;
    card.append(
      node('p', 'voter-kicker', t('Voting rehearsal', 'ভোটের মহড়া')),
      titleElement,
      node('p', 'voter-copy', copy),
    );
    return titleElement;
  }

  function backToHome() {
    return action(t('Election home', 'নির্বাচনের মূল পাতা'), 'button button-secondary', () => show('home'));
  }

  function openHelp() {
    return action(t('Get help', 'সহায়তা নিন'), 'text-link', () => show('help'));
  }

  function focusStep(container) {
    container.querySelector('.voter-heading')?.focus({ preventScroll: true });
    container.querySelector('.voter-flow')?.scrollIntoView?.({ block: 'start' });
  }

  function changeStep(nextStep, container) {
    step = nextStep;
    render(container);
    focusStep(container);
  }

  function renderInvitation(card, container) {
    heading(card, t('Open your demo invitation', 'নমুনা আমন্ত্রণ খুলুন'),
      t('Use the sample invitation to try the ballot as an eligible member in this rehearsal.',
        'এই মহড়ায় একজন যোগ্য সদস্য হিসেবে ব্যালটটি পরীক্ষা করতে নমুনা আমন্ত্রণ ব্যবহার করুন।'));
    const actions = node('div', 'voter-actions');
    actions.append(
      action(t('Use demo invitation', 'নমুনা আমন্ত্রণ ব্যবহার করুন'), 'button button-primary',
        () => changeStep('ballot', container)),
      openHelp(),
    );
    card.append(actions);
  }

  function renderBallot(card, container) {
    heading(card, t('Mark your ballot', 'ব্যালটে আপনার পছন্দ চিহ্নিত করুন'),
      t('Choose one candidate. You can review your selection before submitting.',
        'একজন প্রার্থী বেছে নিন। জমা দেওয়ার আগে আপনার পছন্দ যাচাই করতে পারবেন।'));

    const form = node('form', 'voter-form');
    const options = node('fieldset', 'voter-options');
    options.append(node('legend', '', t(election.seat.en, election.seat.bn)));

    const review = node('button', 'button button-primary', t('Review ballot', 'ব্যালট যাচাই করুন'));
    review.type = 'submit';
    review.disabled = selectedId === null;

    for (const candidate of candidates) {
      const option = node('label', 'voter-option');
      const radio = node('input');
      radio.type = 'radio';
      radio.name = 'candidate';
      radio.value = candidate.id;
      radio.required = true;
      radio.checked = selectedId === candidate.id;
      radio.addEventListener('change', () => {
        selectedId = candidate.id;
        review.disabled = false;
      });

      const copy = node('span', 'voter-option-copy');
      copy.append(
        node('span', 'voter-option-name', t(candidate.name.en, candidate.name.bn)),
        node('span', 'voter-option-detail', t(candidate.statement.en, candidate.statement.bn)),
      );
      option.append(radio, copy);
      options.append(option);
    }

    form.addEventListener('submit', event => {
      event.preventDefault();
      if (candidates.some(candidate => candidate.id === selectedId)) changeStep('review', container);
    });

    const actions = node('div', 'voter-actions');
    actions.append(review, openHelp());
    form.append(options, actions);
    card.append(form);
  }

  function renderReview(card, container) {
    heading(card, t('Review your selection', 'আপনার পছন্দ যাচাই করুন'),
      t('Check your selection and submit your demo ballot when you are ready.',
        'আপনার পছন্দ যাচাই করুন। প্রস্তুত হলে নমুনা ব্যালট জমা দিন।'));
    const selected = candidates.find(candidate => candidate.id === selectedId);
    const summary = node('dl', 'voter-review');
    summary.append(
      node('dt', '', t(election.seat.en, election.seat.bn)),
      node('dd', '', t(selected.name.en, selected.name.bn)),
    );
    const actions = node('div', 'voter-actions');
    const cast = action(t('Cast demo ballot', 'নমুনা ব্যালট জমা দিন'), 'button button-primary', () => {
      if (step !== 'review') return;
      if (getStatus() !== 'open') {
        render(container);
        container.querySelector('.voter-heading')?.focus();
        return;
      }

      selectedId = null;
      step = 'accepted';
      onAccepted(selected.id);
      if (container.isConnected) {
        if (!container.querySelector('.voter-receipt')) render(container);
        focusStep(container);
      }
    });
    actions.append(
      cast,
      action(t('Edit selection', 'পছন্দ পরিবর্তন করুন'), 'button button-secondary',
        () => changeStep('ballot', container)),
    );
    card.append(summary, actions);
  }

  function renderReceipt(card) {
    card.classList.add('voter-receipt');
    heading(card, t('Your demo ballot was accepted', 'আপনার নমুনা ব্যালট গৃহীত হয়েছে'),
      t('You have completed the voting rehearsal. This confirmation keeps your selection private.',
        'আপনি ভোটের মহড়া সম্পন্ন করেছেন। এই নিশ্চিতকরণে আপনার পছন্দ গোপন থাকে।'));
    const actions = node('div', 'voter-actions');
    actions.append(backToHome(), openHelp());
    card.append(actions);
  }

  function renderUnavailable(card, status) {
    heading(card,
      status === 'upcoming'
        ? t('Voting has not opened', 'ভোটগ্রহণ এখনো শুরু হয়নি')
        : t('Voting has closed', 'ভোটগ্রহণ শেষ হয়েছে'),
      status === 'upcoming'
        ? t('Check the election schedule for the voting window.', 'ভোটগ্রহণের সময় জানতে নির্বাচনের সময়সূচি দেখুন।')
        : t('Return to the election home for the latest announcement.', 'সর্বশেষ ঘোষণা দেখতে নির্বাচনের মূল পাতায় ফিরুন।'));
    const actions = node('div', 'voter-actions');
    actions.append(backToHome(), openHelp());
    card.append(actions);
  }

  function render(container) {
    const status = getStatus();
    const flow = node('section', 'voter-flow');
    flow.dataset.voterStage = step;
    const card = node('section', 'voter-card');

    if (step === 'accepted' || status === 'open') flow.append(progress());
    if (step === 'accepted') renderReceipt(card);
    else if (status !== 'open') renderUnavailable(card, status);
    else if (step === 'review') renderReview(card, container);
    else if (step === 'ballot') renderBallot(card, container);
    else renderInvitation(card, container);

    flow.append(card);
    container.replaceChildren(flow);
  }

  return {
    render,
    open: () => show('vote'),
    isAccepted: () => step === 'accepted',
  };
}
