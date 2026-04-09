import React from 'react';

export function Evenements() {
  const events = [
    {
      nom: "Korité (Aïd el-Fitr)",
      dateApprox: "Vers le 20 Mars 2026",
      type: "Poulet de chair",
      recommandation: "Mise en place 45 à 50 jours avant l'événement.",
      dateMiseEnPlace: "Début Février 2026",
      icon: "🌙"
    },
    {
      nom: "Tabaski (Aïd el-Kébir)",
      dateApprox: "Vers le 27 Mai 2026",
      type: "Poulet de chair / Mouton",
      recommandation: "Forte demande en poulets les jours précédant la fête. Mise en place 45 jours avant.",
      dateMiseEnPlace: "Mi-Avril 2026",
      icon: "🐑"
    },
    {
      nom: "Magal de Touba",
      dateApprox: "Vers le 13 Août 2026",
      type: "Poulet de chair",
      recommandation: "Très forte demande. Prévoir la mise en place 45 à 50 jours avant.",
      dateMiseEnPlace: "Fin Juin 2026",
      icon: "🕌"
    },
    {
      nom: "Gamou (Maouloud)",
      dateApprox: "Vers le 14 Septembre 2026",
      type: "Poulet de chair",
      recommandation: "Mise en place 45 jours avant.",
      dateMiseEnPlace: "Fin Juillet 2026",
      icon: "🕌"
    },
    {
      nom: "Fêtes de Fin d'Année (Noël / Nouvel An)",
      dateApprox: "25 Décembre - 31 Décembre",
      type: "Poulet de chair",
      recommandation: "Mise en place 45 à 50 jours avant.",
      dateMiseEnPlace: "Début Novembre",
      icon: "🎄"
    }
  ];

  return (
    <div className="page active">
      <div className="card">
        <div className="ch"><span className="ct">📅 Guide des Événements & Anticipation</span></div>
        <div className="cb">
          <p style={{ fontSize: '13px', color: 'var(--g600)', marginBottom: '20px' }}>
            Planifiez vos bandes de poulets de chair en fonction des grands événements religieux et festifs pour maximiser vos ventes. 
            Il est recommandé de mettre en place les poussins <strong>45 à 50 jours</strong> avant la date de l'événement pour atteindre un poids optimal de vente (1.8kg à 2.2kg).
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '15px' }}>
            {events.map((ev, i) => (
              <div key={i} style={{ border: '1px solid var(--g200)', borderRadius: 'var(--r10)', padding: '15px', background: '#fff' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <div style={{ fontSize: '24px', background: 'var(--g6)', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>
                    {ev.icon}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--g900)' }}>{ev.nom}</div>
                    <div style={{ fontSize: '12px', color: 'var(--blue)', fontWeight: 600 }}>{ev.dateApprox}</div>
                  </div>
                </div>
                <div style={{ fontSize: '12px', color: 'var(--g700)', marginBottom: '8px', lineHeight: 1.5 }}>
                  <strong>Cible :</strong> {ev.type}<br/>
                  <strong>Recommandation :</strong> {ev.recommandation}
                </div>
                <div style={{ background: 'var(--green-l)', color: 'var(--green-d)', padding: '8px 12px', borderRadius: 'var(--r10)', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span>⏱️</span> Période de mise en place : {ev.dateMiseEnPlace}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
