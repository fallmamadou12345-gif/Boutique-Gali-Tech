import React, { useState } from 'react';
import { auth, loginWithGoogle, logout } from '../firebase';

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
  user?: any;
}

// Navigation items
const NAV_ITEMS = [
  { id: 'boutique',    label: 'Boutique',   icon: '🏪' },
  { id: 'dashboard',  label: 'Dashboard',  icon: '📊' },
  { id: 'suivi',      label: 'Élevage',    icon: '📈' },
  { id: 'ventes',     label: 'Ventes',     icon: '💰' },
  { id: 'commandes',  label: 'Commandes',  icon: '🛒' },
  { id: 'calculateur',label: 'Devis',      icon: '🧮' },
  { id: 'comparateur',label: 'Croissance', icon: '⚖️' },
  { id: 'evenements', label: 'Événements', icon: '📅' },
  { id: 'guide',      label: 'Guide',      icon: '📖' },
];

export function Topbar({
  activePage, setActivePage, lots, currentLot, setCurrentLot,
  openModalBande, editCurrentLot, deleteCurrentLot, openModalAlim,
  isAdmin, user,
}: TopbarProps) {
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const allNavItems = isAdmin
    ? [...NAV_ITEMS, { id: 'admin', label: 'Admin', icon: '👑' }]
    : NAV_ITEMS;

  return (
    <>
      {/* ── TOPBAR DESKTOP ── */}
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

        {/* Tabs desktop */}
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
            {isAdmin && (
              <button
                className={`ttab ${activePage === 'admin' ? 'active' : ''}`}
                onClick={() => setActivePage('admin')}
                style={{
                  background: activePage === 'admin' ? 'linear-gradient(135deg, #b8860b, #daa520)' : 'rgba(218,165,32,0.15)',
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
              <select className="lot-sel" value={currentLot} onChange={e => setCurrentLot(e.target.value)}>
                {lots.map(l => (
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
              <button className="tbtn" onClick={() => loginWithGoogle(true)}>Connexion Mobile</button>
            </div>
          )}
        </div>
      </div>

      {/* ── NAVIGATION MOBILE BAS ── */}
      <nav className="mobile-nav">
        <div className="mobile-nav-inner">
          {/* Bouton bande (mobile uniquement) */}
          {user && (
            <button className="mobile-nav-btn" onClick={openModalBande} style={{ minWidth: '52px' }}>
              <span>➕</span>
              <span>Bande</span>
            </button>
          )}

          {/* Pages nav */}
          {(user ? allNavItems : [{ id: 'boutique', label: 'Boutique', icon: '🏪' }]).map(item => (
            <button
              key={item.id}
              className={`mobile-nav-btn ${activePage === item.id ? 'active' : ''}`}
              onClick={() => setActivePage(item.id)}
              style={item.id === 'admin' ? {
                color: activePage === 'admin' ? '#daa520' : 'rgba(218,165,32,0.5)',
              } : {}}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}

          {/* Connexion/Déconnexion mobile */}
          {user ? (
            <button className="mobile-nav-btn" onClick={logout} style={{ minWidth: '64px' }}>
              <span>🚪</span>
              <span>Sortir</span>
            </button>
          ) : (
            <button className="mobile-nav-btn" onClick={() => loginWithGoogle(false)} style={{ minWidth: '72px', color: '#7fe84a' }}>
              <span>🔐</span>
              <span>Connexion</span>
            </button>
          )}
        </div>
      </nav>

      {/* ── BARRE BANDE MOBILE (si connecté) ── */}
      {user && lots.length > 0 && (
        <div style={{
          display: 'none',
          position: 'sticky', top: '48px', zIndex: 200,
          background: 'rgba(15,45,5,0.95)', backdropFilter: 'blur(8px)',
          padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.1)',
          alignItems: 'center', gap: '8px',
        }} className="mobile-bande-bar">
          <select
            style={{ flex: 1, background: 'rgba(255,255,255,0.12)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', padding: '6px 10px', fontSize: '13px', fontFamily: 'var(--font)' }}
            value={currentLot}
            onChange={e => setCurrentLot(e.target.value)}
          >
            {lots.map(l => <option key={l.id} value={l.id} style={{ background: '#0f2d05' }}>{l.nom} ({l.effectif})</option>)}
          </select>
          <button onClick={editCurrentLot} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', color: '#fff', borderRadius: '8px', padding: '6px 10px', cursor: 'pointer', fontSize: '16px' }}>✏️</button>
          <button onClick={openModalAlim} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', color: '#fff', borderRadius: '8px', padding: '6px 10px', cursor: 'pointer', fontSize: '12px', fontWeight: 700 }}>+Alim</button>
        </div>
      )}
    </>
  );
}
