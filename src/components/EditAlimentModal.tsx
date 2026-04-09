import React, { useState } from 'react';
import { db, auth } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { toast } from 'sonner';

export function EditAlimentModal({ aliment, onClose }: { aliment: any, onClose: () => void }) {
  const [nom, setNom] = useState(aliment.nom || '');
  const [fournisseur, setFournisseur] = useState(aliment.fournisseur || '');
  const [phase, setPhase] = useState(aliment.phase || 'demarrage_chair');
  const [pb, setPb] = useState(aliment.pb || 20);
  const [em, setEm] = useState(aliment.em || 3000);
  const [prix, setPrix] = useState(aliment.prix || 18000);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      await updateDoc(doc(db, 'aliments', aliment.id), {
        nom,
        fournisseur,
        phase,
        pb,
        em,
        prix
      });
      onClose();
    } catch (err) {
      console.error(err);
      toast.error('Erreur lors de la modification de l\'aliment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Modifier l'aliment</h3>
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
              {loading ? 'Modification...' : 'Enregistrer les modifications'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
