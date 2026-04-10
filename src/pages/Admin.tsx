import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, updateDoc, deleteDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { toast } from 'sonner';
import { SHOP_PRODUCTS } from './Boutique';

export const ADMIN_UID = '39BpQymCmfgAx2STkWUqx967hlZ2';

const fmt = (n: number) => n.toLocaleString('fr-FR');
const G = '#1a6b2a';

// ✅ Helper : affiche une image ou un emoji selon le contenu
function ProduitImage({ image, size = 40 }: { image: string; size?: number }) {
  const isUrl = image?.startsWith('http') || image?.startsWith('/');
  if (isUrl) {
    return (
      <img
        src={image}
        alt="produit"
        style={{ width: size, height: size, objectFit: 'cover', borderRadius: '8px', background: '#f0f7f0' }}
        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
      />
    );
  }
  return <span style={{ fontSize: size * 0.6 }}>{image || '📦'}</span>;
}

const STATUT_CONFIG: Record<string, { label: string; color: string; bg: string; next?: string; nextLabel?: string }> = {
  en_attente:   { label: '⏳ En attente',    color: '#b45309', bg: '#fef3c7', next: 'confirmee',   nextLabel: '✅ Confirmer' },
  confirmee:    { label: '✅ Confirmée',      color: '#1d4ed8', bg: '#dbeafe', next: 'en_livraison', nextLabel: '🚚 Mettre en livraison' },
  en_livraison: { label: '🚚 En livraison',  color: '#6d28d9', bg: '#ede9fe', next: 'livree',      nextLabel: '📦 Marquer livrée' },
  livree:       { label: '📦 Livrée',         color: '#065f46', bg: '#d1fae5' },
  annulee:      { label: '❌ Annulée',         color: '#991b1b', bg: '#fee2e2' },
};

export function Admin() {
  const [activeTab, setActiveTab] = useState<'commandes' | 'produits' | 'stats'>('commandes');
  const [commandes, setCommandes] = useState<any[]>([]);
  const [produits, setProduits] = useState<any[]>([]);
  const [filterStatut, setFilterStatut] = useState('tous');
  const [searchCommande, setSearchCommande] = useState('');

  // Formulaire produit
  const [showProduitForm, setShowProduitForm] = useState(false);
  const [editingProduit, setEditingProduit] = useState<any>(null);
  const [pNom, setPNom] = useState('');
  const [pCat, setPCat] = useState('poussins');
  const [pPrix, setPPrix] = useState('');
  const [pUnite, setPUnite] = useState('sujet');
  const [pImage, setPImage] = useState('🐣');
  const [pDesc, setPDesc] = useState('');
  const [pBadge, setPBadge] = useState('');
  const [pStock, setPStock] = useState('');
  // ✅ Mode image : emoji ou URL
  const [imageMode, setImageMode] = useState<'emoji' | 'url'>('emoji');

  useEffect(() => {
    const unsubC = onSnapshot(collection(db, 'commandes'), snap => {
      setCommandes(snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => (b.dateCreation || '').localeCompare(a.dateCreation || '')));
    });
    const unsubP = onSnapshot(collection(db, 'shop_products'), snap => {
      const firestoreProds = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      const merged = [...SHOP_PRODUCTS.map(p => ({ ...p, _base: true }))];
      firestoreProds.forEach((fp: any) => {
        const idx = merged.findIndex(p => p.id === fp.id);
        if (idx >= 0) merged[idx] = { ...merged[idx], ...fp, _base: false };
        else merged.push(fp);
      });
      setProduits(merged);
    });
    return () => { unsubC(); unsubP(); };
  }, []);

  const totalRevenuConfirme = commandes.filter(c => ['livree', 'confirmee', 'en_livraison'].includes(c.statut)).reduce((s, c) => s + (c.total || 0), 0);
  const commandesEnAttente = commandes.filter(c => c.statut === 'en_attente').length;
  const commandesLivrees = commandes.filter(c => c.statut === 'livree').length;
  const uniqueClients = [...new Set(commandes.map(c => c.userId))].length;

  const updateStatut = async (id: string, statut: string) => {
    try {
      await updateDoc(doc(db, 'commandes', id), { statut });
      toast.success('Statut mis à jour');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `commandes/${id}`);
    }
  };

  const deleteCommande = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'commandes', id));
      toast.success('Commande supprimée');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `commandes/${id}`);
    }
  };

  const resetProduitForm = () => {
    setPNom(''); setPCat('poussins'); setPPrix(''); setPUnite('sujet');
    setPImage('🐣'); setPDesc(''); setPBadge(''); setPStock('');
    setImageMode('emoji');
    setEditingProduit(null); setShowProduitForm(false);
  };

  const handleEditProduit = (p: any) => {
    setEditingProduit(p);
    setPNom(p.nom); setPCat(p.categorie); setPPrix(String(p.prix));
    setPUnite(p.unite || 'sujet'); setPImage(p.image || '🐣');
    setPDesc(p.desc || ''); setPBadge(p.badge || ''); setPStock(String(p.stock || ''));
    // ✅ Détecte automatiquement si c'est une URL ou un emoji
    setImageMode((p.image?.startsWith('http') || p.image?.startsWith('/')) ? 'url' : 'emoji');
    setShowProduitForm(true);
    setActiveTab('produits');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveProduit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      nom: pNom, categorie: pCat, prix: Number(pPrix),
      unite: pUnite, image: pImage, desc: pDesc,
      badge: pBadge, stock: Number(pStock) || 0, actif: true,
    };
    try {
      if (editingProduit && !editingProduit._base) {
        await updateDoc(doc(db, 'shop_products', editingProduit.id), data);
        toast.success('Produit mis à jour');
      } else {
        const id = editingProduit?.id || `custom_${Date.now()}`;
        await setDoc(doc(db, 'shop_products', id), { ...data, id });
        toast.success('Produit ajouté');
      }
      resetProduitForm();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'shop_products');
    }
  };

  const toggleProduitActif = async (p: any) => {
    try {
      await setDoc(doc(db, 'shop_products', p.id), { ...p, actif: !(p.actif !== false) }, { merge: true });
      toast.success(p.actif !== false ? 'Produit masqué' : 'Produit activé');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `shop_products/${p.id}`);
    }
  };

  const filteredCommandes = commandes.filter(c => {
    const matchStatut = filterStatut === 'tous' || c.statut === filterStatut;
    const matchSearch = !searchCommande ||
      (c.userName || '').toLowerCase().includes(searchCommande.toLowerCase()) ||
      (c.ville || '').toLowerCase().includes(searchCommande.toLowerCase()) ||
      (c.telephone || '').includes(searchCommande);
    return matchStatut && matchSearch;
  });

  const TABS = [
    { id: 'commandes', label: '📦 Commandes', badge: commandesEnAttente },
    { id: 'produits', label: '🛒 Produits' },
    { id: 'stats', label: '📊 Statistiques' },
  ];

  return (
    <div style={{ padding: '24px 16px', maxWidth: '1300px', margin: '0 auto' }}>

      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, #0f2817, ${G})`, borderRadius: '16px', padding: '24px 28px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ color: '#a8f0b8', fontSize: '11px', fontWeight: 700, letterSpacing: '2px', marginBottom: '4px' }}>PANNEAU ADMINISTRATEUR</div>
          <h1 style={{ color: '#fff', fontSize: '22px', fontWeight: 900, margin: 0 }}>👑 Gali-Tech Admin</h1>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
          {[
            { label: 'En attente', value: commandesEnAttente, color: '#fbbf24' },
            { label: 'Livrées', value: commandesLivrees, color: '#34d399' },
            { label: 'Clients', value: uniqueClients, color: '#60a5fa' },
            { label: 'Revenus', value: fmt(totalRevenuConfirme) + ' F', color: '#a78bfa' },
          ].map(stat => (
            <div key={stat.label} style={{ background: 'rgba(255,255,255,0.08)', padding: '10px 14px', borderRadius: '10px', textAlign: 'center' }}>
              <div style={{ color: stat.color, fontWeight: 900, fontSize: '18px' }}>{stat.value}</div>
              <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '10px', marginTop: '2px' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id as any)}
            style={{ padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '13px', position: 'relative', transition: 'all 0.2s', background: activeTab === tab.id ? `linear-gradient(135deg, ${G}, #2d8a40)` : '#fff', color: activeTab === tab.id ? '#fff' : '#555', boxShadow: activeTab === tab.id ? `0 4px 12px rgba(26,107,42,0.3)` : '0 1px 4px rgba(0,0,0,0.08)' }}>
            {tab.label}
            {tab.badge ? <span style={{ position: 'absolute', top: '-6px', right: '-6px', background: '#ef4444', color: '#fff', borderRadius: '10px', padding: '1px 6px', fontSize: '10px', fontWeight: 900 }}>{tab.badge}</span> : null}
          </button>
        ))}
      </div>

      {/* ── COMMANDES ── */}
      {activeTab === 'commandes' && (
        <div>
          <div style={{ background: '#fff', borderRadius: '12px', padding: '14px', marginBottom: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input placeholder="🔍 Rechercher client, ville, téléphone..." value={searchCommande} onChange={e => setSearchCommande(e.target.value)}
              style={{ flex: 1, minWidth: '200px', padding: '10px 14px', border: '2px solid #e0e0e0', borderRadius: '8px', fontSize: '13px', outline: 'none' }} />
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {['tous', ...Object.keys(STATUT_CONFIG)].map(s => (
                <button key={s} onClick={() => setFilterStatut(s)}
                  style={{ padding: '7px 12px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '11px', fontWeight: 700, background: filterStatut === s ? G : '#f0f0f0', color: filterStatut === s ? '#fff' : '#555' }}>
                  {s === 'tous' ? 'Toutes' : STATUT_CONFIG[s]?.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {filteredCommandes.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px', color: '#aaa', background: '#fff', borderRadius: '14px' }}>
                <div style={{ fontSize: '40px', marginBottom: '10px' }}>📭</div>
                <div style={{ fontWeight: 700 }}>Aucune commande</div>
              </div>
            ) : filteredCommandes.map(c => {
              const sc = STATUT_CONFIG[c.statut] || STATUT_CONFIG.en_attente;
              return (
                <div key={c.id} style={{ background: '#fff', borderRadius: '14px', overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', border: `1px solid ${c.statut === 'en_attente' ? '#fde68a' : '#f0f0f0'}` }}>
                  <div style={{ padding: '16px 20px', background: c.statut === 'en_attente' ? '#fffbeb' : '#fafafa', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', borderBottom: '1px solid #f0f0f0' }}>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: '#1a2e1a' }}>👤 {c.userName || c.userEmail || 'Client anonyme'}</div>
                      <div style={{ fontSize: '11px', color: '#888', marginTop: '2px' }}>
                        {new Date(c.dateCreation).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        {c.ville && ` • 📍 ${c.ville}`}
                        {c.telephone && ` • 📞 ${c.telephone}`}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ background: sc.bg, color: sc.color, padding: '5px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 700 }}>{sc.label}</span>
                      <span style={{ fontWeight: 900, fontSize: '16px', color: G }}>{fmt(c.total || 0)} F</span>
                    </div>
                  </div>
                  <div style={{ padding: '14px 20px' }}>
                    {c.items?.map((item: any, idx: number) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '5px 0', borderBottom: '1px solid #f8f8f8' }}>
                        <span>{item.quantity}× {item.product?.nom}</span>
                        <span style={{ fontWeight: 700, color: G }}>{fmt((item.product?.prix || 0) * item.quantity)} F</span>
                      </div>
                    ))}
                    <div style={{ marginTop: '10px', fontSize: '12px', color: '#666', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                      {c.datePrevue && <span>📅 <strong>{new Date(c.datePrevue).toLocaleDateString('fr-FR')}</strong></span>}
                      {c.modePaiement && <span>💳 <strong>{c.modePaiement === 'livraison' ? 'À la livraison' : c.modePaiement === 'wave' ? 'Wave' : 'Orange Money'}</strong></span>}
                      {c.adresse && <span>🏠 {c.adresse}</span>}
                    </div>
                    {c.note && <div style={{ marginTop: '8px', fontSize: '12px', color: '#777', background: '#f9f9f9', padding: '8px 12px', borderRadius: '8px' }}>📝 {c.note}</div>}
                  </div>
                  <div style={{ padding: '12px 20px', background: '#fafafa', display: 'flex', gap: '8px', flexWrap: 'wrap', borderTop: '1px solid #f0f0f0' }}>
                    {sc.next && (
                      <button onClick={() => updateStatut(c.id, sc.next!)}
                        style={{ padding: '9px 18px', background: `linear-gradient(135deg, ${G}, #2d8a40)`, color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>
                        {sc.nextLabel}
                      </button>
                    )}
                    {c.statut !== 'annulee' && c.statut !== 'livree' && (
                      <button onClick={() => updateStatut(c.id, 'annulee')}
                        style={{ padding: '9px 18px', background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>
                        ❌ Annuler
                      </button>
                    )}
                    <button onClick={() => deleteCommande(c.id)}
                      style={{ padding: '9px 14px', background: '#f5f5f5', color: '#888', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '12px', cursor: 'pointer', marginLeft: 'auto' }}>
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── PRODUITS ── */}
      {activeTab === 'produits' && (
        <div>
          {!showProduitForm ? (
            <button onClick={() => setShowProduitForm(true)}
              style={{ marginBottom: '16px', padding: '11px 22px', background: `linear-gradient(135deg, ${G}, #2d8a40)`, color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>
              + Ajouter un produit
            </button>
          ) : (
            <div style={{ background: '#fff', borderRadius: '14px', padding: '24px', marginBottom: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)', border: `2px solid ${G}20` }}>
              <h3 style={{ fontWeight: 800, marginBottom: '18px', color: '#1a2e1a' }}>{editingProduit ? '✏️ Modifier le produit' : '+ Nouveau produit'}</h3>
              <form onSubmit={handleSaveProduit} style={{ display: 'grid', gap: '14px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '4px' }}>Nom du produit *</label>
                    <input required value={pNom} onChange={e => setPNom(e.target.value)} placeholder="Ex: Aliment Démarrage Chair" style={{ width: '100%', padding: '10px', border: '2px solid #e0e0e0', borderRadius: '8px', fontSize: '13px', boxSizing: 'border-box', outline: 'none' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '4px' }}>Catégorie *</label>
                    <select value={pCat} onChange={e => setPCat(e.target.value)} style={{ width: '100%', padding: '10px', border: '2px solid #e0e0e0', borderRadius: '8px', fontSize: '13px', outline: 'none' }}>
                      <option value="poussins">🐣 Poussins</option>
                      <option value="aliments_chair">🌾 Aliments Chair</option>
                      <option value="aliments_pondeuse">🌿 Aliments Pondeuse</option>
                      <option value="materiel">🛠️ Matériel & Santé</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '4px' }}>Prix (XOF) *</label>
                    <input required type="number" min="0" value={pPrix} onChange={e => setPPrix(e.target.value)} placeholder="Ex: 18500" style={{ width: '100%', padding: '10px', border: '2px solid #e0e0e0', borderRadius: '8px', fontSize: '13px', boxSizing: 'border-box', outline: 'none' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '4px' }}>Unité</label>
                    <input value={pUnite} onChange={e => setPUnite(e.target.value)} placeholder="sac 50kg, sujet, pièce..." style={{ width: '100%', padding: '10px', border: '2px solid #e0e0e0', borderRadius: '8px', fontSize: '13px', boxSizing: 'border-box', outline: 'none' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '4px' }}>Badge (optionnel)</label>
                    <input value={pBadge} onChange={e => setPBadge(e.target.value)} placeholder="Ex: Bestseller, Nouveau" style={{ width: '100%', padding: '10px', border: '2px solid #e0e0e0', borderRadius: '8px', fontSize: '13px', boxSizing: 'border-box', outline: 'none' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '4px' }}>Stock disponible</label>
                    <input type="number" min="0" value={pStock} onChange={e => setPStock(e.target.value)} placeholder="Ex: 500" style={{ width: '100%', padding: '10px', border: '2px solid #e0e0e0', borderRadius: '8px', fontSize: '13px', boxSizing: 'border-box', outline: 'none' }} />
                  </div>
                </div>

                {/* ✅ Champ image amélioré */}
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '6px' }}>🖼️ Image du produit</label>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <button type="button" onClick={() => { setImageMode('emoji'); setPImage('🐣'); }}
                      style={{ padding: '7px 14px', borderRadius: '8px', border: `2px solid ${imageMode === 'emoji' ? G : '#e0e0e0'}`, background: imageMode === 'emoji' ? '#f0f7f0' : '#fff', color: imageMode === 'emoji' ? G : '#555', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>
                      😀 Emoji
                    </button>
                    <button type="button" onClick={() => { setImageMode('url'); setPImage(''); }}
                      style={{ padding: '7px 14px', borderRadius: '8px', border: `2px solid ${imageMode === 'url' ? G : '#e0e0e0'}`, background: imageMode === 'url' ? '#f0f7f0' : '#fff', color: imageMode === 'url' ? G : '#555', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>
                      🔗 Lien URL
                    </button>
                  </div>

                  {imageMode === 'emoji' ? (
                    <div>
                      <input value={pImage} onChange={e => setPImage(e.target.value)} placeholder="Collez un emoji ex: 🐣 🌾 💊"
                        style={{ width: '100%', padding: '10px', border: '2px solid #e0e0e0', borderRadius: '8px', fontSize: '24px', boxSizing: 'border-box', outline: 'none' }} />
                      <div style={{ marginTop: '8px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {['🐣', '🐥', '🌾', '🌿', '🥣', '💧', '🚰', '🔥', '💡', '💊', '🧪', '🧴', '🌡️', '📦'].map(em => (
                          <button key={em} type="button" onClick={() => setPImage(em)}
                            style={{ fontSize: '20px', padding: '4px 8px', border: `2px solid ${pImage === em ? G : '#e0e0e0'}`, borderRadius: '8px', cursor: 'pointer', background: pImage === em ? '#f0f7f0' : '#fff' }}>
                            {em}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <input value={pImage} onChange={e => setPImage(e.target.value)} placeholder="https://exemple.com/image.jpg"
                        style={{ width: '100%', padding: '10px', border: '2px solid #e0e0e0', borderRadius: '8px', fontSize: '13px', boxSizing: 'border-box', outline: 'none' }} />
                      {pImage && (pImage.startsWith('http') || pImage.startsWith('/')) && (
                        <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img src={pImage} alt="aperçu" style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '10px', border: '2px solid #e0e0e0' }}
                            onError={(e) => { (e.target as HTMLImageElement).src = ''; }} />
                          <span style={{ fontSize: '12px', color: '#888' }}>Aperçu de l'image</span>
                        </div>
                      )}
                      <p style={{ fontSize: '11px', color: '#888', marginTop: '6px' }}>
                        💡 Copiez le lien d'une image depuis Google Images : clic droit → "Copier l'adresse de l'image"
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '4px' }}>Description</label>
                  <textarea value={pDesc} onChange={e => setPDesc(e.target.value)} rows={2} placeholder="Description courte du produit..."
                    style={{ width: '100%', padding: '10px', border: '2px solid #e0e0e0', borderRadius: '8px', fontSize: '13px', boxSizing: 'border-box', resize: 'none', outline: 'none' }} />
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="button" onClick={resetProduitForm} style={{ flex: 1, padding: '11px', background: '#f0f0f0', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>Annuler</button>
                  <button type="submit" style={{ flex: 2, padding: '11px', background: `linear-gradient(135deg, ${G}, #2d8a40)`, color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>
                    {editingProduit ? '✅ Enregistrer' : '✅ Ajouter le produit'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Grille produits en cartes */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '14px' }}>
            {produits.map(p => (
              <div key={p.id} style={{ background: '#fff', borderRadius: '14px', overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', border: p.actif === false ? '2px solid #fee2e2' : '1px solid #f0f0f0' }}>
                <div style={{ background: 'linear-gradient(135deg, #e8f5e9, #f5fbf5)', padding: '20px', textAlign: 'center', position: 'relative', minHeight: '90px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ProduitImage image={p.image} size={56} />
                  {p.badge && <span style={{ position: 'absolute', top: '8px', right: '8px', background: G, color: '#fff', fontSize: '9px', fontWeight: 700, padding: '3px 7px', borderRadius: '8px' }}>{p.badge}</span>}
                  <span style={{ position: 'absolute', top: '8px', left: '8px', background: p.actif !== false ? '#d1fae5' : '#fee2e2', color: p.actif !== false ? '#065f46' : '#991b1b', fontSize: '9px', fontWeight: 700, padding: '3px 7px', borderRadius: '8px' }}>
                    {p.actif !== false ? '✅ Actif' : '❌ Masqué'}
                  </span>
                </div>
                <div style={{ padding: '14px' }}>
                  <div style={{ fontWeight: 800, fontSize: '13px', color: '#1a2e1a', marginBottom: '3px' }}>{p.nom}</div>
                  <div style={{ fontSize: '11px', color: '#aaa', marginBottom: '8px' }}>{p.categorie?.replace(/_/g, ' ')} • {p.unite}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontWeight: 900, fontSize: '15px', color: G }}>{fmt(p.prix)} F</span>
                    <span style={{ fontSize: '11px', color: (p.stock || 0) < 50 ? '#e65c00' : '#888', fontWeight: 600 }}>Stock: {p.stock || '∞'}</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                    <button onClick={() => handleEditProduit(p)} style={{ padding: '9px 6px', background: `linear-gradient(135deg, ${G}, #2d8a40)`, color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '11px' }}>✏️ Modifier</button>
                    <button onClick={() => toggleProduitActif(p)} style={{ padding: '9px 6px', background: p.actif !== false ? '#fff3cd' : '#e8f5e9', color: p.actif !== false ? '#b45309' : G, border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '11px' }}>
                      {p.actif !== false ? '🙈 Masquer' : '👁️ Activer'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── STATS ── */}
      {activeTab === 'stats' && (
        <div style={{ display: 'grid', gap: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
            {[
              { label: 'Total commandes', value: commandes.length, icon: '📦', color: '#3b82f6' },
              { label: 'En attente', value: commandes.filter(c => c.statut === 'en_attente').length, icon: '⏳', color: '#f59e0b' },
              { label: 'En livraison', value: commandes.filter(c => c.statut === 'en_livraison').length, icon: '🚚', color: '#8b5cf6' },
              { label: 'Livrées', value: commandesLivrees, icon: '✅', color: '#10b981' },
              { label: 'Annulées', value: commandes.filter(c => c.statut === 'annulee').length, icon: '❌', color: '#ef4444' },
              { label: 'Clients uniques', value: uniqueClients, icon: '👥', color: '#06b6d4' },
              { label: 'Revenus confirmés', value: fmt(totalRevenuConfirme) + ' F', icon: '💰', color: G },
              { label: 'Panier moyen', value: commandes.length > 0 ? fmt(Math.round(commandes.reduce((s, c) => s + (c.total || 0), 0) / commandes.length)) + ' F' : '—', icon: '🛒', color: '#f97316' },
            ].map(stat => (
              <div key={stat.label} style={{ background: '#fff', borderRadius: '14px', padding: '20px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}>
                <div style={{ fontSize: '28px', marginBottom: '8px' }}>{stat.icon}</div>
                <div style={{ fontSize: '22px', fontWeight: 900, color: stat.color, marginBottom: '4px' }}>{stat.value}</div>
                <div style={{ fontSize: '12px', color: '#888', fontWeight: 600 }}>{stat.label}</div>
              </div>
            ))}
          </div>
          <div style={{ background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}>
            <h3 style={{ fontWeight: 800, marginBottom: '16px', color: '#1a2e1a' }}>🏆 Produits les plus commandés</h3>
            {(() => {
              const prodCount: Record<string, { nom: string; qty: number; revenus: number }> = {};
              commandes.forEach(c => {
                c.items?.forEach((item: any) => {
                  const id = item.product?.id || item.product?.nom;
                  if (!prodCount[id]) prodCount[id] = { nom: item.product?.nom, qty: 0, revenus: 0 };
                  prodCount[id].qty += item.quantity;
                  prodCount[id].revenus += (item.product?.prix || 0) * item.quantity;
                });
              });
              return Object.values(prodCount).sort((a, b) => b.qty - a.qty).slice(0, 8).map((p, i) => (
                <div key={p.nom} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '16px', fontWeight: 900, color: i < 3 ? '#f59e0b' : '#ccc', width: '24px' }}>#{i + 1}</span>
                    <span style={{ fontWeight: 600, fontSize: '13px' }}>{p.nom}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, color: G, fontSize: '13px' }}>{p.qty} unités</div>
                    <div style={{ fontSize: '11px', color: '#888' }}>{fmt(p.revenus)} F</div>
                  </div>
                </div>
              ));
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
