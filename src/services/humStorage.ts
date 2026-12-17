// Persistent IndexedDB audio storage for AGSoft Acoustics Hum-to-Notes Song Ideas.
// Stores raw recorded voice blobs alongside saved melody metadata so user recordings survive reloads offline.

const DB_NAME = 'agsoft_hum_audio_db';
const DB_VERSION = 1;
const STORE_NAME = 'hum_recordings';

let dbInstance: IDBDatabase | null = null;

function openHumAudioDb(): Promise<IDBDatabase> {
  if (dbInstance) return Promise.resolve(dbInstance);

  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const req = window.indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    req.onsuccess = (event) => {
      dbInstance = (event.target as IDBOpenDBRequest).result;
      resolve(dbInstance);
    };

    req.onerror = (event) => {
      reject((event.target as IDBOpenDBRequest).error);
    };
  });
}

export async function saveHumAudioBlob(id: string, blob: Blob): Promise<void> {
  if (!id || !blob || blob.size === 0) return;
  try {
    const db = await openHumAudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put({ id, blob, savedAt: Date.now() });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Could not persist hum audio blob:', err);
  }
}

export async function getHumAudioBlob(id: string): Promise<Blob | null> {
  if (!id) return null;
  try {
    const db = await openHumAudioDb();
    return await new Promise<Blob | null>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(id);
      req.onsuccess = () => {
        const res = req.result as { id: string; blob?: Blob } | undefined;
        resolve(res?.blob || null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function deleteHumAudioBlob(id: string): Promise<void> {
  if (!id) return;
  try {
    const db = await openHumAudioDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
    });
  } catch {}
}
