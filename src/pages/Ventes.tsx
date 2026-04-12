import React, { useState, useEffect } from 'react';
import { collection, addDoc, doc, deleteDoc, updateDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';

const estPondeuse = (souche: string) => [
  'lohmann', 'lohmann_brown', 'isa_brown', 'leghorn', 'hy_line', 'dekalb'
].includes(souche);

export function Ventes({ lots, currentLot, suivis }: { lots: any[], currentLot: string, suivis: any[] }) {
  const [activeTab, setActiveTab] = useState<'comptant' | 'credit' | 'clients'>('comptant');

  // --- Vente comptant ---
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [ventesPoulets, setVentesPoulets] = useState('');
  const [prixVentePoulets, setPrixVentePoulets] = useState('');
  const [ventesPlateaux, setVentesPlateaux] = useState('');
  const [prixVentePlateau, setPrixVentePlateau] = useState('');
  const [revenus, setRevenus] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  // --- Vente à crédit ---
  const [creditDate, setCreditDate] = useState(new Date().toISOString().split('T')[0]);
  const [creditNom, setCreditNom] = useState('');
  const [creditTelephone, setCreditTelephone] = useState('');
  const [creditAdresse, setCreditAdresse] = useState('');
  const [creditPoulets, setCreditPoulets] = useState('');
  const [creditPrixPoulet, setCreditPrixPoulet] = useState('');
  const [creditPlateaux, setCreditPlateaux] = useState('');
  const [creditPrixPlateau, setCreditPrixPlateau] = useState('');
  const [creditMontantDu, setCreditMontantDu] = useState('');
  const [creditMontantRecu, setCreditMontantRecu] = useState('');
  const [creditNote, setCreditNote] = useState('');
  const [creditEditingId, setCreditEditingId] = useState<string | null>(null);
  const [showCreditForm, setShowCreditForm] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [searchClient, setSearchClient] = useState('');
  const [showClientDropdown, setShowClientDropdown] = useState(false);
  const [sauvegarderClient, setSauvegarderClient] = useState(false);

  // --- Carnet clients ---
  const [clients, setClients] = useState<any[]>([]);
  const [clientNom, setClientNom] = useState('');
  const [clientTel, setClientTel] = useState('');
  const [clientAdresse, setClientAdresse] = useState('');
  const [clientNote, setClientNote] = useState('');
  const [clientEditingId, setClientEditingId] = useState<string | null>(null);
  const [showClientForm, setShowClientForm] = useState(false);
  const [confirmDeleteClient, setConfirmDeleteClient] = useState<string | null>(null);

  const [alertMessage, setAlertMessage] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteCredit, setConfirmDeleteCredit] = useState<string | null>(null);

  const lot = lots.find(l => l.id === currentLot);
  const lotSuivis = suivis.filter(s => s.lotId === currentLot).sort((a, b) => (a.date || '').localeCompare(b.date || ''));

  // Stocks
  const totalMortalite = lotSuivis.reduce((sum, s) => sum + (s.mortalite || 0), 0);
  const totalVentesPoulets = lotSuivis.reduce((sum, s) => sum + (s.ventesPoulets || 0), 0);
  const pouletsDisponibles = lot ? lot.effectif - totalMortalite - totalVentesPoulets : 0;
  const totalOeufsPondus = lotSuivis.reduce((sum, s) => sum + (s.oeufs || 0), 0);
  const totalVentesOeufs = lotSuivis.reduce((sum, s) => sum + (s.ventesOeufs || 0), 0);
  const oeufsDisponibles = totalOeufsPondus - totalVentesOeufs;

  // Créances
  const ventesCredit = lotSuivis.filter(s => s.isCredit);
  const totalDu = ventesCredit.reduce((sum, s) => sum + (s.creditMontantDu || 0), 0);
  const totalRecu = ventesCredit.reduce((sum, s) => sum + (s.creditMontantRecu || 0), 0);
  const totalRestant = totalDu - totalRecu;

  // Charger clients depuis Firestore
  useEffect(() => {
    if (!auth.currentUser) return;
    const q = collection(db, 'clients');
    const unsub = onSnapshot(q, snap => {
      const all = snap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter((c: any) => c.userId === auth.currentUser?.uid)
        .sort((a: any, b: any) => (a.nom || '').localeCompare(b.nom || ''));
      setClients(all);
    });
    return unsub;
  }, []);

  // Auto-calcul revenus comptant
  useEffect(() => {
    const r = (Number(ventesPoulets) || 0) * (Number(prixVentePoulets) || 0) + (Number(ventesPlateaux) || 0) * (Number(prixVentePlateau) || 0);
    setRevenus(r > 0 ? String(r) : '');
  }, [ventesPoulets, prixVentePoulets, ventesPlateaux, prixVentePlateau]);

  // Auto-calcul montant dû crédit
  useEffect(() => {
    const r = (Number(creditPoulets) || 0) * (Number(creditPrixPoulet) || 0) + (Number(creditPlateaux) || 0) * (Number(creditPrixPlateau) || 0);
    setCreditMontantDu(r > 0 ? String(r) : '');
  }, [creditPoulets, creditPrixPoulet, creditPlateaux, creditPrixPlateau]);

  if (!lot) {
    return (
      <div className="page active">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-10 text-center">
          <span className="text-4xl">💰</span>
          <h3 className="text-lg font-bold text-gray-800 mt-4 mb-2">Aucune bande sélectionnée</h3>
          <p className="text-gray-600">Veuillez créer ou sélectionner une bande pour enregistrer des ventes.</p>
        </div>
      </div>
    );
  }

  const isPondeuse = estPondeuse(lot.souche);

  // Sélectionner un client depuis le carnet
  const selectClient = (client: any) => {
    setCreditNom(client.nom);
    setCreditTelephone(client.telephone || '');
    setCreditAdresse(client.adresse || '');
    setCreditNote(client.note || '');
    setSelectedClientId(client.id);
    setSearchClient(client.nom);
    setShowClientDropdown(false);
  };

  const clientsFiltres = clients.filter(c =>
    !searchClient || c.nom?.toLowerCase().includes(searchClient.toLowerCase()) || c.telephone?.includes(searchClient)
  );

  // ── VENTE COMPTANT ──
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentLot || !auth.currentUser) return;
    const oldEntry = editingId ? lotSuivis.find(s => s.id === editingId) : null;
    const newVP = Number(ventesPoulets) || 0;
    const newVO = (Number(ventesPlateaux) || 0) * 30;
    if (pouletsDisponibles + (oldEntry?.ventesPoulets || 0) - newVP < 0) { setAlertMessage('Stock insuffisant.'); return; }
    if (oeufsDisponibles + (oldEntry?.ventesOeufs || 0) - newVO < 0) { setAlertMessage('Stock d\'œufs insuffisant.'); return; }
    const data = {
      userId: auth.currentUser.uid, lotId: currentLot, date, isCredit: false,
      ventesPoulets: newVP, prixVentePoulets: Number(prixVentePoulets) || 0,
      ventesOeufs: newVO, prixVenteOeufs: Number(prixVentePlateau) || 0,
      revenus: Number(revenus) || 0,
      timestamp: oldEntry ? oldEntry.timestamp : new Date().toISOString(),
      oeufs: oldEntry?.oeufs || 0, mortalite: oldEntry?.mortalite || 0,
      entreesAliment: oldEntry?.entreesAliment || 0, aliment: oldEntry?.aliment || 0,
      eau: oldEntry?.eau || 0, poids: oldEntry?.poids || 0, traitement: oldEntry?.traitement || '',
    };
    try {
      editingId ? await updateDoc(doc(db, 'suivis', editingId), data) : await addDoc(collection(db, 'suivis'), data);
      toast.success('Vente enregistrée ✅');
    } catch (err) { handleFirestoreError(err, editingId ? OperationType.UPDATE : OperationType.CREATE, 'suivis'); }
    cancelEdit();
  };

  const handleEdit = (s: any) => {
    setEditingId(s.id); setDate(s.date);
    setVentesPoulets(String(s.ventesPoulets || '')); setPrixVentePoulets(String(s.prixVentePoulets || ''));
    setVentesPlateaux(s.ventesOeufs ? String(s.ventesOeufs / 30) : ''); setPrixVentePlateau(String(s.prixVenteOeufs || ''));
    setRevenus(String(s.revenus || '')); setActiveTab('comptant');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null); setDate(new Date().toISOString().split('T')[0]);
    setVentesPoulets(''); setPrixVentePoulets(''); setVentesPlateaux(''); setPrixVentePlateau(''); setRevenus('');
  };

  const handleConvertToCredit = (s: any) => {
    setCreditEditingId(s.id); setCreditDate(s.date); setCreditNom(''); setCreditTelephone('');
    setCreditAdresse(''); setCreditNote(''); setSearchClient(''); setSelectedClientId('');
    setCreditPoulets(String(s.ventesPoulets || '')); setCreditPrixPoulet(String(s.prixVentePoulets || ''));
    setCreditPlateaux(s.ventesOeufs ? String(s.ventesOeufs / 30) : ''); setCreditPrixPlateau(String(s.prixVenteOeufs || ''));
    setCreditMontantDu(String(s.revenus || '')); setCreditMontantRecu('0');
    setShowCreditForm(true); setActiveTab('credit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ── VENTE À CRÉDIT ──
  const handleCreditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentLot || !auth.currentUser) return;
    if (!creditNom.trim()) { setAlertMessage('Veuillez saisir le nom de l\'emprunteur.'); return; }
    const oldEntry = creditEditingId ? lotSuivis.find(s => s.id === creditEditingId) : null;
    const montantDu = Number(creditMontantDu) || 0;
    const montantRecu = Number(creditMontantRecu) || 0;
    const data = {
      userId: auth.currentUser.uid, lotId: currentLot, date: creditDate, isCredit: true,
      creditNom: creditNom.trim(), creditTelephone: creditTelephone.trim(),
      creditAdresse: creditAdresse.trim(), creditNote: creditNote.trim(),
      creditMontantDu: montantDu, creditMontantRecu: montantRecu,
      creditRestant: montantDu - montantRecu,
      creditStatut: montantRecu >= montantDu ? 'soldé' : montantRecu > 0 ? 'partiel' : 'impayé',
      ventesPoulets: Number(creditPoulets) || 0, prixVentePoulets: Number(creditPrixPoulet) || 0,
      ventesOeufs: (Number(creditPlateaux) || 0) * 30, prixVenteOeufs: Number(creditPrixPlateau) || 0,
      revenus: montantRecu, timestamp: oldEntry ? oldEntry.timestamp : new Date().toISOString(),
      oeufs: oldEntry?.oeufs || 0, mortalite: oldEntry?.mortalite || 0,
      entreesAliment: oldEntry?.entreesAliment || 0, aliment: oldEntry?.aliment || 0,
      eau: oldEntry?.eau || 0, poids: oldEntry?.poids || 0, traitement: oldEntry?.traitement || '',
    };
    try {
      creditEditingId ? await updateDoc(doc(db, 'suivis', creditEditingId), data) : await addDoc(collection(db, 'suivis'), data);
      // ✅ Sauvegarder le client dans le carnet si coché
      if (sauvegarderClient && !selectedClientId) {
        await addDoc(collection(db, 'clients'), {
          userId: auth.currentUser.uid, nom: creditNom.trim(),
          telephone: creditTelephone.trim(), adresse: creditAdresse.trim(),
          note: creditNote.trim(), dateAjout: new Date().toISOString(),
        });
        toast.success('Client ajouté au carnet 📒');
      }
      toast.success('Créance enregistrée ✅');
    } catch (err) { handleFirestoreError(err, creditEditingId ? OperationType.UPDATE : OperationType.CREATE, 'suivis'); }
    cancelCreditEdit();
  };

  const handleCreditEdit = (s: any) => {
    setCreditEditingId(s.id); setCreditDate(s.date); setCreditNom(s.creditNom || '');
    setCreditTelephone(s.creditTelephone || ''); setCreditAdresse(s.creditAdresse || '');
    setSearchClient(s.creditNom || ''); setSelectedClientId('');
    setCreditPoulets(String(s.ventesPoulets || '')); setCreditPrixPoulet(String(s.prixVentePoulets || ''));
    setCreditPlateaux(s.ventesOeufs ? String(s.ventesOeufs / 30) : ''); setCreditPrixPlateau(String(s.prixVenteOeufs || ''));
    setCreditMontantDu(String(s.creditMontantDu || '')); setCreditMontantRecu(String(s.creditMontantRecu || ''));
    setCreditNote(s.creditNote || ''); setShowCreditForm(true); setActiveTab('credit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelCreditEdit = () => {
    setCreditEditingId(null); setCreditDate(new Date().toISOString().split('T')[0]);
    setCreditNom(''); setCreditTelephone(''); setCreditAdresse(''); setCreditNote('');
    setCreditPoulets(''); setCreditPrixPoulet(''); setCreditPlateaux(''); setCreditPrixPlateau('');
    setCreditMontantDu(''); setCreditMontantRecu(''); setSearchClient(''); setSelectedClientId('');
    setSauvegarderClient(false); setShowCreditForm(false);
  };

  // ── CARNET CLIENTS ──
  const handleClientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    const data = {
      userId: auth.currentUser.uid, nom: clientNom.trim(),
      telephone: clientTel.trim(), adresse: clientAdresse.trim(),
      note: clientNote.trim(), dateAjout: new Date().toISOString(),
    };
    try {
      if (clientEditingId) {
        await updateDoc(doc(db, 'clients', clientEditingId), data);
        toast.success('Client mis à jour ✅');
      } else {
        await addDoc(collection(db, 'clients'), data);
        toast.success('Client ajouté au carnet 📒');
      }
      cancelClientEdit();
    } catch (err) { handleFirestoreError(err, clientEditingId ? OperationType.UPDATE : OperationType.CREATE, 'clients'); }
  };

  const handleClientEdit = (c: any) => {
    setClientEditingId(c.id); setClientNom(c.nom || ''); setClientTel(c.telephone || '');
    setClientAdresse(c.adresse || ''); setClientNote(c.note || '');
    setShowClientForm(true); window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelClientEdit = () => {
    setClientEditingId(null); setClientNom(''); setClientTel('');
    setClientAdresse(''); setClientNote(''); setShowClientForm(false);
  };

  // Chart
  const chartDataMap = new Map();
  lotSuivis.forEach(s => {
    if (!chartDataMap.has(s.date)) chartDataMap.set(s.date, { date: s.date, comptant: 0, credit: 0 });
    const e = chartDataMap.get(s.date);
    if (s.isCredit) e.credit += (s.creditMontantDu || 0);
    else e.comptant += (s.revenus || 0);
  });
  const chartData = Array.from(chartDataMap.values()).sort((a, b) => a.date.localeCompare(b.date));
  const salesEntries = lotSuivis.filter(s => !s.isCredit && (s.ventesPoulets > 0 || s.ventesOeufs > 0)).slice().reverse();

  const statutBadge = (s: string) => s === 'soldé' ? 'bg-green-100 text-green-700' : s === 'partiel' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700';
  const statutLabel = (s: string) => s === 'soldé' ? '✅ Soldé' : s === 'partiel' ? '⚠️ Partiel' : '🔴 Impayé';

  return (
    <div className="p-6 max-w-6xl mx-auto">

      {/* Modals */}
      {alertMessage && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-2">Attention</h3>
            <p className="text-gray-700 mb-6">{alertMessage}</p>
            <button onClick={() => setAlertMessage('')} className="w-full py-2 bg-indigo-600 text-white rounded-lg">Compris</button>
          </div>
        </div>
      )}
      {confirmDeleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-2">Supprimer cette vente ?</h3>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setConfirmDeleteId(null)} className="flex-1 py-2 bg-gray-200 rounded-lg">Annuler</button>
              <button onClick={async () => {
                try { await updateDoc(doc(db, 'suivis', confirmDeleteId!), { ventesPoulets: 0, prixVentePoulets: 0, ventesOeufs: 0, prixVenteOeufs: 0, revenus: 0 }); }
                catch (err) { handleFirestoreError(err, OperationType.UPDATE, `suivis/${confirmDeleteId}`); }
                setConfirmDeleteId(null);
              }} className="flex-1 py-2 bg-red-600 text-white rounded-lg">Supprimer</button>
            </div>
          </div>
        </div>
      )}
      {confirmDeleteCredit && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-2">Supprimer cette créance ?</h3>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setConfirmDeleteCredit(null)} className="flex-1 py-2 bg-gray-200 rounded-lg">Annuler</button>
              <button onClick={async () => {
                try { await deleteDoc(doc(db, 'suivis', confirmDeleteCredit!)); }
                catch (err) { handleFirestoreError(err, OperationType.DELETE, `suivis/${confirmDeleteCredit}`); }
                setConfirmDeleteCredit(null);
              }} className="flex-1 py-2 bg-red-600 text-white rounded-lg">Supprimer</button>
            </div>
          </div>
        </div>
      )}
      {confirmDeleteClient && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-2">Supprimer ce client ?</h3>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setConfirmDeleteClient(null)} className="flex-1 py-2 bg-gray-200 rounded-lg">Annuler</button>
              <button onClick={async () => {
                try { await deleteDoc(doc(db, 'clients', confirmDeleteClient!)); toast.success('Client supprimé'); }
                catch (err) { handleFirestoreError(err, OperationType.DELETE, `clients/${confirmDeleteClient}`); }
                setConfirmDeleteClient(null);
              }} className="flex-1 py-2 bg-red-600 text-white rounded-lg">Supprimer</button>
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
        <div className="flex bg-gray-100 p-1 rounded-lg gap-1">
          <button className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'comptant' ? 'bg-white shadow text-indigo-600' : 'text-gray-600'}`} onClick={() => setActiveTab('comptant')}>
            💵 Ventes Comptant
          </button>
          <button className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-1 ${activeTab === 'credit' ? 'bg-white shadow text-orange-600' : 'text-gray-600'}`} onClick={() => setActiveTab('credit')}>
            📋 Ventes à Crédit
            {totalRestant > 0 && <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">{ventesCredit.filter(s => s.creditStatut !== 'soldé').length}</span>}
          </button>
          <button className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-1 ${activeTab === 'clients' ? 'bg-white shadow text-blue-600' : 'text-gray-600'}`} onClick={() => setActiveTab('clients')}>
            👥 Clients
            <span className="bg-blue-500 text-white text-xs rounded-full px-1.5 py-0.5">{clients.length}</span>
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="text-xs text-gray-500 mb-1">Revenus comptant</div>
          <div className="text-xl font-bold text-indigo-600">{lotSuivis.filter(s => !s.isCredit).reduce((s, v) => s + (v.revenus || 0), 0).toLocaleString()} F</div>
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

      {/* ── COMPTANT ── */}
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">{isPondeuse ? 'Réformes' : 'Poulets'} <span className="text-indigo-600 text-xs">(Dispo: {pouletsDisponibles})</span></label>
                    <input type="number" min="0" value={ventesPoulets} onChange={e => setVentesPoulets(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Qté" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Prix/unité (F)</label>
                    <input type="number" min="0" value={prixVentePoulets} onChange={e => setPrixVentePoulets(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Ex: 2500" />
                  </div>
                </div>
                {isPondeuse && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Plateaux <span className="text-indigo-600 text-xs">(Dispo: {Math.floor(oeufsDisponibles / 30)} pl.)</span></label>
                      <input type="number" min="0" value={ventesPlateaux} onChange={e => setVentesPlateaux(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Qté" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Prix/plateau (F)</label>
                      <input type="number" min="0" value={prixVentePlateau} onChange={e => setPrixVentePlateau(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Ex: 2000" />
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Revenus totaux (F)</label>
                  <input type="number" value={revenus} readOnly className="w-full p-2 border border-gray-300 rounded-lg bg-green-50 text-green-700 font-bold cursor-not-allowed" />
                </div>
                <div className="flex gap-3">
                  {editingId && <button type="button" onClick={cancelEdit} className="flex-1 py-2 bg-gray-200 rounded-lg">Annuler</button>}
                  <button type="submit" className="flex-1 py-2 bg-indigo-600 text-white rounded-lg font-medium">{editingId ? 'Mettre à jour' : 'Enregistrer'}</button>
                </div>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold mb-4">Évolution des Revenus</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis dataKey="date" tickFormatter={v => new Date(v).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })} />
                    <YAxis />
                    <Tooltip labelFormatter={v => new Date(v).toLocaleDateString('fr-FR')} formatter={(val: any) => val.toLocaleString() + ' F'} />
                    <Legend />
                    <Bar dataKey="comptant" name="Comptant" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="credit" name="Crédit" fill="#f97316" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-gray-50">
                <h2 className="text-lg font-bold">Historique des ventes comptant</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="p-3">Date</th><th className="p-3">Ventes</th><th className="p-3">Revenus</th><th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {salesEntries.length === 0 ? (
                      <tr><td colSpan={4} className="p-6 text-center text-gray-500">Aucune vente comptant.</td></tr>
                    ) : salesEntries.map(s => (
                      <tr key={s.id} className="hover:bg-gray-50">
                        <td className="p-3">{new Date(s.date).toLocaleDateString('fr-FR')}</td>
                        <td className="p-3 text-sm">
                          {s.ventesPoulets > 0 && <div className="text-green-600">{s.ventesPoulets} {isPondeuse ? 'réformes' : 'poulets'} {s.prixVentePoulets ? `(${s.prixVentePoulets} F/u)` : ''}</div>}
                          {isPondeuse && s.ventesOeufs > 0 && <div className="text-amber-600">{s.ventesOeufs / 30} plateaux {s.prixVenteOeufs ? `(${s.prixVenteOeufs} F/pl)` : ''}</div>}
                        </td>
                        <td className="p-3 font-bold">{s.revenus ? s.revenus.toLocaleString() + ' F' : '-'}</td>
                        <td className="p-3 text-right space-x-1 whitespace-nowrap">
                          <button onClick={() => handleEdit(s)} className="text-blue-500 p-1">✏️</button>
                          <button onClick={() => handleConvertToCredit(s)} className="text-orange-500 text-xs border border-orange-300 rounded px-2 py-1">📋 Crédit</button>
                          <button onClick={() => setConfirmDeleteId(s.id)} className="text-red-500 p-1">✕</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── CRÉDIT ── */}
      {activeTab === 'credit' && (
        <div className="space-y-6">
          {!showCreditForm && (
            <button onClick={() => setShowCreditForm(true)} className="flex items-center gap-2 px-5 py-3 bg-orange-500 text-white rounded-xl font-medium hover:bg-orange-600 shadow-sm">
              + Nouvelle vente à crédit
            </button>
          )}
          {showCreditForm && (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-orange-200">
              <h2 className="text-lg font-bold mb-4">📋 {creditEditingId ? 'Modifier' : 'Nouvelle vente à crédit'}</h2>
              <form onSubmit={handleCreditSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                    <input type="date" value={creditDate} onChange={e => setCreditDate(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" required />
                  </div>

                  {/* ✅ Sélecteur client avec recherche */}
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      👤 Client <span className="text-red-500">*</span>
                      {clients.length > 0 && <span className="text-xs text-blue-500 ml-2">({clients.length} dans le carnet)</span>}
                    </label>
                    <input
                      type="text"
                      value={searchClient}
                      onChange={e => { setSearchClient(e.target.value); setCreditNom(e.target.value); setSelectedClientId(''); setShowClientDropdown(true); }}
                      onFocus={() => setShowClientDropdown(true)}
                      className="w-full p-2 border border-orange-300 rounded-lg bg-orange-50"
                      placeholder="Tapez ou sélectionnez un client..."
                      required
                    />
                    {showClientDropdown && clientsFiltres.length > 0 && (
                      <div className="absolute z-20 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
                        {clientsFiltres.map(c => (
                          <div key={c.id} onClick={() => selectClient(c)}
                            className="p-3 hover:bg-blue-50 cursor-pointer border-b border-gray-50 last:border-0">
                            <div className="font-bold text-gray-900 text-sm">{c.nom}</div>
                            <div className="text-xs text-gray-500">{c.telephone} {c.adresse && `• ${c.adresse}`}</div>
                          </div>
                        ))}
                      </div>
                    )}
                    {showClientDropdown && <div className="fixed inset-0 z-10" onClick={() => setShowClientDropdown(false)} />}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">📞 Téléphone</label>
                    <input type="tel" value={creditTelephone} onChange={e => setCreditTelephone(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="77 123 45 67" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">🏠 Adresse</label>
                    <input type="text" value={creditAdresse} onChange={e => setCreditAdresse(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Quartier, ville..." />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">📝 Note</label>
                    <input type="text" value={creditNote} onChange={e => setCreditNote(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Voisin, marché, autre..." />
                  </div>
                </div>

                {/* ✅ Option sauvegarder dans carnet */}
                {!selectedClientId && creditNom && (
                  <label className="flex items-center gap-2 text-sm text-blue-700 bg-blue-50 p-3 rounded-lg cursor-pointer">
                    <input type="checkbox" checked={sauvegarderClient} onChange={e => setSauvegarderClient(e.target.checked)} className="rounded" />
                    📒 Sauvegarder <strong>{creditNom}</strong> dans le carnet clients
                  </label>
                )}

                <div className="border-t pt-4">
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
                    {isPondeuse && <>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Plateaux</label>
                        <input type="number" min="0" value={creditPlateaux} onChange={e => setCreditPlateaux(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Qté" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Prix/plateau (F)</label>
                        <input type="number" min="0" value={creditPrixPlateau} onChange={e => setCreditPrixPlateau(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Prix" />
                      </div>
                    </>}
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="text-sm font-bold text-gray-700 mb-3">Paiement</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Montant total dû (F)</label>
                      <input type="number" min="0" value={creditMontantDu} onChange={e => setCreditMontantDu(e.target.value)} className="w-full p-2 border border-red-300 rounded-lg bg-red-50 font-bold" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Montant déjà reçu (F)</label>
                      <input type="number" min="0" value={creditMontantRecu} onChange={e => setCreditMontantRecu(e.target.value)} className="w-full p-2 border border-green-300 rounded-lg bg-green-50" placeholder="0 si rien reçu" />
                    </div>
                  </div>
                  {creditMontantDu && (
                    <div className="mt-3 p-3 bg-orange-50 border border-orange-200 rounded-lg text-sm text-orange-700 font-medium">
                      Reste à percevoir : <strong>{(Number(creditMontantDu) - Number(creditMontantRecu || 0)).toLocaleString()} F</strong>
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <button type="button" onClick={cancelCreditEdit} className="flex-1 py-2 bg-gray-200 rounded-lg">Annuler</button>
                  <button type="submit" className="flex-1 py-2 bg-orange-500 text-white rounded-lg font-medium">{creditEditingId ? 'Mettre à jour' : 'Enregistrer la créance'}</button>
                </div>
              </form>
            </div>
          )}

          {/* Registre créances */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b bg-orange-50 flex justify-between items-center">
              <h2 className="text-lg font-bold">📋 Registre des créances</h2>
              <span className="text-sm text-orange-700 font-medium">Total restant : <strong>{totalRestant.toLocaleString()} F</strong></span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="p-3">Date</th><th className="p-3">👤 Client</th><th className="p-3">Produits</th>
                    <th className="p-3">Dû</th><th className="p-3">Reçu</th><th className="p-3">Restant</th>
                    <th className="p-3">Statut</th><th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {ventesCredit.length === 0 ? (
                    <tr><td colSpan={8} className="p-6 text-center text-gray-500">Aucune vente à crédit.</td></tr>
                  ) : ventesCredit.slice().reverse().map(s => (
                    <tr key={s.id} className="hover:bg-orange-50">
                      <td className="p-3 whitespace-nowrap">{new Date(s.date).toLocaleDateString('fr-FR')}</td>
                      <td className="p-3">
                        <div className="font-bold">{s.creditNom}</div>
                        {s.creditTelephone && <div className="text-xs text-gray-500">{s.creditTelephone}</div>}
                        {s.creditAdresse && <div className="text-xs text-gray-400">{s.creditAdresse}</div>}
                        {s.creditNote && <div className="text-xs text-indigo-500 italic">{s.creditNote}</div>}
                      </td>
                      <td className="p-3 text-sm">
                        {s.ventesPoulets > 0 && <div className="text-green-700">{s.ventesPoulets} {isPondeuse ? 'réformes' : 'poulets'}</div>}
                        {isPondeuse && s.ventesOeufs > 0 && <div className="text-amber-600">{s.ventesOeufs / 30} plateaux</div>}
                      </td>
                      <td className="p-3 font-bold text-red-600">{(s.creditMontantDu || 0).toLocaleString()} F</td>
                      <td className="p-3 font-bold text-green-600">{(s.creditMontantRecu || 0).toLocaleString()} F</td>
                      <td className="p-3 font-bold text-orange-600">{((s.creditMontantDu || 0) - (s.creditMontantRecu || 0)).toLocaleString()} F</td>
                      <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statutBadge(s.creditStatut || 'impayé')}`}>{statutLabel(s.creditStatut || 'impayé')}</span></td>
                      <td className="p-3 text-right space-x-2">
                        <button onClick={() => handleCreditEdit(s)} className="text-blue-500 p-1">✏️</button>
                        <button onClick={() => setConfirmDeleteCredit(s.id)} className="text-red-500 p-1">✕</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── CARNET CLIENTS ── */}
      {activeTab === 'clients' && (
        <div className="space-y-6">
          {!showClientForm ? (
            <button onClick={() => setShowClientForm(true)} className="flex items-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 shadow-sm">
              + Ajouter un client
            </button>
          ) : (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-blue-200">
              <h2 className="text-lg font-bold mb-4 text-blue-900">👤 {clientEditingId ? 'Modifier le client' : 'Nouveau client'}</h2>
              <form onSubmit={handleClientSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet *</label>
                    <input required value={clientNom} onChange={e => setClientNom(e.target.value)} placeholder="Ex: Mamadou Diallo" className="w-full p-2 border border-blue-300 rounded-lg bg-blue-50" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">📞 Téléphone</label>
                    <input value={clientTel} onChange={e => setClientTel(e.target.value)} placeholder="77 123 45 67" className="w-full p-2 border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">🏠 Adresse</label>
                    <input value={clientAdresse} onChange={e => setClientAdresse(e.target.value)} placeholder="Quartier, ville, région..." className="w-full p-2 border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">📝 Notes</label>
                    <input value={clientNote} onChange={e => setClientNote(e.target.value)} placeholder="Client fidèle, grossiste..." className="w-full p-2 border border-gray-300 rounded-lg" />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={cancelClientEdit} className="flex-1 py-2 bg-gray-200 rounded-lg">Annuler</button>
                  <button type="submit" className="flex-1 py-2 bg-blue-600 text-white rounded-lg font-medium">{clientEditingId ? '✅ Mettre à jour' : '✅ Ajouter'}</button>
                </div>
              </form>
            </div>
          )}

          {/* Liste clients */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b bg-blue-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-blue-900">📒 Carnet Clients ({clients.length})</h2>
            </div>
            {clients.length === 0 ? (
              <div className="p-10 text-center text-gray-400">
                <div className="text-4xl mb-3">👥</div>
                <p>Aucun client enregistré.</p>
                <p className="text-sm mt-1">Ajoutez des clients ou cochez "Sauvegarder dans le carnet" lors d'une vente à crédit.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
                {clients.map(c => {
                  const nbCreances = ventesCredit.filter(v => v.creditNom === c.nom).length;
                  const totalDuClient = ventesCredit.filter(v => v.creditNom === c.nom).reduce((s, v) => s + ((v.creditMontantDu || 0) - (v.creditMontantRecu || 0)), 0);
                  return (
                    <div key={c.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:border-blue-300 transition-colors">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <div className="font-bold text-gray-900">{c.nom}</div>
                          {c.telephone && <div className="text-sm text-gray-500">📞 {c.telephone}</div>}
                          {c.adresse && <div className="text-sm text-gray-400">🏠 {c.adresse}</div>}
                          {c.note && <div className="text-xs text-indigo-500 italic mt-1">{c.note}</div>}
                        </div>
                      </div>
                      {nbCreances > 0 && (
                        <div className={`text-xs p-2 rounded-lg mb-3 font-medium ${totalDuClient > 0 ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                          {nbCreances} créance{nbCreances > 1 ? 's' : ''} • Restant : {totalDuClient.toLocaleString()} F
                        </div>
                      )}
                      <div className="flex gap-2">
                        <button onClick={() => { setActiveTab('credit'); setShowCreditForm(true); selectClient(c); }}
                          className="flex-1 py-1.5 bg-orange-100 text-orange-700 rounded-lg text-xs font-medium hover:bg-orange-200">
                          📋 Vente à crédit
                        </button>
                        <button onClick={() => handleClientEdit(c)} className="py-1.5 px-3 bg-blue-100 text-blue-700 rounded-lg text-xs font-medium hover:bg-blue-200">✏️</button>
                        <button onClick={() => setConfirmDeleteClient(c.id)} className="py-1.5 px-3 bg-red-100 text-red-700 rounded-lg text-xs font-medium hover:bg-red-200">✕</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
