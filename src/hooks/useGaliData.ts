import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where, doc, setDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { CATALOGUE_BASE } from '../data';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

export function useGaliData() {
  const [lots, setLots] = useState<any[]>([]);
  const [aliments, setAliments] = useState<any[]>([]);
  const [stocks, setStocks] = useState<any[]>([]);
  const [dotations, setDotations] = useState<any[]>([]);
  const [suivis, setSuivis] = useState<any[]>([]);
  const [commandes, setCommandes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubs: (() => void)[] = [];

    const unsubscribeAuth = auth.onAuthStateChanged(async (user) => {
      unsubs.forEach(unsub => unsub());
      unsubs = [];

      if (user) {
        const uid = user.uid;
        
        const qLots = query(collection(db, 'lots'), where('userId', '==', uid));
        unsubs.push(onSnapshot(qLots, (snap) => {
          setLots(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        }, (error) => handleFirestoreError(error, OperationType.LIST, 'lots')));

        const qAliments = query(collection(db, 'aliments'), where('userId', '==', uid));
        unsubs.push(onSnapshot(qAliments, async (snap) => {
          if (snap.empty) {
            // Seed initial catalogue
            const batch = writeBatch(db);
            const newAliments = CATALOGUE_BASE.map(a => ({ ...a, userId: uid }));
            newAliments.forEach(a => {
              const ref = doc(collection(db, 'aliments'));
              batch.set(ref, { ...a, id: ref.id });
              const stockRef = doc(collection(db, 'stocks'));
              batch.set(stockRef, { userId: uid, alimId: ref.id, sacs: Math.floor(Math.random()*30+5), seuil: 5 });
            });
            try {
              await batch.commit();
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, 'aliments/stocks batch');
            }
          } else {
            setAliments(snap.docs.map(d => ({ ...d.data(), id: d.id })));
          }
        }, (error) => handleFirestoreError(error, OperationType.LIST, 'aliments')));

        const qStocks = query(collection(db, 'stocks'), where('userId', '==', uid));
        unsubs.push(onSnapshot(qStocks, (snap) => {
          setStocks(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        }, (error) => handleFirestoreError(error, OperationType.LIST, 'stocks')));

        const qDotations = query(collection(db, 'dotations'), where('userId', '==', uid));
        unsubs.push(onSnapshot(qDotations, (snap) => {
          setDotations(snap.docs.map(d => ({ id: d.id, ...d.data() }) as any).sort((a: any, b: any) => (b.date || '').localeCompare(a.date || '')));
        }, (error) => handleFirestoreError(error, OperationType.LIST, 'dotations')));

        const qSuivis = query(collection(db, 'suivis'), where('userId', '==', uid));
        unsubs.push(onSnapshot(qSuivis, (snap) => {
          setSuivis(snap.docs.map(d => ({ id: d.id, ...d.data() }) as any).sort((a: any, b: any) => (b.date || '').localeCompare(a.date || '')));
        }, (error) => handleFirestoreError(error, OperationType.LIST, 'suivis')));

        const qCommandes = query(collection(db, 'commandes'), where('userId', '==', uid));
        unsubs.push(onSnapshot(qCommandes, (snap) => {
          setCommandes(snap.docs.map(d => ({ id: d.id, ...d.data() }) as any).sort((a: any, b: any) => (b.datePrevue || '').localeCompare(a.datePrevue || '')));
        }, (error) => handleFirestoreError(error, OperationType.LIST, 'commandes')));

        setLoading(false);
      } else {
        setLots([]);
        setAliments([]);
        setStocks([]);
        setDotations([]);
        setSuivis([]);
        setCommandes([]);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      unsubs.forEach(unsub => unsub());
    };
  }, []);

  return { lots, aliments, stocks, dotations, suivis, commandes, loading };
}
