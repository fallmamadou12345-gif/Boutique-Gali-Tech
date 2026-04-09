import React, { useState, useEffect } from 'react';
import { collection, addDoc, onSnapshot, query, where, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { toast } from 'sonner';

const fmt = (n: number) => n.toLocaleString('fr-FR');

// ─────────────────────────────────────────
// CATALOGUE PRODUITS
// ─────────────────────────────────────────
export const SHOP_PRODUCTS = [
  // POUSSINS CHAIR
  { id: 'p1', nom: 'Poussin Chair Ross 308', categorie: 'poussins', sousCategorie: 'chair', prix: 500, unite: 'sujet', image: '🐣', badge: 'Bestseller', desc: 'Poussin d\'un jour, croissance ultra-rapide. Conversion alimentaire exceptionnelle. Idéal pour production intensive.', stock: 5000, minCommande: 50 },
  { id: 'p2', nom: 'Poussin Chair Cobb 500', categorie: 'poussins', sousCategorie: 'chair', prix: 500, unite: 'sujet', image: '🐣', badge: '', desc: 'Très robuste avec excellent rendement viande. Adapté aux conditions sénégalaises.', stock: 3000, minCommande: 50 },
  { id: 'p3', nom: 'Poussin Chair Hubbard', categorie: 'poussins', sousCategorie: 'chair', prix: 450, unite: 'sujet', image: '🐣', badge: 'Économique', desc: 'Bonne rusticité, idéal pour les petits élevages. Bonne résistance aux maladies.', stock: 2000, minCommande: 25 },
  { id: 'p4', nom: 'Poussin Pondeuse ISA Brown', categorie: 'poussins', sousCategorie: 'pondeuse', prix: 750, unite: 'sujet', image: '🐥', badge: 'Top Vente', desc: 'Future pondeuse haute performance. 300+ œufs/an. Ponte prolongée jusqu\'à 80 semaines.', stock: 4000, minCommande: 25 },
  { id: 'p5', nom: 'Poussin Pondeuse Lohmann Brown', categorie: 'poussins', sousCategorie: 'pondeuse', prix: 750, unite: 'sujet', image: '🐥', badge: '', desc: 'Excellente qualité de coquille, pic de ponte élevé (>92%). Très docile.', stock: 3500, minCommande: 25 },
  { id: 'p6', nom: 'Poussin Pondeuse Hy-Line', categorie: 'poussins', sousCategorie: 'pondeuse', prix: 800, unite: 'sujet', image: '🐥', badge: 'Premium', desc: 'Génétique premium, faible consommation alimentaire pour haute production.', stock: 1500, minCommande: 25 },
  { id: 'p7', nom: 'Poussin Local / Rustique', categorie: 'poussins', sousCategorie: 'local', prix: 300, unite: 'sujet', image: '🐓', badge: '', desc: 'Race locale adaptée, bonne résistance aux maladies. Idéal pour élevage semi-intensif.', stock: 2000, minCommande: 10 },

  // ALIMENTS CHAIR
  { id: 'ac1', nom: 'Aliment Démarrage Chair', categorie: 'aliments_chair', sousCategorie: 'demarrage', prix: 18500, unite: 'sac 50kg', image: '🌾', badge: '', desc: 'Formule haute protéine (22-23%) pour les 14 premiers jours. Miettes. SEPA Sénégal.', stock: 200, minCommande: 1 },
  { id: 'ac2', nom: 'Aliment Croissance Chair', categorie: 'aliments_chair', sousCategorie: 'croissance', prix: 17500, unite: 'sac 50kg', image: '🌾', badge: '', desc: 'Équilibré (20% protéines) pour développement musculaire optimal (15-28j). Granulés.', stock: 300, minCommande: 1 },
  { id: 'ac3', nom: 'Aliment Finition Chair', categorie: 'aliments_chair', sousCategorie: 'finition', prix: 17000, unite: 'sac 50kg', image: '🌾', badge: '', desc: 'Haute énergie (18% protéines) pour engraissement final (29j+). Sans anticoccidien.', stock: 250, minCommande: 1 },
  { id: 'ac4', nom: 'Aliment Démarrage Premium', categorie: 'aliments_chair', sousCategorie: 'demarrage', prix: 22000, unite: 'sac 50kg', image: '🌾', badge: 'Premium', desc: 'Pré-starter enrichi vitamines + probiotiques. Digestibilité maximale. Avicola Pro.', stock: 100, minCommande: 1 },

  // ALIMENTS PONDEUSE
  { id: 'ap1', nom: 'Aliment Poussin Pondeuse (0-8 sem)', categorie: 'aliments_pondeuse', sousCategorie: '1er_age', prix: 19000, unite: 'sac 50kg', image: '🌿', badge: '', desc: 'Démarrage poulettes 0-8 semaines. Développement osseux et organes reproducteurs.', stock: 150, minCommande: 1 },
  { id: 'ap2', nom: 'Aliment Poulette 2ème Âge (9-17 sem)', categorie: 'aliments_pondeuse', sousCategorie: '2eme_age', prix: 16500, unite: 'sac 50kg', image: '🌿', badge: '', desc: 'Croissance poulettes, contrôle poids vif pour uniformité troupeau (9-17 sem).', stock: 180, minCommande: 1 },
  { id: 'ap3', nom: 'Aliment Pré-Ponte (18-20 sem)', categorie: 'aliments_pondeuse', sousCategorie: 'pre_ponte', prix: 17500, unite: 'sac 50kg', image: '🌿', badge: '', desc: 'Enrichi calcium (2.5%) pour constitution réserves osseuses. Prépare les ovaires.', stock: 120, minCommande: 1 },
  { id: 'ap4', nom: 'Aliment Pic de Ponte (21-45 sem)', categorie: 'aliments_pondeuse', sousCategorie: 'pic_ponte', prix: 18500, unite: 'sac 50kg', image: '🌿', badge: 'Top Vente', desc: 'Soutien maximal pic de ponte >85%. Calcium 3.8%, acides aminés essentiels.', stock: 200, minCommande: 1 },
  { id: 'ap5', nom: 'Aliment Ponte 2ème Phase (45+ sem)', categorie: 'aliments_pondeuse', sousCategorie: '2eme_ponte', prix: 17000, unite: 'sac 50kg', image: '🌿', badge: '', desc: 'Maintien qualité coquille post-pic. Calcium 4.0%. Poules >45 semaines.', stock: 160, minCommande: 1 },
  { id: 'ap6', nom: 'Aliment Pondeuse Premium', categorie: 'aliments_pondeuse', sousCategorie: 'pic_ponte', prix: 21000, unite: 'sac 50kg', image: '🌿', badge: 'Premium', desc: 'Formule premium enrichie Oméga-3 et antioxydants. Taux de ponte exceptionnel.', stock: 80, minCommande: 1 },

  // MATÉRIEL AVICOLE
  { id: 'm1', nom: 'Mangeoire Poussin 1er Âge', categorie: 'materiel', sousCategorie: 'alimentation', prix: 1500, unite: 'pièce', image: '🥣', badge: '', desc: 'Mangeoire ronde 4kg adaptée aux poussins 0-3 semaines.', stock: 500, minCommande: 1 },
  { id: 'm2', nom: 'Mangeoire Tube Adulte', categorie: 'materiel', sousCategorie: 'alimentation', prix: 4500, unite: 'pièce', image: '🥣', badge: '', desc: 'Mangeoire tubulaire 10kg pour poulets adultes et pondeuses.', stock: 300, minCommande: 1 },
  { id: 'm3', nom: 'Abreuvoir Siphoïde 5L', categorie: 'materiel', sousCategorie: 'abreuvement', prix: 2500, unite: 'pièce', image: '💧', badge: '', desc: 'Abreuvoir siphoïde manuel 5 litres. Idéal poussins 0-3 semaines.', stock: 400, minCommande: 1 },
  { id: 'm4', nom: 'Abreuvoir Cloche Automatique', categorie: 'materiel', sousCategorie: 'abreuvement', prix: 8000, unite: 'pièce', image: '🚰', badge: '', desc: 'Abreuvoir cloche automatique sur réseau d\'eau. Pour 80-100 sujets.', stock: 150, minCommande: 1 },
  { id: 'm5', nom: 'Éleveuse à Gaz (500-1000 poussins)', categorie: 'materiel', sousCategorie: 'chauffage', prix: 45000, unite: 'pièce', image: '🔥', badge: '', desc: 'Chauffage radiant au gaz. Couvre 500 à 1000 poussins. Réglage température.', stock: 30, minCommande: 1 },
  { id: 'm6', nom: 'Éleveuse Électrique 500W', categorie: 'materiel', sousCategorie: 'chauffage', prix: 25000, unite: 'pièce', image: '💡', badge: 'Économique', desc: 'Éleveuse infrarouge électrique 500W. Pour 200-300 poussins. Économique.', stock: 50, minCommande: 1 },
  { id: 'm7', nom: 'Filet de Protection', categorie: 'materiel', sousCategorie: 'batiment', prix: 12000, unite: 'rouleau 50m', image: '🕸️', badge: '', desc: 'Filet anti-oiseaux et prédateurs. Maille 2cm. Rouleau de 50 mètres.', stock: 80, minCommande: 1 },
  { id: 'm8', nom: 'Litière (Sciure de bois)', categorie: 'materiel', sousCategorie: 'batiment', prix: 3500, unite: 'sac 25kg', image: '🪵', badge: '', desc: 'Sciure de bois séchée, absorbante. Idéale pour litière de poulailler.', stock: 200, minCommande: 1 },

  // SANTÉ & VITAMINES
  { id: 's1', nom: 'Vitamines Anti-Stress', categorie: 'sante', sousCategorie: 'vitamines', prix: 3500, unite: 'sachet 100g', image: '💊', badge: '', desc: 'Complexe vitaminé A, D3, E, C. Réduit le stress à l\'arrivée des poussins.', stock: 300, minCommande: 1 },
  { id: 's2', nom: 'Électrolytes Réhydratation', categorie: 'sante', sousCategorie: 'vitamines', prix: 2500, unite: 'sachet 100g', image: '💊', badge: '', desc: 'Réhydratation rapide après stress thermique ou transport. Dissoudre dans l\'eau.', stock: 250, minCommande: 1 },
  { id: 's3', nom: 'Anticoccidien (Amprolium)', categorie: 'sante', sousCategorie: 'medicaments', prix: 5500, unite: 'flacon 500ml', image: '🧴', badge: '', desc: 'Traitement et prévention coccidiose. Usage eau de boisson. 5ml/L pendant 5 jours.', stock: 150, minCommande: 1 },
  { id: 's4', nom: 'Vaccin Newcastle (HB1)', categorie: 'sante', sousCategorie: 'vaccins', prix: 4500, unite: 'dose 100 sujets', image: '💉', badge: 'Obligatoire', desc: 'Vaccin vivant atténué Newcastle souche HB1. Voie oculonasale. Conservation 4°C.', stock: 200, minCommande: 1 },
  { id: 's5', nom: 'Désinfectant Poulailler', categorie: 'sante', sousCategorie: 'hygiene', prix: 6500, unite: 'bidon 5L', image: '🧹', badge: '', desc: 'Désinfectant polyvalent bactéricide et virucide. Vide sanitaire entre deux bandes.', stock: 100, minCommande: 1 },
];

const CATEGORIES = [
  { id: 'tout', label: 'Tout', icon: '🏪' },
  { id: 'poussins', label: 'Poussins', icon: '🐣' },
  { id: 'aliments_chair', label: 'Aliments Chair', icon: '🌾' },
  { id: 'aliments_pondeuse', label: 'Aliments Pondeuse', icon: '🌿' },
  { id: 'materiel', label: 'Matériel', icon: '🛠️' },
  { id: 'sante', label: 'Santé & Vaccins', icon: '💊' },
];

const WILAYAS = [
  'Dakar','Thiès','Diourbel','Fatick','Kaolack','Kaffrine','Kolda','Louga',
  'Matam','Saint-Louis','Sédhiou','Tambacounda','Ziguinchor','Kédougou'
];

const PAIEMENTS = [
  { id: 'livraison', label: 'Paiement à la livraison', icon: '💵' },
  { id: 'wave', label: 'Wave', icon: '🌊' },
  { id: 'orange_money', label: 'Orange Money', icon: '🟠' },
];

type CartItem = { product: any; quantity: number };

export function Boutique({ setActivePage }: { setActivePage: (p: string) => void }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [filter, setFilter] = useState('tout');
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [checkoutStep, setCheckoutStep] = useState<0 | 1 | 2>(0); // 0=boutique, 1=infos, 2=confirmation
  const [isLoggedIn, setIsLoggedIn] = useState(!!auth.currentUser);

  // Formulaire commande
  const [nomClient, setNomClient] = useState('');
  const [telephone, setTelephone] = useState('');
  const [wilaya, setWilaya] = useState('');
  const [adresse, setAdresse] = useState('');
  const [datePrevue, setDatePrevue] = useState('');
  const [paiement, setPaiement] = useState('livraison');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(u => {
      setIsLoggedIn(!!u);
      if (u) {
        setNomClient(u.displayName || '');
      }
    });
    return unsub;
  }, []);

  const addToCart = (product: any, qty = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + qty } : item);
      return [...prev, { product, quantity: qty }];
    });
    toast.success(`${product.nom} ajouté au panier !`);
    setSelectedProduct(null);
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQ = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQ };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (productId: string) => setCart(prev => prev.filter(item => item.product.id !== productId));

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const totalCart = cart.reduce((acc, item) => acc + item.product.prix * item.quantity, 0);

  const filteredProducts = SHOP_PRODUCTS.filter(p => {
    const matchCat = filter === 'tout' || p.categorie === filter;
    const matchSearch = search === '' || p.nom.toLowerCase().includes(search.toLowerCase()) || p.desc.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) { toast.error('Connectez-vous pour passer commande.'); return; }
    if (cart.length === 0) { toast.error('Votre panier est vide.'); return; }

    try {
      await addDoc(collection(db, 'commandes'), {
        userId: auth.currentUser.uid,
        userEmail: auth.currentUser.email,
        nomClient,
        telephone,
        wilaya,
        adresse,
        items: cart.map(item => ({
          productId: item.product.id,
          nom: item.product.nom,
          categorie: item.product.categorie,
          prix: item.product.prix,
          unite: item.product.unite,
          quantity: item.quantity,
          sousTotal: item.product.prix * item.quantity,
        })),
        total: totalCart,
        datePrevue,
        paiement,
        notes,
        statut: 'en_attente',
        dateCreation: new Date().toISOString(),
      });
      setCheckoutStep(2);
      setCart([]);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'commandes');
    }
  };

  const badgeColor = (badge: string) => {
    if (badge === 'Bestseller' || badge === 'Top Vente') return 'bg-red-500 text-white';
    if (badge === 'Premium') return 'bg-yellow-500 text-white';
    if (badge === 'Économique') return 'bg-green-500 text-white';
    if (badge === 'Obligatoire') return 'bg-purple-500 text-white';
    return '';
  };

  // ── MODAL PRODUIT ──
  const ProductModal = ({ product }: { product: any }) => {
    const [qty, setQty] = useState(product.minCommande || 1);
    return (
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setSelectedProduct(null)}>
        <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden" onClick={e => e.stopPropagation()}>
          <div className="bg-gradient-to-br from-green-50 to-emerald-100 p-10 text-center text-7xl">{product.image}</div>
          <div className="p-6">
            <div className="flex items-start justify-between mb-2">
              <h2 className="text-xl font-bold text-gray-900">{product.nom}</h2>
              {product.badge && <span className={`text-xs px-2 py-1 rounded-full font-bold ${badgeColor(product.badge)}`}>{product.badge}</span>}
            </div>
            <p className="text-gray-500 text-sm mb-4 leading-relaxed">{product.desc}</p>
            <div className="flex items-center justify-between mb-4 bg-gray-50 p-3 rounded-xl">
              <div>
                <div className="text-2xl font-black text-green-700">{fmt(product.prix)} XOF</div>
                <div className="text-xs text-gray-400">par {product.unite}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500">Stock disponible</div>
                <div className="font-bold text-gray-700">{fmt(product.stock)} {product.unite}s</div>
              </div>
            </div>
            {product.minCommande > 1 && <p className="text-xs text-orange-600 mb-3">⚠️ Commande minimum : {product.minCommande} {product.unite}s</p>}
            <div className="flex items-center gap-4 mb-4">
              <label className="text-sm font-medium text-gray-700">Quantité :</label>
              <div className="flex items-center gap-3 bg-gray-100 rounded-xl px-3 py-2">
                <button onClick={() => setQty(Math.max(product.minCommande || 1, qty - (product.minCommande || 1)))} className="font-bold text-lg w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white">-</button>
                <span className="font-bold w-12 text-center">{qty}</span>
                <button onClick={() => setQty(qty + (product.minCommande || 1))} className="font-bold text-lg w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white">+</button>
              </div>
              <div className="text-sm font-bold text-green-700 ml-auto">{fmt(product.prix * qty)} XOF</div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setSelectedProduct(null)} className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium hover:bg-gray-200">Fermer</button>
              <button onClick={() => addToCart(product, qty)} className="flex-1 py-3 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700">🛒 Ajouter au panier</button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ── CONFIRMATION ──
  if (checkoutStep === 2) {
    return (
      <div className="max-w-lg mx-auto p-6 text-center">
        <div className="bg-white rounded-2xl shadow-lg p-10">
          <div className="text-7xl mb-4">✅</div>
          <h2 className="text-2xl font-black text-green-700 mb-2">Commande confirmée !</h2>
          <p className="text-gray-600 mb-6">Merci pour votre commande. Nous vous contacterons au <strong>{telephone}</strong> pour confirmer la livraison.</p>
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 text-left text-sm">
            <div className="font-bold text-green-800 mb-2">📋 Récapitulatif</div>
            <div className="text-gray-600">Livraison à : {wilaya} — {adresse}</div>
            <div className="text-gray-600">Date souhaitée : {new Date(datePrevue).toLocaleDateString('fr-FR')}</div>
            <div className="text-gray-600">Paiement : {PAIEMENTS.find(p => p.id === paiement)?.label}</div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => { setCheckoutStep(0); setActivePage('commandes'); }} className="flex-1 py-3 bg-green-600 text-white rounded-xl font-bold">Voir mes commandes</button>
            <button onClick={() => setCheckoutStep(0)} className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium">Continuer les achats</button>
          </div>
        </div>
      </div>
    );
  }

  // ── FORMULAIRE COMMANDE ──
  if (checkoutStep === 1) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => setCheckoutStep(0)} className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200">←</button>
          <h1 className="text-2xl font-black text-gray-900">Finaliser la commande</h1>
        </div>

        {/* Récap panier */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6">
          <h2 className="font-bold text-gray-900 mb-3">🛒 Votre panier ({totalItems} articles)</h2>
          <div className="space-y-2">
            {cart.map(item => (
              <div key={item.product.id} className="flex justify-between items-center text-sm py-2 border-b border-gray-50">
                <span className="text-gray-700">{item.quantity}× {item.product.nom}</span>
                <span className="font-bold text-gray-900">{fmt(item.product.prix * item.quantity)} XOF</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-200">
            <span className="font-black text-gray-900">Total</span>
            <span className="font-black text-green-700 text-xl">{fmt(totalCart)} XOF</span>
          </div>
        </div>

        <form onSubmit={handleCheckout} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
          <h2 className="font-bold text-gray-900 text-lg">📍 Informations de livraison</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet *</label>
              <input type="text" value={nomClient} onChange={e => setNomClient(e.target.value)} required className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:border-green-500" placeholder="Ex: Mamadou Diallo" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone *</label>
              <input type="tel" value={telephone} onChange={e => setTelephone(e.target.value)} required className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:border-green-500" placeholder="Ex: 77 123 45 67" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Région (Wilaya) *</label>
              <select value={wilaya} onChange={e => setWilaya(e.target.value)} required className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:border-green-500 bg-white">
                <option value="">Choisir la région...</option>
                {WILAYAS.map(w => <option key={w} value={w}>{w}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date de livraison souhaitée *</label>
              <input type="date" value={datePrevue} onChange={e => setDatePrevue(e.target.value)} required min={new Date().toISOString().split('T')[0]} className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:border-green-500" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Adresse précise *</label>
            <textarea value={adresse} onChange={e => setAdresse(e.target.value)} required rows={2} className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:border-green-500" placeholder="Quartier, rue, point de repère..." />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Mode de paiement *</label>
            <div className="grid grid-cols-3 gap-3">
              {PAIEMENTS.map(p => (
                <button key={p.id} type="button" onClick={() => setPaiement(p.id)}
                  className={`p-3 rounded-xl border-2 text-center transition-all ${paiement === p.id ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <div className="text-2xl mb-1">{p.icon}</div>
                  <div className="text-xs font-medium text-gray-700">{p.label}</div>
                </button>
              ))}
            </div>
            {paiement === 'wave' && <p className="text-sm text-blue-600 mt-2 bg-blue-50 p-2 rounded-lg">📲 Numéro Wave : <strong>77 XXX XX XX</strong> — Envoyez le montant et la capture d'écran par WhatsApp.</p>}
            {paiement === 'orange_money' && <p className="text-sm text-orange-600 mt-2 bg-orange-50 p-2 rounded-lg">📲 Numéro Orange Money : <strong>77 XXX XX XX</strong> — Envoyez le montant et la capture d'écran par WhatsApp.</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes supplémentaires</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:border-green-500" placeholder="Instructions spéciales, heure de livraison préférée..." />
          </div>

          <button type="submit" className="w-full py-4 bg-green-600 text-white font-black text-lg rounded-xl hover:bg-green-700 transition-colors shadow-lg">
            ✅ Confirmer la commande — {fmt(totalCart)} XOF
          </button>
        </form>
      </div>
    );
  }

  // ── BOUTIQUE PRINCIPALE ──
  return (
    <div className="p-4 max-w-7xl mx-auto">
      {selectedProduct && <ProductModal product={selectedProduct} />}

      {/* Hero */}
      <div className="bg-gradient-to-r from-green-700 to-emerald-500 rounded-2xl p-6 md:p-10 mb-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 text-9xl opacity-10 select-none">🐔</div>
        <div className="relative z-10">
          <h1 className="text-3xl md:text-4xl font-black mb-2">🏪 Gali-Tech Shop</h1>
          <p className="text-green-100 mb-4 text-lg">Tout pour votre élevage avicole — Livraison partout au Sénégal</p>
          <div className="flex flex-wrap gap-3 text-sm">
            <span className="bg-white/20 px-3 py-1 rounded-full">🚚 Livraison nationale</span>
            <span className="bg-white/20 px-3 py-1 rounded-full">💳 Wave & Orange Money</span>
            <span className="bg-white/20 px-3 py-1 rounded-full">📞 Support WhatsApp</span>
            <span className="bg-white/20 px-3 py-1 rounded-full">✅ Qualité garantie</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Colonne gauche — Produits */}
        <div className="flex-1 min-w-0">
          {/* Recherche + Filtres */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-5">
            <input
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="🔍 Rechercher un produit..."
              className="w-full p-3 border border-gray-200 rounded-xl mb-3 focus:outline-none focus:border-green-500"
            />
            <div className="flex gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map(cat => (
                <button key={cat.id} onClick={() => setFilter(cat.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${filter === cat.id ? 'bg-green-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                  <span>{cat.icon}</span> {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Grille produits */}
          <div className="text-sm text-gray-500 mb-3">{filteredProducts.length} produit(s) trouvé(s)</div>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredProducts.map(p => (
              <div key={p.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all hover:-translate-y-1 cursor-pointer group"
                onClick={() => setSelectedProduct(p)}>
                {/* Image */}
                <div className="relative bg-gradient-to-br from-green-50 to-emerald-100 p-6 text-center text-5xl">
                  {p.image}
                  {p.badge && <span className={`absolute top-2 right-2 text-xs px-2 py-0.5 rounded-full font-bold ${badgeColor(p.badge)}`}>{p.badge}</span>}
                </div>
                {/* Info */}
                <div className="p-3">
                  <div className="font-bold text-gray-900 text-sm mb-1 line-clamp-2">{p.nom}</div>
                  <div className="text-xs text-gray-400 mb-2">par {p.unite}</div>
                  <div className="font-black text-green-700 text-base mb-3">{fmt(p.prix)} XOF</div>
                  <button
                    onClick={e => { e.stopPropagation(); addToCart(p, p.minCommande || 1); }}
                    className="w-full py-2 bg-green-600 text-white text-xs font-bold rounded-xl hover:bg-green-700 transition-colors opacity-0 group-hover:opacity-100">
                    + Ajouter
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <div className="text-5xl mb-3">🔍</div>
              <p>Aucun produit trouvé pour "{search}"</p>
            </div>
          )}
        </div>

        {/* Colonne droite — Panier */}
        <div className="w-full lg:w-80 lg:sticky lg:top-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-green-600 to-emerald-500 p-4 text-white flex items-center justify-between">
              <span className="font-bold text-lg">🛒 Mon Panier</span>
              {totalItems > 0 && <span className="bg-white text-green-700 font-black text-sm px-2 py-0.5 rounded-full">{totalItems}</span>}
            </div>

            <div className="p-4">
              {cart.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <div className="text-5xl mb-3">🛍️</div>
                  <p className="text-sm">Votre panier est vide.</p>
                  <p className="text-xs mt-1">Cliquez sur un produit pour l'ajouter.</p>
                </div>
              ) : (
                <>
                  <div className="space-y-3 max-h-72 overflow-y-auto mb-4">
                    {cart.map(item => (
                      <div key={item.product.id} className="flex items-center gap-3 p-2 rounded-xl bg-gray-50">
                        <div className="text-2xl">{item.product.image}</div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold text-gray-800 truncate">{item.product.nom}</div>
                          <div className="text-xs text-green-700 font-bold">{fmt(item.product.prix * item.quantity)} XOF</div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => updateQuantity(item.product.id, -(item.product.minCommande || 1))} className="w-6 h-6 rounded-lg bg-white border border-gray-200 text-xs font-bold hover:bg-gray-100">-</button>
                          <span className="text-xs font-bold w-6 text-center">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.product.id, item.product.minCommande || 1)} className="w-6 h-6 rounded-lg bg-white border border-gray-200 text-xs font-bold hover:bg-gray-100">+</button>
                        </div>
                        <button onClick={() => removeFromCart(item.product.id)} className="text-red-400 hover:text-red-600 text-xs">✕</button>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-gray-100 pt-3 mb-4">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-gray-900">Total</span>
                      <span className="font-black text-green-700 text-xl">{fmt(totalCart)} XOF</span>
                    </div>
                  </div>

                  {!isLoggedIn ? (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-center text-sm text-yellow-800">
                      ⚠️ Connectez-vous pour passer commande
                    </div>
                  ) : (
                    <button onClick={() => setCheckoutStep(1)} className="w-full py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors shadow-md">
                      Commander → {fmt(totalCart)} XOF
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Infos livraison */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mt-4 space-y-3 text-sm">
            <h3 className="font-bold text-gray-900">📦 Informations livraison</h3>
            <div className="flex items-start gap-2 text-gray-600"><span>🚚</span><span>Livraison dans toutes les régions du Sénégal</span></div>
            <div className="flex items-start gap-2 text-gray-600"><span>⏱️</span><span>Délai : 24h à 72h selon votre région</span></div>
            <div className="flex items-start gap-2 text-gray-600"><span>📞</span><span>Confirmation par appel ou WhatsApp</span></div>
            <div className="flex items-start gap-2 text-gray-600"><span>🐣</span><span>Poussins livrés avec garantie de survie</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
