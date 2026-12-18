// src/utils/reservationCounter.js
import { doc, runTransaction } from 'firebase/firestore';
import { db } from '../firebase';

const COUNTER_DOC_ID = 'sistema_contador_folio_cpt';
const BASE_NUMBER = 21118; // El primer folio generado será CPT21119

/**
 * Obtiene de forma atómica el siguiente número de confirmación consecutivo
 * empezando en CPT21119 (CPT21119, CPT21120, CPT21121, ...).
 */
export async function obtenerSiguienteFolioCPT() {
  try {
    const counterRef = doc(db, 'cupones', COUNTER_DOC_ID);
    const nextNumber = await runTransaction(db, async (transaction) => {
      const snap = await transaction.get(counterRef);
      let current = BASE_NUMBER;
      if (snap.exists()) {
        const saved = Number(snap.data()?.ultimoFolio);
        if (!Number.isNaN(saved) && saved >= BASE_NUMBER) {
          current = saved;
        }
      }
      const next = current + 1;
      transaction.set(
        counterRef,
        {
          ultimoFolio: next,
          prefijo: 'CPT',
          actualizadoEn: new Date().toISOString()
        },
        { merge: true }
      );
      return next;
    });

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('cabo_last_cpt_seq', String(nextNumber));
      } catch {}
    }

    return `CPT${nextNumber}`;
  } catch (err) {
    console.warn('Respaldo local de folio CPT:', err);
    let fallbackNum = BASE_NUMBER + 1;
    if (typeof window !== 'undefined') {
      try {
        const localSaved = Number(localStorage.getItem('cabo_last_cpt_seq'));
        if (!Number.isNaN(localSaved) && localSaved >= BASE_NUMBER) {
          fallbackNum = localSaved + 1;
        }
        localStorage.setItem('cabo_last_cpt_seq', String(fallbackNum));
      } catch {}
    }
    return `CPT${fallbackNum}`;
  }
}
