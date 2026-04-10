import React, { useState } from 'react';

export function Guide() {
  const [activeTab, setActiveTab] = useState<'chair' | 'pondeuse' | 'local' | 'maladies'>('chair');

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Guide & Assistance Avicole</h1>
        <p className="text-gray-600 mt-2">Conseils pratiques, normes de production et gestion des risques sanitaires.</p>
      </div>

      <div className="flex bg-white p-1 rounded-xl shadow-sm border border-gray-100 mb-8 overflow-x-auto">
        <button
          className={`flex-1 px-4 py-3 rounded-lg text-sm font-bold transition-colors whitespace-nowrap ${activeTab === 'chair' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
          onClick={() => setActiveTab('chair')}
        >
          🐔 Poulet de Chair
        </button>
        <button
          className={`flex-1 px-4 py-3 rounded-lg text-sm font-bold transition-colors whitespace-nowrap ${activeTab === 'pondeuse' ? 'bg-amber-50 text-amber-700' : 'text-gray-600 hover:bg-gray-50'}`}
          onClick={() => setActiveTab('pondeuse')}
        >
          🥚 Poule Pondeuse
        </button>
        <button
          className={`flex-1 px-4 py-3 rounded-lg text-sm font-bold transition-colors whitespace-nowrap ${activeTab === 'local' ? 'bg-emerald-50 text-emerald-700' : 'text-gray-600 hover:bg-gray-50'}`}
          onClick={() => setActiveTab('local')}
        >
          🐓 Poulet Local / Amélioré
        </button>
        <button
          className={`flex-1 px-4 py-3 rounded-lg text-sm font-bold transition-colors whitespace-nowrap ${activeTab === 'maladies' ? 'bg-red-50 text-red-700' : 'text-gray-600 hover:bg-gray-50'}`}
          onClick={() => setActiveTab('maladies')}
        >
          ⚕️ Maladies & Alertes
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 lg:p-8">
        {activeTab === 'chair' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 border-b pb-4">Guide de Production : Poulet de Chair</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-indigo-50/50 p-5 rounded-xl border border-indigo-100">
                <h3 className="font-bold text-indigo-900 mb-3 flex items-center gap-2">
                  <span>🌡️</span> Température & Chauffage
                </h3>
                <ul className="space-y-2 text-sm text-gray-700 list-disc pl-4">
                  <li><strong>Semaine 1 :</strong> 32°C - 35°C (Très critique)</li>
                  <li><strong>Semaine 2 :</strong> 29°C - 32°C</li>
                  <li><strong>Semaine 3 :</strong> 26°C - 29°C</li>
                  <li><strong>Semaine 4+ :</strong> 20°C - 24°C</li>
                  <li className="text-indigo-700 font-medium mt-2">Astuce : Observez les poussins. S'ils s'agglutinent sous la source de chaleur, ils ont froid. S'ils s'éloignent et halètent, ils ont chaud.</li>
                </ul>
              </div>

              <div className="bg-indigo-50/50 p-5 rounded-xl border border-indigo-100">
                <h3 className="font-bold text-indigo-900 mb-3 flex items-center gap-2">
                  <span>🌾</span> Alimentation & Eau
                </h3>
                <ul className="space-y-2 text-sm text-gray-700 list-disc pl-4">
                  <li><strong>Démarrage (J1 - J14) :</strong> Miettes, riche en protéines (22-24%).</li>
                  <li><strong>Croissance (J15 - J28) :</strong> Granulés, protéines (20-21%).</li>
                  <li><strong>Finition (J29 - Vente) :</strong> Granulés, riche en énergie, protéines (18-19%).</li>
                  <li><strong>Eau :</strong> Toujours propre et fraîche. Ratio moyen : 2 litres d'eau pour 1 kg d'aliment.</li>
                </ul>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="font-bold text-gray-900 mb-4">Programme de Prophylaxie (Exemple Standard)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 text-gray-700">
                    <tr>
                      <th className="p-3 rounded-tl-lg">Jour</th>
                      <th className="p-3">Intervention</th>
                      <th className="p-3 rounded-tr-lg">Mode d'administration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    <tr><td className="p-3 font-medium">J1 - J3</td><td className="p-3">Vitamines + Antibiotique de démarrage</td><td className="p-3">Eau de boisson</td></tr>
                    <tr><td className="p-3 font-medium">J7</td><td className="p-3">Vaccin Maladie de Newcastle (HB1) + Bronchite Infectieuse</td><td className="p-3">Eau de boisson / Oculaire</td></tr>
                    <tr><td className="p-3 font-medium">J14</td><td className="p-3">Vaccin Maladie de Gumboro</td><td className="p-3">Eau de boisson</td></tr>
                    <tr><td className="p-3 font-medium">J21</td><td className="p-3">Rappel Newcastle (LaSota)</td><td className="p-3">Eau de boisson</td></tr>
                    <tr><td className="p-3 font-medium">J24</td><td className="p-3">Rappel Gumboro (si zone à risque)</td><td className="p-3">Eau de boisson</td></tr>
                    <tr><td className="p-3 font-medium">J28</td><td className="p-3">Anticoccidien (Préventif)</td><td className="p-3">Eau de boisson</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'pondeuse' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 border-b pb-4">Guide de Production : Poule Pondeuse</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-amber-50/50 p-5 rounded-xl border border-amber-100">
                <h3 className="font-bold text-amber-900 mb-3 flex items-center gap-2">
                  <span>💡</span> Éclairage (Photopériode)
                </h3>
                <p className="text-sm text-gray-700 mb-2">La lumière stimule la ponte. Un mauvais programme lumineux peut retarder ou bloquer la ponte.</p>
                <ul className="space-y-2 text-sm text-gray-700 list-disc pl-4">
                  <li><strong>Élevage (0-17 sem) :</strong> Lumière décroissante ou constante (10h-12h/jour).</li>
                  <li><strong>Entrée en ponte (18 sem) :</strong> Augmentation progressive (+30 min/semaine).</li>
                  <li><strong>Pic de ponte :</strong> 16 heures de lumière par jour (naturelle + artificielle).</li>
                  <li className="text-red-600 font-medium">Ne jamais diminuer la durée d'éclairement en période de ponte !</li>
                </ul>
              </div>

              <div className="bg-amber-50/50 p-5 rounded-xl border border-amber-100">
                <h3 className="font-bold text-amber-900 mb-3 flex items-center gap-2">
                  <span>🥚</span> Gestion de la Ponte
                </h3>
                <ul className="space-y-2 text-sm text-gray-700 list-disc pl-4">
                  <li><strong>Début de ponte :</strong> Vers 18-20 semaines.</li>
                  <li><strong>Pic de ponte :</strong> Vers 25-30 semaines (peut atteindre 95%+).</li>
                  <li><strong>Ramassage :</strong> Au moins 3 fois par jour pour éviter les œufs cassés ou couvés.</li>
                  <li><strong>Alimentation :</strong> Riche en Calcium (3.5% - 4%) pour la coquille.</li>
                </ul>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="font-bold text-gray-900 mb-4">Points de Vigilance (Pondeuses)</h3>
              <div className="space-y-3">
                <div className="p-4 border border-gray-100 rounded-lg bg-gray-50">
                  <h4 className="font-bold text-gray-800">Baisse soudaine de la ponte</h4>
                  <p className="text-sm text-gray-600">Peut être causée par : manque d'eau (même quelques heures), stress (bruit, prédateur), chute de température, maladie (Newcastle, Bronchite), ou problème d'aliment (carence en calcium/protéines).</p>
                </div>
                <div className="p-4 border border-gray-100 rounded-lg bg-gray-50">
                  <h4 className="font-bold text-gray-800">Œufs sans coquille ou fragiles</h4>
                  <p className="text-sm text-gray-600">Signe de carence en Calcium, Phosphore ou Vitamine D3. Peut aussi indiquer une bronchite infectieuse ou un stress thermique (forte chaleur).</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'local' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 border-b pb-4">Guide de Production : Poulet Local / Amélioré</h2>
            
            <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100 mb-6">
              <p className="text-sm text-gray-700">
                Le poulet local (ou race locale améliorée comme le Kuroiler, Sasso, Wassachié) est plus rustique et résistant aux maladies, mais sa croissance est plus lente que le poulet de chair standard.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-gray-100 p-5 rounded-xl">
                <h3 className="font-bold text-emerald-900 mb-3">Avantages & Caractéristiques</h3>
                <ul className="space-y-2 text-sm text-gray-700 list-disc pl-4">
                  <li>Forte résistance aux maladies locales.</li>
                  <li>Viande très appréciée (goût, texture).</li>
                  <li>Possibilité d'élevage en semi-liberté (parcours extérieur).</li>
                  <li>Croissance : 3 à 5 mois pour atteindre un poids commercial (1.5kg - 2kg).</li>
                </ul>
              </div>

              <div className="border border-gray-100 p-5 rounded-xl">
                <h3 className="font-bold text-emerald-900 mb-3">Alimentation (Semi-Intensif)</h3>
                <ul className="space-y-2 text-sm text-gray-700 list-disc pl-4">
                  <li><strong>Démarrage (0-4 sem) :</strong> Aliment complet commercial obligatoire pour un bon départ.</li>
                  <li><strong>Croissance :</strong> Possibilité de mélanger l'aliment commercial avec des ressources locales (son de maïs, drêche, verdure).</li>
                  <li><strong>Parcours :</strong> Les insectes et l'herbe complètent l'apport en protéines et vitamines.</li>
                </ul>
              </div>
            </div>

            <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-lg">
              <h3 className="font-bold text-red-800 mb-2">Attention : La Maladie de Newcastle (Pseudo-peste)</h3>
              <p className="text-sm text-red-700">
                C'est le tueur n°1 des poulets locaux en Afrique. Même si le poulet local est rustique, il n'est pas immunisé contre Newcastle. <strong>La vaccination (ITA-NEW ou LaSota) est OBLIGATOIRE</strong> tous les 3 à 4 mois pour les adultes, et dès le jeune âge pour les poussins.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'maladies' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 border-b pb-4">Maladies Courantes & Alertes de Risques</h2>
            
            <p className="text-gray-600 text-sm mb-6">
              Savoir identifier les premiers signes de maladie permet de réagir vite et de sauver votre bande. 
              <strong> En cas de doute, consultez toujours un vétérinaire.</strong>
            </p>

            <div className="space-y-4">
              {/* Coccidiose */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="bg-red-50 p-4 border-b border-gray-200">
                  <h3 className="font-bold text-red-900 text-lg">Coccidiose</h3>
                </div>
                <div className="p-4 bg-white">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <strong className="text-gray-900 block mb-1">Symptômes :</strong>
                      <ul className="list-disc pl-4 text-gray-600">
                        <li>Fientes sanguinolentes (sang dans les selles) ou très liquides.</li>
                        <li>Plumes ébouriffées, ailes pendantes.</li>
                        <li>Forte mortalité soudaine.</li>
                        <li>Baisse de consommation d'aliment.</li>
                      </ul>
                    </div>
                    <div>
                      <strong className="text-gray-900 block mb-1">Causes & Prévention :</strong>
                      <ul className="list-disc pl-4 text-gray-600">
                        <li>Causée par un parasite dans la litière humide.</li>
                        <li><strong>Prévention :</strong> Garder la litière toujours sèche. Remuer la litière. Utiliser un anticoccidien en prévention.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Maladie de Newcastle */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="bg-orange-50 p-4 border-b border-gray-200">
                  <h3 className="font-bold text-orange-900 text-lg">Maladie de Newcastle (Peste aviaire)</h3>
                </div>
                <div className="p-4 bg-white">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <strong className="text-gray-900 block mb-1">Symptômes :</strong>
                      <ul className="list-disc pl-4 text-gray-600">
                        <li>Problèmes respiratoires (râles, toux).</li>
                        <li>Troubles nerveux (cou tordu, paralysie des pattes/ailes).</li>
                        <li>Diarrhée verdâtre.</li>
                        <li>Mortalité massive (jusqu'à 100%).</li>
                      </ul>
                    </div>
                    <div>
                      <strong className="text-gray-900 block mb-1">Causes & Prévention :</strong>
                      <ul className="list-disc pl-4 text-gray-600">
                        <li>Maladie virale très contagieuse. <strong>Aucun traitement curatif.</strong></li>
                        <li><strong>Prévention :</strong> Vaccination stricte obligatoire. Biosécurité (pédiluve, limiter les visites).</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Gumboro */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="bg-yellow-50 p-4 border-b border-gray-200">
                  <h3 className="font-bold text-yellow-900 text-lg">Maladie de Gumboro</h3>
                </div>
                <div className="p-4 bg-white">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <strong className="text-gray-900 block mb-1">Symptômes :</strong>
                      <ul className="list-disc pl-4 text-gray-600">
                        <li>Touche surtout les jeunes (3 à 6 semaines).</li>
                        <li>Diarrhée blanchâtre.</li>
                        <li>Les oiseaux se picorent le cloaque.</li>
                        <li>Prostration, tremblements.</li>
                      </ul>
                    </div>
                    <div>
                      <strong className="text-gray-900 block mb-1">Causes & Prévention :</strong>
                      <ul className="list-disc pl-4 text-gray-600">
                        <li>Maladie virale qui détruit le système immunitaire.</li>
                        <li><strong>Prévention :</strong> Vaccination (généralement à J14 et J24). Désinfection rigoureuse du bâtiment entre deux bandes.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
