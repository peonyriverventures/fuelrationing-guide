import { useState, useMemo } from 'preact/hooks';

interface TripEntry {
  name: string;
  roundTripMiles: number;
  timesPerWeek: number;
  category: 'commute' | 'errands' | 'school' | 'recreation' | 'other';
}

const DEFAULT_ENTRIES: TripEntry[] = [
  { name: 'Work commute', roundTripMiles: 30, timesPerWeek: 5, category: 'commute' },
  { name: 'Grocery shopping', roundTripMiles: 8, timesPerWeek: 2, category: 'errands' },
  { name: 'School drop-off', roundTripMiles: 10, timesPerWeek: 5, category: 'school' },
  { name: 'Gym', roundTripMiles: 6, timesPerWeek: 3, category: 'recreation' },
];

const CATEGORY_LABELS: Record<string, string> = {
  commute: 'Commute',
  errands: 'Errands',
  school: 'School',
  recreation: 'Recreation',
  other: 'Other',
};

const GAS_PRICES = [7, 8, 9];

// Cost per mile for alternatives (approximate)
const EBIKE_COST_PER_MILE = 0.02;
const BIKE_COST_PER_MILE = 0;
const TRANSIT_COST_PER_MILE = 0.15;

export default function SavingsCalc() {
  const [entries, setEntries] = useState<TripEntry[]>(DEFAULT_ENTRIES);
  const [mpg, setMpg] = useState('25');
  const [gasPrice, setGasPrice] = useState('8');
  const [carpoolSize, setCarpoolSize] = useState('3');
  const [remoteDays, setRemoteDays] = useState('2');
  const [showResults, setShowResults] = useState(false);

  const mpgVal = parseFloat(mpg) || 25;
  const gasPriceVal = parseFloat(gasPrice) || 8;
  const carpoolSizeVal = parseInt(carpoolSize) || 3;
  const remoteDaysVal = parseInt(remoteDays) || 2;

  const updateEntry = (i: number, field: keyof TripEntry, value: string | number) => {
    setEntries((prev) =>
      prev.map((e, idx) =>
        idx === i
          ? {
              ...e,
              [field]:
                field === 'roundTripMiles' || field === 'timesPerWeek'
                  ? parseFloat(value as string) || 0
                  : value,
            }
          : e
      )
    );
  };

  const addEntry = () => {
    setEntries((prev) => [
      ...prev,
      { name: '', roundTripMiles: 0, timesPerWeek: 1, category: 'other' },
    ]);
  };

  const removeEntry = (i: number) => {
    setEntries((prev) => prev.filter((_, idx) => idx !== i));
  };

  const analysis = useMemo(() => {
    const totalWeeklyMiles = entries.reduce((s, e) => s + e.roundTripMiles * e.timesPerWeek, 0);
    const totalWeeklyGallons = totalWeeklyMiles / mpgVal;
    const totalWeeklyCost = totalWeeklyGallons * gasPriceVal;

    // Carpooling savings (applies to commute and school categories)
    const carpoolEligibleMiles = entries
      .filter((e) => e.category === 'commute' || e.category === 'school')
      .reduce((s, e) => s + e.roundTripMiles * e.timesPerWeek, 0);
    const carpoolSavedMiles = carpoolEligibleMiles * (1 - 1 / carpoolSizeVal);
    const carpoolSavedGallons = carpoolSavedMiles / mpgVal;
    const carpoolSavedCost = carpoolSavedGallons * gasPriceVal;

    // Remote work savings (reduces commute trips)
    const commuteMiles = entries
      .filter((e) => e.category === 'commute')
      .reduce((s, e) => s + e.roundTripMiles * e.timesPerWeek, 0);
    const commuteDays = entries
      .filter((e) => e.category === 'commute')
      .reduce((s, e) => s + e.timesPerWeek, 0);
    const remoteSavedMiles = commuteDays > 0
      ? (commuteMiles / commuteDays) * Math.min(remoteDaysVal, commuteDays)
      : 0;
    const remoteSavedGallons = remoteSavedMiles / mpgVal;
    const remoteSavedCost = remoteSavedGallons * gasPriceVal;

    // E-bike/biking savings (trips under 10 miles round trip)
    const bikeEligible = entries.filter((e) => e.roundTripMiles <= 10);
    const bikeEligibleMiles = bikeEligible.reduce(
      (s, e) => s + e.roundTripMiles * e.timesPerWeek,
      0
    );
    const bikeSavedGallons = bikeEligibleMiles / mpgVal;
    const bikeSavedCostGas = bikeSavedGallons * gasPriceVal;
    const ebikeOperatingCost = bikeEligibleMiles * EBIKE_COST_PER_MILE;
    const bikeSavedNet = bikeSavedCostGas - ebikeOperatingCost;

    // Combined maximum savings (non-overlapping)
    const combinedSavedCost = Math.min(
      totalWeeklyCost,
      remoteSavedCost + carpoolSavedCost * ((commuteDays - remoteDaysVal) / Math.max(commuteDays, 1)) + bikeSavedNet
    );

    // Price comparison table
    const priceComparisons = GAS_PRICES.map((price) => {
      const base = totalWeeklyGallons * price;
      return {
        price,
        baseCost: base,
        afterCarpool: base - carpoolSavedGallons * price,
        afterRemote: base - remoteSavedGallons * price,
        afterBike: base - bikeSavedGallons * price + ebikeOperatingCost,
        afterAll: Math.max(0, base - (carpoolSavedGallons + remoteSavedGallons + bikeSavedGallons) * price + ebikeOperatingCost),
      };
    });

    return {
      totalWeeklyMiles,
      totalWeeklyGallons,
      totalWeeklyCost,
      carpoolSavedMiles,
      carpoolSavedGallons,
      carpoolSavedCost,
      remoteSavedMiles,
      remoteSavedGallons,
      remoteSavedCost,
      bikeEligibleMiles,
      bikeEligibleTrips: bikeEligible.map((e) => e.name).filter(Boolean),
      bikeSavedGallons,
      bikeSavedNet,
      combinedSavedCost,
      priceComparisons,
      monthlySavings: combinedSavedCost * 4.33,
      yearlySavings: combinedSavedCost * 52,
    };
  }, [entries, mpgVal, gasPriceVal, carpoolSizeVal, remoteDaysVal]);

  return (
    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div class="bg-gradient-to-r from-green-600 to-green-700 px-6 py-4">
        <h3 class="text-white text-xl font-bold">Alternative Savings Calculator</h3>
        <p class="text-green-100 text-sm mt-1">
          See how much carpooling, biking, and remote work save during a fuel crisis
        </p>
      </div>

      <div class="p-6 space-y-6">
        {/* Trip entries */}
        <div>
          <h4 class="font-semibold text-slate-800 mb-3">Your Weekly Trips</h4>
          <div class="space-y-2">
            {entries.map((entry, i) => (
              <div key={i} class="flex flex-wrap items-center gap-2 p-3 bg-slate-50 rounded-lg">
                <input
                  type="text"
                  placeholder="Trip name"
                  class="flex-1 min-w-[100px] px-2 py-1.5 border border-slate-300 rounded text-sm"
                  value={entry.name}
                  onInput={(e) => updateEntry(i, 'name', (e.target as HTMLInputElement).value)}
                  aria-label={`Trip ${i + 1} name`}
                />
                <input
                  type="number"
                  min="0"
                  placeholder="RT miles"
                  class="w-20 px-2 py-1.5 border border-slate-300 rounded text-sm"
                  value={entry.roundTripMiles || ''}
                  onInput={(e) => updateEntry(i, 'roundTripMiles', (e.target as HTMLInputElement).value)}
                  aria-label={`Trip ${i + 1} round-trip miles`}
                />
                <input
                  type="number"
                  min="0"
                  max="7"
                  placeholder="x/wk"
                  class="w-16 px-2 py-1.5 border border-slate-300 rounded text-sm"
                  value={entry.timesPerWeek || ''}
                  onInput={(e) => updateEntry(i, 'timesPerWeek', (e.target as HTMLInputElement).value)}
                  aria-label={`Trip ${i + 1} times per week`}
                />
                <select
                  class="px-2 py-1.5 border border-slate-300 rounded text-sm bg-white"
                  value={entry.category}
                  onChange={(e) => updateEntry(i, 'category', (e.target as HTMLSelectElement).value)}
                  aria-label={`Trip ${i + 1} category`}
                >
                  {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>{label}</option>
                  ))}
                </select>
                <button
                  onClick={() => removeEntry(i)}
                  class="p-1.5 text-slate-400 hover:text-red-500"
                  aria-label={`Remove trip ${i + 1}`}
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
          <button onClick={addEntry} class="mt-2 text-sm text-green-600 hover:text-green-700 font-medium">
            + Add trip
          </button>
        </div>

        {/* Settings */}
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1" for="sav-mpg">MPG</label>
            <input
              id="sav-mpg"
              type="number"
              min="1"
              class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              value={mpg}
              onInput={(e) => setMpg((e.target as HTMLInputElement).value)}
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1" for="sav-price">Gas $/gal</label>
            <input
              id="sav-price"
              type="number"
              min="1"
              step="0.5"
              class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              value={gasPrice}
              onInput={(e) => setGasPrice((e.target as HTMLInputElement).value)}
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1" for="sav-carpool">Carpool size</label>
            <select
              id="sav-carpool"
              class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              value={carpoolSize}
              onChange={(e) => setCarpoolSize((e.target as HTMLSelectElement).value)}
            >
              <option value="2">2 people</option>
              <option value="3">3 people</option>
              <option value="4">4 people</option>
              <option value="5">5 people</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1" for="sav-remote">Remote days/wk</label>
            <select
              id="sav-remote"
              class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              value={remoteDays}
              onChange={(e) => setRemoteDays((e.target as HTMLSelectElement).value)}
            >
              {[0, 1, 2, 3, 4, 5].map((d) => (
                <option key={d} value={d}>{d} day{d !== 1 ? 's' : ''}</option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={() => setShowResults(true)}
          class="w-full sm:w-auto px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
        >
          Calculate Savings
        </button>

        {showResults && (
          <div class="space-y-6" role="region" aria-label="Savings calculation results">
            {/* Baseline */}
            <div class="bg-slate-50 rounded-xl p-5">
              <h4 class="font-semibold text-slate-800 mb-3">Your Baseline (Driving Only)</h4>
              <div class="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p class="text-2xl font-bold text-slate-800">{analysis.totalWeeklyMiles.toFixed(0)}</p>
                  <p class="text-sm text-slate-500">miles/week</p>
                </div>
                <div>
                  <p class="text-2xl font-bold text-slate-800">{analysis.totalWeeklyGallons.toFixed(1)}</p>
                  <p class="text-sm text-slate-500">gallons/week</p>
                </div>
                <div>
                  <p class="text-2xl font-bold text-red-600">${analysis.totalWeeklyCost.toFixed(2)}</p>
                  <p class="text-sm text-slate-500">cost/week</p>
                </div>
              </div>
            </div>

            {/* Savings Breakdown */}
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div class="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div class="flex items-center gap-2 mb-2">
                  <span class="text-xl" aria-hidden="true">🚗</span>
                  <h5 class="font-semibold text-slate-800">Carpooling</h5>
                </div>
                <p class="text-2xl font-bold text-blue-700">${analysis.carpoolSavedCost.toFixed(2)}<span class="text-sm font-normal">/wk</span></p>
                <p class="text-sm text-slate-600 mt-1">{analysis.carpoolSavedMiles.toFixed(0)} fewer miles driven</p>
                <p class="text-sm text-slate-600">{analysis.carpoolSavedGallons.toFixed(1)} gallons saved</p>
                <p class="text-xs text-slate-500 mt-2">With a {carpoolSizeVal}-person carpool for commute and school trips</p>
              </div>

              <div class="bg-green-50 border border-green-200 rounded-xl p-4">
                <div class="flex items-center gap-2 mb-2">
                  <span class="text-xl" aria-hidden="true">🚲</span>
                  <h5 class="font-semibold text-slate-800">Biking / E-Bike</h5>
                </div>
                <p class="text-2xl font-bold text-green-700">${analysis.bikeSavedNet.toFixed(2)}<span class="text-sm font-normal">/wk</span></p>
                <p class="text-sm text-slate-600 mt-1">{analysis.bikeEligibleMiles.toFixed(0)} miles shifted to bike</p>
                <p class="text-sm text-slate-600">{analysis.bikeSavedGallons.toFixed(1)} gallons saved</p>
                <p class="text-xs text-slate-500 mt-2">
                  Eligible trips (&le;10 mi RT): {analysis.bikeEligibleTrips.length > 0 ? analysis.bikeEligibleTrips.join(', ') : 'None'}
                </p>
              </div>

              <div class="bg-purple-50 border border-purple-200 rounded-xl p-4">
                <div class="flex items-center gap-2 mb-2">
                  <span class="text-xl" aria-hidden="true">🏠</span>
                  <h5 class="font-semibold text-slate-800">Remote Work</h5>
                </div>
                <p class="text-2xl font-bold text-purple-700">${analysis.remoteSavedCost.toFixed(2)}<span class="text-sm font-normal">/wk</span></p>
                <p class="text-sm text-slate-600 mt-1">{analysis.remoteSavedMiles.toFixed(0)} fewer commute miles</p>
                <p class="text-sm text-slate-600">{analysis.remoteSavedGallons.toFixed(1)} gallons saved</p>
                <p class="text-xs text-slate-500 mt-2">Working from home {remoteDaysVal} day{remoteDaysVal !== 1 ? 's' : ''}/week</p>
              </div>
            </div>

            {/* Price Comparison Table */}
            <div>
              <h4 class="font-semibold text-slate-800 mb-3">Weekly Cost at Different Gas Prices</h4>
              <div class="overflow-x-auto">
                <table class="w-full text-sm" role="table">
                  <thead>
                    <tr class="border-b border-slate-200">
                      <th class="text-left py-2 px-3 text-slate-600 font-medium">Price/Gal</th>
                      <th class="text-right py-2 px-3 text-slate-600 font-medium">Driving Only</th>
                      <th class="text-right py-2 px-3 text-slate-600 font-medium">+ Carpool</th>
                      <th class="text-right py-2 px-3 text-slate-600 font-medium">+ Remote</th>
                      <th class="text-right py-2 px-3 text-slate-600 font-medium">+ Bike</th>
                      <th class="text-right py-2 px-3 text-green-700 font-medium">All Combined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.priceComparisons.map((row) => (
                      <tr key={row.price} class="border-b border-slate-100">
                        <td class="py-2.5 px-3 font-medium">${row.price}/gal</td>
                        <td class="py-2.5 px-3 text-right text-red-600">${row.baseCost.toFixed(2)}</td>
                        <td class="py-2.5 px-3 text-right">${row.afterCarpool.toFixed(2)}</td>
                        <td class="py-2.5 px-3 text-right">${row.afterRemote.toFixed(2)}</td>
                        <td class="py-2.5 px-3 text-right">${row.afterBike.toFixed(2)}</td>
                        <td class="py-2.5 px-3 text-right font-semibold text-green-700">${row.afterAll.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Total Savings Summary */}
            <div class="bg-green-50 border border-green-200 rounded-xl p-5">
              <h4 class="font-semibold text-green-800 mb-2">Maximum Combined Savings</h4>
              <div class="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p class="text-2xl font-bold text-green-700">${analysis.combinedSavedCost.toFixed(2)}</p>
                  <p class="text-sm text-slate-600">per week</p>
                </div>
                <div>
                  <p class="text-2xl font-bold text-green-700">${analysis.monthlySavings.toFixed(0)}</p>
                  <p class="text-sm text-slate-600">per month</p>
                </div>
                <div>
                  <p class="text-2xl font-bold text-green-700">${analysis.yearlySavings.toFixed(0)}</p>
                  <p class="text-sm text-slate-600">per year</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
