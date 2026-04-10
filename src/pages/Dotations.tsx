import React, { useState, useEffect } from 'react';
import { fmt, NORMES_RATION } from '../data';
import { collection, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { toast } from 'sonner';

export function Dotations({ lots, currentLot, aliments, dotations }: { lots: any[], currentLot: string, aliments: any[], dotations: any[] }) {
  const lot = lots.find(l => l.id === currentLot);
  
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [alimRows, setAlimRows] = useState<any[]>([{ alimId: aliments[0]?.id || '', kg: 0, cout: 0 }]);
  const [medRows, setMedRows] = useState<any[]>([]);
  const [autreRows, setAutreRows] = useState<any[]>([]);
  const [eau, setEau] = useState<number | ''>('');
  const [morts, setMorts] = useState<number | ''>('');
  const [obs, setObs] = useState('');

  const [filterLot, setFilterLot] = useState('all');
  const [filterMois, setFilterMois] = useState(new Date().toISOString().slice(0, 7));

  useEffect(() => {
    if (aliments.length > 0 && !alimRows[0].alimId) {
      setAlimRows([{ alimId: aliments[0].id, kg: 0, cout: 0 }]);
    }
  }, [aliments]);

  const getLotAge = () => {
    if (!lot) return 0;
    const d1 = new Date(lot.dateArrivee || new Date());
    const d2 = new Date(date || new Date());
    return Math.max(0, Math.floor((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)));
  };

  const getNormeRation = (souche: string, ageJours: number) => {
    const t = NORMES_RATION[souche] || NORMES_RATION.autre;
    const sem = Math.floor(ageJours / 7);
    return t[Math.min(sem, t.length - 1)] || 150;
  };

  if (!lot) {
    return (
      <div className="page active">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center">
            <span className="font-bold">📝</span>
          </div>
          <h2 className="text-xl font-bold text-gray-800">Cahier de Dotations</h2>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-10 text-center">
          <div className="w-16 h-16 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">📝</span>
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-2">Aucune bande sélectionnée</h3>
          <p className="text-gray-600">Veuillez créer ou sélectionner une bande pour enregistrer des dotations.</p>
        </div>
      </div>
    );
  }

  const effRestant = lot ? (lot.effectif || 500) - (lot.mortalite || 0) : 0;
  const age = getLotAge();
  const normeGsujet = lot ? getNormeRation(lot.souche, age) : 0;
  const normeKg = normeGsujet * effRestant / 1000;

  const totalAlimKg = alimRows.reduce((a, r) => a + (Number(r.kg) || 0), 0);
  const totalAlimXof = alimRows.reduce((a, r) => {
    const al = aliments.find(x => x.id === r.alimId);
    return a + (al ? Math.round((Number(r.kg) || 0) * (al.prix / 50)) : 0);
  }, 0);
  const totalMed = medRows.reduce((a, r) => a + (Number(r.cout) || 0), 0);
  const totalAutre = autreRows.reduce((a, r) => a + (Number(r.cout) || 0), 0);
  const totalJour = totalAlimXof + totalMed + totalAutre;

  const ecartKg = totalAlimKg - normeKg;
  const ecartPct = normeKg > 0 ? (ecartKg / normeKg * 100) : 0;
  const ecartColor = Math.abs(ecartPct) <= 8 ? 'var(--g3)' : Math.abs(ecartPct) <= 18 ? 'var(--amber)' : 'var(--red)';
  const ecartTxt = Math.abs(ecartPct) <= 8 ? '✅ Normal' : ecartPct > 0 ? `⚠️ +${ecartPct.toFixed(0)}% Surconsommation` : `⚠️ ${ecartPct.toFixed(0)}% Sous-alimentation`;

  const handleSave = async () => {
    if (!lot) {
      toast.error('Sélectionnez une bande');
      return;
    }
    if (!date) {
      toast.error('Saisissez la date');
      return;
    }

    const entry = {
      userId: auth.currentUser?.uid,
      date,
      lotId: lot.id,
      lotNom: lot.nom,
      effectif: effRestant,
      age,
      aliments: JSON.stringify(alimRows.map(r => ({ ...r, alimNom: aliments.find(a => a.id === r.alimId)?.nom || '?' }))),
      totalAlimKg,
      totalAlimXof,
      normeKg,
      normeGsujet,
      ecartPct,
      medicaments: JSON.stringify(medRows),
      totalMed,
      autres: JSON.stringify(autreRows),
      totalAutre,
      totalCout: totalJour,
      eau: Number(eau) || 0,
      morts: Number(morts) || 0,
      obs
    };

    try {
      await addDoc(collection(db, 'dotations'), entry);
      if (entry.morts > 0) {
        await updateDoc(doc(db, 'lots', lot.id), {
          mortalite: (lot.mortalite || 0) + entry.morts
        });
      }
      
      setAlimRows([{ alimId: aliments[0]?.id || '', kg: 0, cout: 0 }]);
      setMedRows([]);
      setAutreRows([]);
      setEau('');
      setMorts('');
      setObs('');
      toast.success('Dotation enregistrée !');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'dotations');
    }
  };

  const handleDelete = async (id: string) => {
    toast('Confirmer la suppression', {
      description: 'Supprimer cette dotation ?',
      action: {
        label: 'Supprimer',
        onClick: async () => {
          try {
            await deleteDoc(doc(db, 'dotations', id));
            toast.success('Dotation supprimée');
          } catch (error) {
            handleFirestoreError(error, OperationType.DELETE, `dotations/${id}`);
          }
        }
      },
      cancel: {
        label: 'Annuler',
        onClick: () => {}
      }
    });
  };

  let list = dotations;
  if (filterLot !== 'all') list = list.filter(d => d.lotId === filterLot);
  if (filterMois) list = list.filter(d => d.date.slice(0, 7) === filterMois);

  const totalMorts = dotations.filter(d => d.lotId === lot?.id).reduce((a, d) => a + (d.morts || 0), 0);
  const nbJours = dotations.filter(d => d.lotId === lot?.id).length;
  const cumulAlim = dotations.filter(d => d.lotId === lot?.id).reduce((a, d) => a + (d.totalAlimKg || 0), 0);
  const cumulCout = dotations.filter(d => d.lotId === lot?.id).reduce((a, d) => a + (d.totalCout || 0), 0);

  return (
    <div className="page active">
      <div className="kpi4" style={{ marginBottom: '14px' }}>
        <div className="kpi"><div className="kpi-l">Jours saisis</div><div className="kpi-v">{nbJours}</div><div className="kpi-d ok">enregistrements</div></div>
        <div className="kpi"><div className="kpi-l">Aliment cumulé</div><div className="kpi-v">{(cumulAlim / 1000).toFixed(1)}t</div><div className="kpi-d ok">{fmt(cumulAlim)} kg total</div></div>
        <div className="kpi"><div className="kpi-l">Mortalités cumulées</div><div className="kpi-v" style={{ color: totalMorts > 0 ? 'var(--red)' : 'var(--g3)' }}>{totalMorts}</div><div className={`kpi-d ${totalMorts > 0 ? 'bad' : 'ok'}`}>sujets perdus</div></div>
        <div className="kpi"><div className="kpi-l">Coût total cumulé</div><div className="kpi-v" style={{ fontSize: '17px' }}>{fmt(cumulCout / 1000)}k</div><div className="kpi-d ok">XOF dépensés</div></div>
      </div>

      <div className="card" style={{ marginBottom: '14px' }}>
        <div className="ch">
          <span className="ct">✏️ Saisie rapide — <span>{lot ? lot.nom : 'Sélectionnez un lot'}</span></span>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="mfin" style={{ padding: '5px 9px', borderRadius: '6px', fontSize: '11px', width: '140px' }} />
            <button className="tbtn prim" onClick={handleSave} style={{ fontSize: '11px', padding: '5px 14px' }}>💾 Enregistrer la journée</button>
          </div>
        </div>
        <div className="cb">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--g2)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ background: 'var(--g6)', padding: '3px 8px', borderRadius: '20px' }}>🌾 Dotations Aliments</span>
              </div>
              
              {alimRows.map((r, i) => {
                const al = aliments.find(x => x.id === r.alimId);
                const cout = al ? Math.round((Number(r.kg) || 0) * (al.prix / 50)) : 0;
                const gsujet = effRestant > 0 ? Math.round((Number(r.kg) || 0) * 1000 / effRestant) : 0;
                return (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 80px 80px 80px 24px', gap: '6px', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--g200)' }}>
                    <select value={r.alimId} onChange={e => { const newRows = [...alimRows]; newRows[i].alimId = e.target.value; setAlimRows(newRows); }} style={{ border: '1px solid var(--g300)', borderRadius: '6px', padding: '5px 8px', fontSize: '11px', width: '100%' }}>
                      {aliments.map(a => <option key={a.id} value={a.id}>{a.nom} — {fmt(a.prix)} XOF/sac</option>)}
                    </select>
                    <div style={{ position: 'relative' }}>
                      <input type="number" value={r.kg} min="0" step="0.5" placeholder="kg" onChange={e => { const newRows = [...alimRows]; newRows[i].kg = e.target.value; setAlimRows(newRows); }} style={{ border: '1px solid var(--g300)', borderRadius: '6px', padding: '5px 8px', fontSize: '11px', width: '100%', textAlign: 'right' }} />
                      <span style={{ position: 'absolute', right: '6px', top: '50%', transform: 'translateY(-50%)', fontSize: '9px', color: 'var(--g400)', pointerEvents: 'none' }}>kg</span>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--g2)' }}>{gsujet}g</div>
                      <div style={{ fontSize: '9px', color: 'var(--g400)' }}>g/sujet</div>
                    </div>
                    <div style={{ textAlign: 'right', fontSize: '11px', fontWeight: 600, color: 'var(--g600)' }}>{fmt(cout)} XOF</div>
                    <button onClick={() => setAlimRows(alimRows.filter((_, idx) => idx !== i))} style={{ background: 'none', border: 'none', color: 'var(--g400)', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>×</button>
                  </div>
                );
              })}
              
              <button className="add-btn" onClick={() => setAlimRows([...alimRows, { alimId: aliments[0]?.id || '', kg: 0, cout: 0 }])}>+ Ajouter un type d'aliment</button>
              
              <div style={{ marginTop: '12px', background: 'var(--g6)', borderRadius: 'var(--r10)', padding: '10px 14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '3px 0' }}>
                  <span style={{ color: 'var(--g600)' }}>Total aliment distribué</span>
                  <span style={{ fontWeight: 700, color: 'var(--g2)' }}>{totalAlimKg.toFixed(1)} kg</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '3px 0' }}>
                  <span style={{ color: 'var(--g600)' }}>Coût aliment du jour</span>
                  <span style={{ fontWeight: 700, color: 'var(--g2)' }}>{fmt(totalAlimXof)} XOF</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '3px 0' }}>
                  <span style={{ color: 'var(--g600)' }}>Ration norme recommandée</span>
                  <span style={{ fontWeight: 700 }}>{normeKg.toFixed(1)} kg</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '5px 0 0', borderTop: '1px dashed var(--g300)', marginTop: '4px' }}>
                  <span style={{ color: 'var(--g600)' }}>Écart vs norme</span>
                  <span style={{ fontWeight: 700, color: ecartColor }}>{(ecartKg >= 0 ? '+' : '')}{ecartKg.toFixed(1)}kg · {ecartTxt}</span>
                </div>
              </div>
            </div>

            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--blue)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ background: 'var(--blue-l)', color: 'var(--blue)', padding: '3px 8px', borderRadius: '20px' }}>💊 Médicaments & Suppléments</span>
              </div>
              
              {medRows.map((r, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 60px 60px 80px 24px', gap: '5px', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--g200)' }}>
                  <input type="text" value={r.nom} placeholder="Médicament..." onChange={e => { const newRows = [...medRows]; newRows[i].nom = e.target.value; setMedRows(newRows); }} style={{ border: '1px solid var(--g300)', borderRadius: '6px', padding: '5px 8px', fontSize: '11px', width: '100%' }} />
                  <input type="number" value={r.qte} placeholder="Qté" min="0" step="0.1" onChange={e => { const newRows = [...medRows]; newRows[i].qte = e.target.value; setMedRows(newRows); }} style={{ border: '1px solid var(--g300)', borderRadius: '6px', padding: '5px 6px', fontSize: '11px', width: '100%', textAlign: 'right' }} />
                  <select value={r.unite} onChange={e => { const newRows = [...medRows]; newRows[i].unite = e.target.value; setMedRows(newRows); }} style={{ border: '1px solid var(--g300)', borderRadius: '6px', padding: '5px 4px', fontSize: '10px' }}>
                    <option>ml</option><option>g</option><option>L</option><option>dose</option><option>sachet</option>
                  </select>
                  <input type="number" value={r.cout} placeholder="Coût" min="0" onChange={e => { const newRows = [...medRows]; newRows[i].cout = e.target.value; setMedRows(newRows); }} style={{ border: '1px solid var(--g300)', borderRadius: '6px', padding: '5px 8px', fontSize: '11px', width: '100%', textAlign: 'right' }} />
                  <button onClick={() => setMedRows(medRows.filter((_, idx) => idx !== i))} style={{ background: 'none', border: 'none', color: 'var(--g400)', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>×</button>
                </div>
              ))}
              
              <button className="add-btn" onClick={() => setMedRows([...medRows, { nom: '', dose: '', unite: 'ml', cout: 0, qte: 0 }])} style={{ borderColor: 'var(--blue)', color: 'var(--blue)' }}>+ Ajouter médicament</button>

              <div style={{ marginTop: '12px', background: 'var(--blue-l)', borderRadius: 'var(--r10)', padding: '10px 14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '3px 0' }}>
                  <span style={{ color: 'var(--blue)' }}>Coût médicaments</span>
                  <span style={{ fontWeight: 700, color: 'var(--blue)' }}>{fmt(totalMed)} XOF</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '5px 0 0', borderTop: '1px dashed rgba(21,95,160,.3)', marginTop: '4px' }}>
                  <span style={{ fontWeight: 600, color: 'var(--blue)' }}>Total journée</span>
                  <span style={{ fontWeight: 700, color: 'var(--blue)', fontSize: '15px' }}>{fmt(totalJour)} XOF</span>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginTop: '14px', paddingTop: '14px', borderTop: '1px solid var(--g200)' }}>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--g600)', marginBottom: '6px' }}>💧 Eau distribuée</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input type="number" value={eau} onChange={e => setEau(e.target.value ? Number(e.target.value) : '')} placeholder="0" min="0" className="mfin" style={{ fontSize: '13px', padding: '7px 10px', borderRadius: '8px' }} />
                <span style={{ fontSize: '11px', color: 'var(--g400)' }}>litres</span>
              </div>
              <div style={{ fontSize: '10px', color: 'var(--g400)', marginTop: '4px' }}>Norme : {Math.round(normeKg * 1.8)} L</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--g600)', marginBottom: '6px' }}>☠️ Mortalités du jour</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input type="number" value={morts} onChange={e => setMorts(e.target.value ? Number(e.target.value) : '')} placeholder="0" min="0" className="mfin" style={{ fontSize: '13px', padding: '7px 10px', borderRadius: '8px' }} />
                <span style={{ fontSize: '11px', color: 'var(--g400)' }}>sujets</span>
              </div>
              <div style={{ fontSize: '10px', color: 'var(--g400)', marginTop: '4px' }}>Effectif actuel : {fmt(effRestant)}</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--g600)', marginBottom: '6px' }}>📝 Observation</div>
              <input type="text" value={obs} onChange={e => setObs(e.target.value)} placeholder="État du lot, comportement..." className="mfin" style={{ fontSize: '12px', padding: '7px 10px', borderRadius: '8px', width: '100%' }} />
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="ch">
          <span className="ct">📋 Historique des dotations</span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <select className="lot-sel" value={filterLot} onChange={e => setFilterLot(e.target.value)} style={{ fontSize: '11px', padding: '4px 8px', background: 'var(--g200)', color: 'var(--g800)', border: '1px solid var(--g300)', borderRadius: '5px' }}>
              <option value="all">Toutes les bandes</option>
              {lots.map(l => <option key={l.id} value={l.id}>{l.nom}</option>)}
            </select>
            <input type="month" value={filterMois} onChange={e => setFilterMois(e.target.value)} style={{ fontSize: '11px', padding: '4px 8px', border: '1px solid var(--g300)', borderRadius: '5px' }} />
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="stock-table">
            <thead>
              <tr>
                <th>Date</th><th>Bande</th><th>Effectif</th><th>Aliment</th><th>Qté (kg)</th><th>g/sujet</th><th>Norme</th><th>Écart</th><th>Morts</th><th>Coût total</th><th></th>
              </tr>
            </thead>
            <tbody>
              {list.map(d => {
                const parsedAliments = d.aliments ? JSON.parse(d.aliments) : [];
                const alimStr = parsedAliments.map((a: any) => a.alimNom?.slice(0, 15) || '?').join(', ') || '—';
                const eColor = Math.abs(d.ecartPct) <= 8 ? 'var(--g3)' : Math.abs(d.ecartPct) <= 18 ? 'var(--amber)' : 'var(--red)';
                return (
                  <tr key={d.id}>
                    <td><strong>{d.date}</strong></td>
                    <td>{d.lotNom}</td>
                    <td>{fmt(d.effectif)}</td>
                    <td style={{ fontSize: '11px' }}>{alimStr}</td>
                    <td><strong>{(d.totalAlimKg || 0).toFixed(1)} kg</strong></td>
                    <td>{d.effectif > 0 ? Math.round((d.totalAlimKg || 0) * 1000 / d.effectif) : 0}g</td>
                    <td style={{ color: 'var(--g400)' }}>{(d.normeKg || 0).toFixed(1)} kg</td>
                    <td style={{ fontWeight: 700, color: eColor }}>{(d.ecartPct >= 0 ? '+' : '')}{(d.ecartPct || 0).toFixed(0)}%</td>
                    <td style={{ color: (d.morts || 0) > 2 ? 'var(--red)' : 'inherit', fontWeight: (d.morts || 0) > 2 ? 700 : 400 }}>{d.morts || 0}</td>
                    <td><strong>{fmt(d.totalCout || 0)} XOF</strong></td>
                    <td><button onClick={() => handleDelete(d.id)} style={{ background: 'none', border: 'none', color: 'var(--g400)', cursor: 'pointer', fontSize: '15px' }}>×</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
