import React from 'react';
import { useGaliData } from '../hooks/useGaliData';
import { fmt } from '../data';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  AlertTriangle,
  Package,
  Activity,
  Bird,
  DollarSign,
  Droplets
} from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export function Dashboard({ lots, aliments, stocks, dotations, suivis, commandes, openModalBande }: { lots: any[], aliments: any[], stocks: any[], dotations: any[], suivis: any[], commandes: any[], openModalBande?: () => void }) {
  // KPIs
  const totalBirds = lots.reduce((acc, lot) => acc + (lot.effectif || 0) - (lot.mortalite || 0), 0);
  const totalMortalite = lots.reduce((acc, lot) => acc + (lot.mortalite || 0), 0);
  const stockValue = stocks.reduce((acc, stock) => {
    const al = aliments.find(a => a.id === stock.alimId);
    return acc + ((al?.prix || 0) * (stock.sacs || 0));
  }, 0);
  
  const totalRevenus = suivis.reduce((acc, s) => acc + (s.revenus || 0), 0);
  const commandesEnAttente = commandes.filter(c => c.status === 'en_attente').length;
  const totalStockSacs = stocks.reduce((acc, stock) => acc + (stock.sacs || 0), 0);
  const alertes = stocks.filter(s => (s.sacs || 0) <= (s.seuil || 5));

  // Chart Data: Expenses over the last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().slice(0, 10);
  });

  const expensesByDay = last7Days.map(date => {
    const dayDots = dotations.filter(d => d.date === date);
    return dayDots.reduce((acc, d) => acc + (d.totalCout || 0), 0);
  });

  const chartData = {
    labels: last7Days.map(d => d.slice(5)), // MM-DD
    datasets: [
      {
        fill: true,
        label: 'Dépenses (XOF)',
        data: expensesByDay,
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239,68,68,0.1)',
        tension: 0.4,
      },
      {
        fill: true,
        label: 'Revenus (XOF)',
        data: last7Days.map(date => {
          const daySuivis = suivis.filter(s => s.date === date);
          return daySuivis.reduce((acc, s) => acc + (s.revenus || 0), 0);
        }),
        borderColor: '#2d8a10',
        backgroundColor: 'rgba(45,138,16,0.1)',
        tension: 0.4,
      }
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'top' as const },
    },
    scales: {
      y: { beginAtZero: true, display: true },
      x: { grid: { display: false } }
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="page active"
    >
      <div className="flex items-center gap-3 mb-6">
        <Activity className="w-6 h-6 text-green-600" />
        <h2 className="text-xl font-bold text-gray-800">Vue d'ensemble</h2>
      </div>

      {lots.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-10 text-center mb-6">
          <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Bird className="w-10 h-10" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Bienvenue sur votre tableau de bord !</h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Vous n'avez pas encore de bande (lot) enregistrée. Pour commencer à suivre votre élevage, créez votre première bande.
          </p>
          <button 
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            onClick={() => {
              if (openModalBande) openModalBande();
            }}
          >
            + Nouvelle bande
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <motion.div whileHover={{ y: -2 }} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
              <Bird className="w-6 h-6" />
            </div>
            <div>
              <div className="text-sm font-medium text-gray-500">Effectif Total</div>
              <div className="text-2xl font-bold text-gray-900">{fmt(totalBirds)}</div>
              <div className="text-xs text-gray-400">sujets actifs</div>
            </div>
          </motion.div>

          <motion.div whileHover={{ y: -2 }} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-green-600">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <div className="text-sm font-medium text-gray-500">Revenus Totaux</div>
              <div className="text-2xl font-bold text-gray-900">{fmt(totalRevenus)}</div>
              <div className="text-xs text-gray-400">XOF</div>
            </div>
          </motion.div>

          <motion.div whileHover={{ y: -2 }} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-amber-600">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <div className="text-sm font-medium text-gray-500">Commandes en attente</div>
              <div className="text-2xl font-bold text-gray-900">{commandesEnAttente}</div>
              <div className="text-xs text-gray-400">à traiter</div>
            </div>
          </motion.div>

          <motion.div whileHover={{ y: -2 }} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-red-600">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <div className="text-sm font-medium text-gray-500">Alertes Stock</div>
              <div className={`text-2xl font-bold ${alertes.length > 0 ? 'text-red-600' : 'text-gray-900'}`}>{alertes.length}</div>
              <div className="text-xs text-gray-400">produits à réapprovisionner</div>
            </div>
          </motion.div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-gray-400" />
              Dépenses et Revenus (7 derniers jours)
            </h3>
          </div>
          <div className="h-64">
            <Line data={chartData} options={chartOptions} />
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Alertes & Mortalité
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                    <Bird className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-gray-800">Mortalité Totale</div>
                    <div className="text-xs text-gray-500">Toutes bandes confondues</div>
                  </div>
                </div>
                <div className="text-lg font-bold text-red-600">{totalMortalite}</div>
              </div>

              {alertes.slice(0, 3).map(stock => {
                const al = aliments.find(a => a.id === stock.alimId);
                return (
                  <div key={stock.id} className="flex justify-between items-center p-3 bg-amber-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
                        <Package className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-gray-800">{al?.nom || '?'}</div>
                        <div className="text-xs text-gray-500">Seuil: {stock.seuil} sacs</div>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-amber-600">{stock.sacs} sacs</div>
                  </div>
                );
              })}
              {alertes.length === 0 && (
                <div className="text-sm text-gray-500 text-center py-4">Aucune alerte de stock.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
