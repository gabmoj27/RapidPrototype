import React, { useState } from 'react';
import { Link } from 'expo-router';
import { ArrowLeft, BookOpen, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { getPrototypeRole, getReadingLists, saveReadingLists } from './recommendation-list-data';

const categories = ['Fiction', 'Wellbeing', 'Classics', 'Fantasy', 'Mystery', 'Non-Fiction', 'Sci-Fi'];
const emptyForm = { title: '', category: 'Fiction', description: '', booksText: '' };

export default function RecommendationListAdmin() {
  const [lists, setLists] = useState(getReadingLists);
  const [role] = useState(getPrototypeRole);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const updateLists = (nextLists) => {
    setLists(nextLists);
    saveReadingLists(nextLists);
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setFormOpen(true);
  };

  const openEditForm = (list) => {
    setEditingId(list.id);
    setForm({
      title: list.title,
      category: list.category,
      description: list.description,
      booksText: (list.books || []).join('\n'),
    });
    setError('');
    setFormOpen(true);
  };

  const saveForm = (event) => {
    event.preventDefault();
    const title = form.title.trim();
    if (!title) {
      setError('Add a title for this reading list.');
      return;
    }
    const nextList = {
      id: editingId || `list-${Date.now()}`,
      title,
      category: form.category,
      description: form.description.trim(),
      label: editingId ? lists.find((list) => list.id === editingId)?.label : 'New collection',
      books: form.booksText.split('\n').map((book) => book.trim()).filter(Boolean),
    };
    const nextLists = editingId
      ? lists.map((list) => list.id === editingId ? nextList : list)
      : [...lists, nextList];
    updateLists(nextLists);
    setFormOpen(false);
    setForm(emptyForm);
    setEditingId(null);
    setError('');
  };

  const deleteList = (id) => {
    updateLists(lists.filter((list) => list.id !== id));
    setDeleteId(null);
  };

  if (role !== 'admin') {
    return (
      <main className="h-full overflow-y-auto overscroll-contain bg-[#f5f8fc] px-4 py-10 text-[#26384d] sm:px-7" style={{ fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif" }}>
        <div className="mx-auto max-w-2xl rounded-2xl border border-[#dce6f1] bg-white p-8 text-center shadow-sm">
          <BookOpen className="mx-auto h-10 w-10 text-[#3f6f9f]" />
          <h1 className="mt-4 text-2xl font-bold text-[#173b63]">Admin demo page</h1>
          <p className="mt-2 text-sm text-[#6d7f94]">Sign in with the demo username “admin” on the reading lists page to manage lists.</p>
          <Link href="/recommendation-list-prototype" className="mt-5 inline-flex items-center gap-2 font-semibold text-[#2f6fae]">
            <ArrowLeft className="h-4 w-4" /> Back to reading lists
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="h-full overflow-y-auto overscroll-contain bg-[#f5f8fc] px-4 py-7 text-[#26384d] sm:px-7 sm:py-10" style={{ fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif" }}>
      <div className="mx-auto max-w-5xl">
        <Link href="/recommendation-list-prototype" className="inline-flex items-center gap-2 rounded-full px-1 py-2 text-sm font-semibold text-[#496b8e] transition hover:text-[#245b91]">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Back to reading lists
        </Link>

        <section className="mt-4 flex flex-col gap-5 rounded-[28px] border border-[#d9e5f2] bg-gradient-to-br from-[#eaf2fb] via-[#f4f8fd] to-[#ffffff] p-6 shadow-sm sm:flex-row sm:items-end sm:justify-between sm:p-9">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#587493]">Admin tools · demo data</span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#173b63]">Manage reading lists</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#53677e]">Add a new collection, update its details, or remove a list. Changes are saved in this browser.</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button type="button" onClick={() => {}} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#c5d7eb] bg-white px-4 py-3 text-sm font-bold text-[#2f6fae] shadow-sm transition hover:bg-[#f1f6fc]">
              <Upload aria-hidden="true" className="h-4 w-4" /> Upload a PDF
            </button>
            <button type="button" onClick={openAddForm} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2f6fae] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#245b91]">
              <Plus aria-hidden="true" className="h-4 w-4" /> Add a list
            </button>
          </div>
        </section>

        {formOpen && (
          <form onSubmit={saveForm} className="mt-6 rounded-2xl border border-[#d9e5f2] bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-[#1f426b]">{editingId ? 'Edit reading list' : 'Create a reading list'}</h2>
              <button type="button" aria-label="Close form" onClick={() => setFormOpen(false)} className="rounded-lg p-2 text-[#6d7f94] hover:bg-[#f1f6fc]"><X className="h-5 w-5" /></button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold text-[#4d6684] sm:col-span-2">List title
                <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} maxLength={70} className="mt-1.5 w-full rounded-xl border border-[#d8e4f1] px-3 py-2.5 font-normal text-[#26384d] outline-none focus:border-[#5f91c5] focus:ring-2 focus:ring-[#d5e5f6]" placeholder="e.g. Cozy mysteries for rainy days" />
              </label>
              <label className="text-sm font-semibold text-[#4d6684]">Category
                <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="mt-1.5 w-full rounded-xl border border-[#d8e4f1] bg-white px-3 py-2.5 font-normal text-[#26384d] outline-none focus:border-[#5f91c5]">
                  {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
              </label>
              <label className="text-sm font-semibold text-[#4d6684] sm:col-span-2">Description
                <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={3} maxLength={240} className="mt-1.5 w-full resize-y rounded-xl border border-[#d8e4f1] px-3 py-2.5 font-normal text-[#26384d] outline-none focus:border-[#5f91c5] focus:ring-2 focus:ring-[#d5e5f6]" placeholder="What kind of books are in this list?" />
              </label>
              <label className="text-sm font-semibold text-[#4d6684] sm:col-span-2">Book titles <span className="font-normal text-[#7b8a9b]">(one per line)</span>
                <textarea value={form.booksText} onChange={(event) => setForm({ ...form, booksText: event.target.value })} rows={5} className="mt-1.5 w-full resize-y rounded-xl border border-[#d8e4f1] px-3 py-2.5 font-normal text-[#26384d] outline-none focus:border-[#5f91c5] focus:ring-2 focus:ring-[#d5e5f6]" placeholder={'The Hobbit\nA Wizard of Earthsea'} />
              </label>
            </div>
            {error && <p role="alert" className="mt-3 text-sm font-medium text-rose-700">{error}</p>}
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => setFormOpen(false)} className="rounded-xl border border-[#d8e4f1] px-4 py-2.5 text-sm font-semibold text-[#4d6684] hover:bg-[#f1f6fc]">Cancel</button>
              <button type="submit" className="rounded-xl bg-[#2f6fae] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#245b91]">{editingId ? 'Save changes' : 'Create list'}</button>
            </div>
          </form>
        )}

        <section className="mt-8" aria-labelledby="manage-lists-heading">
          <div className="mb-4 flex items-baseline justify-between gap-3">
            <h2 id="manage-lists-heading" className="text-xl font-bold text-[#1f426b]">All lists</h2>
            <span className="text-sm text-[#6d7f94]">{lists.length} {lists.length === 1 ? 'list' : 'lists'}</span>
          </div>
          <div className="space-y-3">
            {lists.map((list) => (
              <article key={list.id} className="flex flex-col gap-4 rounded-2xl border border-[#dce6f1] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-[#1f426b]">{list.title}</h3>
                    <span className="rounded-full bg-[#e5effa] px-2.5 py-1 text-xs font-semibold text-[#426b98]">{list.category}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-[#6d7f94]">{list.description || 'No description yet.'}</p>
                  <p className="mt-2 text-xs font-medium text-[#7b8a9b]">{list.books?.length || 0} book titles</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => openEditForm(list)} className="inline-flex items-center gap-2 rounded-xl border border-[#d8e4f1] px-3 py-2 text-sm font-semibold text-[#486b92] hover:bg-[#f1f6fc]"><Pencil aria-hidden="true" className="h-4 w-4" /> Edit</button>
                  {deleteId === list.id ? (
                    <>
                      <button type="button" onClick={() => deleteList(list.id)} className="rounded-xl bg-rose-700 px-3 py-2 text-sm font-bold text-white hover:bg-rose-800">Confirm</button>
                      <button type="button" onClick={() => setDeleteId(null)} className="rounded-xl border border-[#d8e4f1] px-3 py-2 text-sm font-semibold text-[#4d6684] hover:bg-[#f1f6fc]">Keep</button>
                    </>
                  ) : (
                    <button type="button" onClick={() => setDeleteId(list.id)} className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50"><Trash2 aria-hidden="true" className="h-4 w-4" /> Delete</button>
                  )}
                </div>
              </article>
            ))}
            {!lists.length && <div className="rounded-2xl border border-dashed border-[#cbd9e8] bg-white/70 px-6 py-12 text-center text-sm text-[#6d7f94]">There are no lists yet. Add one to get started.</div>}
          </div>
        </section>
      </div>
    </main>
  );
}
