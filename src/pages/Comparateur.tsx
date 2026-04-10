import React, { useState } from 'react';
import { NORMES_POIDS, ESPECES_EMOJI } from '../data';

export function Comparateur() {
  const [souche, setSouche] = useState('cobb500');
  const [ageJours, setAgeJours] = useState(21);
  const [poidsActuel, setPoidsActuel] = useState(0.85); // en kg

  const semaineIndex = Math.floor(ageJours / 7);
  const semaineExacte = ageJours / 7;
  
  // Interpolation simple pour avoir un poids cible plus précis au jour près
  const poidsNormeGrammes = () => {
    const normes = NORMES_POIDS[souche] || NORMES_POIDS.autre;
    if (semaineIndex === 0) {
      // Entre jour 0 (poids naissance ~40g) et fin semaine 1
      const poidsNaissance = 40;
      const poidsS1 = normes[0];
      return poidsNaissance + (poidsS1 - poidsNaissance) * (ageJours / 7);
    } else if (semaineIndex >= normes.length) {
      return normes[normes.length - 1];
    } else {
      const p1 = normes[semaineIndex - 1];
      const p2 = normes[semaineIndex];
      const fraction = (ageJours % 7) / 7;
      return p1 + (p2 - p1) * fraction;
    }
  };

  const poidsCibleKg = poidsNormeGrammes() / 1000;
  const ecartKg = poidsActuel - poidsCibleKg;
  const ecartPct = (ecartKg / poidsCibleKg) * 100;

  let statut = '';
  let couleur = '';
  let conseil = '';
  let icone = '';

  if (ecartPct >= -5 && ecartPct <= 10) {
    statut = 'Excellente croissance';
    couleur = 'var(--green)';
    icone = '✅';
    conseil = 'Vos sujets sont parfaitement dans la norme. Continuez votre programme alimentaire actuel et maintenez les bonnes conditions d\'élevage (température, ventilation).';
  } else if (ecartPct > 10) {
    statut = 'Surpoids léger à modéré';
    couleur = 'var(--blue)';
    icone = '⚖️';
    conseil = 'Vos sujets sont plus lourds que le standard. C\'est souvent positif en chair, mais surveillez les problèmes cardiaques ou de pattes. Si ce sont des pondeuses, attention à l\'engraissement qui peut nuire à la ponte (réduisez légèrement l\'énergie de la ration).';
  } else if (ecartPct >= -15 && ecartPct < -5) {
    statut = 'Léger retard de croissance';
    couleur = 'var(--amber-d)';
    icone = '⚠️';
    conseil = 'Vos sujets sont légèrement en dessous du poids idéal. Vérifiez la densité (pas trop serrés ?), l\'accès à l\'aliment et à l\'eau, et la qualité de l\'aliment. Un petit coup de vitamines dans l\'eau peut aider à relancer l\'appétit.';
  } else {
    statut = 'Retard de croissance sévère';
    couleur = 'var(--red)';
    icone = '🚨';
    conseil = 'Le retard est important. Causes possibles : maladie sous-jacente (coccidiose, etc.), sous-alimentation sévère, stress thermique (trop chaud/froid), ou mauvaise qualité d\'aliment. Isolez les sujets malades, vérifiez les fientes et consultez un vétérinaire si nécessaire.';
  }

  return (
    <div className="page active">
      <div className="grid2">
        <div className="card">
          <div className="ch"><span className="ct">⚖️ Contrôle de Croissance</span></div>
          <div className="cb">
            <div className="frow">
              <div className="fl">Souche / Race</div>
              <select className="fi" value={souche} onChange={e => setSouche(e.target.value)} style={{ textAlign: 'left' }}>
                <optgroup label="Poulets de Chair (Croissance rapide)">
                  <option value="ross308">🐔 Ross 308</option>
                  <option value="cobb500">🐔 Cobb 500</option>
                  <option value="hubbard">🐔 Hubbard</option>
                </optgroup>
                <optgroup label="Poules Pondeuses (Haute performance)">
                  <option value="isa_brown">🥚 ISA Brown (Warren)</option>
                  <option value="lohmann">🥚 Lohmann Brown</option>
                  <option value="leghorn">🥚 Leghorn</option>
                  <option value="hy_line">🥚 Hy-Line</option>
                  <option value="dekalb">🥚 Dekalb</option>
                </optgroup>
                <optgroup label="Volailles Rustiques & Locales">
                  <option value="bleu_hollande">🔵 Bleu de Hollande</option>
                  <option value="cou_nu">🐓 Cou-Nu (Quelet)</option>
                  <option value="poulet_local">🐓 Poulet Local</option>
                  <option value="rainbow">🌈 Poulet Rainbow / Kuroiler</option>
                </optgroup>
                <optgroup label="Cailles (Coturniculture)">
                  <option value="caille_japonaise">🥚 Caille Japonaise</option>
                  <option value="caille_texas">🥚 Caille Texas</option>
                  <option value="caille_isabelle">🥚 Caille Isabelle</option>
                  <option value="caille_jumbo">🥚 Caille Jumbo</option>
                </optgroup>
                <optgroup label="Autres Volailles & Mixtes">
                  <option value="sussex">🐔 Sussex</option>
                  <option value="rhode_island">🐔 Rhode Island Red</option>
                  <option value="dinde">🦃 Dinde</option>
                  <option value="pintade">🐦 Pintade</option>
                  <option value="canard">🦆 Canard</option>
                  <option value="autre">🐤 Autre</option>
                </optgroup>
              </select>
            </div>
            <div className="frow">
              <div className="fl">Âge du sujet<small>En jours</small></div>
              <input type="number" className="fi" value={ageJours} onChange={e => setAgeJours(Number(e.target.value))} />
              <span className="fu">jours</span>
            </div>
            <div className="frow">
              <div className="fl">Poids moyen actuel<small>Pesée d'un échantillon</small></div>
              <input type="number" className="fi" value={poidsActuel} step="0.01" onChange={e => setPoidsActuel(Number(e.target.value))} />
              <span className="fu">kg</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="ch"><span className="ct">📊 Résultat & Analyse</span></div>
          <div className="cb">
            <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
              <div style={{ flex: 1, background: 'var(--g6)', padding: '15px', borderRadius: 'var(--r10)', textAlign: 'center' }}>
                <div style={{ fontSize: '12px', color: 'var(--g600)', marginBottom: '5px' }}>Poids Standard (Cible)</div>
                <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--g900)' }}>{poidsCibleKg.toFixed(2)} kg</div>
              </div>
              <div style={{ flex: 1, background: 'var(--g6)', padding: '15px', borderRadius: 'var(--r10)', textAlign: 'center' }}>
                <div style={{ fontSize: '12px', color: 'var(--g600)', marginBottom: '5px' }}>Poids Actuel (Saisi)</div>
                <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--g900)' }}>{poidsActuel.toFixed(2)} kg</div>
              </div>
            </div>

            <div style={{ background: `${couleur}15`, border: `1px solid ${couleur}30`, padding: '20px', borderRadius: 'var(--r10)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <span style={{ fontSize: '24px' }}>{icone}</span>
                <div style={{ fontSize: '18px', fontWeight: 700, color: couleur }}>{statut}</div>
              </div>
              
              <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--g800)', marginBottom: '10px' }}>
                Écart : {ecartKg > 0 ? '+' : ''}{ecartKg.toFixed(2)} kg ({ecartPct > 0 ? '+' : ''}{ecartPct.toFixed(1)} %)
              </div>

              <div style={{ fontSize: '13px', lineHeight: 1.6, color: 'var(--g700)' }}>
                <strong>Conseil de l'Expert :</strong> {conseil}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

