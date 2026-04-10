import React, { useState, useEffect } from 'react';
import { collection, addDoc, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { BarChart, Bar, XAxis,YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const estPondeuse = (souche: string) => [
  'lohmann', 'lohmann_brown', 'isa_brown', 'leghorn', 'hy_line', 'dekalb'
].includes(souche);

export function Ventes({ lots, currentLot, suivis }: { lots: any[], currentLot: string, suivis: any[] }) {
  const [activeTab, setActiveTab] = useState<'comptant' | 'credit'>('comptant');

  // --- Champs vente comptant ---
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [ventesPoulets, setVentesPoulets] = useState('');
  const [prixVentePoulets, setPrixVentePoulets] = useState('');
  const [ventesPlateaux, setVentesPlateaux] = useState('');
  const [prixVentePlateau, setPrixVentePlateau] = useState('');
  const [revenus, setRevenus] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  // --- Champs vente à crédit ---
  const [creditDate, setCreditDate] = useState(new Date().toISOString().split('T')[0]);
  const [creditNom, setCreditNom] = useState('');
  const [creditTelephone, setCreditTelephone] = useState('');
  const [creditPoulets, setCreditPoulets] = useState('');
  const [creditPrixPoulet, setCreditPrixPoulet] = useState('');
  const [creditPlateaux, setCreditPlateaux] = useState('');
  const [creditPrixPlateau, setCreditPrixPlateau] = useState('');
  const [creditMontantDu, setCreditMontantDu] = useState('');
  const [creditMontantRecu, setCreditMontantRecu] = useState('');
  const [creditNote, setCreditNote] = useState('');
  const [creditEditingId, setCreditEditingId] = useState<string | null>(null);
  const [showCreditForm, setShowCreditForm] = useState(false);

  const [alertMessage, setAlertMessage] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteCredit, setConfirmDeleteCredit] = useState<string | null>(null);

  const lot = lots.find(l => l.id === currentLot);
  const lotSuivis = suivis.filter(s => s.lotId === currentLot).sort((a, b) => (a.date || '').localeCompare(b.date || ''));

  // Stocks
  const totalMortalite = lotSuivis.reduce((sum, s) => sum + (s.mortalite || 0), 0);
  const totalVentesPoulets = lotSuivis.reduce((sum, s) => sum + (s.ventesPoulets || 0), 0);
  const totalCreditPoulets = lotSuivis.filter(s => s.isCredit).reduce((sum, s) => sum + (s.ventesPoulets || 0), 0);
  const pouletsDisponibles = lot ? lot.effectif - totalMortalite - totalVentesPoulets : 0;

  const totalOeufsPondus = lotSuivis.reduce((sum, s) => sum + (s.oeufs || 0), 0);
  const totalVentesOeufs = lotSuivis.reduce((sum, s) => sum + (s.ventesOeufs || 0), 0);
  const oeufsDisponibles = totalOeufsPondus - totalVentesOeufs;

  // Créances
  const ventesCredit = lotSuivis.filter(s => s.isCredit);
  const totalDu = ventesCredit.reduce((sum, s) => sum + (s.creditMontantDu || 0), 0);
  const totalRecu = ventesCredit.reduce((sum, s) => sum + (s.creditMontantRecu || 0), 0);
  const totalRestant = totalDu - totalRecu;

  // Auto-calcul revenus comptant
  useEffect(() => {
    const revPoulets = (Number(ventesPoulets) || 0) * (Number(prixVentePoulets) || 0);
    const revOeufs = (Number(ventesPlateaux) || 0) * (Number(prixVentePlateau) || 0);
    const totalCalc = revPoulets + revOeufs;
    setRevenus(totalCalc > 0 ? String(totalCalc) : '');
  }, [ventesPoulets, prixVentePoulets, ventesPlateaux, prixVentePlateau]);

  // Auto-calcul montant dû crédit
  useEffect(() => {
    const revPoulets = (Number(creditPoulets) || 0) * (Number(creditPrixPoulet) || 0);
    const revOeufs = (Number(creditPlateaux) || 0) * (Number(creditPrixPlateau) || 0);
    const totalCalc = revPoulets + revOeufs;
    setCreditMontantDu(totalCalc > 0 ? String(totalCalc) : '');
  }, [creditPoulets, creditPrixPoulet, creditPlateaux, creditPrixPlateau]);

  if (!lot) {
    return (
      <div className="page active">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-10 text-center">
          <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">💰</span>
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-2">Aucune bande sélectionnée</h3>
          <p className="text-gray-600">Veuillez créer ou sélectionner une bande pour enregistrer des ventes.</p>
        </div>
      </div>
    );
  }

  const isPondeuse = estPondeuse(lot.souche);

  // ── VENTE COMPTANT ──
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentLot || !auth.currentUser) return;

    const oldEntry = editingId ? lotSuivis.find(s => s.id === editingId) : null;
    const oldVentesPoulets = oldEntry?.ventesPoulets || 0;
    const oldVentesOeufs = oldEntry?.ventesOeufs || 0;

    const newVentesPoulets = Number(ventesPoulets) || 0;
    const newVentesOeufs = (Number(ventesPlateaux) || 0) * 30;

    const finalPouletsDispo = pouletsDisponibles + oldVentesPoulets - newVentesPoulets;
    if (finalPouletsDispo < 0) {
      setAlertMessage(`Stock insuffisant. Vous dépassez de ${Math.abs(finalPouletsDispo)} sujets.`);
      return;
    }
    const finalOeufsDispo = oeufsDisponibles + oldVentesOeufs - newVentesOeufs;
    if (finalOeufsDispo < 0) {
      setAlertMessage(`Stock d'œufs insuffisant. Vous dépassez de ${Math.abs(finalOeufsDispo / 30)} plateaux.`);
      return;
    }

    const data = {
      userId: auth.currentUser.uid,
      lotId: currentLot,
      date,
      isCredit: false,
      ventesPoulets: newVentesPoulets,
      prixVentePoulets: Number(prixVentePoulets) || 0,
      ventesOeufs: newVentesOeufs,
      prixVenteOeufs: Number(prixVentePlateau) || 0,
      revenus: Number(revenus) || 0,
      timestamp: oldEntry ? oldEntry.timestamp : new Date().toISOString(),
      oeufs: oldEntry ? oldEntry.oeufs : 0,
      mortalite: oldEntry ? oldEntry.mortalite : 0,
      entreesAliment: oldEntry ? oldEntry.entreesAliment : 0,
      aliment: oldEntry ? oldEntry.aliment : 0,
      eau: oldEntry ? oldEntry.eau : 0,
      poids: oldEntry ? oldEntry.poids : 0,
      traitement: oldEntry ? oldEntry.traitement : '',
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, 'suivis', editingId), data);
      } else {
        await addDoc(collection(db, 'suivis'), data);
      }
    } catch (error) {
      handleFirestoreError(error, editingId ? OperationType.UPDATE : OperationType.CREATE, 'suivis');
    }
    cancelEdit();
  };

  const handleEdit = (suivi: any) => {
    setEditingId(suivi.id);
    setDate(suivi.date);
    setVentesPoulets(String(suivi.ventesPoulets || ''));
    setPrixVentePoulets(String(suivi.prixVentePoulets || ''));
    setVentesPlateaux(suivi.ventesOeufs ? String(suivi.ventesOeufs / 30) : '');
    setPrixVentePlateau(String(suivi.prixVenteOeufs || ''));
    setRevenus(String(suivi.revenus || ''));
    setActiveTab('comptant');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDate(new Date().toISOString().split('T')[0]);
    setVentesPoulets(''); setPrixVentePoulets('');
    setVentesPlateaux(''); setPrixVentePlateau('');
    setRevenus('');
  };

  // ── CONVERTIR UNE VENTE COMPTANT EN CRÉDIT ──
  const handleConvertToCredit = (suivi: any) => {
    // Pré-remplir le formulaire crédit avec les données de la vente comptant
    setCreditEditingId(suivi.id);
    setCreditDate(suivi.date);
    setCreditNom('');
    setCreditTelephone('');
    setCreditNote('');
    setCreditPoulets(String(suivi.ventesPoulets || ''));
    setCreditPrixPoulet(String(suivi.prixVentePoulets || ''));
    setCreditPlateaux(suivi.ventesOeufs ? String(suivi.ventesOeufs / 30) : '');
    setCreditPrixPlateau(String(suivi.prixVenteOeufs || ''));
    setCreditMontantDu(String(suivi.revenus || ''));
    setCreditMontantRecu('0');
    setShowCreditForm(true);
    setActiveTab('credit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ── VENTE À CRÉDIT ──
  const handleCreditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentLot || !auth.currentUser) return;
    if (!creditNom.trim()) {
      setAlertMessage('Veuillez saisir le nom de l\'emprunteur.');
      return;
    }

    const oldEntry = creditEditingId ? lotSuivis.find(s => s.id === creditEditingId) : null;
    const newVentesPoulets = Number(creditPoulets) || 0;
    const newVentesOeufs = (Number(creditPlateaux) || 0) * 30;
    const montantRecu = Number(creditMontantRecu) || 0;
    const montantDu = Number(creditMontantDu) || 0;

    const data = {
      userId: auth.currentUser.uid,
      lotId: currentLot,
      date: creditDate,
      isCredit: true,
      creditNom: creditNom.trim(),
      creditTelephone: creditTelephone.trim(),
      creditNote: creditNote.trim(),
      creditMontantDu: montantDu,
      creditMontantRecu: montantRecu,
      creditRestant: montantDu - montantRecu,
      creditStatut: montantRecu >= montantDu ? 'soldé' : montantRecu > 0 ? 'partiel' : 'impayé',
      ventesPoulets: newVentesPoulets,
      prixVentePoulets: Number(creditPrixPoulet) || 0,
      ventesOeufs: newVentesOeufs,
      prixVenteOeufs: Number(creditPrixPlateau) || 0,
      revenus: montantRecu,
      timestamp: oldEntry ? oldEntry.timestamp : new Date().toISOString(),
      oeufs: oldEntry ? oldEntry.oeufs : 0,
      mortalite: oldEntry ? oldEntry.mortalite : 0,
      entreesAliment: oldEntry ? oldEntry.entreesAliment : 0,
      aliment: oldEntry ? oldEntry.aliment : 0,
      eau: oldEntry ? oldEntry.eau : 0,
      poids: oldEntry ? oldEntry.poids : 0,
      traitement: oldEntry ? oldEntry.traitement : '',
    };

    try {
      if (creditEditingId) {
        await updateDoc(doc(db, 'suivis', creditEditingId), data);
      } else {
        await addDoc(collection(db, 'suivis'), data);
      }
    } catch (error) {
      handleFirestoreError(error, creditEditingId ? OperationType.UPDATE : OperationType.CREATE, 'suivis');
    }
    cancelCreditEdit();
  };

  const handleCreditEdit = (suivi: any) => {
    setCreditEditingId(suivi.id);
    setCreditDate(suivi.date);
    setCreditNom(suivi.creditNom || '');
    setCreditTelephone(suivi.creditTelephone || '');
    setCreditPoulets(String(suivi.ventesPoulets || ''));
    setCreditPrixPoulet(String(suivi.prixVentePoulets || ''));
    setCreditPlateaux(suivi.ventesOeufs ? String(suivi.ventesOeufs / 30) : '');
    setCreditPrixPlateau(String(suivi.prixVenteOeufs || ''));
    setCreditMontantDu(String(suivi.creditMontantDu || ''));
    setCreditMontantRecu(String(suivi.creditMontantRecu || ''));
    setCreditNote(suivi.creditNote || '');
    setShowCreditForm(true);
    setActiveTab('credit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelCreditEdit = () => {
    setCreditEditingId(null);
    setCreditDate(new Date().toISOString().split('T')[0]);
    setCreditNom(''); setCreditTelephone('');
    setCreditPoulets(''); setCreditPrixPoulet('');
    setCreditPlateaux(''); setCreditPrixPlateau('');
    setCreditMontantDu(''); setCreditMontantRecu('');
    setCreditNote('');
    setShowCreditForm(false);
  };

  // Chart
  const chartDataMap = new Map();
  lotSuivis.forEach(s => {
    if (!chartDataMap.has(s.date)) {
      chartDataMap.set(s.date, { date: s.date, comptant: 0, credit: 0 });
    }
    const entry = chartDataMap.get(s.date);
    if (s.isCredit) entry.credit += (s.creditMontantDu || 0);
    else entry.comptant += (s.revenus || 0);
  });
  const chartData = Array.from(chartDataMap.values()).sort((a, b) => a.date.localeCompare(b.date));

  const salesEntries = lotSuivis.filter(s => !s.isCredit && (s.ventesPoulets > 0 || s.ventesOeufs > 0)).slice().reverse();

  const statutBadge = (statut: string) => {
    if (statut === 'soldé') return 'bg-green-100 text-green-700 border border-green-200';
    if (statut === 'partiel') return 'bg-orange-100 text-orange-700 border border-orange-200';
    return 'bg-red-100 text-red-700 border border-red-200';
  };

  const statutLabel = (statut: string) => {
    if (statut === 'soldé') return '✅ Soldé';
    if (statut === 'partiel') return '⚠️ Partiel';
    return '🔴 Impayé';
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">

      {/* Modals alertes */}
      {alertMessage && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl max-w-md w-full mx-4">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Attention</h3>
            <p className="text-gray-700 mb-6">{alertMessage}</p>
            <button onClick={() => setAlertMessage('')} className="w-full py-2 bg-indigo-600 text-white rounded-lg font-medium">Compris</button>
          </div>
        </div>
      )}

      {confirmDeleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl max-w-md w-full mx-4">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Confirmation</h3>
            <p className="text-gray-700 mb-6">Supprimer cet enregistrement de vente ?</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDeleteId(null)} className="flex-1 py-2 bg-gray-200 text-gray-800 rounded-lg font-medium">Annuler</button>
              <button onClick={async () => {
                try {
                  await updateDoc(doc(db, 'suivis', confirmDeleteId!), {
                    ventesPoulets: 0, prixVentePoulets: 0,
                    ventesOeufs: 0, prixVenteOeufs: 0, revenus: 0
                  });
                } catch (error) {
                  handleFirestoreError(error, OperationType.UPDATE, `suivis/${confirmDeleteId}`);
                }
                setConfirmDeleteId(null);
              }} className="flex-1 py-2 bg-red-600 text-white rounded-lg font-medium">Supprimer</button>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteCredit && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl max-w-md w-full mx-4">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Supprimer cette créance ?</h3>
            <p className="text-gray-700 mb-6">Cette action est irréversible.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDeleteCredit(null)} className="flex-1 py-2 bg-gray-200 text-gray-800 rounded-lg font-medium">Annuler</button>
              <button onClick={async () => {
                try {
                  await deleteDoc(doc(db, 'suivis', confirmDeleteCredit!));
                } catch (error) {
                  handleFirestoreError(error, OperationType.DELETE, `suivis/${confirmDeleteCredit}`);
                }
                setConfirmDeleteCredit(null);
              }} className="flex-1 py-2 bg-red-600 text-white rounded-lg font-medium">Supprimer</button>
            </div>
          </div>
        </div>
      )}

      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des Ventes</h1>
          <p className="text-gray-500">Bande : {lot.nom}</p>
        </div>
        <div className="flex bg-gray-100 p-1 rounded-lg">
          <button
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'comptant' ? 'bg-white shadow text-indigo-600' : 'text-gray-600 hover:text-gray-900'}`}
            onClick={() => setActiveTab('comptant')}
          >
            💵 Ventes Comptant
          </button>
          <button
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-1 ${activeTab === 'credit' ? 'bg-white shadow text-orange-600' : 'text-gray-600 hover:text-gray-900'}`}
            onClick={() => setActiveTab('credit')}
          >
            📋 Ventes à Crédit
            {totalRestant > 0 && (
              <span className="ml-1 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">{ventesCredit.filter(s => s.creditStatut !== 'soldé').length}</span>
            )}
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="text-xs text-gray-500 mb-1">Revenus comptant</div>
          <div className="text-xl font-bold text-indigo-600">{lotSuivis.filter(s => !s.isCredit).reduce((sum, s) => sum + (s.revenus || 0), 0).toLocaleString()} F</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="text-xs text-gray-500 mb-1">Total créances</div>
          <div className="text-xl font-bold text-orange-600">{totalDu.toLocaleString()} F</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="text-xs text-gray-500 mb-1">Reçu sur crédit</div>
          <div className="text-xl font-bold text-green-600">{totalRecu.toLocaleString()} F</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="text-xs text-gray-500 mb-1">Reste à percevoir</div>
          <div className={`text-xl font-bold ${totalRestant > 0 ? 'text-red-600' : 'text-green-600'}`}>{totalRestant.toLocaleString()} F</div>
        </div>
      </div>

      {/* ── ONGLET COMPTANT ── */}
      {activeTab === 'comptant' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-4">{editingId ? 'Modifier la vente' : 'Nouvelle vente comptant'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {isPondeuse ? 'Réformes' : 'Poulets'} <span className="text-indigo-600 font-bold text-xs">(Dispo: {pouletsDisponibles})</span>
                    </label>
                    <input type="number" min="0" value={ventesPoulets} onChange={e => setVentesPoulets(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Ex: 50" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Prix/unité (F)</label>
                    <input type="number" min="0" value={prixVentePoulets} onChange={e => setPrixVentePoulets(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Ex: 2500" />
                  </div>
                </div>
                {isPondeuse && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Plateaux <span className="text-indigo-600 font-bold text-xs">(Dispo: {Math.floor(oeufsDisponibles / 30)} pl.)</span>
                      </label>
                      <input type="number" min="0" value={ventesPlateaux} onChange={e => setVentesPlateaux(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Ex: 30" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Prix/plateau (F)</label>
                      <input type="number" min="0" value={prixVentePlateau} onChange={e => setPrixVentePlateau(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Ex: 2000" />
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Revenus totaux (F)</label>
                  <input type="number" value={revenus} readOnly className="w-full p-2 border border-gray-300 rounded-lg bg-green-50 text-green-700 font-bold cursor-not-allowed" placeholder="Calcul automatique" />
                </div>
                <div className="flex gap-3">
                  {editingId && <button type="button" onClick={cancelEdit} className="flex-1 py-2 bg-gray-200 text-gray-800 rounded-lg font-medium">Annuler</button>}
                  <button type="submit" className="flex-1 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700">{editingId ? 'Mettre à jour' : 'Enregistrer'}</button>
                </div>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Évolution des Revenus</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis dataKey="date" tickFormatter={(v) => new Date(v).toLocaleDateString('fr-FR', {day:'2-digit', month:'2-digit'})} />
                    <YAxis />
                    <Tooltip labelFormatter={(v) => new Date(v).toLocaleDateString('fr-FR')} formatter={(val: any) => val.toLocaleString() + ' F'} />
                    <Legend />
                    <Bar dataKey="comptant" name="Comptant" fill="#4f46e5" radius={[4,4,0,0]} />
                    <Bar dataKey="credit" name="Crédit (montant dû)" fill="#f97316" radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-gray-50">
                <h2 className="text-lg font-bold text-gray-900">Historique des ventes comptant</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="p-3 font-medium">Date</th>
                      <th className="p-3 font-medium">Ventes</th>
                      <th className="p-3 font-medium">Revenus</th>
                      <th className="p-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {salesEntries.length === 0 ? (
                      <tr><td colSpan={4} className="p-6 text-center text-gray-500">Aucune vente comptant.</td></tr>
                    ) : (
                      salesEntries.map(s => (
                        <tr key={s.id} className="hover:bg-gray-50">
                          <td className="p-3">{new Date(s.date).toLocaleDateString('fr-FR')}</td>
                          <td className="p-3 text-sm">
                            {s.ventesPoulets > 0 && <div className="text-green-600">{s.ventesPoulets} {isPondeuse ? 'réformes' : 'poulets'} {s.prixVentePoulets ? `(${s.prixVentePoulets} F/u)` : ''}</div>}
                            {isPondeuse && s.ventesOeufs > 0 && <div className="text-amber-600">{s.ventesOeufs / 30} plateaux {s.prixVenteOeufs ? `(${s.prixVenteOeufs} F/pl)` : ''}</div>}
                          </td>
                          <td className="p-3 font-bold text-gray-900">{s.revenus ? s.revenus.toLocaleString() + ' F' : '-'}</td>
                          <td className="p-3 text-right space-x-1 whitespace-nowrap">
                            <button onClick={() => handleEdit(s)} className="text-blue-500 hover:text-blue-700 p-1" title="Modifier">✏️</button>
                            <button onClick={() => handleConvertToCredit(s)} className="text-orange-500 hover:text-orange-700 p-1 text-xs font-medium border border-orange-300 rounded px-2" title="Convertir en crédit">📋 Crédit</button>
                            <button onClick={() => setConfirmDeleteId(s.id)} className="text-red-500 hover:text-red-700 p-1" title="Supprimer">✕</button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── ONGLET CRÉDIT ── */}
      {activeTab === 'credit' && (
        <div className="space-y-6">

          {/* Bouton ajouter */}
          {!showCreditForm && (
            <button
              onClick={() => setShowCreditForm(true)}
              className="flex items-center gap-2 px-5 py-3 bg-orange-500 text-white rounded-xl font-medium hover:bg-orange-600 transition-colors shadow-sm"
            >
              <span className="text-lg">+</span> Nouvelle vente à crédit
            </button>
          )}

          {/* Formulaire crédit */}
          {showCreditForm && (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-orange-200">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span>📋</span> {creditEditingId ? 'Modifier la vente à crédit' : 'Nouvelle vente à crédit'}
              </h2>
              <form onSubmit={handleCreditSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                    <input type="date" value={creditDate} onChange={e => setCreditDate(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">👤 Nom de l'emprunteur <span className="text-red-500">*</span></label>
                    <input type="text" value={creditNom} onChange={e => setCreditNom(e.target.value)} className="w-full p-2 border border-orange-300 rounded-lg bg-orange-50" placeholder="Ex: Mamadou Diallo" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">📞 Téléphone (optionnel)</label>
                    <input type="tel" value={creditTelephone} onChange={e => setCreditTelephone(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Ex: 77 123 45 67" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">📝 Note (optionnel)</label>
                    <input type="text" value={creditNote} onChange={e => setCreditNote(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Ex: Voisin, Marché de Thiès..." />
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <h3 className="text-sm font-bold text-gray-700 mb-3">Produits cédés à crédit</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">{isPondeuse ? 'Réformes' : 'Poulets'}</label>
                      <input type="number" min="0" value={creditPoulets} onChange={e => setCreditPoulets(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Qté" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Prix/unité (F)</label>
                      <input type="number" min="0" value={creditPrixPoulet} onChange={e => setCreditPrixPoulet(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Prix" />
                    </div>
                    {isPondeuse && (
                      <>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Plateaux</label>
                          <input type="number" min="0" value={creditPlateaux} onChange={e => setCreditPlateaux(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Qté" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Prix/plateau (F)</label>
                          <input type="number" min="0" value={creditPrixPlateau} onChange={e => setCreditPrixPlateau(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Prix" />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <h3 className="text-sm font-bold text-gray-700 mb-3">Paiement</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Montant total dû (F)</label>
                      <input type="number" min="0" value={creditMontantDu} onChange={e => setCreditMontantDu(e.target.value)} className="w-full p-2 border border-red-300 rounded-lg bg-red-50 font-bold" placeholder="Calcul automatique" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Montant déjà reçu (F)</label>
                      <input type="number" min="0" value={creditMontantRecu} onChange={e => setCreditMontantRecu(e.target.value)} className="w-full p-2 border border-green-300 rounded-lg bg-green-50" placeholder="0 si rien reçu" />
                    </div>
                  </div>
                  {creditMontantDu && (
                    <div className="mt-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                      <span className="text-sm text-orange-700 font-medium">
                        Reste à percevoir : <strong>{(Number(creditMontantDu) - Number(creditMontantRecu || 0)).toLocaleString()} F</strong>
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <button type="button" onClick={cancelCreditEdit} className="flex-1 py-2 bg-gray-200 text-gray-800 rounded-lg font-medium">Annuler</button>
                  <button type="submit" className="flex-1 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600">{creditEditingId ? 'Mettre à jour' : 'Enregistrer la créance'}</button>
                </div>
              </form>
            </div>
          )}

          {/* Tableau des créances */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-orange-50 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">📋 Registre des créances</h2>
              <span className="text-sm text-orange-700 font-medium">Total restant : <strong>{totalRestant.toLocaleString()} F</strong></span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="p-3 font-medium">Date</th>
                    <th className="p-3 font-medium">👤 Emprunteur</th>
                    <th className="p-3 font-medium">Produits</th>
                    <th className="p-3 font-medium">Montant dû</th>
                    <th className="p-3 font-medium">Reçu</th>
                    <th className="p-3 font-medium">Restant</th>
                    <th className="p-3 font-medium">Statut</th>
                    <th className="p-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {ventesCredit.length === 0 ? (
                    <tr><td colSpan={8} className="p-6 text-center text-gray-500">Aucune vente à crédit enregistrée.</td></tr>
                  ) : (
                    ventesCredit.slice().reverse().map(s => (
                      <tr key={s.id} className="hover:bg-orange-50">
                        <td className="p-3 whitespace-nowrap">{new Date(s.date).toLocaleDateString('fr-FR')}</td>
                        <td className="p-3">
                          <div className="font-bold text-gray-900">{s.creditNom}</div>
                          {s.creditTelephone && <div className="text-xs text-gray-500">{s.creditTelephone}</div>}
                          {s.creditNote && <div className="text-xs text-indigo-500 italic">{s.creditNote}</div>}
                        </td>
                        <td className="p-3 text-sm">
                          {s.ventesPoulets > 0 && <div className="text-green-700">{s.ventesPoulets} {isPondeuse ? 'réformes' : 'poulets'}</div>}
                          {isPondeuse && s.ventesOeufs > 0 && <div className="text-amber-600">{s.ventesOeufs / 30} plateaux</div>}
                        </td>
                        <td className="p-3 font-bold text-red-600">{(s.creditMontantDu || 0).toLocaleString()} F</td>
                        <td className="p-3 font-bold text-green-600">{(s.creditMontantRecu || 0).toLocaleString()} F</td>
                        <td className="p-3 font-bold text-orange-600">{((s.creditMontantDu || 0) - (s.creditMontantRecu || 0)).toLocaleString()} F</td>
                        <td className="p-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${statutBadge(s.creditStatut || 'impayé')}`}>
                            {statutLabel(s.creditStatut || 'impayé')}
                          </span>
                        </td>
                        <td className="p-3 text-right space-x-2">
                          <button onClick={() => handleCreditEdit(s)} className="text-blue-500 hover:text-blue-700 p-1" title="Modifier / Enregistrer un paiement">✏️</button>
                          <button onClick={() => setConfirmDeleteCredit(s.id)} className="text-red-500 hover:text-red-700 p-1" title="Supprimer">✕</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
