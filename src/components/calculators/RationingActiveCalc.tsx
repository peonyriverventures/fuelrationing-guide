import { useState, useCallback, useMemo } from 'preact/hooks';

interface Trip {
  name: string;
  miles: number;
  frequency: string; // 'daily' | 'weekly' | 'biweekly' | 'monthly'
  priority: 'essential' | 'important' | 'deferrable';
}

interface CalendarDay {
  date: Date;
  dayNum: number;
  eligible: boolean;
  inMonth: boolean;
}

const DEFAULT_TRIPS: Trip[] = [
  { name: 'Work commute', miles: 30, frequency: 'daily', priority: 'essential' },
  { name: 'Grocery store', miles: 8, frequency: 'weekly', priority: 'essential' },
  { name: 'Kids school', miles: 10, frequency: 'daily', priority: 'essential' },
  { name: 'Gym', miles: 6, frequency: 'daily', priority: 'deferrable' },
  { name: 'Weekend errands', miles: 20, frequency: 'weekly', priority: 'important' },
];

const FREQUENCY_WEEKLY: Record<string, number> = {
  daily: 5,
  weekly: 1,
  biweekly: 0.5,
  monthly: 0.25,
};

function getLastDigit(plate: string): number | null {
  const digits = plate.replace(/\D/g, '');
  if (digits.length === 0) return null;
  return parseInt(digits[digits.length - 1], 10);
}

function isOddGroup(lastDigit: number | null): boolean {
  if (lastDigit === null) return true; // vanity plates default to odd
  return lastDigit % 2 !== 0;
}

function generateCalendar(year: number, month: number, oddGroup: boolean): CalendarDay[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDow = firstDay.getDay();
  const days: CalendarDay[] = [];

  // Fill leading empty days
  for (let i = 0; i < startDow; i++) {
    const d = new Date(year, month, 1 - (startDow - i));
    days.push({ date: d, dayNum: d.getDate(), eligible: false, inMonth: false });
  }

  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(year, month, d);
    const isOddDay = d % 2 !== 0;
    const eligible = oddGroup ? isOddDay : !isOddDay;
    days.push({ date, dayNum: d, eligible, inMonth: true });
  }

  // Fill trailing days
  const remaining = 7 - (days.length % 7);
  if (remaining < 7) {
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(year, month + 1, i);
      days.push({ date: d, dayNum: d.getDate(), eligible: false, inMonth: false });
    }
  }

  return days;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function RationingActiveCalc() {
  const [plate, setPlate] = useState('');
  const [state, setState] = useState('');
  const [mpg, setMpg] = useState('');
  const [tankSize, setTankSize] = useState('');
  const [trips, setTrips] = useState<Trip[]>(DEFAULT_TRIPS);
  const [showResults, setShowResults] = useState(false);
  const [calMonth, setCalMonth] = useState(new Date().getMonth());
  const [calYear, setCalYear] = useState(new Date().getFullYear());

  const lastDigit = useMemo(() => getLastDigit(plate), [plate]);
  const oddGroup = useMemo(() => isOddGroup(lastDigit), [lastDigit]);

  const calendar = useMemo(
    () => generateCalendar(calYear, calMonth, oddGroup),
    [calYear, calMonth, oddGroup]
  );

  const eligibleDaysInMonth = useMemo(
    () => calendar.filter((d) => d.inMonth && d.eligible).length,
    [calendar]
  );

  const updateTrip = (index: number, field: keyof Trip, value: string) => {
    setTrips((prev) =>
      prev.map((t, i) =>
        i === index ? { ...t, [field]: field === 'miles' ? parseFloat(value) || 0 : value } : t
      )
    );
  };

  const addTrip = () => {
    setTrips((prev) => [...prev, { name: '', miles: 0, frequency: 'weekly', priority: 'deferrable' }]);
  };

  const removeTrip = (index: number) => {
    setTrips((prev) => prev.filter((_, i) => i !== index));
  };

  const calculate = useCallback(() => {
    if (!plate.trim()) return;
    setShowResults(true);
  }, [plate]);

  const weeklyMilesByPriority = useMemo(() => {
    const result = { essential: 0, important: 0, deferrable: 0 };
    trips.forEach((t) => {
      const weekly = t.miles * 2 * (FREQUENCY_WEEKLY[t.frequency] || 1);
      result[t.priority] += weekly;
    });
    return result;
  }, [trips]);

  const totalWeeklyMiles = weeklyMilesByPriority.essential + weeklyMilesByPriority.important + weeklyMilesByPriority.deferrable;
  const mpgVal = parseFloat(mpg) || 25;
  const tankVal = parseFloat(tankSize) || 14;
  const weeklyGallons = totalWeeklyMiles / mpgVal;
  const essentialOnlyGallons = weeklyMilesByPriority.essential / mpgVal;
  const eligibleDaysPerWeek = oddGroup ? 3.5 : 3.5; // ~half the days
  const maxGallonsPerWeek = tankVal; // assume one fill-up per eligible window
  const canSustainFull = maxGallonsPerWeek >= weeklyGallons;

  const prevMonth = () => {
    if (calMonth === 0) { setCalMonth(11); setCalYear((y) => y - 1); }
    else setCalMonth((m) => m - 1);
  };

  const nextMonth = () => {
    if (calMonth === 11) { setCalMonth(0); setCalYear((y) => y + 1); }
    else setCalMonth((m) => m + 1);
  };

  const priorityColor = (p: string) => {
    if (p === 'essential') return 'bg-red-50 text-red-700 border-red-200';
    if (p === 'important') return 'bg-fuel-50 text-fuel-700 border-fuel-200';
    return 'bg-slate-50 text-slate-600 border-slate-200';
  };

  return (
    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div class="bg-gradient-to-r from-slate-800 to-slate-900 px-6 py-4">
        <h3 class="text-white text-xl font-bold">Rationing Active: Schedule Planner</h3>
        <p class="text-slate-300 text-sm mt-1">Generate your personalized purchase calendar and driving schedule</p>
      </div>

      <div class="p-6 space-y-6">
        {/* Vehicle & Plate Info */}
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5" for="plate">
              License Plate Number
            </label>
            <input
              id="plate"
              type="text"
              placeholder="e.g., ABC 1234"
              class="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-fuel-500"
              value={plate}
              onInput={(e) => setPlate((e.target as HTMLInputElement).value)}
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5" for="ra-state">
              State
            </label>
            <select
              id="ra-state"
              class="w-full px-3 py-2.5 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-fuel-500"
              value={state}
              onChange={(e) => setState((e.target as HTMLSelectElement).value)}
            >
              <option value="">Select state</option>
              {['AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','DC'].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5" for="ra-mpg">
              Vehicle MPG
            </label>
            <input
              id="ra-mpg"
              type="number"
              min="1"
              placeholder="e.g., 28"
              class="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-fuel-500"
              value={mpg}
              onInput={(e) => setMpg((e.target as HTMLInputElement).value)}
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5" for="ra-tank">
              Tank Size (gal)
            </label>
            <input
              id="ra-tank"
              type="number"
              min="1"
              placeholder="e.g., 14"
              class="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-fuel-500"
              value={tankSize}
              onInput={(e) => setTankSize((e.target as HTMLInputElement).value)}
            />
          </div>
        </div>

        {/* Trip Planner */}
        <div>
          <h4 class="font-semibold text-slate-800 mb-3">Your Regular Trips (round-trip miles)</h4>
          <div class="space-y-3">
            {trips.map((trip, i) => (
              <div key={i} class="flex flex-wrap items-center gap-2 p-3 bg-slate-50 rounded-lg">
                <input
                  type="text"
                  placeholder="Trip name"
                  class="flex-1 min-w-[120px] px-2 py-1.5 border border-slate-300 rounded text-sm"
                  value={trip.name}
                  onInput={(e) => updateTrip(i, 'name', (e.target as HTMLInputElement).value)}
                  aria-label={`Trip ${i + 1} name`}
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Miles"
                  class="w-20 px-2 py-1.5 border border-slate-300 rounded text-sm"
                  value={trip.miles || ''}
                  onInput={(e) => updateTrip(i, 'miles', (e.target as HTMLInputElement).value)}
                  aria-label={`Trip ${i + 1} round-trip miles`}
                />
                <select
                  class="px-2 py-1.5 border border-slate-300 rounded text-sm bg-white"
                  value={trip.frequency}
                  onChange={(e) => updateTrip(i, 'frequency', (e.target as HTMLSelectElement).value)}
                  aria-label={`Trip ${i + 1} frequency`}
                >
                  <option value="daily">5x/week</option>
                  <option value="weekly">Weekly</option>
                  <option value="biweekly">Biweekly</option>
                  <option value="monthly">Monthly</option>
                </select>
                <select
                  class={`px-2 py-1.5 border rounded text-sm font-medium ${priorityColor(trip.priority)}`}
                  value={trip.priority}
                  onChange={(e) => updateTrip(i, 'priority', (e.target as HTMLSelectElement).value)}
                  aria-label={`Trip ${i + 1} priority`}
                >
                  <option value="essential">Essential</option>
                  <option value="important">Important</option>
                  <option value="deferrable">Deferrable</option>
                </select>
                <button
                  onClick={() => removeTrip(i)}
                  class="p-1.5 text-slate-400 hover:text-red-500 transition-colors"
                  aria-label={`Remove trip ${i + 1}`}
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
          <button
            onClick={addTrip}
            class="mt-3 text-sm text-fuel-600 hover:text-fuel-700 font-medium"
          >
            + Add another trip
          </button>
        </div>

        <button
          onClick={calculate}
          class="w-full sm:w-auto px-8 py-3 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
        >
          Generate Rationing Schedule
        </button>

        {showResults && (
          <div class="space-y-6" role="region" aria-label="Rationing schedule results">
            {/* Plate Classification */}
            <div class={`p-4 rounded-lg border ${oddGroup ? 'bg-blue-50 border-blue-200' : 'bg-fuel-50 border-fuel-200'}`}>
              <p class="font-semibold text-slate-800">
                Plate ending in <span class="text-xl font-bold">{lastDigit !== null ? lastDigit : 'letter'}</span>
                {' '}&mdash;{' '}
                <span class={oddGroup ? 'text-blue-700' : 'text-fuel-700'}>
                  {oddGroup ? 'ODD group' : 'EVEN group'}
                </span>
              </p>
              <p class="text-sm text-slate-600 mt-1">
                You can purchase fuel on <strong>{oddGroup ? 'odd-numbered' : 'even-numbered'}</strong> calendar days
                ({eligibleDaysInMonth} eligible days in {MONTH_NAMES[calMonth]}).
              </p>
            </div>

            {/* Calendar */}
            <div>
              <div class="flex items-center justify-between mb-3">
                <button onClick={prevMonth} class="p-2 hover:bg-slate-100 rounded-lg" aria-label="Previous month">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
                </button>
                <h4 class="font-semibold text-slate-800">{MONTH_NAMES[calMonth]} {calYear}</h4>
                <button onClick={nextMonth} class="p-2 hover:bg-slate-100 rounded-lg" aria-label="Next month">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
                </button>
              </div>
              <div class="grid grid-cols-7 gap-1 text-center">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div key={d} class="text-xs font-medium text-slate-500 py-1">{d}</div>
                ))}
                {calendar.map((day, i) => (
                  <div
                    key={i}
                    class={`py-2 rounded text-sm ${
                      !day.inMonth
                        ? 'text-slate-300'
                        : day.eligible
                        ? 'bg-green-100 text-green-800 font-semibold'
                        : 'bg-red-50 text-red-400'
                    }`}
                  >
                    {day.dayNum}
                    {day.inMonth && day.eligible && (
                      <div class="text-[10px] text-green-600">BUY</div>
                    )}
                  </div>
                ))}
              </div>
              <div class="flex items-center gap-4 mt-3 text-xs text-slate-500">
                <span class="flex items-center gap-1">
                  <span class="w-3 h-3 rounded bg-green-100 border border-green-300"></span> Eligible day
                </span>
                <span class="flex items-center gap-1">
                  <span class="w-3 h-3 rounded bg-red-50 border border-red-200"></span> Restricted day
                </span>
              </div>
            </div>

            {/* Weekly Fuel Analysis */}
            <div>
              <h4 class="font-semibold text-slate-800 mb-3">Weekly Fuel Acquisition Analysis</h4>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="bg-slate-50 rounded-lg p-4">
                  <p class="text-sm text-slate-500">Total weekly need</p>
                  <p class="text-2xl font-bold text-slate-800">{weeklyGallons.toFixed(1)} gal</p>
                  <p class="text-sm text-slate-500">{totalWeeklyMiles.toFixed(0)} miles/week</p>
                </div>
                <div class="bg-slate-50 rounded-lg p-4">
                  <p class="text-sm text-slate-500">Essential-only need</p>
                  <p class="text-2xl font-bold text-green-600">{essentialOnlyGallons.toFixed(1)} gal</p>
                  <p class="text-sm text-slate-500">{weeklyMilesByPriority.essential.toFixed(0)} miles/week</p>
                </div>
                <div class="bg-slate-50 rounded-lg p-4">
                  <p class="text-sm text-slate-500">Eligible purchase days/week</p>
                  <p class="text-2xl font-bold text-slate-800">~3-4 days</p>
                  <p class="text-sm text-slate-500">Under odd-even rules</p>
                </div>
                <div class={`rounded-lg p-4 ${canSustainFull ? 'bg-green-50' : 'bg-red-50'}`}>
                  <p class="text-sm text-slate-500">Can sustain all trips?</p>
                  <p class={`text-2xl font-bold ${canSustainFull ? 'text-green-600' : 'text-red-600'}`}>
                    {canSustainFull ? 'Yes' : 'No'}
                  </p>
                  <p class="text-sm text-slate-500">
                    {canSustainFull
                      ? 'One fill-up covers your weekly needs'
                      : `Need ${(weeklyGallons / tankVal).toFixed(1)} fill-ups/week`}
                  </p>
                </div>
              </div>
            </div>

            {/* Prioritized Schedule */}
            <div>
              <h4 class="font-semibold text-slate-800 mb-3">Prioritized Driving Schedule</h4>
              <div class="space-y-2">
                {['essential', 'important', 'deferrable'].map((priority) => {
                  const filtered = trips.filter((t) => t.priority === priority && t.name);
                  if (filtered.length === 0) return null;
                  const totalMiles = filtered.reduce(
                    (sum, t) => sum + t.miles * 2 * (FREQUENCY_WEEKLY[t.frequency] || 1),
                    0
                  );
                  const totalGallons = totalMiles / mpgVal;
                  return (
                    <div key={priority} class={`p-4 rounded-lg border ${priorityColor(priority)}`}>
                      <div class="flex items-center justify-between mb-2">
                        <h5 class="font-semibold capitalize">{priority} Trips</h5>
                        <span class="text-sm font-medium">{totalMiles.toFixed(0)} mi/wk ({totalGallons.toFixed(1)} gal)</span>
                      </div>
                      <ul class="space-y-1">
                        {filtered.map((t, i) => (
                          <li key={i} class="text-sm flex justify-between">
                            <span>{t.name}</span>
                            <span class="text-slate-500">
                              {(t.miles * 2 * (FREQUENCY_WEEKLY[t.frequency] || 1)).toFixed(0)} mi/wk
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>

              {!canSustainFull && (
                <div class="mt-4 p-4 bg-fuel-50 border border-fuel-200 rounded-lg">
                  <p class="text-sm font-semibold text-fuel-800">Recommendation: Cut Deferrable Trips</p>
                  <p class="text-sm text-slate-700 mt-1">
                    Your current driving exceeds what one fill-up per eligible window can sustain.
                    By eliminating deferrable trips, you save{' '}
                    <strong>{(weeklyMilesByPriority.deferrable / mpgVal).toFixed(1)} gallons/week</strong>.
                    Consider carpooling for important trips to further reduce consumption.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
