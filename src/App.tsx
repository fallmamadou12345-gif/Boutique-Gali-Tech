import { useState, useEffect } from 'react';
import { Topbar } from './components/Topbar';
import { useGaliData } from './hooks/useGaliData';
import { Toaster, toast } from 'sonner';
import { auth, db } from './firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { getRedirectResult } from 'firebase/auth';
import { handleFirestoreError, OperationType } from './utils/firestoreErrorHandler';

// Pages
import { Dashboard } from './pages/Dashboard';
import { Dotations } from './pages/Dotations';
import { Calculateur } from './pages/Calculateur';
import { Comparateur } from './pages/Comparateur';
import { Suivi } from './pages/Suivi';
import { Ventes } from './pages/Ventes';
import { Guide } from './pages/Guide';
import { Commandes } from './pages/Commandes';
import { Evenements } from './pages/Evenements';
import { Boutique } from './pages/Boutique';

// Modals
import { AddLotModal } from './components/AddLotModal';
import { EditLotModal } from './components/EditLotModal';
import { AddAlimentModal } from './components/AddAlimentModal';

export default function App() {
  const { lots, aliments, stocks, dotations, suivis, commandes, loading } = useGaliData();
  const [activePage, setActivePage] = useState('boutique');
  const [currentLot, setCurrentLot] = useState<string>('');
  const [user, setUser] = useState(auth.currentUser);

  // Modals state
  const [showAddLot, setShowAddLot] = useState(false);
  const [showEditLot, setShowEditLot] = useState(false);
  const [showAddAliment, setShowAddAliment] = useState(false);

  useEffect(() => {
    // Handle redirect result to catch errors from signInWithRedirect
    getRedirectResult(auth).catch((error) => {
      console.error("Erreur après redirection:", error);
      if (error.code === 'auth/unauthorized-domain') {
        toast.error("Le domaine de l'application n'est pas autorisé dans Firebase. Veuillez ajouter ce domaine dans Firebase Console > Authentication > Settings > Authorized domains.");
      } else {
        toast.error("Erreur lors de la connexion: " + error.message);
      }
    });

    const unsub = auth.onAuthStateChanged((u) => {
      setUser(u);
      if (!u) {
        setActivePage('boutique');
      } else {
        setActivePage((prev) => prev === 'boutique' ? 'dashboard' : prev);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (lots.length > 0 && !currentLot) {
      setCurrentLot(lots[0].id);
    }
  }, [lots, currentLot]);

  const handleDeleteCurrentLot = async () => {
    if (lots.length <= 1) {
      toast.error('Impossible de supprimer la dernière bande.');
      return;
    }
    const lot = lots.find(l => l.id === currentLot);
    if (!lot) return;
    
    // Using a custom toast for confirmation
    toast('Confirmer la suppression', {
      description: `Supprimer la bande "${lot.nom}" ?`,
      action: {
        label: 'Supprimer',
        onClick: async () => {
          try {
            await deleteDoc(doc(db, 'lots', currentLot));
            setCurrentLot(lots.find(l => l.id !== currentLot)?.id || '');
            toast.success('Bande supprimée');
          } catch (error) {
            handleFirestoreError(error, OperationType.DELETE, `lots/${currentLot}`);
          }
        }
      },
      cancel: {
        label: 'Annuler',
        onClick: () => {}
      }
    });
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Chargement...</div>;
  }

  return (
    <div>
      <Toaster position="top-center" />
      <Topbar
        activePage={activePage}
        setActivePage={setActivePage}
        lots={lots}
        currentLot={currentLot}
        setCurrentLot={setCurrentLot}
        openModalBande={() => setShowAddLot(true)}
        editCurrentLot={() => setShowEditLot(true)}
        deleteCurrentLot={handleDeleteCurrentLot}
        openModalAlim={() => setShowAddAliment(true)}
      />
      
      {!user ? (
        <div className="wrap">
          {activePage === 'boutique' ? (
            <Boutique setActivePage={setActivePage} />
          ) : (
            <div className="flex flex-col items-center justify-center h-[80vh]">
              <h1 className="text-2xl font-bold mb-4">Bienvenue sur la Boutique</h1>
              <p className="text-gray-600 mb-8">Connectez-vous pour accéder à votre espace client et gérer votre élevage.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="wrap">
          {activePage === 'boutique' && <Boutique setActivePage={setActivePage} />}
          {activePage === 'dashboard' && <Dashboard lots={lots} aliments={aliments} stocks={stocks} dotations={dotations} suivis={suivis} commandes={commandes} openModalBande={() => setShowAddLot(true)} />}
          {activePage === 'suivi' && <Suivi lots={lots} currentLot={currentLot} suivis={suivis} />}
          {activePage === 'ventes' && <Ventes lots={lots} currentLot={currentLot} suivis={suivis} />}
          {activePage === 'commandes' && <Commandes commandes={commandes} />}
          {activePage === 'calculateur' && <Calculateur aliments={aliments} />}
          {activePage === 'comparateur' && <Comparateur />}
          {activePage === 'evenements' && <Evenements />}
          {activePage === 'guide' && <Guide />}
        </div>
      )}

      {showAddLot && <AddLotModal onClose={() => setShowAddLot(false)} />}
      {showEditLot && currentLot && (
        <EditLotModal 
          lot={lots.find(l => l.id === currentLot)} 
          onClose={() => setShowEditLot(false)} 
        />
      )}
      {showAddAliment && <AddAlimentModal onClose={() => setShowAddAliment(false)} />}
    </div>
  );
}
