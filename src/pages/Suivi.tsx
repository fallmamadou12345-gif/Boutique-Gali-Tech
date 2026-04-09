import React, { useState, useEffect } from 'react';
import { collection, addDoc, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Activity } from 'lucide-react';

// ✅ CORRECTION : helper pour détecter les pondeuses (inclut lohmann_brown)
const estPondeuse = (souche: string) => [
  'lohmann', 'lohmann_brown', 'isa_brown', 'leghorn', 'hy_line', 'dekalb'
].includes(souche);

export function Suivi({ lots, currentLot, suivis }: { lots: any[], currentLot: string, suivis: any[] }) {
  const [activeTab, setActiveTab] = useState<'saisie' | 'stats' | 'assistant'>('saisie');
  
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [plateauxPondus, setPlateauxPondus] = useState('');
  const [mortalite, setMortalite] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [aliment, setAliment] = useState('');
  const [eau, setEau] = useState('');
  const [poids, setPoids] = useState('');
  const [traitement, setTraitement] = useState('');
  const [entreesAliment, setEntreesAliment] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const lot = lots.find(l => l.id === currentLot);
  const lotSuivis = suivis.filter(s => s.lotId === currentLot).sort((a, b) => (a.date || '').localeCompare(b.date || ''));

  const totalMortalite = lotSuivis.reduce((sum, s) => sum + (s.mortalite || 0), 0);
  const totalVentesPoulets = lotSuivis.reduce((sum, s) => sum + (s.ventesPoulets || 0), 0);
  const pouletsDisponibles = lot ? lot.effectif - totalMortalite - totalVentesPoulets : 0;

  const totalOeufsPondus = lotSuivis.reduce((sum, s) => sum + (s.oeufs || 0), 0);
  const totalVentesOeufs = lotSuivis.reduce((sum, s) => sum + (s.ventesOeufs || 0), 0);
  const oeufsDisponibles = totalOeufsPondus - totalVentesOeufs;

  const totalEntreesAliment = lotSuivis.reduce((sum, s) => sum + (s.entreesAliment || 0), 0);
  const totalConsommationAliment = lotSuivis.reduce((sum, s) => sum + (s.aliment || 0), 0);
  const stockAliment = totalEntreesAliment - totalConsommationAliment;

  const getAlerts = () => {
    const alerts = [];
    if (!lot || lotSuivis.length === 0) return alerts;

    const lastSuivi = lotSuivis[lotSuivis.length - 1];
    const previousSuivi = lotSuivis.length > 1 ? lotSuivis[lotSuivis.length - 2] : null;

    const effectifVenduOuMort = lotSuivis.reduce((sum, s) => sum + (s.mortalite || 0) + (s.ventesPoulets || 0), 0);
    const currentEffectif = lot.effectif - effectifVenduOuMort;

    if (lastSuivi.mortalite > 0 && currentEffectif > 0) {
      const mortalityRate = (lastSuivi.mortalite / (currentEffectif + lastSuivi.mortalite)) * 100;
      if (mortalityRate > 0.5) {
        alerts.push({ type: 'danger', message: `Mortalité anormale détectée (${mortalityRate.toFixed(2)}% hier). Risque de maladie (Coccidiose, Newcastle...). Consultez le guide.` });
      }
    }

    // ✅ CORRECTION : utilise estPondeuse()
    if (estPondeuse(lot.souche) && previousSuivi && previousSuivi.oeufs > 0 && lastSuivi.oeufs > 0) {
      const drop = ((previousSuivi.oeufs - lastSuivi.oeufs) / previousSuivi.oeufs) * 100;
      if (drop > 10) {
        alerts.push({ type: 'warning', message: `Chute de ponte de ${drop.toFixed(1)}% par rapport au relevé précédent. Vérifiez l'eau, l'aliment et l'éclairage.` });
      }
    }

    if (previousSuivi && previousSuivi.aliment > 0 && lastSuivi.aliment > 0) {
      const drop = ((previousSuivi.aliment - lastSuivi.aliment) / previousSuivi.aliment) * 100;
      if (drop > 15) {
        alerts.push({ type: 'warning', message: `Baisse de consommation d'aliment de ${drop.toFixed(1)}%. Signe précurseur de maladie ou de stress thermique.` });
      }
    }

    const lastConso = lastSuivi.aliment || 0;
    if (stockAliment <= 0 && totalEntreesAliment > 0) {
      alerts.push({ type: 'danger', message: `Rupture de stock d'aliment ! Veuillez réapprovisionner immédiatement.` });
    } else if (lastConso > 0 && stockAliment < lastConso * 3 && stockAliment > 0) {
      alerts.push({ type: 'warning', message: `Stock d'aliment faible (${stockAliment.toFixed(1)} kg). Autonomie estimée : ${Math.floor(stockAliment / lastConso)} jours.` });
    }

    return alerts;
  };

  const alerts = getAlerts();

  if (!lot) {
    return (
      <div className="page active">
        <div className="flex items-center gap-3 mb-6">
          <Activity className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-bold text-gray-800">Suivi d'Élevage</h2>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-10 text-center">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Activity className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-2">Aucune bande sélectionnée</h3>
          <p className="text-gray-600">Veuillez créer ou sélectionner une bande pour commencer le suivi journalier.</p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentLot || !auth.currentUser) return;

    const oldEntry = editingId ? lotSuivis.find(s => s.id === editingId) : null;
    const oldMortalite = oldEntry?.mortalite || 0;
    const oldOeufsPondus = oldEntry?.oeufs || 0;

    const newMortalite = Number(mortalite) || 0;
    const newOeufsPondus = (Number(plateauxPondus) || 0) * 30;

    const finalPouletsDispo = pouletsDisponibles + oldMortalite - newMortalite;
    if (finalPouletsDispo < 0) {
      setAlertMessage(`Stock de sujets insuffisant. Vous dépassez le stock de ${Math.abs(finalPouletsDispo)} sujets.`);
      return;
    }
    
    const finalOeufsDispo = oeufsDisponibles - oldOeufsPondus + newOeufsPondus;
    if (finalOeufsDispo < 0) {
      setAlertMessage(`Stock d'œufs insuffisant. Vous dépassez le stock de ${Math.abs(finalOeufsDispo / 30)} plateaux.`);
      return;
    }

    const data = {
      userId: auth.currentUser.uid,
      lotId: currentLot,
      date,
      oeufs: newOeufsPondus,
      mortalite: newMortalite,
      entreesAliment: Number(entreesAliment) || 0,
      aliment: Number(aliment) || 0,
      eau: Number(eau) || 0,
      poids: Number(poids) || 0,
      traitement: traitement.trim(),
      timestamp: oldEntry ? oldEntry.timestamp : new Date().toISOString(),
      ventesPoulets: oldEntry ? oldEntry.ventesPoulets : 0,
      prixVentePoulets: oldEntry ? oldEntry.prixVentePoulets : 0,
      ventesOeufs: oldEntry ? oldEntry.ventesOeufs : 0,
      prixVenteOeufs: oldEntry ? oldEntry.prixVenteOeufs : 0,
      revenus: oldEntry ? oldEntry.revenus : 0,
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, 'suivis', editingId), data);
      } else {
        await addDoc(collection(db, 'suivis'), data);
      }
    } catch (error) {
      handleFirestoreError(error, editingId ? OperationType.UPDATE : OperationType.CREATE, editingId ? `suivis/${editingId}` : 'suivis');
    }

    cancelEdit();
  };

  const handleEdit = (suivi: any) => {
    setEditingId(suivi.id);
    setDate(suivi.date);
    setPlateauxPondus(suivi.oeufs ? String(suivi.oeufs / 30) : '');
    setMortalite(String(suivi.mortalite || ''));
    setEntreesAliment(String(suivi.entreesAliment || ''));
    setAliment(String(suivi.aliment || ''));
    setEau(String(suivi.eau || ''));
    setPoids(String(suivi.poids || ''));
    setTraitement(suivi.traitement || '');
    setActiveTab('saisie');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDate(new Date().toISOString().split('T')[0]);
    setPlateauxPondus('');
    setMortalite('');
    setEntreesAliment('');
    setAliment('');
    setEau('');
    setPoids('');
    setTraitement('');
  };

  const handleDelete = (id: string) => {
    setConfirmDeleteId(id);
  };

  // ✅ CORRECTION : utilise estPondeuse()
  const isPondeuse = estPondeuse(lot.souche);

  const ageInDays = Math.floor((new Date().getTime() - new Date(lot.dateArrivee).getTime()) / (1000 * 3600 * 24));
  const ageInWeeks = Math.floor(ageInDays / 7);

  const renderAssistant = () => {
    let phase = '';
    let guide: string[] = [];
    let predictions: Record<string, string> = {};

    if (!isPondeuse) {
      if (ageInDays <= 7) {
        phase = 'Démarrage (Semaine 1)';
        guide = [
          'Maintenir la température entre 32°C et 34°C.',
          'Donner de l\'eau sucrée ou vitaminée à l\'arrivée.',
          'Éclairage 24h/24 pour stimuler la consommation.',
          'Aliment: Démarrage (miettes).'
        ];
      } else if (ageInDays <= 14) {
        phase = 'Croissance (Semaine 2)';
        guide = [
          'Réduire la température à 30°C.',
          'Rappel de vaccins (Gumboro, Newcastle) selon votre programme.',
          'Surveiller la litière, elle doit rester sèche.',
          'Aliment: Démarrage.'
        ];
      } else if (ageInDays <= 21) {
        phase = 'Croissance (Semaine 3)';
        guide = [
          'Réduire la température à 28°C.',
          'Transition vers l\'aliment Croissance.',
          'Augmenter la ventilation.'
        ];
      } else if (ageInDays <= 35) {
        phase = 'Finition (Semaine 4-5)';
        guide = [
          'Température idéale: 25°C.',
          'Aliment: Finition (granulés).',
          'Surveiller le stress thermique.'
        ];
      } else {
        phase = 'Période de Vente';
        guide = [
          'Les poulets sont prêts pour la vente.',
          'Retirer l\'aliment 8h avant l\'abattage/vente si possible.',
          'Éviter de les attraper par les ailes pour ne pas les blesser.'
        ];
      }

      const dateVentePrevue = new Date(new Date(lot.dateArrivee).getTime() + 40 * 24 * 3600 * 1000);
      predictions = {
        ventePrevue: dateVentePrevue.toLocaleDateString('fr-FR'),
        poidsAttendu: ageInDays >= 40 ? '2.0 kg - 2.5 kg' : (ageInDays >= 30 ? '1.5 kg - 1.8 kg' : 'En croissance'),
        prixConseille: '2500 - 3000 FCFA / sujet'
      };
    } else {
      if (ageInWeeks <= 4) {
        phase = 'Démarrage (Semaines 1-4)';
        guide = [
          'Température: 32°C (S1) puis baisser de 2°C par semaine.',
          'Aliment: Démarrage Pondeuse.',
          'Programme lumineux: décroissant.'
        ];
      } else if (ageInWeeks <= 17) {
        phase = 'Poulette / Croissance (Semaines 5-17)';
        guide = [
          'Contrôle strict du poids corporel (pesées hebdomadaires).',
          'Aliment: Poulette / Croissance.',
          'Préparation à la ponte (calcium).'
        ];
      } else if (ageInWeeks <= 75) {
        phase = 'Période de Ponte';
        guide = [
          'Aliment: Ponte (riche en calcium 3.5-4%).',
          'Éclairage: 16h de lumière par jour.',
          'Ramassage des œufs: 2 à 3 fois par jour.',
          'Surveiller les chutes de ponte (signe de maladie ou stress).'
        ];
      } else {
        phase = 'Fin de cycle / Réforme';
        guide = [
          'La production d\'œufs diminue (souvent < 60%).',
          'Préparer la vente des poules de réforme.',
          'Nettoyage et vide sanitaire en prévision de la prochaine bande.'
        ];
      }

      const dateDebutPonte = new Date(new Date(lot.dateArrivee).getTime() + 18 * 7 * 24 * 3600 * 1000);
      const dateReforme = new Date(new Date(lot.dateArrivee).getTime() + 75 * 7 * 24 * 3600 * 1000);

      predictions = {
        debutPonte: dateDebutPonte.toLocaleDateString('fr-FR'),
        reformePrevue: dateReforme.toLocaleDateString('fr-FR'),
        picPonte: 'Semaines 25-30 (Attendu: >90%)',
        prixConseilleReforme: '1500 - 2500 FCFA / sujet',
        prixConseillePlateau: '1800 - 2500 FCFA / plateau'
      };
    }

    const mortaliteRate = (totalMortalite / lot.effectif) * 100;
    let mortaliteStatus = 'Normale';
    let mortaliteColor = 'text-green-600';
    if (mortaliteRate > 5) {
      mortaliteStatus = 'Critique (> 5%)';
      mortaliteColor = 'text-red-600';
    } else if (mortaliteRate > 3) {
      mortaliteStatus = 'Élevée (> 3%)';
      mortaliteColor = 'text-orange-600';
    }

    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-indigo-600 to-blue-500 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-white/20 rounded-lg">
              <span className="text-3xl">🤖</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold">Assistant IA Gali-Tech</h2>
              <p className="text-indigo-100">Analyse et conseils en temps réel pour {lot.nom}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm">
              <div className="text-indigo-100 text-sm">Âge de la bande</div>
              <div className="text-2xl font-bold">{ageInDays} jours</div>
              <div className="text-xs text-indigo-200">({ageInWeeks} semaines)</div>
            </div>
            <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm">
              <div className="text-indigo-100 text-sm">Phase actuelle</div>
              <div className="text-xl font-bold">{phase}</div>
            </div>
            <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm">
              <div className="text-indigo-100 text-sm">Taux de survie</div>
              <div className="text-2xl font-bold">{((pouletsDisponibles / lot.effectif) * 100).toFixed(1)}%</div>
            </div>
            <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm">
              <div className="text-indigo-100 text-sm">Type</div>
              <div className="text-xl font-bold capitalize">{isPondeuse ? 'Pondeuse' : 'Chair'}</div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="p-4 rounded-lg border border-white/20 bg-white/10 backdrop-blur-sm">
              <div className="text-sm text-indigo-100">Stock Aliment Restant</div>
              <div className={`text-2xl font-bold ${stockAliment <= 0 ? 'text-red-300' : 'text-white'}`}>{stockAliment.toFixed(1)} kg</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <span>📋</span> Guide et Démarches (Phase: {phase})
            </h3>
            <ul className="space-y-3">
              {guide.map((g, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="text-indigo-500 mt-1">✓</span>
                  <span className="text-gray-700">{g}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <span>🔮</span> Prédictions & Objectifs
            </h3>
            <div className="space-y-4">
              {Object.entries(predictions).map(([key, value]) => (
                <div key={key} className="flex justify-between items-center border-b border-gray-50 pb-2">
                  <span className="text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <span className="font-bold text-gray-900">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <span>🩺</span> Bilan de Santé & Alertes
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="p-4 rounded-lg border border-gray-100 bg-gray-50">
                <div className="text-sm text-gray-500">Mortalité Cumulée</div>
                <div className={`text-xl font-bold ${mortaliteColor}`}>{mortaliteRate.toFixed(2)}% ({mortaliteStatus})</div>
              </div>
              {isPondeuse && (
                <div className="p-4 rounded-lg border border-gray-100 bg-gray-50">
                  <div className="text-sm text-gray-500">Taux de ponte (7 derniers jours)</div>
                  <div className="text-xl font-bold text-indigo-600">
                    {(() => {
                      const recentSuivis = lotSuivis.slice(-7);
                      if (recentSuivis.length === 0) return 'N/A';
                      const avgOeufs = recentSuivis.reduce((s, curr) => s + (curr.oeufs || 0), 0) / recentSuivis.length;
                      const rate = (avgOeufs / pouletsDisponibles) * 100;
                      return rate > 0 ? `${rate.toFixed(1)}%` : '0%';
                    })()}
                  </div>
                </div>
              )}
              <div className="p-4 rounded-lg border border-gray-100 bg-gray-50">
                <div className="text-sm text-gray-500">Sujets Restants</div>
                <div className="text-xl font-bold text-gray-900">{pouletsDisponibles}</div>
              </div>
            </div>

            {alerts.length > 0 ? (
              <div className="space-y-3">
                <h4 className="font-medium text-gray-900">Alertes détectées par l'IA :</h4>
                {alerts.map((alert, idx) => (
                  <div key={idx} className={`p-3 rounded-lg border ${alert.type === 'danger' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-orange-50 border-orange-200 text-orange-800'} flex items-start gap-2 text-sm`}>
                    <span>{alert.type === 'danger' ? '🚨' : '⚠️'}</span>
                    <span>{alert.message}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-green-800 flex items-center gap-2">
                <span>✅</span>
                <span>Aucune anomalie détectée. Les paramètres de la bande sont normaux.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const chartDataMap = new Map();
  lotSuivis.forEach(s => {
    if (!chartDataMap.has(s.date)) {
      chartDataMap.set(s.date, { date: s.date, oeufs: 0, plateauxPondus: 0, mortalite: 0, ventesPoulets: 0, revenus: 0 });
    }
    const entry = chartDataMap.get(s.date);
    entry.oeufs += (s.oeufs || 0);
    entry.plateauxPondus += (s.oeufs ? s.oeufs / 30 : 0);
    entry.mortalite += (s.mortalite || 0);
    entry.ventesPoulets += (s.ventesPoulets || 0);
    entry.revenus += (s.revenus || 0);
  });
  const chartData = Array.from(chartDataMap.values()).sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="p-6 max-w-6xl mx-auto">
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
            <p className="text-gray-700 mb-6">Voulez-vous vraiment supprimer cet enregistrement ?</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDeleteId(null)} className="flex-1 py-2 bg-gray-200 text-gray-800 rounded-lg font-medium">Annuler</button>
              <button onClick={async () => {
                try {
                  await deleteDoc(doc(db, 'suivis', confirmDeleteId));
                  setConfirmDeleteId(null);
                } catch (error) {
                  handleFirestoreError(error, OperationType.DELETE, `suivis/${confirmDeleteId}`);
                }
              }} className="flex-1 py-2 bg-red-600 text-white rounded-lg font-medium">Supprimer</button>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cahier de Suivi Complet</h1>
          <p className="text-gray-500">Suivi quotidien, santé et statistiques pour la bande {lot.nom}</p>
        </div>
        <div className="flex bg-gray-100 p-1 rounded-lg">
          <button
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'saisie' ? 'bg-white shadow text-indigo-600' : 'text-gray-600 hover:text-gray-900'}`}
            onClick={() => setActiveTab('saisie')}
          >
            Saisie Quotidienne
          </button>
          <button
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'stats' ? 'bg-white shadow text-indigo-600' : 'text-gray-600 hover:text-gray-900'}`}
            onClick={() => setActiveTab('stats')}
          >
            Statistiques
          </button>
          <button
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${activeTab === 'assistant' ? 'bg-indigo-600 shadow text-white' : 'text-indigo-600 hover:bg-indigo-50'}`}
            onClick={() => setActiveTab('assistant')}
          >
            <span>🤖</span> Assistant IA
          </button>
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="mb-6 space-y-2">
          {alerts.map((alert, idx) => (
            <div key={idx} className={`p-4 rounded-lg border ${alert.type === 'danger' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-orange-50 border-orange-200 text-orange-800'} flex items-start gap-3`}>
              <span className="text-xl">{alert.type === 'danger' ? '🚨' : '⚠️'}</span>
              <div>
                <h3 className="font-bold">{alert.type === 'danger' ? 'Alerte Critique' : 'Avertissement'}</h3>
                <p className="text-sm">{alert.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'saisie' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-4">{editingId ? 'Modifier l\'enregistrement' : 'Nouvel enregistrement'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" required />
                </div>
                
                {/* ✅ CORRECTION : utilise isPondeuse qui appelle estPondeuse() */}
                {isPondeuse && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">🥚 Plateaux pondus (30 œufs)</label>
                    <input type="number" step="any" min="0" value={plateauxPondus} onChange={e => setPlateauxPondus(e.target.value)} className="w-full p-2 border border-amber-300 rounded-lg bg-amber-50" placeholder="Ex: 55" />
                    {plateauxPondus && <p className="text-xs text-amber-600 mt-1">= {(Number(plateauxPondus) * 30).toLocaleString()} œufs</p>}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mortalité (sujets morts)</label>
                  <input type="number" min="0" value={mortalite} onChange={e => setMortalite(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Ex: 2" />
                </div>

                <div className="pt-4 border-t border-gray-100">
                  <h3 className="text-sm font-bold text-gray-900 mb-3">Consommation & Santé</h3>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Entrée Aliment (kg)</label>
                      <input type="number" step="0.1" min="0" value={entreesAliment} onChange={e => setEntreesAliment(e.target.value)} className="w-full p-2 border border-green-300 rounded-lg bg-green-50" placeholder="Ex: 500" />
                      <p className="text-xs text-gray-500 mt-1">Achat / Réception</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Conso. Aliment (kg)</label>
                      <input type="number" step="0.1" min="0" value={aliment} onChange={e => setAliment(e.target.value)} className="w-full p-2 border border-orange-300 rounded-lg bg-orange-50" placeholder="Ex: 25" />
                      <p className="text-xs text-gray-500 mt-1">Sortie du stock</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Eau (Litres)</label>
                      <input type="number" step="0.1" min="0" value={eau} onChange={e => setEau(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Ex: 50" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Poids moyen (kg)</label>
                      <input type="number" step="0.01" min="0" value={poids} onChange={e => setPoids(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Ex: 1.2" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-3 mb-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Traitements / Vaccins</label>
                      <input type="text" value={traitement} onChange={e => setTraitement(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Ex: Vitamines, Anticoccidien..." />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 mt-4">
                  {editingId && (
                    <button type="button" onClick={cancelEdit} className="flex-1 py-2 bg-gray-200 text-gray-800 rounded-lg font-medium hover:bg-gray-300 transition-colors">
                      Annuler
                    </button>
                  )}
                  <button type="submit" className="flex-1 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors">
                    {editingId ? 'Mettre à jour' : 'Économiser'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-gray-50">
                <h2 className="text-lg font-bold text-gray-900">Historique des enregistrements</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="p-3 font-medium">Date</th>
                      <th className="p-3 font-medium">Mortalité</th>
                      <th className="p-3 font-medium">Aliment (Entrée/Conso)</th>
                      {isPondeuse && <th className="p-3 font-medium">Plateaux pondus</th>}
                      <th className="p-3 font-medium">Ventes (Poulets / Œufs)</th>
                      <th className="p-3 font-medium">Revenus</th>
                      <th className="p-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {lotSuivis.length === 0 ? (
                      <tr>
                        <td colSpan={isPondeuse ? 7 : 6} className="p-6 text-center text-gray-500">Aucun enregistrement pour cette bande.</td>
                      </tr>
                    ) : (
                      lotSuivis.slice().reverse().map(s => (
                        <tr key={s.id} className="hover:bg-gray-50">
                          <td className="p-3">{new Date(s.date).toLocaleDateString('fr-FR')}</td>
                          <td className="p-3 text-red-600 font-medium">{s.mortalite || '-'}</td>
                          <td className="p-3 text-sm">
                            {s.entreesAliment > 0 && <div className="text-green-600">+{s.entreesAliment} kg (Achat)</div>}
                            {s.aliment > 0 && <div className="text-orange-600">-{s.aliment} kg (Conso)</div>}
                            {!s.entreesAliment && !s.aliment && '-'}
                          </td>
                          {isPondeuse && <td className="p-3 font-bold text-amber-600">{s.oeufs ? (s.oeufs / 30).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' pl' : '-'}</td>}
                          <td className="p-3 text-sm">
                            {s.ventesPoulets > 0 && <div className="text-green-600">{s.ventesPoulets} {isPondeuse ? 'réformes' : 'poulets'} {s.prixVentePoulets ? `(${s.prixVentePoulets} F/u)` : ''}</div>}
                            {isPondeuse && s.ventesOeufs > 0 && (
                              <div className="text-amber-600">
                                {s.ventesOeufs / 30} plateaux {s.prixVenteOeufs ? `(${s.prixVenteOeufs} F/pl)` : ''}
                              </div>
                            )}
                            {!s.ventesPoulets && !s.ventesOeufs && '-'}
                          </td>
                          <td className="p-3 font-bold text-gray-900">{s.revenus ? s.revenus.toLocaleString() + ' F' : '-'}</td>
                          <td className="p-3 text-right space-x-2">
                            <button onClick={() => handleEdit(s)} className="text-blue-500 hover:text-blue-700 p-1" title="Modifier">✏️</button>
                            <button onClick={() => handleDelete(s.id)} className="text-red-500 hover:text-red-700 p-1" title="Supprimer">✕</button>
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

      {activeTab === 'assistant' && renderAssistant()}

      {activeTab === 'stats' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
              <div className="text-sm text-gray-500 mb-1">Mortalité Totale</div>
              <div className="text-2xl font-bold text-red-600">{lotSuivis.reduce((sum, s) => sum + (s.mortalite || 0), 0)} sujets</div>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
              <div className="text-sm text-gray-500 mb-1">Poulets Vendus</div>
              <div className="text-2xl font-bold text-green-600">{lotSuivis.reduce((sum, s) => sum + (s.ventesPoulets || 0), 0)} sujets</div>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
              <div className="text-sm text-gray-500 mb-1">Revenus Totaux</div>
              <div className="text-2xl font-bold text-indigo-600">{lotSuivis.reduce((sum, s) => sum + (s.revenus || 0), 0).toLocaleString()} FCFA</div>
            </div>
            {isPondeuse && (
              <>
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                  <div className="text-sm text-gray-500 mb-1">Plateaux Pondus (Total)</div>
                  <div className="text-2xl font-bold text-amber-600">{(lotSuivis.reduce((sum, s) => sum + (s.oeufs || 0), 0) / 30).toLocaleString('fr-FR', { maximumFractionDigits: 1 })}</div>
                </div>
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                  <div className="text-sm text-gray-500 mb-1">Plateaux Vendus (Total)</div>
                  <div className="text-2xl font-bold text-amber-600">{(lotSuivis.reduce((sum, s) => sum + (s.ventesOeufs || 0), 0) / 30).toLocaleString('fr-FR', { maximumFractionDigits: 1 })}</div>
                </div>
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                  <div className="text-sm text-gray-500 mb-1">Plateaux Restants (Stock)</div>
                  <div className="text-2xl font-bold text-indigo-600">{(oeufsDisponibles / 30).toLocaleString('fr-FR', { maximumFractionDigits: 1 })}</div>
                </div>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {isPondeuse && (
              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Production (Plateaux)</h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                      <XAxis dataKey="date" tickFormatter={(v) => new Date(v).toLocaleDateString('fr-FR', {day:'2-digit', month:'2-digit'})} />
                      <YAxis />
                      <Tooltip labelFormatter={(v) => new Date(v).toLocaleDateString('fr-FR')} />
                      <Legend />
                      <Line type="monotone" dataKey="plateauxPondus" name="Plateaux pondus" stroke="#f59e0b" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Revenus des ventes</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis dataKey="date" tickFormatter={(v) => new Date(v).toLocaleDateString('fr-FR', {day:'2-digit', month:'2-digit'})} />
                    <YAxis />
                    <Tooltip labelFormatter={(v) => new Date(v).toLocaleDateString('fr-FR')} formatter={(val: any) => val.toLocaleString() + ' FCFA'} />
                    <Legend />
                    <Bar dataKey="revenus" name="Revenus (FCFA)" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Mortalité et Ventes de poulets</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis dataKey="date" tickFormatter={(v) => new Date(v).toLocaleDateString('fr-FR', {day:'2-digit', month:'2-digit'})} />
                    <YAxis />
                    <Tooltip labelFormatter={(v) => new Date(v).toLocaleDateString('fr-FR')} />
                    <Legend />
                    <Bar dataKey="mortalite" name="Mortalité" fill="#ef4444" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="ventesPoulets" name="Poulets vendus" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
