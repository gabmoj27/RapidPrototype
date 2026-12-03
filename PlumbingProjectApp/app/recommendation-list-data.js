export const initialReadingLists = [
  {
    id: 'summer',
    title: 'A little summer escape',
    category: 'Fiction',
    description: 'Warm, page-turning stories for a slow afternoon or a long weekend.',
    label: 'Reader favorites',
    books: ['The Secret Garden', 'A Psalm for the Wild-Built', 'The House in the Cerulean Sea'],
  },
  {
    id: 'wellbeing',
    title: 'Make room to recharge',
    category: 'Wellbeing',
    description: 'Thoughtful reads on mindfulness, psychology, and finding everyday balance.',
    label: 'A thoughtful read',
    books: ['The Boy, the Mole, the Fox and the Horse', 'The Happiness Project', 'Maybe You Should Talk to Someone'],
  },
  {
    id: 'classics',
    title: 'Classics worth revisiting',
    category: 'Classics',
    description: 'Memorable characters and timeless stories that still feel fresh today.',
    label: 'Timeless stories',
    books: ['Little Women', 'Pride and Prejudice', 'The Picture of Dorian Gray'],
  },
  {
    id: 'fantasy',
    title: 'Step into another world',
    category: 'Fantasy',
    description: 'Epic journeys, hidden magic, and strange new worlds to get lost in.',
    label: 'Adventure awaits',
    books: ['Howl’s Moving Castle', 'The Hobbit', 'A Wizard of Earthsea'],
  },
];

const LISTS_KEY = 'bibliomaniacs-prototype-reading-lists';
const ROLE_KEY = 'bibliomaniacs-prototype-role';

export function getReadingLists() {
  if (typeof window === 'undefined') return initialReadingLists;
  try {
    const saved = window.localStorage.getItem(LISTS_KEY);
    return saved ? JSON.parse(saved) : initialReadingLists;
  } catch {
    return initialReadingLists;
  }
}

export function saveReadingLists(lists) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(LISTS_KEY, JSON.stringify(lists));
  }
}

export function getPrototypeRole() {
  if (typeof window === 'undefined') return '';
  return window.localStorage.getItem(ROLE_KEY) || '';
}

export function setPrototypeRole(role) {
  if (typeof window === 'undefined') return;
  if (role) window.localStorage.setItem(ROLE_KEY, role);
  else window.localStorage.removeItem(ROLE_KEY);
}
