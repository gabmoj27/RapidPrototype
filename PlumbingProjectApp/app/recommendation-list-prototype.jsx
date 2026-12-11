import React, { useCallback, useMemo, useState } from 'react';
import { Link, useFocusEffect, useRouter } from 'expo-router';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Castle,
  Library,
  Mountain,
  Search,
  Sparkles,
} from 'lucide-react';
import { getPrototypeRole, getReadingLists, setPrototypeRole } from './recommendation-list-data';

const illustrationStyles = {
  Fiction: { art: Library, tone: 'from-amber-100 via-orange-50 to-white', iconTone: 'text-amber-800', label: 'Reader favorites' },
  Wellbeing: { art: Mountain, tone: 'from-sky-100 via-blue-50 to-white', iconTone: 'text-sky-800', label: 'A thoughtful read' },
  Classics: { art: BookOpen, tone: 'from-sky-100 via-blue-50 to-white', iconTone: 'text-sky-800', label: 'Timeless stories' },
  Fantasy: { art: Castle, tone: 'from-violet-100 via-purple-50 to-white', iconTone: 'text-violet-800', label: 'Adventure awaits' },
};

export default function LibraryRecommendations() {
  const router = useRouter();
  const [readingLists, setReadingLists] = useState(getReadingLists);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [role, setRole] = useState(getPrototypeRole);
  const [username, setUsername] = useState('');
  const [loginMessage, setLoginMessage] = useState('');
  const categories = useMemo(() => ['All', ...new Set(readingLists.map((list) => list.category))], [readingLists]);

  useFocusEffect(useCallback(() => {
    setReadingLists(getReadingLists());
    setRole(getPrototypeRole());
  }, []));

  const signIn = (event) => {
    event.preventDefault();
    const requestedRole = username.trim().toLowerCase();
    if (requestedRole !== 'admin' && requestedRole !== 'user') {
      setLoginMessage('Use “admin” or “user” for this demo.');
      return;
    }
    setPrototypeRole(requestedRole);
    setRole(requestedRole);
    setLoginMessage('');
    setUsername('');
  };

  const signOut = () => {
    setPrototypeRole('');
    setRole('');
  };

  const visibleLists = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return readingLists.filter((list) => {
      const matchesCategory = activeCategory === 'All' || list.category === activeCategory;
      const bookTitles = Array.isArray(list.books) ? list.books.join(' ') : '';
      const matchesSearch = !query || `${list.title} ${list.category} ${list.description} ${bookTitles}`.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, readingLists, searchQuery]);

  return (
    <main className="h-full overflow-y-auto overscroll-contain bg-[#f5f8fc] px-4 py-7 text-[#26384d] sm:px-7 sm:py-10" style={{ fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif" }}>
      <div className="mx-auto max-w-6xl">
        <section className="relative overflow-hidden rounded-[28px] border border-[#d9e5f2] bg-gradient-to-br from-[#eaf2fb] via-[#f4f8fd] to-[#ffffff] px-6 py-8 shadow-sm sm:px-10 sm:py-11">
          <div className="pointer-events-none absolute -right-10 -top-14 h-56 w-56 rounded-full border-[28px] border-white/40" />
          <div className="relative max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#d4e2f1] bg-white/75 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.13em] text-[#326da8]">
              <Sparkles className="h-3.5 w-3.5" /> Find your next favorite
            </div>
            <h1 className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-[#173b63] sm:text-4xl" style={{ fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif" }}>
              Good books, gathered for you.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#53677e] sm:text-base">
              Browse hand-picked reading lists from the library and find something that fits your mood.
            </p>

            <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#d7e2ef] bg-white/80 p-4 sm:flex-row sm:items-center sm:justify-between">
              {role ? (
                <>
                  <p className="text-sm text-[#4d6684]">Demo signed in as <span className="font-bold capitalize text-[#1f426b]">{role}</span></p>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={signOut} className="rounded-xl border border-[#d8e4f1] bg-white px-4 py-2 text-sm font-semibold text-[#4d6684] hover:bg-[#f1f6fc]">Sign out</button>
                  </div>
                </>
              ) : (
                <form onSubmit={signIn} className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
                  <label htmlFor="demo-username" className="sr-only">Demo username</label>
                  <input id="demo-username" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Demo username: admin or user" className="min-w-0 flex-1 rounded-xl border border-[#d8e4f1] bg-white px-3 py-2 text-sm outline-none focus:border-[#5f91c5] focus:ring-2 focus:ring-[#d5e5f6]" />
                  <button type="submit" className="rounded-xl bg-[#2f6fae] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#245b91]">Demo sign in</button>
                  {loginMessage && <p role="alert" className="text-xs font-medium text-rose-700 sm:basis-full">{loginMessage}</p>}
                </form>
              )}
            </div>

            <div className="mt-7 flex max-w-3xl items-center gap-3">
              <label className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-[#d7e2ef] bg-white px-4 py-3 shadow-sm transition focus-within:border-[#5f91c5] focus-within:ring-2 focus-within:ring-[#d5e5f6]">
                <Search aria-hidden="true" className="h-5 w-5 shrink-0 text-[#5b7694]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search lists, themes, or books"
                  aria-label="Search reading lists"
                  className="min-w-0 flex-1 bg-transparent text-sm text-[#26384d] outline-none placeholder:text-[#8492a3]"
                />
              </label>
              {role === 'admin' && (
                <button type="button" onClick={() => router.push('/recommendation-list-admin')} className="shrink-0 rounded-xl bg-[#2f6fae] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#245b91]">
                  Manage lists
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="mt-9" aria-labelledby="lists-heading">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#587493]">Browse the shelves</p>
              <h2 id="lists-heading" className="mt-1 text-2xl font-bold tracking-tight text-[#173b63]" style={{ fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif" }}>Reading lists</h2>
            </div>
            <p className="text-sm text-[#6d7f94]">A good place to start, whatever you’re in the mood for.</p>
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Filter by category">
            {categories.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={isActive}
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${isActive
                    ? 'border-[#2f6fae] bg-[#2f6fae] text-white shadow-sm'
                    : 'border-[#d8e4f1] bg-white text-[#4a6686] hover:border-[#9db9d8] hover:bg-[#f1f6fc]'}`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {visibleLists.length ? (
            <div className="mt-3 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {visibleLists.map((list) => {
                const style = illustrationStyles[list.category] || illustrationStyles.Fiction;
                const Illustration = style.art;
                return (
                  <Link key={list.id} href={{ pathname: '/book-list', params: { listId: list.id } }} className="group block min-h-[335px] overflow-hidden rounded-2xl border border-[#dce6f1] bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#c5d7eb] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#5f91c5]">
                    <article className="flex h-full min-h-[335px] flex-col">
                    <div className={`relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br ${style.tone}`}>
                      <div className="absolute -right-6 -top-8 h-32 w-32 rounded-full border-[18px] border-white/45" />
                      <div className="absolute bottom-0 left-0 h-16 w-full bg-gradient-to-t from-white/35 to-transparent" />
                      <Illustration aria-hidden="true" className={`relative h-[68px] w-[68px] stroke-[1.25] ${style.iconTone}`} />
                      <span className="absolute left-4 top-4 rounded-full bg-white/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#4a6686] backdrop-blur-sm">
                        {list.label || style.label}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#5b7694]">{list.category}</span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#748397]">
                          <BookMarked aria-hidden="true" className="h-3.5 w-3.5" /> {list.books?.length || 0} books
                        </span>
                      </div>
                      <h3 className="mt-3 text-lg font-bold leading-snug text-[#1f426b]" style={{ fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif" }}>{list.title}</h3>
                      <p className="mt-2 flex-1 text-sm leading-5 text-[#65778b]">{list.description}</p>
                      <span className="mt-5 inline-flex items-center gap-2 self-start text-sm font-bold text-[#2f6fae] transition group-hover:gap-3 group-hover:text-[#245b91]">
                        Explore this list
                        <ArrowRight aria-hidden="true" className="h-4 w-4" />
                      </span>
                    </div>
                    </article>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="mt-3 rounded-2xl border border-dashed border-[#cbd9e8] bg-white/70 px-6 py-12 text-center">
              <BookOpen aria-hidden="true" className="mx-auto h-8 w-8 text-[#7692ae]" />
              <h3 className="mt-3 font-bold text-[#1f426b]">No lists found</h3>
              <p className="mt-1 text-sm text-[#6d7f94]">Try another search or choose a different category.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
