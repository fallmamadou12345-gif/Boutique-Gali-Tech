import React from 'react';
import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { toast } from 'sonner';

const fmt = (n: number) => n.toLocaleString('fr-FR');

const STATUT_CONFIG: Record<string, { label: string; color: string; bg: string; icon: string; desc: string }> = {
  en_attente:   { label: 'En attente',    color: '#b45309', bg: '#fef3c7', icon: '⏳', desc: 'Votre commande est en cours de traitement.' },
  confirmee:    { label: 'Confirmée',      color: '#1d4ed8', bg: '#dbeafe', icon: '✅', desc: 'Votre commande a été confirmée par Gali-Tech.' },
  en_livraison: { label: 'En livraison',  color: '#6d28d9', bg: '#ede9fe', icon: '🚚', desc: 'Votre commande est en route vers vous !' },
  livree:       { label: 'Livrée',         color: '#065f46', bg: '#d1fae5', icon: '📦', desc: 'Commande reçue. Merci pour votre confiance !' },
  annulee:      { label: 'Annulée',         color: '#991b1b', bg: '#fee2e2', icon: '❌', desc: 'Cette commande a été annulée.' },
};

const PAIEMENT_LABEL: Record<string, string> = {
  livraison: '💵 Paiement à la livraison',
  wave: '🌊 Wave',
  orange: '🟠 Orange Money',
};

export function Commandes({ commandes }: { commandes: any[] }) {
  const deleteCommande = async (id: string) => {
    toast('Supprimer cette commande ?', {
      action: {
        label: 'Supprimer',
        onClick: async () => {
          try {
            await deleteDoc(doc(db, 'commandes', id));
            toast.success('Commande supprimée');
          } catch (error) {
            handleFirestoreError(error, OperationType.DELETE, `commandes/${id}`);
          }
        }
      },
      cancel: { label: 'Annuler', onClick: () => {} }
    });
  };

  // Grouper par statut pour les stats
  const stats = {
    total: commandes.length,
    enAttente: commandes.filter(c => c.statut === 'en_attente').length,
    enLivraison: commandes.filter(c => c.statut === 'en_livraison').length,
    livrees: commandes.filter(c => c.statut === 'livree').length,
    totalDepense: commandes.filter(c => c.statut !== 'annulee').reduce((s, c) => s + (c.total || 0), 0),
  };

  return (
    <div style={{ padding: '20px 16px', maxWidth: '900px', margin: '0 auto' }}>

      <h1 style={{ fontSize: '22px', fontWeight: 900, color: '#1a2e1a', marginBottom: '20px' }}>📦 Mes Commandes</h1>

      {/* Stats rapides */}
      {commandes.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', marginBottom: '24px' }}>
          {[
            { label: 'Total commandes', value: stats.total, color: '#3b82f6' },
            { label: 'En attente', value: stats.enAttente, color: '#f59e0b' },
            { label: 'En livraison', value: stats.enLivraison, color: '#8b5cf6' },
            { label: 'Livrées', value: stats.livrees, color: '#10b981' },
            { label: 'Total dépensé', value: fmt(stats.totalDepense) + ' F', color: '#1a6b2a' },
          ].map(s => (
            <div key={s.label} style={{ background: '#fff', borderRadius: '12px', padding: '14px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
              <div style={{ fontSize: '18px', fontWeight: 900, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '11px', color: '#888', marginTop: '2px', fontWeight: 600 }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {commandes.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', borderRadius: '16px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '56px', marginBottom: '14px' }}>🛒</div>
          <h3 style={{ fontWeight: 800, color: '#1a2e1a', marginBottom: '6px' }}>Aucune commande</h3>
          <p style={{ color: '#888', fontSize: '14px' }}>Visitez la boutique pour passer votre première commande !</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {commandes.map(c => {
            const sc = STATUT_CONFIG[c.statut] || STATUT_CONFIG.en_attente;
            return (
              <div key={c.id} style={{ background: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: `1px solid ${c.statut === 'en_attente' ? '#fde68a' : c.statut === 'en_livraison' ? '#ddd6fe' : '#f0f0f0'}` }}>

                {/* Header */}
                <div style={{ padding: '16px 20px', background: sc.bg + '60', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ fontSize: '18px' }}>{sc.icon}</span>
                      <span style={{ fontWeight: 800, color: sc.color, fontSize: '14px' }}>{sc.label}</span>
                    </div>
                    <div style={{ fontSize: '11px', color: '#888' }}>{sc.desc}</div>
                    <div style={{ fontSize: '11px', color: '#999', marginTop: '2px' }}>
                      Passée le {new Date(c.dateCreation).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 900, fontSize: '20px', color: '#1a6b2a' }}>{fmt(c.total || 0)} XOF</div>
                    <div style={{ fontSize: '11px', color: '#888' }}>{c.items?.reduce((s: number, i: any) => s + i.quantity, 0) || 0} articles</div>
                  </div>
                </div>

                {/* Suivi visuel */}
                {c.statut !== 'annulee' && (
                  <div style={{ padding: '14px 20px', borderBottom: '1px solid #f5f5f5' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0' }}>
                      {['en_attente', 'confirmee', 'en_livraison', 'livree'].map((s, idx, arr) => {
                        const steps = ['en_attente', 'confirmee', 'en_livraison', 'livree'];
                        const currentIdx = steps.indexOf(c.statut);
                        const stepIdx = steps.indexOf(s);
                        const done = stepIdx <= currentIdx;
                        const labels: Record<string, string> = { en_attente: 'Reçue', confirmee: 'Confirmée', en_livraison: 'En route', livree: 'Livrée' };
                        return (
                          <React.Fragment key={s}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: done ? '#1a6b2a' : '#e0e0e0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', color: '#fff', fontWeight: 700, flexShrink: 0 }}>
                                {done ? '✓' : stepIdx + 1}
                              </div>
                              <div style={{ fontSize: '9px', color: done ? '#1a6b2a' : '#bbb', fontWeight: done ? 700 : 400, whiteSpace: 'nowrap' }}>{labels[s]}</div>
                            </div>
                            {idx < arr.length - 1 && (
                              <div style={{ flex: 1, height: '3px', background: stepIdx < currentIdx ? '#1a6b2a' : '#e0e0e0', margin: '0 4px', marginBottom: '16px', borderRadius: '2px' }} />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Articles */}
                <div style={{ padding: '14px 20px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#555', marginBottom: '8px' }}>ARTICLES COMMANDÉS</div>
                  {c.items?.map((item: any, idx: number) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 10px', background: '#f8f8f8', borderRadius: '8px', marginBottom: '6px', fontSize: '13px' }}>
                      <span style={{ fontWeight: 600 }}>{item.product?.image} {item.quantity}× {item.product?.nom}</span>
                      <span style={{ fontWeight: 700, color: '#1a6b2a' }}>{fmt((item.product?.prix || 0) * item.quantity)} F</span>
                    </div>
                  ))}
                </div>

                {/* Détails livraison */}
                <div style={{ padding: '0 20px 14px' }}>
                  <div style={{ background: '#f0f7f0', borderRadius: '10px', padding: '12px 14px', fontSize: '12px', color: '#555', display: 'grid', gap: '5px' }}>
                    {c.datePrevue && <div>📅 <strong>Livraison souhaitée :</strong> {new Date(c.datePrevue).toLocaleDateString('fr-FR')}</div>}
                    {c.ville && <div>📍 <strong>Ville :</strong> {c.ville}</div>}
                    {c.adresse && <div>🏠 <strong>Adresse :</strong> {c.adresse}</div>}
                    {c.telephone && <div>📞 <strong>Téléphone :</strong> {c.telephone}</div>}
                    {c.modePaiement && <div>💳 <strong>Paiement :</strong> {PAIEMENT_LABEL[c.modePaiement] || c.modePaiement}</div>}
                    {c.note && <div>📝 <strong>Note :</strong> {c.note}</div>}
                  </div>
                </div>

                {/* Actions */}
                {(c.statut === 'en_attente' || c.statut === 'annulee') && (
                  <div style={{ padding: '12px 20px', background: '#fafafa', borderTop: '1px solid #f0f0f0' }}>
                    <button onClick={() => deleteCommande(c.id)}
                      style={{ padding: '8px 16px', background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>
                      🗑️ Supprimer
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
