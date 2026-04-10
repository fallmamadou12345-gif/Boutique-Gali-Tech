import React, { useState } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

export function AddAlimentModal({ onClose }: { onClose: () => void }) {
  const [nom, setNom] = useState('');
  const [fournisseur, setFournisseur] = useState('');
  const [phase, setPhase] = useState('demarrage_chair');
  const [pb, setPb] = useState(20);
  const [em, setEm] = useState(3000);
  const [prix, setPrix] = useState(18000);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      await addDoc(collection(db, 'aliments'), {
        nom,
        fournisseur,
        phase,
        pb,
        em,
        prix,
        userId: auth.currentUser.uid,
        createdAt: new Date().toISOString()
      });
      onClose();
    } catch (err) {
      console.error(err);
      handleFirestoreError(err, OperationType.CREATE, 'aliments');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Ajouter un aliment</h3>
          <button onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Nom de l'aliment</label>
              <input type="text" value={nom} onChange={e => setNom(e.target.value)} required placeholder="Ex: Démarrage Miette" />
            </div>
            <div className="form-group">
              <label>Fournisseur</label>
              <input type="text" value={fournisseur} onChange={e => setFournisseur(e.target.value)} required placeholder="Ex: NMA Sanders" />
            </div>
            <div className="form-group">
              <label>Phase</label>
              <select value={phase} onChange={e => setPhase(e.target.value)}>
                <option value="demarrage_chair">Démarrage Chair</option>
                <option value="croissance_chair">Croissance Chair</option>
                <option value="finition_chair">Finition Chair</option>
                <option value="demarrage_pond">Démarrage Pondeuse</option>
                <option value="croissance_pond">Croissance Pondeuse</option>
                <option value="pre_ponte">Pré-Ponte</option>
                <option value="ponte">Ponte</option>
                <option value="autre">Autre</option>
              </select>
            </div>
            <div className="grid2">
              <div className="form-group">
                <label>Protéines Brutes (%)</label>
                <input type="number" value={pb} onChange={e => setPb(Number(e.target.value))} required step="0.1" />
              </div>
              <div className="form-group">
                <label>Énergie (kcal)</label>
                <input type="number" value={em} onChange={e => setEm(Number(e.target.value))} required />
              </div>
            </div>
            <div className="form-group">
              <label>Prix du sac (50kg) en XOF</label>
              <input type="number" value={prix} onChange={e => setPrix(Number(e.target.value))} required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }} disabled={loading}>
              {loading ? 'Ajout...' : 'Ajouter l\'aliment'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
