import React, { useState, useEffect } from 'react';
import { fmt, ESPECES_EMOJI } from '../data';

export function Calculateur({ aliments }: { aliments: any[] }) {
  const [souche, setSouche] = useState('ross308');
  const [eff, setEff] = useState(500);

  // Constants for automatic calculation
  const PRIX_POUSSIN: Record<string, number> = {
    ross308: 500, cobb500: 500, hubbard: 500,
    isa_brown: 750, lohmann: 750, leghorn: 700, hy_line: 750, dekalb: 750,
    bleu_hollande: 600, cou_nu: 550, poulet_local: 400, rainbow: 550,
    caille_japonaise: 300, caille_texas: 350, caille_isabelle: 350, caille_jumbo: 400,
    sussex: 600, rhode_island: 600, dinde: 1500, pintade: 800, canard: 1200, autre: 500
  };

  const CONSO_TOTALE_KG: Record<string, number> = {
    ross308: 3.2, cobb500: 3.2, hubbard: 3.2, // 45 jours
    isa_brown: 7.5, lohmann: 7.5, leghorn: 7.0, hy_line: 7.5, dekalb: 7.5, // Jusqu'à l'entrée en ponte (18 sem)
    bleu_hollande: 4.5, cou_nu: 4.0, poulet_local: 3.5, rainbow: 4.0,
    caille_japonaise: 0.8, caille_texas: 0.9, caille_isabelle: 0.9, caille_jumbo: 1.0,
    sussex: 5.0, rhode_island: 5.0, dinde: 12.0, pintade: 4.5, canard: 6.0, autre: 4.0
  };

  const TYPE_ALIMENT: Record<string, string> = {
    ross308: 'chair', cobb500: 'chair', hubbard: 'chair',
    isa_brown: 'ponte', lohmann: 'ponte', leghorn: 'ponte', hy_line: 'ponte', dekalb: 'ponte',
    bleu_hollande: 'chair', cou_nu: 'chair', poulet_local: 'chair', rainbow: 'chair',
    caille_japonaise: 'chair', caille_texas: 'chair', caille_isabelle: 'chair', caille_jumbo: 'chair',
    sussex: 'ponte', rhode_island: 'ponte', dinde: 'chair', pintade: 'chair', canard: 'chair', autre: 'chair'
  };

  const [prixSujet, setPrixSujet] = useState(PRIX_POUSSIN[souche]);
  const [consoParSujet, setConsoParSujet] = useState(CONSO_TOTALE_KG[souche]);
  const [prixSacAliment, setPrixSacAliment] = useState(18000);
  const [forfaitMedicament, setForfaitMedicament] = useState(150);
  const [forfaitLitiere, setForfaitLitiere] = useState(50);
  const [forfaitChauffage, setForfaitChauffage] = useState(100);
  const [forfaitEau, setForfaitEau] = useState(25);

  useEffect(() => {
    setPrixSujet(PRIX_POUSSIN[souche] || 500);
    setConsoParSujet(CONSO_TOTALE_KG[souche] || 4.0);
    
    // Find average price of feed based on type
    const type = TYPE_ALIMENT[souche] || 'chair';
    const alimsType = aliments.filter(a => a.phase?.includes(type));
    if (alimsType.length > 0) {
      const avgPrice = alimsType.reduce((acc, a) => acc + (a.prix || 0), 0) / alimsType.length;
      if (avgPrice > 0) setPrixSacAliment(Math.round(avgPrice));
    }
  }, [souche, aliments]);

  const totalSujets = eff * prixSujet;
  const totalAlimentKg = eff * consoParSujet;
  const totalSacs = Math.ceil(totalAlimentKg / 50);
  const coutTotalAliment = totalSacs * prixSacAliment;
  
  const coutMedicaments = eff * forfaitMedicament;
  const coutLitiere = eff * forfaitLitiere;
  const coutChauffage = eff * forfaitChauffage;
  const coutEau = eff * forfaitEau;

  const totalAutres = coutMedicaments + coutLitiere + coutChauffage + coutEau;
  const grandTotalDevis = totalSujets + coutTotalAliment + totalAutres;

  const getNomSouche = (s: string) => {
    return s.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  return (
    <div className="page active">
      <div className="grid2">
        <div className="card">
          <div className="ch"><span className="ct">🧮 Paramètres du Devis</span></div>
          <div className="cb">
            <div className="frow">
              <div className="fl">Souche / Race</div>
              <select className="fi" value={souche} onChange={e => setSouche(e.target.value)}>
                <optgroup label="Poulets de Chair (Croissance rapide)">
                  <option value="ross308">{ESPECES_EMOJI.ross308} Ross 308</option>
                  <option value="cobb500">{ESPECES_EMOJI.cobb500} Cobb 500</option>
                  <option value="hubbard">{ESPECES_EMOJI.hubbard} Hubbard</option>
                </optgroup>
                <optgroup label="Poules Pondeuses (Haute performance)">
                  <option value="isa_brown">{ESPECES_EMOJI.isa_brown} ISA Brown (Warren)</option>
                  <option value="lohmann">{ESPECES_EMOJI.lohmann} Lohmann Brown</option>
                  <option value="leghorn">{ESPECES_EMOJI.leghorn} Leghorn</option>
                  <option value="hy_line">{ESPECES_EMOJI.hy_line} Hy-Line</option>
                  <option value="dekalb">{ESPECES_EMOJI.dekalb} Dekalb</option>
                </optgroup>
                <optgroup label="Volailles Rustiques & Locales">
                  <option value="bleu_hollande">{ESPECES_EMOJI.bleu_hollande} Bleu de Hollande</option>
                  <option value="cou_nu">{ESPECES_EMOJI.cou_nu} Cou-Nu (Quelet)</option>
                  <option value="poulet_local">{ESPECES_EMOJI.poulet_local} Poulet Local</option>
                  <option value="rainbow">{ESPECES_EMOJI.rainbow} Rainbow / Kuroiler</option>
                </optgroup>
                <optgroup label="Cailles (Coturniculture)">
                  <option value="caille_japonaise">{ESPECES_EMOJI.caille_japonaise} Caille Japonaise</option>
                  <option value="caille_texas">{ESPECES_EMOJI.caille_texas} Caille Texas</option>
                  <option value="caille_isabelle">{ESPECES_EMOJI.caille_isabelle} Caille Isabelle</option>
                  <option value="caille_jumbo">{ESPECES_EMOJI.caille_jumbo} Caille Jumbo</option>
                </optgroup>
                <optgroup label="Autres Volailles & Mixtes">
                  <option value="sussex">{ESPECES_EMOJI.sussex} Sussex</option>
                  <option value="rhode_island">{ESPECES_EMOJI.rhode_island} Rhode Island Red</option>
                  <option value="dinde">{ESPECES_EMOJI.dinde} Dinde</option>
                  <option value="pintade">{ESPECES_EMOJI.pintade} Pintade</option>
                  <option value="canard">{ESPECES_EMOJI.canard} Canard</option>
                  <option value="autre">{ESPECES_EMOJI.autre} Autre</option>
                </optgroup>
              </select>
            </div>
            <div className="frow">
              <div className="fl">Nombre de sujets</div>
              <input type="number" className="fi" value={eff} onChange={e => setEff(Number(e.target.value))} />
              <span className="fu">sujets</span>
            </div>

            <div style={{ marginTop: '20px', paddingTop: '15px', borderTop: '1px solid var(--g200)' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--g600)', marginBottom: '10px', textTransform: 'uppercase' }}>Ajustement des coûts unitaires</div>
              <div className="frow">
                <div className="fl">Prix unitaire poussin</div>
                <input type="number" className="fi" value={prixSujet} onChange={e => setPrixSujet(Number(e.target.value))} />
                <span className="fu">XOF</span>
              </div>
              <div className="frow">
                <div className="fl">Prix moyen sac aliment (50kg)</div>
                <input type="number" className="fi" value={prixSacAliment} onChange={e => setPrixSacAliment(Number(e.target.value))} />
                <span className="fu">XOF</span>
              </div>
              <div className="frow">
                <div className="fl">Médicaments / sujet</div>
                <input type="number" className="fi" value={forfaitMedicament} onChange={e => setForfaitMedicament(Number(e.target.value))} />
                <span className="fu">XOF</span>
              </div>
              <div className="frow">
                <div className="fl">Litière / sujet</div>
                <input type="number" className="fi" value={forfaitLitiere} onChange={e => setForfaitLitiere(Number(e.target.value))} />
                <span className="fu">XOF</span>
              </div>
              <div className="frow">
                <div className="fl">Chauffage & Élec. / sujet</div>
                <input type="number" className="fi" value={forfaitChauffage} onChange={e => setForfaitChauffage(Number(e.target.value))} />
                <span className="fu">XOF</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ background: '#fff', border: '1px solid var(--g200)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
          <div className="ch" style={{ borderBottom: '2px dashed var(--g200)', paddingBottom: '15px' }}>
            <span className="ct" style={{ fontSize: '18px' }}>📄 FACTURE PROFORMA AUTOMATIQUE</span>
          </div>
          <div className="cb" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', fontSize: '12px', color: 'var(--g600)' }}>
              <div><strong>Date :</strong> {new Date().toLocaleDateString('fr-FR')}</div>
              <div><strong>Projet :</strong> Élevage de {eff} {getNomSouche(souche)}</div>
            </div>

            <table style={{ width: '100%', fontSize: '13px', borderCollapse: 'collapse', marginBottom: '20px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--g300)', textAlign: 'left' }}>
                  <th style={{ padding: '8px 0' }}>Désignation</th>
                  <th style={{ padding: '8px 0', textAlign: 'center' }}>Qté</th>
                  <th style={{ padding: '8px 0', textAlign: 'right' }}>Prix U.</th>
                  <th style={{ padding: '8px 0', textAlign: 'right' }}>Total (XOF)</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid var(--g100)' }}>
                  <td style={{ padding: '8px 0' }}>Poussins d'un jour ({getNomSouche(souche)})</td>
                  <td style={{ padding: '8px 0', textAlign: 'center' }}>{eff}</td>
                  <td style={{ padding: '8px 0', textAlign: 'right' }}>{fmt(prixSujet)}</td>
                  <td style={{ padding: '8px 0', textAlign: 'right', fontWeight: 600 }}>{fmt(totalSujets)}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--g100)' }}>
                  <td style={{ padding: '8px 0' }}>Aliment (Cycle complet : {consoParSujet}kg/sujet)</td>
                  <td style={{ padding: '8px 0', textAlign: 'center' }}>{totalSacs} sacs</td>
                  <td style={{ padding: '8px 0', textAlign: 'right' }}>{fmt(prixSacAliment)}</td>
                  <td style={{ padding: '8px 0', textAlign: 'right', fontWeight: 600 }}>{fmt(coutTotalAliment)}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--g100)' }}>
                  <td style={{ padding: '8px 0' }}>Médicaments & Vaccins</td>
                  <td style={{ padding: '8px 0', textAlign: 'center' }}>{eff}</td>
                  <td style={{ padding: '8px 0', textAlign: 'right' }}>{fmt(forfaitMedicament)}</td>
                  <td style={{ padding: '8px 0', textAlign: 'right', fontWeight: 600 }}>{fmt(coutMedicaments)}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--g100)' }}>
                  <td style={{ padding: '8px 0' }}>Litière (Copeaux/Balles)</td>
                  <td style={{ padding: '8px 0', textAlign: 'center' }}>{eff}</td>
                  <td style={{ padding: '8px 0', textAlign: 'right' }}>{fmt(forfaitLitiere)}</td>
                  <td style={{ padding: '8px 0', textAlign: 'right', fontWeight: 600 }}>{fmt(coutLitiere)}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--g100)' }}>
                  <td style={{ padding: '8px 0' }}>Électricité & Chauffage</td>
                  <td style={{ padding: '8px 0', textAlign: 'center' }}>{eff}</td>
                  <td style={{ padding: '8px 0', textAlign: 'right' }}>{fmt(forfaitChauffage)}</td>
                  <td style={{ padding: '8px 0', textAlign: 'right', fontWeight: 600 }}>{fmt(coutChauffage)}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--g100)' }}>
                  <td style={{ padding: '8px 0' }}>Eau</td>
                  <td style={{ padding: '8px 0', textAlign: 'center' }}>{eff}</td>
                  <td style={{ padding: '8px 0', textAlign: 'right' }}>{fmt(forfaitEau)}</td>
                  <td style={{ padding: '8px 0', textAlign: 'right', fontWeight: 600 }}>{fmt(coutEau)}</td>
                </tr>
              </tbody>
            </table>

            <div style={{ background: 'var(--g6)', padding: '15px', borderRadius: 'var(--r10)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--g700)' }}>COÛT TOTAL DU PROJET</div>
              <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--blue)' }}>{fmt(grandTotalDevis)} XOF</div>
            </div>
            
            <div style={{ marginTop: '10px', fontSize: '11px', color: 'var(--g500)', textAlign: 'center' }}>
              Coût de revient estimé par sujet : <strong>{fmt(grandTotalDevis / eff)} XOF</strong>
            </div>

            <div style={{ marginTop: '20px', textAlign: 'center' }}>
              <button className="btn prim" onClick={() => window.print()} style={{ width: '100%' }}>🖨️ Imprimer la Facture Proforma</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
