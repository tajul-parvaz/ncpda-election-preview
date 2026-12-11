export const election = {
  chapter: { en: 'NCP Diaspora Alliance Germany', bn: 'এনসিপি ডায়াসপোরা অ্যালায়েন্স জার্মানি' },
  name: { en: 'Germany chapter election', bn: 'জার্মানি চ্যাপ্টারের নির্বাচন' },
  seat: { en: 'Chapter coordinator', bn: 'চ্যাপ্টার সমন্বয়ক' },
  timeZone: 'Europe/Berlin',
  schedule: {
    nominationsClose: '2026-12-06T20:00:00+01:00',
    opens: '2026-12-11T09:00:00+01:00',
    closes: '2026-12-14T20:00:00+01:00',
  },
};

export const voterCount = 24;

export const candidates = [
  {
    id: 'a',
    name: { en: 'Sample candidate A', bn: 'নমুনা প্রার্থী ক' },
    initials: 'A',
    color: 'fern',
    statement: {
      en: 'Make it easier for members in different German cities to take part.',
      bn: 'জার্মানির বিভিন্ন শহরের সদস্যদের অংশগ্রহণ সহজ করা।',
    },
    detail: {
      en: 'I would publish a shared calendar and hold a monthly online meeting that members across Germany can join.',
      bn: 'আমি একটি যৌথ ক্যালেন্ডার প্রকাশ করব এবং প্রতি মাসে অনলাইন সভার আয়োজন করব, যাতে জার্মানির সব এলাকার সদস্যরা যোগ দিতে পারেন।',
    },
  },
  {
    id: 'b',
    name: { en: 'Sample candidate B', bn: 'নমুনা প্রার্থী খ' },
    initials: 'B',
    color: 'sand',
    statement: {
      en: 'Give members more ways to take part in chapter decisions.',
      bn: 'চ্যাপ্টারের সিদ্ধান্তে সদস্যদের অংশগ্রহণের সুযোগ বাড়ানো।',
    },
    detail: {
      en: 'I would invite members to propose agenda items before meetings and circulate a summary of decisions afterward.',
      bn: 'সভা শুরুর আগে আলোচ্যসূচির প্রস্তাব দিতে সদস্যদের আহ্বান জানাব এবং সভার পরে সিদ্ধান্তের সারসংক্ষেপ পাঠাব।',
    },
  },
  {
    id: 'c',
    name: { en: 'Sample candidate C', bn: 'নমুনা প্রার্থী গ' },
    initials: 'C',
    color: 'violet',
    statement: {
      en: 'Help new members get involved and make volunteer roles clearer.',
      bn: 'নতুন সদস্যদের যুক্ত হতে সহায়তা করা এবং স্বেচ্ছাসেবকদের দায়িত্ব স্পষ্ট করা।',
    },
    detail: {
      en: 'I would create a short welcome guide and pair new volunteers with a chapter member for their first activity.',
      bn: 'আমি একটি সংক্ষিপ্ত পরিচিতি নির্দেশিকা তৈরি করব এবং নতুন স্বেচ্ছাসেবকদের প্রথম কার্যক্রমে একজন অভিজ্ঞ সদস্যকে সঙ্গে রাখব।',
    },
  },
];
