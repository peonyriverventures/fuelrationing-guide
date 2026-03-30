import { useState, useCallback } from 'preact/hooks';

interface Results {
  dailyFuelUse: number;
  fuelRunwayDays: number;
  weeklyFuelGallons: number;
  costAt7: number;
  costAt8: number;
  costAt9: number;
  monthlyAt7: number;
  monthlyAt8: number;
  monthlyAt9: number;
  fillUpsPerMonth: number;
}

export default function PreRationingCalc() {
  const [weeklyMiles, setWeeklyMiles] = useState('');
  const [mpg, setMpg] = useState('');
  const [tankSize, setTankSize] = useState('');
  const [currentFill, setCurrentFill] = useState('75');
  const [results, setResults] = useState<Results | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = useCallback(() => {
    const errs: Record<string, string> = {};
    const miles = parseFloat(weeklyMiles);
    const mpgVal = parseFloat(mpg);
    const tank = parseFloat(tankSize);
    const fill = parseFloat(currentFill);

    if (!weeklyMiles || isNaN(miles) || miles <= 0) errs.weeklyMiles = 'Enter a positive number';
    if (!mpg || isNaN(mpgVal) || mpgVal <= 0) errs.mpg = 'Enter a positive number';
    if (!tankSize || isNaN(tank) || tank <= 0) errs.tankSize = 'Enter a positive number';
    if (isNaN(fill) || fill < 0 || fill > 100) errs.currentFill = 'Enter 0-100';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [weeklyMiles, mpg, tankSize, currentFill]);

  const calculate = useCallback(() => {
    if (!validate()) return;

    const miles = parseFloat(weeklyMiles);
    const mpgVal = parseFloat(mpg);
    const tank = parseFloat(tankSize);
    const fill = parseFloat(currentFill) / 100;

    const dailyMiles = miles / 7;
    const dailyFuelUse = dailyMiles / mpgVal;
    const currentFuelGallons = tank * fill;
    const fuelRunwayDays = currentFuelGallons / dailyFuelUse;
    const weeklyFuelGallons = miles / mpgVal;

    setResults({
      dailyFuelUse: Math.round(dailyFuelUse * 100) / 100,
      fuelRunwayDays: Math.round(fuelRunwayDays * 10) / 10,
      weeklyFuelGallons: Math.round(weeklyFuelGallons * 100) / 100,
      costAt7: Math.round(weeklyFuelGallons * 7 * 100) / 100,
      costAt8: Math.round(weeklyFuelGallons * 8 * 100) / 100,
      costAt9: Math.round(weeklyFuelGallons * 9 * 100) / 100,
      monthlyAt7: Math.round(weeklyFuelGallons * 7 * 4.33 * 100) / 100,
      monthlyAt8: Math.round(weeklyFuelGallons * 8 * 4.33 * 100) / 100,
      monthlyAt9: Math.round(weeklyFuelGallons * 9 * 4.33 * 100) / 100,
      fillUpsPerMonth: Math.round((weeklyFuelGallons * 4.33) / tank * 10) / 10,
    });
  }, [weeklyMiles, mpg, tankSize, currentFill, validate]);

  const inputClass = (field: string) =>
    `w-full px-3 py-2.5 border rounded-lg text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-fuel-500 focus:border-fuel-500 ${
      errors[field] ? 'border-red-500' : 'border-slate-300'
    }`;

  const getRunwayColor = (days: number) => {
    if (days >= 14) return 'text-green-600';
    if (days >= 7) return 'text-fuel-600';
    return 'text-red-600';
  };

  const getRunwayLabel = (days: number) => {
    if (days >= 14) return 'Comfortable';
    if (days >= 7) return 'Manageable';
    if (days >= 3) return 'Tight';
    return 'Critical';
  };

  return (
    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div class="bg-gradient-to-r from-fuel-600 to-fuel-700 px-6 py-4">
        <h3 class="text-white text-xl font-bold">Pre-Rationing Fuel Calculator</h3>
        <p class="text-fuel-100 text-sm mt-1">Calculate your fuel runway and weekly budget at crisis prices</p>
      </div>

      <div class="p-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5" for="weekly-miles">
              Weekly Driving (miles)
            </label>
            <input
              id="weekly-miles"
              type="number"
              min="0"
              step="1"
              placeholder="e.g., 250"
              class={inputClass('weeklyMiles')}
              value={weeklyMiles}
              onInput={(e) => setWeeklyMiles((e.target as HTMLInputElement).value)}
              aria-describedby={errors.weeklyMiles ? 'err-miles' : undefined}
            />
            {errors.weeklyMiles && <p id="err-miles" class="text-red-500 text-xs mt-1">{errors.weeklyMiles}</p>}
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5" for="vehicle-mpg">
              Vehicle MPG
            </label>
            <input
              id="vehicle-mpg"
              type="number"
              min="0"
              step="0.1"
              placeholder="e.g., 28"
              class={inputClass('mpg')}
              value={mpg}
              onInput={(e) => setMpg((e.target as HTMLInputElement).value)}
              aria-describedby={errors.mpg ? 'err-mpg' : undefined}
            />
            {errors.mpg && <p id="err-mpg" class="text-red-500 text-xs mt-1">{errors.mpg}</p>}
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5" for="tank-size">
              Tank Size (gallons)
            </label>
            <input
              id="tank-size"
              type="number"
              min="0"
              step="0.1"
              placeholder="e.g., 14"
              class={inputClass('tankSize')}
              value={tankSize}
              onInput={(e) => setTankSize((e.target as HTMLInputElement).value)}
              aria-describedby={errors.tankSize ? 'err-tank' : undefined}
            />
            {errors.tankSize && <p id="err-tank" class="text-red-500 text-xs mt-1">{errors.tankSize}</p>}
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5" for="current-fill">
              Current Tank Level: {currentFill}%
            </label>
            <input
              id="current-fill"
              type="range"
              min="0"
              max="100"
              step="5"
              class="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-fuel-500 mt-2"
              value={currentFill}
              onInput={(e) => setCurrentFill((e.target as HTMLInputElement).value)}
            />
            <div class="flex justify-between text-xs text-slate-400 mt-1">
              <span>Empty</span>
              <span>Half</span>
              <span>Full</span>
            </div>
          </div>
        </div>

        <button
          onClick={calculate}
          class="mt-6 w-full sm:w-auto px-8 py-3 bg-fuel-600 hover:bg-fuel-700 text-white font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-fuel-500 focus:ring-offset-2"
        >
          Calculate Fuel Runway
        </button>

        {results && (
          <div class="mt-8 space-y-6" role="region" aria-label="Calculation results">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div class="bg-slate-50 rounded-xl p-4 text-center">
                <p class="text-sm text-slate-500 mb-1">Fuel Runway</p>
                <p class={`text-3xl font-bold ${getRunwayColor(results.fuelRunwayDays)}`}>
                  {results.fuelRunwayDays}
                </p>
                <p class="text-sm text-slate-600">days until empty</p>
                <span class={`inline-block mt-2 text-xs font-semibold px-2 py-0.5 rounded-full ${
                  results.fuelRunwayDays >= 14 ? 'bg-green-100 text-green-700' :
                  results.fuelRunwayDays >= 7 ? 'bg-fuel-100 text-fuel-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {getRunwayLabel(results.fuelRunwayDays)}
                </span>
              </div>

              <div class="bg-slate-50 rounded-xl p-4 text-center">
                <p class="text-sm text-slate-500 mb-1">Daily Fuel Use</p>
                <p class="text-3xl font-bold text-slate-800">{results.dailyFuelUse}</p>
                <p class="text-sm text-slate-600">gallons/day</p>
              </div>

              <div class="bg-slate-50 rounded-xl p-4 text-center">
                <p class="text-sm text-slate-500 mb-1">Weekly Fuel Need</p>
                <p class="text-3xl font-bold text-slate-800">{results.weeklyFuelGallons}</p>
                <p class="text-sm text-slate-600">gallons/week</p>
              </div>
            </div>

            <div>
              <h4 class="font-semibold text-slate-800 mb-3">Weekly Fuel Budget at Crisis Prices</h4>
              <div class="overflow-x-auto">
                <table class="w-full text-sm" role="table">
                  <thead>
                    <tr class="border-b border-slate-200">
                      <th class="text-left py-2 px-3 text-slate-600 font-medium">Price/Gallon</th>
                      <th class="text-right py-2 px-3 text-slate-600 font-medium">Weekly Cost</th>
                      <th class="text-right py-2 px-3 text-slate-600 font-medium">Monthly Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr class="border-b border-slate-100">
                      <td class="py-2.5 px-3 font-medium">$7.00/gal</td>
                      <td class="py-2.5 px-3 text-right font-semibold text-fuel-700">${results.costAt7.toFixed(2)}</td>
                      <td class="py-2.5 px-3 text-right text-slate-600">${results.monthlyAt7.toFixed(2)}</td>
                    </tr>
                    <tr class="border-b border-slate-100">
                      <td class="py-2.5 px-3 font-medium">$8.00/gal</td>
                      <td class="py-2.5 px-3 text-right font-semibold text-fuel-700">${results.costAt8.toFixed(2)}</td>
                      <td class="py-2.5 px-3 text-right text-slate-600">${results.monthlyAt8.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td class="py-2.5 px-3 font-medium">$9.00/gal</td>
                      <td class="py-2.5 px-3 text-right font-semibold text-red-600">${results.costAt9.toFixed(2)}</td>
                      <td class="py-2.5 px-3 text-right text-slate-600">${results.monthlyAt9.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="bg-fuel-50 border border-fuel-200 rounded-lg p-4">
              <p class="text-sm text-slate-700">
                <strong>At current usage,</strong> you'll need approximately{' '}
                <strong>{results.fillUpsPerMonth} fill-ups per month</strong>.
                Under rationing, you may only be able to purchase fuel{' '}
                <strong>3-4 times per week</strong> (on eligible days), so plan your fill-ups carefully.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
