import React, { useMemo, useState } from 'react';
import { Link, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, BookOpen, Search, Star } from 'lucide-react';
import { getReadingLists } from './recommendation-list-data';

const bookColors = [
  'from-amber-200 to-orange-100',
  'from-teal-200 to-emerald-100',
  'from-sky-200 to-blue-100',
  'from-rose-200 to-pink-100',
  'from-violet-200 to-purple-100',
  'from-lime-200 to-green-100',
];

const authorByTitle = {
  'The Secret Garden': 'Frances Hodgson Burnett',
  'A Psalm for the Wild-Built': 'Becky Chambers',
  'The House in the Cerulean Sea': 'TJ Klune',
  'The Boy, the Mole, the Fox and the Horse': 'Charlie Mackesy',
  'The Happiness Project': 'Gretchen Rubin',
  'Maybe You Should Talk to Someone': 'Lori Gottlieb',
  'Little Women': 'Louisa May Alcott',
  'Pride and Prejudice': 'Jane Austen',
  'The Picture of Dorian Gray': 'Oscar Wilde',
  'Howl’s Moving Castle': 'Diana Wynne Jones',
  'The Hobbit': 'J. R. R. Tolkien',
  'A Wizard of Earthsea': 'Ursula K. Le Guin',
};

export default function BookList() {
  const { listId } = useLocalSearchParams();
  const [search, setSearch] = useState('');
  const lists = getReadingLists();
  const id = Array.isArray(listId) ? listId[0] : listId;
  const list = lists.find((item) => item.id === id);

  const visibleBooks = useMemo(() => {
    const books = Array.isArray(list?.books) ? list.books : [];
    const query = search.trim().toLowerCase();
    return books.filter((title) => title.toLowerCase().includes(query));
  }, [list, search]);

  if (!list) {
    return (
      <main className="h-full overflow-y-auto overscroll-contain bg-[#f7faf6] px-4 py-10 text-[#243b2c] sm:px-7">
        <div className="mx-auto max-w-4xl rounded-2xl border border-[#e0e9df] bg-white p-8 text-center shadow-sm">
          <BookOpen className="mx-auto h-10 w-10 text-[#4e8259]" />
          <h1 className="mt-4 text-2xl font-bold text-[#224c2f]">Reading list not found</h1>
          <p className="mt-2 text-sm text-[#718174]">This list may have been removed. Choose another one to browse.</p>
          <Link href="/recommendation-list-prototype" className="mt-5 inline-flex items-center gap-2 font-semibold text-[#2b7a4b]">
            <ArrowLeft className="h-4 w-4" /> Back to reading lists
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="h-full overflow-y-auto overscroll-contain bg-[#f7faf6] px-4 py-7 text-[#243b2c] sm:px-7 sm:py-10">
      <div className="mx-auto max-w-6xl">
        <Link href="/recommendation-list-prototype" className="inline-flex items-center gap-2 rounded-full px-1 py-2 text-sm font-semibold text-[#4d7053] transition hover:text-[#245b35]">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" /> All reading lists
        </Link>

        <section className="mt-4 rounded-[28px] border border-[#dce9dc] bg-gradient-to-br from-[#eaf6ea] via-[#f5faf3] to-[#fffdf7] p-6 shadow-sm sm:p-10">
          <span className="inline-flex rounded-full border border-[#d2e5d2] bg-white/75 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.13em] text-[#39734e]">{list.category} · Curated reading list</span>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-[#224c2f] sm:text-4xl">{list.title}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#5b6c5e] sm:text-base">{list.description}</p>
          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-[#66816b]">{list.books?.length || 0} picks to explore</p>
            <label className="flex w-full items-center gap-2 rounded-xl border border-[#d7e4d7] bg-white px-3 py-2.5 shadow-sm sm:max-w-sm">
              <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-[#64816a]" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search these books" aria-label="Search books in this list" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#8a9a8d]" />
            </label>
          </div>
        </section>

        <section className="mt-8" aria-label={`${list.title} books`}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleBooks.map((title, index) => (
              <article key={`${title}-${index}`} className="flex gap-4 rounded-2xl border border-[#e0e9df] bg-white p-4 shadow-sm transition hover:border-[#bad4bc] hover:shadow-md sm:gap-5 sm:p-5">
                <div className={`relative flex h-36 w-24 shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${bookColors[index % bookColors.length]} p-2 text-center shadow-inner sm:h-40 sm:w-28`}>
                  <div className="absolute inset-2 rounded-lg border border-white/60" />
                  <BookOpen aria-hidden="true" className="relative h-7 w-7 text-[#355b3d]/80" />
                  <span className="relative mt-2 line-clamp-3 text-[11px] font-bold leading-tight text-[#355b3d]">{title}</span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col py-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#66816b]">Pick {String(index + 1).padStart(2, '0')}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8a6b2e]"><Star aria-hidden="true" className="h-3.5 w-3.5 fill-current" /> {(4.2 + ((index * 3) % 7) / 10).toFixed(1)}</span>
                  </div>
                  <h2 className="mt-2 text-lg font-bold leading-snug text-[#294a32]">{title}</h2>
                  <p className="mt-1 text-sm text-[#718174]">by {authorByTitle[title] || 'A library favorite'}</p>
                  <p className="mt-3 text-sm leading-5 text-[#5f7062]">A hand-picked read from this collection. Ask your librarian about this title or find it in the library catalog.</p>
                  <span className="mt-auto pt-3 text-xs font-medium text-[#829084]">Sample recommendation</span>
                </div>
              </article>
            ))}
          </div>
          {visibleBooks.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#cbdccb] bg-white/70 px-6 py-12 text-center">
              <h2 className="font-bold text-[#294a32]">{list.books?.length ? 'No matching books' : 'This list is empty for now'}</h2>
              <p className="mt-1 text-sm text-[#718174]">{list.books?.length ? 'Try a different title.' : 'An admin can add book titles from the list management page.'}</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
