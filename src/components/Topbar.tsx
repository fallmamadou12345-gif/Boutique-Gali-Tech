import React from 'react';
import { auth, loginWithGoogle, logout } from '../firebase';
import { ADMIN_UID } from '../App';

interface TopbarProps {
  activePage: string;
  setActivePage: (page: string) => void;
  lots: any[];
  currentLot: string;
  setCurrentLot: (id: string) => void;
  openModalBande: () => void;
  editCurrentLot: () => void;
  deleteCurrentLot: () => void;
  openModalAlim: () => void;
  isAdmin?: boolean;
  // ✅ On reçoit user depuis App.tsx pour éviter le problème de timing Firebase
  user?: any;
}

export function Topbar({
  activePage,
  setActivePage,
  lots,
  currentLot,
  setCurrentLot,
  openModalBande,
  editCurrentLot,
  deleteCurrentLot,
  openModalAlim,
  isAdmin,
  user,
}: TopbarProps) {

  return (
    <div className="topbar">
      <div className="logo">
        <div className="logo-ico">
          <svg width="16" height="16" viewBox="0 0 24 24">
            <path d="M3 9a2 2 0 012-2h14a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path d="M7 7V5a5 5 0 0110 0v2" />
          </svg>
        </div>
        <span className="logo-name">Gali-Tech</span>
        <span className="logo-tag">Module d'alimentation</span>
      </div>

      {user ? (
        <div className="top-tabs">
          <button className={`ttab ${activePage === 'boutique'    ? 'active' : ''}`} onClick={() => setActivePage('boutique')}>🏪 Boutique</button>
          <button className={`ttab ${activePage === 'dashboard'   ? 'active' : ''}`} onClick={() => setActivePage('dashboard')}>📊 Tableau de bord</button>
          <button className={`ttab ${activePage === 'suivi'       ? 'active' : ''}`} onClick={() => setActivePage('suivi')}>📈 Suivi Élevage</button>
          <button className={`ttab ${activePage === 'ventes'      ? 'active' : ''}`} onClick={() => setActivePage('ventes')}>💰 Ventes</button>
          <button className={`ttab ${activePage === 'commandes'   ? 'active' : ''}`} onClick={() => setActivePage('commandes')}>🛒 Mes Commandes</button>
          <button className={`ttab ${activePage === 'calculateur' ? 'active' : ''}`} onClick={() => setActivePage('calculateur')}>🧮 Devis</button>
          <button className={`ttab ${activePage === 'comparateur' ? 'active' : ''}`} onClick={() => setActivePage('comparateur')}>⚖️ Croissance</button>
          <button className={`ttab ${activePage === 'evenements'  ? 'active' : ''}`} onClick={() => setActivePage('evenements')}>📅 Événements</button>
          <button className={`ttab ${activePage === 'guide'       ? 'active' : ''}`} onClick={() => setActivePage('guide')}>📖 Guide</button>
          {/* 👑 Bouton Admin — visible uniquement pour vous */}
          {isAdmin && (
            <button
              className={`ttab ${activePage === 'admin' ? 'active' : ''}`}
              onClick={() => setActivePage('admin')}
              style={{
                background: activePage === 'admin'
                  ? 'linear-gradient(135deg, #b8860b, #daa520)'
                  : 'rgba(218,165,32,0.15)',
                color: activePage === 'admin' ? '#fff' : '#daa520',
                border: '1px solid rgba(218,165,32,0.4)',
                fontWeight: 800,
              }}
            >
              👑 Admin
            </button>
          )}
        </div>
      ) : (
        <div className="top-tabs">
          <button className={`ttab ${activePage === 'boutique' ? 'active' : ''}`} onClick={() => setActivePage('boutique')}>🏪 Boutique</button>
        </div>
      )}

      <div className="top-right">
        {user ? (
          <>
            <select className="lot-sel" value={currentLot} onChange={(e) => setCurrentLot(e.target.value)}>
              {lots.map((l) => (
                <option key={l.id} value={l.id}>{l.nom} ({l.effectif} sujets)</option>
              ))}
            </select>
            <button className="tbtn prim" onClick={openModalBande}>+ Nouvelle bande</button>
            <button className="tbtn" onClick={editCurrentLot} title="Modifier cette bande">✏️</button>
            <button className="tbtn" onClick={deleteCurrentLot} title="Supprimer cette bande">🗑</button>
            <button className="tbtn" onClick={openModalAlim} style={{ background: 'rgba(255,255,255,.18)' }}>+ Aliment</button>
            <button className="tbtn" onClick={logout}>Déconnexion</button>
          </>
        ) : (
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="tbtn prim" onClick={() => loginWithGoogle(false)}>Connexion Google</button>
            <button className="tbtn" onClick={() => loginWithGoogle(true)} title="Utilisez ce bouton si la connexion classique échoue sur votre téléphone">Connexion Mobile</button>
          </div>
        )}
      </div>
    </div>
  );
}
