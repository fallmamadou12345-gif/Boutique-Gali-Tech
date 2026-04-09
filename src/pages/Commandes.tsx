import React, { useState, useEffect } from 'react';
import { updateDoc, doc, deleteDoc, collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { toast } from 'sonner';

const fmt = (n: number) => n.toLocaleString('fr-FR');

// ── ADMIN EMAILS — Ajoutez votre email ici ──
const ADMIN_EMAILS = ['fallmamadou12345@gmail.com'];

const STATUTS = [
  { id: 'en_attente', label: 'En attente', color: 'bg-yellow-100 text-yellow-800 border border-yellow-200', icon: '⏳' },
  { id: 'confirmee', label: 'Confirmée', color: 'bg-blue-100 text-blue-800 border border-blue-200', icon: '✅' },
  { id: 'en_preparation', label: 'En préparation', color: 'bg-purple-100 text-purple-800 border border-purple-200', icon: '📦' },
  { id: 'en_livraison', label: 'En livraison', color: 'bg-orange-100 text-orange-800 border border-orange-200', icon: '🚚' },
  { id: 'livree', label: 'Livrée', color: 'bg-green-100 text-green-800 border border-green-200', icon: '🎉' },
  { id: 'annulee', label: 'Annulée', color: 'bg-red-100 text-red-800 border border-red-200', icon: '❌' },
];

const getStatut = (id: string) => STATUTS.find(s => s.id === id) || STATUTS[0];

export function Commandes({ commandes }: { commandes: any[] }) {
  const [user, setUser] = useState(auth.currentUser);
  const [allCommandes, setAllCommandes] = useState<any[]>([]);
  const [filterStatut, setFilterStatut] = useState('tout');
  const [filterWilaya, setFilterWilaya] = useState('tout');
  const [search, setSearch] = useState('');
  const [selectedCommande, setSelectedCommande] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'commandes' | 'stats'>('commandes');

  const isAdmin = user && ADMIN_EMAILS.includes(user.email || '');

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(u => setUser(u));
    return unsub;
  }, []);

  // Admin: charger toutes les commandes en temps réel
  useEffect(() => {
    if (!isAdmin) return;
    const q = query(collection(db, 'commandes'), orderBy('dateCreation', 'desc'));
    const unsub = onSnapshot(q, snap => {
      setAllCommandes(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [isAdmin]);

  const displayCommandes = isAdmin ? allCommandes : commandes;

  // Filtres admin
  const filteredCommandes = displayCommandes.filter(c => {
    const matchStatut = filterStatut === 'tout' || c.statut === filterStatut;
    const matchWilaya = filterWilaya === 'tout' || c.wilaya === filterWilaya;
    const matchSearch = search === '' ||
      (c.nomClient || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.telephone || '').includes(search) ||
      (c.userEmail || '').toLowerCase().includes(search.toLowerCase());
    return matchStatut && matchWilaya && matchSearch;
  });

  const wilayas = [...new Set(displayCommandes.map(c => c.wilaya).filter(Boolean))];

  const updateStatut = async (id: string, statut: string) => {
    try {
      await updateDoc(doc(db, 'commandes', id), { statut, dateModification: new Date().toISOString() });
      toast.success('Statut mis à jour');
      if (selectedCommande?.id === id) setSelectedCommande((prev: any) => ({ ...prev, statut }));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `commandes/${id}`);
    }
  };

  const deleteCommande = async (id: string) => {
    toast('Confirmer la suppression', {
      description: 'Supprimer cette commande définitivement ?',
      action: {
        label: 'Supprimer',
        onClick: async () => {
          try {
            await deleteDoc(doc(db, 'commandes', id));
            setSelectedCommande(null);
            toast.success('Commande supprimée');
          } catch (error) {
            handleFirestoreError(error, OperationType.DELETE, `commandes/${id}`);
          }
        }
      },
      cancel: { label: 'Annuler', onClick: () => {} }
    });
  };

  // Stats admin
  const totalRevenu = displayCommandes.filter(c => c.statut === 'livree').reduce((s, c) => s + (c.total || 0), 0);
  const nbEnAttente = displayCommandes.filter(c => c.statut === 'en_attente').length;
  const nbLivrees = displayCommandes.filter(c => c.statut === 'livree').length;
  const nbTotal = displayCommandes.length;

  // ── MODAL DÉTAIL COMMANDE ──
  const CommandeModal = ({ commande }: { commande: any }) => (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setSelectedCommande(null)}>
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 p-5 flex items-center justify-between">
          <div>
            <h2 className="font-black text-gray-900 text-lg">Commande #{commande.id.slice(-6).toUpperCase()}</h2>
            <p className="text-sm text-gray-500">{new Date(commande.dateCreation).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <button onClick={() => setSelectedCommande(null)} className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600">✕</button>
        </div>

        <div className="p-5 space-y-5">
          {/* Statut */}
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1.5 rounded-full text-sm font-bold ${getStatut(commande.statut).color}`}>
              {getStatut(commande.statut).icon} {getStatut(commande.statut).label}
            </span>
            <span className="text-sm text-gray-500">Paiement : {commande.paiement === 'wave' ? '🌊 Wave' : commande.paiement === 'orange_money' ? '🟠 Orange Money' : '💵 Livraison'}</span>
          </div>

          {/* Client */}
          <div className="bg-gray-50 rounded-xl p-4">
            <h3 className="font-bold text-gray-700 mb-3 text-sm uppercase tracking-wide">👤 Client</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-500">Nom :</span> <strong>{commande.nomClient || 'N/A'}</strong></div>
              <div><span className="text-gray-500">Tél :</span> <strong>{commande.telephone || 'N/A'}</strong></div>
              <div><span className="text-gray-500">Région :</span> <strong>{commande.wilaya || 'N/A'}</strong></div>
              <div><span className="text-gray-500">Livraison :</span> <strong>{commande.datePrevue ? new Date(commande.datePrevue).toLocaleDateString('fr-FR') : 'N/A'}</strong></div>
              <div className="col-span-2"><span className="text-gray-500">Adresse :</span> <strong>{commande.adresse || 'N/A'}</strong></div>
              {commande.notes && <div className="col-span-2"><span className="text-gray-500">Notes :</span> <span className="italic">{commande.notes}</span></div>}
            </div>
          </div>

          {/* Articles */}
          <div>
            <h3 className="font-bold text-gray-700 mb-3 text-sm uppercase tracking-wide">📦 Articles commandés</h3>
            <div className="space-y-2">
              {(commande.items || []).map((item: any, idx: number) => (
                <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl text-sm">
                  <div>
                    <span className="font-bold text-gray-800">{item.quantity}× {item.nom || item.product?.nom}</span>
                    <span className="text-gray-400 text-xs ml-2">({fmt(item.prix || item.product?.prix)} XOF/{item.unite || item.product?.unite})</span>
                  </div>
                  <span className="font-bold text-green-700">{fmt((item.prix || item.product?.prix) * item.quantity)} XOF</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-200 font-black text-lg">
              <span>Total</span>
              <span className="text-green-700">{fmt(commande.total || 0)} XOF</span>
            </div>
          </div>

          {/* Actions admin */}
          {isAdmin && (
            <div className="border-t border-gray-100 pt-4">
              <h3 className="font-bold text-gray-700 mb-3 text-sm uppercase tracking-wide">⚙️ Changer le statut</h3>
              <div className="grid grid-cols-3 gap-2">
                {STATUTS.map(s => (
                  <button key={s.id} onClick={() => updateStatut(commande.id, s.id)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${commande.statut === s.id ? s.color + ' font-black' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                    {s.icon} {s.label}
                  </button>
                ))}
              </div>
              <button onClick={() => deleteCommande(commande.id)} className="w-full mt-3 py-2 rounded-xl bg-red-50 text-red-600 text-sm font-bold border border-red-200 hover:bg-red-100">
                🗑️ Supprimer cette commande
              </button>
            </div>
          )}

          {/* Actions client */}
          {!isAdmin && commande.statut === 'en_attente' && (
            <div className="border-t border-gray-100 pt-4">
              <button onClick={() => deleteCommande(commande.id)} className="w-full py-2 rounded-xl bg-red-50 text-red-600 text-sm font-bold border border-red-200">
                ❌ Annuler cette commande
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {selectedCommande && <CommandeModal commande={selectedCommande} />}

      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
            {isAdmin ? '👑 Gestion des Commandes' : '📦 Mes Commandes'}
          </h1>
          <p className="text-gray-500 text-sm">{isAdmin ? `${nbTotal} commandes au total` : `${commandes.length} commande(s) passée(s)`}</p>
        </div>
        {isAdmin && (
          <div className="flex bg-gray-100 p-1 rounded-xl">
            <button onClick={() => setActiveTab('commandes')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'commandes' ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}>📋 Commandes</button>
            <button onClick={() => setActiveTab('stats')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'stats' ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}>📊 Statistiques</button>
          </div>
        )}
      </div>

      {/* KPIs Admin */}
      {isAdmin && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <div className="text-xs text-gray-500 mb-1">Total commandes</div>
            <div className="text-2xl font-black text-gray-900">{nbTotal}</div>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-yellow-100">
            <div className="text-xs text-gray-500 mb-1">En attente</div>
            <div className="text-2xl font-black text-yellow-600">{nbEnAttente}</div>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-green-100">
            <div className="text-xs text-gray-500 mb-1">Livrées</div>
            <div className="text-2xl font-black text-green-600">{nbLivrees}</div>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-blue-100">
            <div className="text-xs text-gray-500 mb-1">Revenus livrés</div>
            <div className="text-lg font-black text-blue-600">{fmt(totalRevenu)} F</div>
          </div>
        </div>
      )}

      {/* Filtres Admin */}
      {isAdmin && activeTab === 'commandes' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-5 flex flex-wrap gap-3">
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Rechercher client, tél, email..."
            className="flex-1 min-w-48 p-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-green-500" />
          <select value={filterStatut} onChange={e => setFilterStatut(e.target.value)} className="p-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none">
            <option value="tout">Tous statuts</option>
            {STATUTS.map(s => <option key={s.id} value={s.id}>{s.icon} {s.label}</option>)}
          </select>
          <select value={filterWilaya} onChange={e => setFilterWilaya(e.target.value)} className="p-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none">
            <option value="tout">Toutes régions</option>
            {wilayas.map(w => <option key={w} value={w}>{w}</option>)}
          </select>
        </div>
      )}

      {/* Stats Admin */}
      {isAdmin && activeTab === 'stats' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-bold text-gray-900 mb-4">Répartition par statut</h3>
              <div className="space-y-3">
                {STATUTS.map(s => {
                  const count = displayCommandes.filter(c => c.statut === s.id).length;
                  const pct = nbTotal > 0 ? Math.round((count / nbTotal) * 100) : 0;
                  return (
                    <div key={s.id} className="flex items-center gap-3">
                      <span className="w-24 text-xs text-gray-600">{s.icon} {s.label}</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-2">
                        <div className="bg-green-500 h-2 rounded-full transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs font-bold text-gray-700 w-8">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-bold text-gray-900 mb-4">Top Régions</h3>
              <div className="space-y-3">
                {wilayas.slice(0, 8).map(w => {
                  const count = displayCommandes.filter(c => c.wilaya === w).length;
                  const revenu = displayCommandes.filter(c => c.wilaya === w).reduce((s, c) => s + (c.total || 0), 0);
                  return (
                    <div key={w} className="flex items-center justify-between text-sm">
                      <span className="text-gray-700 font-medium">{w}</span>
                      <div className="text-right">
                        <span className="font-bold text-gray-900">{count} cmd</span>
                        <span className="text-gray-400 ml-2">{fmt(revenu)} F</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h3 className="font-bold text-gray-900 mb-4">Produits les plus commandés</h3>
            {(() => {
              const produitCount: Record<string, { count: number; revenu: number }> = {};
              displayCommandes.forEach(c => {
                (c.items || []).forEach((item: any) => {
                  const nom = item.nom || item.product?.nom || 'Inconnu';
                  if (!produitCount[nom]) produitCount[nom] = { count: 0, revenu: 0 };
                  produitCount[nom].count += item.quantity;
                  produitCount[nom].revenu += (item.prix || item.product?.prix || 0) * item.quantity;
                });
              });
              return Object.entries(produitCount).sort((a, b) => b[1].count - a[1].count).slice(0, 6).map(([nom, data]) => (
                <div key={nom} className="flex justify-between items-center py-2 border-b border-gray-50 text-sm">
                  <span className="text-gray-700 font-medium">{nom}</span>
                  <div className="text-right">
                    <span className="font-bold text-gray-900">{data.count} unités</span>
                    <span className="text-green-600 ml-3 font-bold">{fmt(data.revenu)} F</span>
                  </div>
                </div>
              ));
            })()}
          </div>
        </div>
      )}

      {/* Liste commandes */}
      {activeTab === 'commandes' && (
        <>
          {filteredCommandes.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 text-center">
              <div className="text-5xl mb-4">📭</div>
              <h3 className="font-bold text-gray-800 mb-2">Aucune commande</h3>
              <p className="text-gray-500 text-sm">{isAdmin ? 'Aucune commande ne correspond aux filtres.' : 'Vous n\'avez pas encore passé de commande.'}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {/* En-tête tableau */}
              {isAdmin && (
                <div className="hidden md:grid grid-cols-6 gap-4 px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wide">
                  <span>Date</span><span>Client</span><span>Région</span><span>Articles</span><span>Total</span><span>Statut</span>
                </div>
              )}
              {filteredCommandes.map(c => (
                <div key={c.id} onClick={() => setSelectedCommande(c)}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 cursor-pointer hover:shadow-md hover:border-green-200 transition-all">
                  {isAdmin ? (
                    // Vue admin — tableau
                    <div className="md:grid md:grid-cols-6 md:gap-4 md:items-center flex flex-col gap-2">
                      <div className="text-sm text-gray-500">{new Date(c.dateCreation).toLocaleDateString('fr-FR')}</div>
                      <div>
                        <div className="font-bold text-gray-900 text-sm">{c.nomClient || 'Client'}</div>
                        <div className="text-xs text-gray-400">{c.telephone}</div>
                      </div>
                      <div className="text-sm text-gray-700">{c.wilaya || '—'}</div>
                      <div className="text-sm text-gray-600">{(c.items || []).length} article(s)</div>
                      <div className="font-bold text-green-700">{fmt(c.total || 0)} F</div>
                      <div>
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatut(c.statut).color}`}>
                          {getStatut(c.statut).icon} {getStatut(c.statut).label}
                        </span>
                      </div>
                    </div>
                  ) : (
                    // Vue client
                    <div className="flex flex-col gap-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="text-xs text-gray-400">Commande #{c.id.slice(-6).toUpperCase()}</div>
                          <div className="text-sm text-gray-500">{new Date(c.dateCreation).toLocaleDateString('fr-FR')}</div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatut(c.statut).color}`}>
                          {getStatut(c.statut).icon} {getStatut(c.statut).label}
                        </span>
                      </div>
                      <div className="space-y-1">
                        {(c.items || []).slice(0, 3).map((item: any, idx: number) => (
                          <div key={idx} className="text-sm text-gray-700 flex justify-between">
                            <span>{item.quantity}× {item.nom || item.product?.nom}</span>
                            <span className="text-gray-400">{fmt((item.prix || item.product?.prix) * item.quantity)} F</span>
                          </div>
                        ))}
                        {(c.items || []).length > 3 && <div className="text-xs text-gray-400">+{(c.items || []).length - 3} autre(s)...</div>}
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                        <span className="text-sm text-gray-500">📍 {c.wilaya} — {c.paiement === 'wave' ? '🌊 Wave' : c.paiement === 'orange_money' ? '🟠 Orange Money' : '💵 Livraison'}</span>
                        <span className="font-black text-green-700">{fmt(c.total || 0)} F</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
