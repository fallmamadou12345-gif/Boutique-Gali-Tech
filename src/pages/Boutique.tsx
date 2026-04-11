import React, { useState, useEffect } from 'react';
import { collection, addDoc, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { toast } from 'sonner';

export const SHOP_PRODUCTS = [
  // Poussins Chair
  { id: 'p1', nom: 'Poussin Chair Ross 308', categorie: 'poussins', sousCat: 'chair', prix: 500, unite: 'sujet', image: '🐣', badge: 'Bestseller', desc: "Poussin d'un jour. Croissance rapide, excellente conversion alimentaire. Idéal pour les élevages intensifs.", stock: 5000 },
  { id: 'p2', nom: 'Poussin Chair Cobb 500', categorie: 'poussins', sousCat: 'chair', prix: 500, unite: 'sujet', image: '🐣', badge: '', desc: "Poussin d'un jour. Très robuste, excellent rendement viande. Adapté au climat sénégalais.", stock: 3000 },
  { id: 'p3', nom: 'Poussin Chair Hubbard', categorie: 'poussins', sousCat: 'chair', prix: 450, unite: 'sujet', image: '🐣', badge: 'Économique', desc: "Souche rustique à croissance rapide. Bonne résistance aux maladies. Excellent rapport qualité/prix.", stock: 2000 },
  { id: 'p4', nom: 'Poussin Pondeuse ISA Brown', categorie: 'poussins', sousCat: 'pondeuse', prix: 750, unite: 'sujet', image: '🐥', badge: 'Top Ponte', desc: "Future pondeuse haute performance. 300+ œufs/an. Très docile et adaptée aux cages.", stock: 4000 },
  { id: 'p5', nom: 'Poussin Pondeuse Lohmann Brown', categorie: 'poussins', sousCat: 'pondeuse', prix: 750, unite: 'sujet', image: '🐥', badge: '', desc: "Excellente qualité de coquille et pic de ponte élevé. Longévité supérieure.", stock: 2500 },
  { id: 'p6', nom: 'Poussin Pondeuse Dekalb White', categorie: 'poussins', sousCat: 'pondeuse', prix: 800, unite: 'sujet', image: '🐥', badge: 'Premium', desc: "Pondeuse d'œufs blancs. Très bonne persistance de ponte. Consommation alimentaire faible.", stock: 1500 },
  // Aliments Chair
  { id: 'ac1', nom: 'Aliment Démarrage Chair', categorie: 'aliments_chair', sousCat: 'demarrage', prix: 18500, unite: 'sac 50kg', image: '🌾', badge: '0-14j', desc: "Haute teneur en protéines (23%). Miettes. Pour poussins chair de 0 à 14 jours. Avec anticoccidien.", stock: 200 },
  { id: 'ac2', nom: 'Aliment Croissance Chair', categorie: 'aliments_chair', sousCat: 'croissance', prix: 17500, unite: 'sac 50kg', image: '🌾', badge: '15-28j', desc: "Granulés équilibrés (20% PB). Développement musculaire optimal. Pour poulets de 15 à 28 jours.", stock: 300 },
  { id: 'ac3', nom: 'Aliment Finition Chair', categorie: 'aliments_chair', sousCat: 'finition', prix: 17000, unite: 'sac 50kg', image: '🌾', badge: '29j+', desc: "Haute énergie (3200 EM). Sans anticoccidien. Engraissement final. Retrait 7j avant abattage.", stock: 250 },
  // Aliments Pondeuse
  { id: 'ap1', nom: 'Aliment Poussin Pondeuse 1er Âge', categorie: 'aliments_pondeuse', sousCat: '1er_age', prix: 19000, unite: 'sac 50kg', image: '🌿', badge: '0-8 sem', desc: "Démarrage poulettes. Riche en protéines (20%). Développement osseux et organes reproducteurs.", stock: 150 },
  { id: 'ap2', nom: 'Aliment Poulette 2ème Âge', categorie: 'aliments_pondeuse', sousCat: '2e_age', prix: 16500, unite: 'sac 50kg', image: '🌿', badge: '9-17 sem', desc: "Croissance poulettes (16% PB). Contrôle du poids vif pour une bonne uniformité du troupeau.", stock: 200 },
  { id: 'ap3', nom: 'Aliment Pré-Ponte', categorie: 'aliments_pondeuse', sousCat: 'pre_ponte', prix: 17500, unite: 'sac 50kg', image: '🌿', badge: '18-20 sem', desc: "Transition vers la ponte. Enrichi en calcium (2.5%) pour constitution des réserves osseuses.", stock: 120 },
  { id: 'ap4', nom: 'Aliment Pic de Ponte', categorie: 'aliments_pondeuse', sousCat: 'pic_ponte', prix: 18500, unite: 'sac 50kg', image: '🌿', badge: '21-45 sem', desc: "Soutien maximal du pic de ponte (>85%). Très riche en calcium (3.8%), acides aminés essentiels.", stock: 350 },
  { id: 'ap5', nom: 'Aliment Ponte 2ème Phase', categorie: 'aliments_pondeuse', sousCat: 'ponte2', prix: 17000, unite: 'sac 50kg', image: '🌿', badge: '45+ sem', desc: "Post-pic de ponte. Calcium renforcé (4%) pour la qualité de coquille. Maintien production.", stock: 200 },
  // Matériel
  { id: 'm1', nom: 'Mangeoire Linéaire 1er Âge', categorie: 'materiel', sousCat: 'mangeoires', prix: 1500, unite: 'pièce', image: '🥣', badge: '', desc: "Mangeoire plateau adaptée aux poussins. Capacité 1kg.", stock: 500 },
  { id: 'm2', nom: 'Mangeoire Tubulaire 5kg', categorie: 'materiel', sousCat: 'mangeoires', prix: 4500, unite: 'pièce', image: '🥣', badge: 'Populaire', desc: "Mangeoire suspendue anti-gaspillage. Capacité 5kg.", stock: 300 },
  { id: 'm3', nom: 'Abreuvoir Siphoïde 5L', categorie: 'materiel', sousCat: 'abreuvoirs', prix: 2500, unite: 'pièce', image: '💧', badge: '', desc: "Abreuvoir manuel 5 litres. Facile à nettoyer.", stock: 400 },
  { id: 'm4', nom: 'Abreuvoir Cloche Automatique', categorie: 'materiel', sousCat: 'abreuvoirs', prix: 8000, unite: 'pièce', image: '🚰', badge: 'Auto', desc: "Abreuvoir cloche sur réseau d'eau. Régulation automatique.", stock: 150 },
  { id: 'm5', nom: 'Éleveuse à Gaz Radiant', categorie: 'materiel', sousCat: 'chauffage', prix: 45000, unite: 'pièce', image: '🔥', badge: '500-1000 sujets', desc: "Chauffage radiant au gaz. Couvre 500 à 1000 poussins.", stock: 50 },
  { id: 'm6', nom: 'Lampe Chauffante 250W', categorie: 'materiel', sousCat: 'chauffage', prix: 8500, unite: 'pièce', image: '💡', badge: '', desc: "Lampe infrarouge 250W pour petits lots.", stock: 200 },
  { id: 'm7', nom: 'Vitamines Anti-Stress', categorie: 'materiel', sousCat: 'sante', prix: 3500, unite: 'sachet 100g', image: '💊', badge: 'Essentiel', desc: "Complexe vitaminé (A, D3, E, C). Anti-stress à l'arrivée.", stock: 500 },
  { id: 'm8', nom: 'Anticoccidien Poudre', categorie: 'materiel', sousCat: 'sante', prix: 4500, unite: 'sachet 100g', image: '🧪', badge: '', desc: "Traitement et prévention de la coccidiose. Amprolium 20%.", stock: 300 },
  { id: 'm9', nom: 'Désinfectant Virucide 1L', categorie: 'materiel', sousCat: 'sante', prix: 6500, unite: 'bidon 1L', image: '🧴', badge: 'Biosécurité', desc: "Désinfectant à large spectre. Efficace contre virus et bactéries.", stock: 200 },
  { id: 'm10', nom: 'Thermomètre Ambiance', categorie: 'materiel', sousCat: 'equipement', prix: 2000, unite: 'pièce', image: '🌡️', badge: '', desc: "Thermomètre analogique mural. Contrôle la température du poulailler.", stock: 300 },
];

const CATEGORIES = [
  { id: 'tout', label: 'Tout', icon: '🏪' },
  { id: 'poussins', label: 'Poussins', icon: '🐣' },
  { id: 'aliments_chair', label: 'Aliments Chair', icon: '🌾' },
  { id: 'aliments_pondeuse', label: 'Aliments Pondeuse', icon: '🌿' },
  { id: 'materiel', label: 'Matériel & Santé', icon: '🛠️' },
];

const fmt = (n: number) => n.toLocaleString('fr-FR');

type CartItem = { product: any; quantity: number };

// ✅ Helper pour afficher image ou emoji
function ProduitImg({ image, size = 48 }: { image: string; size?: number }) {
  const isUrl = image?.startsWith('http') || image?.startsWith('/');
  if (isUrl) {
    return <img src={image} alt="" style={{ width: size, height: size, objectFit: 'contain', borderRadius: '8px', maxWidth: '100%' }} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />;
  }
  return <span style={{ fontSize: size }}>{image || '📦'}</span>;
}

export function Boutique({ setActivePage }: { setActivePage: (p: string) => void }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [filter, setFilter] = useState('tout');
  const [search, setSearch] = useState('');
  const [step, setStep] = useState<'shop' | 'checkout'>('shop');
  const [datePrevue, setDatePrevue] = useState('');
  const [adresse, setAdresse] = useState('');
  const [telephone, setTelephone] = useState('');
  const [ville, setVille] = useState('');
  const [paiement, setPaiement] = useState<'livraison' | 'wave' | 'orange'>('livraison');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [produits, setProduits] = useState<any[]>(SHOP_PRODUCTS);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'shop_products'), snap => {
      // ✅ Map Firestore par ID
      const firestoreMap: Record<string, any> = {};
      snap.docs.forEach(d => {
        firestoreMap[d.id] = { ...d.data(), id: d.id };
      });

      // ✅ Merger les produits de base avec Firestore
      const merged: any[] = SHOP_PRODUCTS.map(p => {
        const fp = firestoreMap[p.id];
        if (fp) {
          // Firestore a ce produit → utiliser ses données (actif, image, prix...)
          return { ...p, ...fp };
        }
        // Pas dans Firestore → produit de base, actif par défaut
        return { ...p, actif: true };
      });

      // ✅ Ajouter les produits custom ajoutés depuis l'Admin
      snap.docs.forEach(d => {
        const fp = { ...d.data(), id: d.id } as any;
        const existsInBase = SHOP_PRODUCTS.some(p => p.id === fp.id);
        if (!existsInBase) merged.push(fp);
      });

      // ✅ Filtrer : cacher seulement ceux explicitement masqués (actif === false)
      setProduits(merged.filter(p => p.actif !== false));
    });
    return unsub;
  }, []);

  const addToCart = (product: any) => {
    setCart(prev => {
      const existing = prev.find(i => i.product.id === product.id);
      if (existing) return prev.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { product, quantity: 1 }];
    });
    toast.success(`${product.nom} ajouté au panier`);
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(i => i.product.id === id ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i).filter(i => i.quantity > 0));
  };

  const totalCart = cart.reduce((acc, i) => acc + i.product.prix * i.quantity, 0);
  const totalItems = cart.reduce((acc, i) => acc + i.quantity, 0);

  const filteredProducts = produits.filter(p => {
    const matchCat = filter === 'tout' || p.categorie === filter;
    const matchSearch = !search || p.nom.toLowerCase().includes(search.toLowerCase()) || (p.desc || '').toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) { toast.error('Veuillez vous connecter pour commander.'); return; }
    if (cart.length === 0) { toast.error('Votre panier est vide.'); return; }
    setLoading(true);
    try {
      await addDoc(collection(db, 'commandes'), {
        userId: auth.currentUser.uid,
        userEmail: auth.currentUser.email,
        userName: auth.currentUser.displayName,
        items: cart,
        total: totalCart,
        datePrevue,
        adresse,
        ville,
        telephone,
        modePaiement: paiement,
        note,
        statut: 'en_attente',
        dateCreation: new Date().toISOString(),
      });
      toast.success('🎉 Commande passée avec succès !');
      setCart([]);
      setStep('shop');
      setAdresse(''); setVille(''); setTelephone(''); setNote(''); setDatePrevue('');
      setActivePage('commandes');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'commandes');
    } finally {
      setLoading(false);
    }
  };

  const G = '#1a6b2a';
  const GL = '#2d8a40';

  return (
    <div style={{ minHeight: '100vh', background: '#f5f7f5' }}>

      {/* Modal détail produit */}
      {selectedProduct && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
          onClick={() => setSelectedProduct(null)}>
          <div style={{ background: '#fff', borderRadius: '20px', maxWidth: '460px', width: '100%', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.25)' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ background: `linear-gradient(135deg, ${G}, ${GL})`, padding: '36px', textAlign: 'center' }}>
              <ProduitImg image={selectedProduct.image} size={72} />
              {selectedProduct.badge && <div style={{ marginTop: '8px' }}><span style={{ background: 'rgba(255,255,255,0.25)', color: '#fff', fontSize: '11px', padding: '4px 12px', borderRadius: '20px', fontWeight: 700 }}>{selectedProduct.badge}</span></div>}
            </div>
            <div style={{ padding: '28px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#1a2e1a', marginBottom: '8px' }}>{selectedProduct.nom}</h2>
              <p style={{ color: '#666', fontSize: '13px', lineHeight: 1.6, marginBottom: '20px' }}>{selectedProduct.desc}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', padding: '14px', background: '#f0f7f0', borderRadius: '12px' }}>
                <div>
                  <div style={{ fontSize: '24px', fontWeight: 900, color: G }}>{fmt(selectedProduct.prix)} XOF</div>
                  <div style={{ fontSize: '11px', color: '#888' }}>par {selectedProduct.unite}</div>
                </div>
                <div style={{ fontSize: '12px', color: (selectedProduct.stock || 0) > 100 ? G : '#e65c00', fontWeight: 700 }}>
                  {(selectedProduct.stock || 0) > 100 ? '✅ En stock' : '⚠️ Limité'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button style={{ flex: 1, padding: '12px', background: '#f0f0f0', border: 'none', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }} onClick={() => setSelectedProduct(null)}>Fermer</button>
                <button style={{ flex: 2, padding: '12px', background: `linear-gradient(135deg, ${G}, ${GL})`, color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}
                  onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }}>
                  🛒 Ajouter au panier
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 'shop' ? (
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '20px 16px' }}>

          {/* Hero */}
          <div style={{ background: `linear-gradient(135deg, #112b17 0%, #1a5229 50%, ${G} 100%)`, borderRadius: '18px', padding: '32px', marginBottom: '24px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', paddingRight: '20px', fontSize: '100px', opacity: 0.08 }}>🐔</div>
            <div style={{ position: 'relative' }}>
              <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.12)', color: '#a8f0b8', fontSize: '11px', fontWeight: 700, padding: '4px 14px', borderRadius: '20px', marginBottom: '10px', letterSpacing: '1px' }}>
                🇸🇳 LIVRAISON DANS TOUT LE SÉNÉGAL
              </div>
              <h1 style={{ color: '#fff', fontSize: '26px', fontWeight: 900, marginBottom: '6px' }}>Boutique Gali-Tech</h1>
              <p style={{ color: '#a8f0b8', fontSize: '13px', marginBottom: '18px' }}>Poussins • Aliments • Matériel avicole — Qualité professionnelle</p>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {[`🐣 ${produits.filter(p => p.categorie === 'poussins').length} souches`, `🌾 ${produits.filter(p => p.categorie.includes('aliment')).length} aliments`, '💳 Wave & Orange Money', '🚚 Livraison partout'].map(t => (
                  <div key={t} style={{ background: 'rgba(255,255,255,0.1)', padding: '8px 14px', borderRadius: '8px', color: '#fff', fontSize: '12px', fontWeight: 600 }}>{t}</div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
            {/* Produits */}
            <div style={{ flex: 1, minWidth: 0 }}>
              {/* Recherche + Filtres */}
              <div style={{ background: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '16px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                <input type="text" placeholder="🔍 Rechercher un produit..." value={search} onChange={e => setSearch(e.target.value)}
                  style={{ width: '100%', padding: '11px 14px', border: '2px solid #e8f5e9', borderRadius: '10px', fontSize: '13px', marginBottom: '12px', outline: 'none', boxSizing: 'border-box' }} />
                <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '2px' }}>
                  {CATEGORIES.map(cat => (
                    <button key={cat.id} onClick={() => setFilter(cat.id)}
                      style={{ padding: '7px 14px', borderRadius: '20px', border: 'none', cursor: 'pointer', whiteSpace: 'nowrap', fontSize: '12px', fontWeight: 700, transition: 'all 0.2s', background: filter === cat.id ? `linear-gradient(135deg, ${G}, ${GL})` : '#f0f7f0', color: filter === cat.id ? '#fff' : '#2d6a35' }}>
                      {cat.icon} {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Grille */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '14px' }}>
                {filteredProducts.map(p => {
                  const inCart = cart.find(i => i.product.id === p.id);
                  return (
                    <div key={p.id} style={{ background: '#fff', borderRadius: '14px', overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', transition: 'all 0.2s', cursor: 'pointer' }}
                      onMouseOver={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'; (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 24px rgba(26,107,42,0.12)`; }}
                      onMouseOut={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 10px rgba(0,0,0,0.05)'; }}>
                      <div style={{ background: 'linear-gradient(135deg, #e8f5e9, #f5fbf5)', padding: '20px 16px', textAlign: 'center', position: 'relative', minHeight: '130px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        onClick={() => setSelectedProduct(p)}>
                        <ProduitImg image={p.image} size={80} />
                        {p.badge && <span style={{ position: 'absolute', top: '8px', right: '8px', background: G, color: '#fff', fontSize: '9px', fontWeight: 700, padding: '3px 7px', borderRadius: '8px' }}>{p.badge}</span>}
                      </div>
                      <div style={{ padding: '14px' }}>
                        <div style={{ fontSize: '12px', fontWeight: 800, color: '#1a2e1a', marginBottom: '4px', lineHeight: 1.3 }}>{p.nom}</div>
                        <div style={{ fontSize: '10px', color: '#999', marginBottom: '10px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.desc}</div>
                        <div style={{ fontSize: '16px', fontWeight: 900, color: G, marginBottom: '2px' }}>{fmt(p.prix)} <span style={{ fontSize: '10px', fontWeight: 400, color: '#aaa' }}>XOF/{p.unite}</span></div>
                        <button onClick={() => addToCart(p)}
                          style={{ width: '100%', padding: '9px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: 700, marginTop: '8px', background: inCart ? '#e8f5e9' : `linear-gradient(135deg, ${G}, ${GL})`, color: inCart ? G : '#fff' }}>
                          {inCart ? `✅ Dans le panier (${inCart.quantity})` : '🛒 Ajouter'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              {filteredProducts.length === 0 && (
                <div style={{ textAlign: 'center', padding: '60px', color: '#999' }}>
                  <div style={{ fontSize: '40px', marginBottom: '10px' }}>🔍</div>
                  <div style={{ fontWeight: 700 }}>Aucun produit trouvé</div>
                </div>
              )}
            </div>

            {/* Panier */}
            <div style={{ width: '340px', flexShrink: 0, position: 'sticky', top: '20px' }}>
              <div style={{ background: '#fff', borderRadius: '18px', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                <div style={{ background: `linear-gradient(135deg, ${G}, ${GL})`, padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#fff', fontWeight: 800, fontSize: '15px' }}>🛒 Mon Panier</span>
                  {totalItems > 0 && <span style={{ background: '#fff', color: G, borderRadius: '20px', padding: '2px 10px', fontSize: '12px', fontWeight: 700 }}>{totalItems} art.</span>}
                </div>
                <div style={{ padding: '16px', maxHeight: '48vh', overflowY: 'auto' }}>
                  {cart.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '36px 10px', color: '#bbb' }}>
                      <div style={{ fontSize: '44px', marginBottom: '8px' }}>🛍️</div>
                      <div style={{ fontSize: '13px', fontWeight: 600 }}>Panier vide</div>
                      <div style={{ fontSize: '11px', marginTop: '4px' }}>Ajoutez des produits !</div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {cart.map(item => (
                        <div key={item.product.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f8faf8', padding: '10px', borderRadius: '10px' }}>
                          <ProduitImg image={item.product.image} size={22} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: '11px', fontWeight: 700, color: '#1a2e1a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.product.nom}</div>
                            <div style={{ fontSize: '11px', color: G, fontWeight: 700 }}>{fmt(item.product.prix * item.quantity)} F</div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <button onClick={() => updateQty(item.product.id, -1)} style={{ width: '22px', height: '22px', borderRadius: '50%', border: '1px solid #ddd', background: '#fff', cursor: 'pointer', fontSize: '13px', fontWeight: 700 }}>-</button>
                            <span style={{ fontSize: '12px', fontWeight: 700, minWidth: '16px', textAlign: 'center' }}>{item.quantity}</span>
                            <button onClick={() => updateQty(item.product.id, 1)} style={{ width: '22px', height: '22px', borderRadius: '50%', border: '1px solid #ddd', background: '#fff', cursor: 'pointer', fontSize: '13px', fontWeight: 700 }}>+</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {cart.length > 0 && (
                  <div style={{ padding: '0 16px 16px' }}>
                    <div style={{ background: '#f0f7f0', borderRadius: '10px', padding: '12px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 900 }}>
                      <span style={{ color: '#1a2e1a' }}>Total</span>
                      <span style={{ color: G }}>{fmt(totalCart)} XOF</span>
                    </div>
                    {!auth.currentUser ? (
                      <div style={{ textAlign: 'center', padding: '10px', background: '#fff3e0', borderRadius: '8px', fontSize: '12px', color: '#e65c00', fontWeight: 600 }}>
                        🔐 Connectez-vous pour commander
                      </div>
                    ) : (
                      <button onClick={() => setStep('checkout')}
                        style={{ width: '100%', padding: '13px', background: `linear-gradient(135deg, ${G}, ${GL})`, color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 800, fontSize: '14px', cursor: 'pointer' }}>
                        Commander → {fmt(totalCart)} XOF
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

      ) : (
        // ── CHECKOUT ──
        <div style={{ maxWidth: '720px', margin: '0 auto', padding: '24px 16px' }}>
          <button onClick={() => setStep('shop')} style={{ background: 'none', border: 'none', color: G, fontWeight: 700, cursor: 'pointer', marginBottom: '20px', fontSize: '14px' }}>← Retour à la boutique</button>
          <h1 style={{ fontSize: '22px', fontWeight: 900, color: '#1a2e1a', marginBottom: '20px' }}>Finaliser ma commande</h1>
          <form onSubmit={handleCheckout} style={{ display: 'grid', gap: '18px' }}>

            {/* Récap */}
            <div style={{ background: '#fff', borderRadius: '14px', padding: '20px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}>
              <h3 style={{ fontWeight: 800, marginBottom: '14px', color: '#1a2e1a', fontSize: '15px' }}>📦 Récapitulatif ({totalItems} articles)</h3>
              {cart.map(item => (
                <div key={item.product.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f0f0', fontSize: '13px' }}>
                  <span style={{ fontWeight: 600 }}>{item.quantity}× {item.product.nom}</span>
                  <span style={{ fontWeight: 700, color: G }}>{fmt(item.product.prix * item.quantity)} F</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', fontSize: '17px', fontWeight: 900 }}>
                <span>Total</span><span style={{ color: G }}>{fmt(totalCart)} XOF</span>
              </div>
            </div>

            {/* Livraison */}
            <div style={{ background: '#fff', borderRadius: '14px', padding: '20px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}>
              <h3 style={{ fontWeight: 800, marginBottom: '14px', color: '#1a2e1a', fontSize: '15px' }}>📍 Informations de livraison</h3>
              <div style={{ display: 'grid', gap: '12px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>Ville / Région *</label>
                    <input required value={ville} onChange={e => setVille(e.target.value)} placeholder="Dakar, Thiès, Ziguinchor..." style={{ width: '100%', padding: '11px', border: '2px solid #e0e0e0', borderRadius: '9px', fontSize: '13px', boxSizing: 'border-box', outline: 'none' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>Téléphone *</label>
                    <input required value={telephone} onChange={e => setTelephone(e.target.value)} placeholder="77 123 45 67" style={{ width: '100%', padding: '11px', border: '2px solid #e0e0e0', borderRadius: '9px', fontSize: '13px', boxSizing: 'border-box', outline: 'none' }} />
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>Adresse complète *</label>
                  <textarea required value={adresse} onChange={e => setAdresse(e.target.value)} rows={2} placeholder="Quartier, rue, point de repère..." style={{ width: '100%', padding: '11px', border: '2px solid #e0e0e0', borderRadius: '9px', fontSize: '13px', boxSizing: 'border-box', resize: 'none', outline: 'none' }} />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>Date de livraison souhaitée *</label>
                  <input required type="date" value={datePrevue} onChange={e => setDatePrevue(e.target.value)} min={new Date().toISOString().split('T')[0]} style={{ width: '100%', padding: '11px', border: '2px solid #e0e0e0', borderRadius: '9px', fontSize: '13px', boxSizing: 'border-box', outline: 'none' }} />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>Note (optionnel)</label>
                  <textarea value={note} onChange={e => setNote(e.target.value)} rows={2} placeholder="Instructions spéciales..." style={{ width: '100%', padding: '11px', border: '2px solid #e0e0e0', borderRadius: '9px', fontSize: '13px', boxSizing: 'border-box', resize: 'none', outline: 'none' }} />
                </div>
              </div>
            </div>

            {/* Paiement */}
            <div style={{ background: '#fff', borderRadius: '14px', padding: '20px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}>
              <h3 style={{ fontWeight: 800, marginBottom: '14px', color: '#1a2e1a', fontSize: '15px' }}>💳 Mode de paiement</h3>
              <div style={{ display: 'grid', gap: '8px' }}>
                {[
                  { id: 'livraison', label: 'Paiement à la livraison', icon: '💵', desc: 'Payez en cash à la réception' },
                  { id: 'wave', label: 'Wave', icon: '🌊', desc: 'Lien de paiement Wave envoyé après confirmation' },
                  { id: 'orange', label: 'Orange Money', icon: '🟠', desc: 'Instructions Orange Money après confirmation' },
                ].map(opt => (
                  <label key={opt.id} onClick={() => setPaiement(opt.id as any)}
                    style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', border: `2px solid ${paiement === opt.id ? G : '#e0e0e0'}`, borderRadius: '10px', cursor: 'pointer', background: paiement === opt.id ? '#f0f7f0' : '#fff', transition: 'all 0.2s' }}>
                    <span style={{ fontSize: '24px' }}>{opt.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '13px', color: '#1a2e1a' }}>{opt.label}</div>
                      <div style={{ fontSize: '11px', color: '#888' }}>{opt.desc}</div>
                    </div>
                    {paiement === opt.id && <span style={{ color: G, fontWeight: 700, fontSize: '16px' }}>✓</span>}
                  </label>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading}
              style={{ width: '100%', padding: '16px', background: loading ? '#ccc' : `linear-gradient(135deg, ${G}, ${GL})`, color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 900, fontSize: '15px', cursor: loading ? 'not-allowed' : 'pointer', boxShadow: `0 4px 15px rgba(26,107,42,0.25)` }}>
              {loading ? '⏳ Envoi en cours...' : `✅ Confirmer ma commande — ${fmt(totalCart)} XOF`}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
