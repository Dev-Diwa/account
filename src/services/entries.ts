import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { DataEntry, EntryStatus, SanitizedEntryPayload } from '../types/entry';

const ENTRIES_COLLECTION = 'entries';

export const DEFAULT_QUERY_LIMIT = 200;

export function subscribeUserEntries(
  ownerId: string,
  onData: (entries: DataEntry[]) => void,
  onError?: (error: Error) => void,
  maxItems: number = DEFAULT_QUERY_LIMIT
): Unsubscribe {
  const q = query(
    collection(db, ENTRIES_COLLECTION),
    where('ownerId', '==', ownerId),
    limit(maxItems)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: DataEntry[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          fullName: typeof data.fullName === 'string' ? data.fullName : '',
          phone: typeof data.phone === 'string' ? data.phone : '',
          email: typeof data.email === 'string' ? data.email : '',
          category: data.category,
          status: data.status,
          amount: typeof data.amount === 'number' && Number.isFinite(data.amount) ? data.amount : 0,
          note: typeof data.note === 'string' ? data.note : '',
          ownerId: typeof data.ownerId === 'string' ? data.ownerId : ownerId,
          createdAt: data.createdAt ?? null,
          updatedAt: data.updatedAt ?? null,
        };
      });

      // Sort client-side by createdAt descending to avoid requiring a composite index
      items.sort((a, b) => {
        const aTime = a.createdAt ? a.createdAt.toMillis() : Number.MAX_SAFE_INTEGER;
        const bTime = b.createdAt ? b.createdAt.toMillis() : Number.MAX_SAFE_INTEGER;
        return bTime - aTime;
      });

      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, ENTRIES_COLLECTION);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function createEntry(
  ownerId: string,
  payload: SanitizedEntryPayload
): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, ENTRIES_COLLECTION), {
      fullName: payload.fullName,
      phone: payload.phone,
      email: payload.email,
      category: payload.category,
      status: payload.status,
      amount: payload.amount,
      note: payload.note,
      ownerId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, ENTRIES_COLLECTION);
  }
}

export async function updateEntry(
  entryId: string,
  payload: SanitizedEntryPayload
): Promise<void> {
  const path = `${ENTRIES_COLLECTION}/${entryId}`;
  try {
    await updateDoc(doc(db, ENTRIES_COLLECTION, entryId), {
      fullName: payload.fullName,
      phone: payload.phone,
      email: payload.email,
      category: payload.category,
      status: payload.status,
      amount: payload.amount,
      note: payload.note,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateEntryStatus(
  entryId: string,
  status: EntryStatus
): Promise<void> {
  const path = `${ENTRIES_COLLECTION}/${entryId}`;
  try {
    await updateDoc(doc(db, ENTRIES_COLLECTION, entryId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEntry(entryId: string): Promise<void> {
  const path = `${ENTRIES_COLLECTION}/${entryId}`;
  try {
    await deleteDoc(doc(db, ENTRIES_COLLECTION, entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
