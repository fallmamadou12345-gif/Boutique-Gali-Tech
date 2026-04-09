import React, { useState } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

export function AddLotModal({ onClose }: { onClose: () => void }) {
  const [nom, setNom] = useState('');
  const [souche, setSouche] = useState('cobb500');
  const [effectif, setEffectif] = useState(500);
  const [dateArrivee, setDateArrivee] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      await addDoc(collection(db, 'lots'), {
        nom,
        souche,
        effectifInitial: effectif,
        effectif: effectif,
        dateArrivee,
        userId: auth.currentUser.uid,
        createdAt: new Date().toISOString()
      });
      onClose();
    } catch (err) {
      console.error(err);
      handleFirestoreError(err, OperationType.CREATE, 'lots');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Ajouter un lot</h3>
          <button onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Nom du lot</label>
              <input type="text" value={nom} onChange={e => setNom(e.target.value)} required placeholder="Ex: Bande 1" />
            </div>
            <div className="form-group">
              <label>Souche</label>
              <select value={souche} onChange={e => setSouche(e.target.value)}>
                <optgroup label="Poulets de Chair (Croissance rapide)">
                  <option value="ross308">Ross 308</option>
                  <option value="cobb500">Cobb 500</option>
                  <option value="hubbard">Hubbard</option>
                </optgroup>
                <optgroup label="Poules Pondeuses (Haute performance)">
                  <option value="isa_brown">ISA Brown (Warren)</option>
                  <option value="lohmann">Lohmann Brown</option>
                  <option value="leghorn">Leghorn</option>
                  <option value="hy_line">Hy-Line</option>
                  <option value="dekalb">Dekalb</option>
                </optgroup>
                <optgroup label="Volailles Rustiques & Locales">
                  <option value="bleu_hollande">Bleu de Hollande</option>
                  <option value="cou_nu">Cou-Nu (Quelet)</option>
                  <option value="poulet_local">Poulet Local</option>
                  <option value="rainbow">Rainbow / Kuroiler</option>
                </optgroup>
                <optgroup label="Cailles (Coturniculture)">
                  <option value="caille_japonaise">Caille Japonaise</option>
                  <option value="caille_texas">Caille Texas</option>
                  <option value="caille_isabelle">Caille Isabelle</option>
                  <option value="caille_jumbo">Caille Jumbo</option>
                </optgroup>
                <optgroup label="Autres Volailles & Mixtes">
                  <option value="sussex">Sussex</option>
                  <option value="rhode_island">Rhode Island Red</option>
                  <option value="dinde">Dinde</option>
                  <option value="pintade">Pintade</option>
                  <option value="canard">Canard</option>
                  <option value="autre">Autre</option>
                </optgroup>
              </select>
            </div>
            <div className="form-group">
              <label>Effectif initial</label>
              <input type="number" value={effectif} onChange={e => setEffectif(Number(e.target.value))} required min="1" />
            </div>
            <div className="form-group">
              <label>Date d'arrivée</label>
              <input type="date" value={dateArrivee} onChange={e => setDateArrivee(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }} disabled={loading}>
              {loading ? 'Ajout...' : 'Ajouter le lot'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
