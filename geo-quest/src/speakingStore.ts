// Recordings of speaking practice stay on this device, in the browser's own database: too big for localStorage, and on
// purpose not part of the backup.
const open = () => new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open('geoquest-speaking', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('audio');
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
function run<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>) {
  return open().then(db => new Promise<T>((ok, no) => {
    const t = db.transaction('audio', mode), r = f(t.objectStore('audio'));
    t.oncomplete = () => { db.close(); ok(r.result); }; t.onabort = t.onerror = () => { db.close(); no(t.error); };
  }));
}
export const saveAudio = (id: string, blob: Blob) => run('readwrite', s => s.put(blob, id));
export const loadAudio = (id: string) => run<Blob | undefined>('readonly', s => s.get(id));
export const deleteAudio = (id: string) => run('readwrite', s => s.delete(id));
export const audioIds = () => run<IDBValidKey[]>('readonly', s => s.getAllKeys());
