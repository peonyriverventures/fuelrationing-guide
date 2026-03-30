export interface FaqItem {
  question: string;
  answer: string;
  category: string;
}

export const faqData: FaqItem[] = [
  {
    category: 'Basics',
    question: 'What is fuel rationing?',
    answer: 'Fuel rationing is a government-imposed system that limits the amount of gasoline or diesel each person or household can purchase during a supply shortage. Rationing can take several forms: odd-even systems based on license plate numbers, coupon-based allocation, or purchase volume limits. The goal is to distribute limited fuel supplies fairly across the population and prevent hoarding.',
  },
  {
    category: 'Basics',
    question: 'Has the United States ever rationed gasoline?',
    answer: 'Yes. The U.S. has rationed gasoline multiple times. During World War II (1942-1945), a nationwide coupon-based rationing system limited most civilians to 3-4 gallons per week. During the 1973 Arab oil embargo, many states implemented odd-even rationing based on license plate numbers. The 1979 Iranian Revolution triggered another round of gas shortages and rationing measures in several states.',
  },
  {
    category: 'Basics',
    question: 'Could gas rationing happen again in the United States?',
    answer: 'While unlikely under normal circumstances, fuel rationing remains a possibility during severe supply disruptions. Potential triggers include major geopolitical conflicts affecting oil-producing regions, catastrophic infrastructure failures (like the 2021 Colonial Pipeline cyberattack), extreme natural disasters, or coordinated economic sanctions. The Strategic Petroleum Reserve provides a buffer, but prolonged disruptions could overwhelm it.',
  },
  {
    category: 'Odd-Even Rationing',
    question: 'How does odd-even gas rationing work?',
    answer: 'Under odd-even rationing, your ability to purchase gasoline depends on the last digit of your license plate number. If your plate ends in an odd number (1, 3, 5, 7, 9), you can buy gas on odd-numbered calendar days. If it ends in an even number (0, 2, 4, 6, 8), you can buy on even-numbered days. Vanity plates and plates ending in letters are typically assigned to the odd group. This system halves daily demand at gas stations and reduces wait times.',
  },
  {
    category: 'Odd-Even Rationing',
    question: 'What day can I buy gas if my license plate ends in 0?',
    answer: 'Under standard odd-even rationing rules, a license plate ending in 0 is classified as even. You would be eligible to purchase fuel on even-numbered calendar days (2nd, 4th, 6th, 8th, etc.). Use our Rationing Schedule Planner to generate a personalized calendar showing all your eligible purchase days.',
  },
  {
    category: 'Odd-Even Rationing',
    question: 'Are there exceptions to odd-even rationing rules?',
    answer: 'Historically, exceptions have been made for emergency vehicles, medical personnel, commercial vehicles, and individuals with documented medical needs requiring regular transportation. Some implementations also exempt vehicles with less than a quarter tank. Specific exemptions vary by state and the particular rationing order in effect.',
  },
  {
    category: 'Preparation',
    question: 'How can I prepare for potential gas rationing?',
    answer: 'Key preparation steps include: keeping your tank at least half full at all times, maintaining your vehicle for optimal fuel efficiency (proper tire pressure, clean air filter, regular oil changes), identifying carpooling partners for your regular routes, researching public transit options, considering an e-bike for trips under 10 miles, and creating a prioritized list of essential vs. deferrable trips. Our Pre-Rationing Planner tool can help you calculate your fuel runway and budget.',
  },
  {
    category: 'Preparation',
    question: 'How much fuel should I keep in reserve?',
    answer: 'Financial and emergency preparedness experts recommend keeping your tank at least half full at all times during periods of supply uncertainty. If rationing seems imminent, try to fill up completely during your eligible purchase window. However, avoid hoarding fuel in external containers, as this is both dangerous and often illegal during declared emergencies. A full tank in your vehicle is the safest form of fuel storage.',
  },
  {
    category: 'Preparation',
    question: 'What is a fuel runway and how do I calculate it?',
    answer: 'Your fuel runway is the number of days you can continue driving at your current rate before needing to refuel. It is calculated by dividing your remaining fuel (tank size multiplied by current fill level) by your daily fuel consumption (daily miles driven divided by your vehicle\'s MPG). Our Pre-Rationing Calculator automates this calculation and shows you how rationing scenarios would affect your driving capacity.',
  },
  {
    category: 'Costs',
    question: 'How much would gas cost during rationing?',
    answer: 'During supply disruptions that trigger rationing, gas prices typically spike significantly. Historical precedent and economic modeling suggest prices could reach $7-$10+ per gallon in severe scenarios. Our calculator models costs at $7, $8, and $9 per gallon to help you budget. Actual prices would depend on the severity and duration of the supply disruption, government price controls (if any), and regional supply differences.',
  },
  {
    category: 'Costs',
    question: 'How can I save money on gas during a fuel crisis?',
    answer: 'Strategies include: combining multiple errands into single trips, carpooling to reduce per-person fuel costs, using cashback apps like Upside for gas purchases, switching to an e-bike or bicycle for short trips, negotiating remote work arrangements, maintaining optimal tire pressure (underinflated tires reduce MPG by 0.2% per PSI), removing excess weight from your vehicle, and driving at moderate speeds (55-60 mph is optimal for most vehicles).',
  },
  {
    category: 'Alternatives',
    question: 'What are the best alternatives to driving during fuel rationing?',
    answer: 'The most practical alternatives depend on your location and trip distance. For commutes under 10 miles, e-bikes are highly effective and cost about 1-2 cents per mile to operate. Public transit, where available, eliminates fuel costs entirely. Carpooling cuts per-person fuel use by 50-75%. Remote work eliminates commute fuel entirely. For longer trips, consider combining errands to minimize total mileage.',
  },
  {
    category: 'Alternatives',
    question: 'Are electric vehicles affected by gas rationing?',
    answer: 'Electric vehicles (EVs) are not directly affected by gasoline rationing since they run on electricity. However, during a broader energy crisis, electricity prices may also increase, and charging infrastructure could face increased demand. EV owners would have a significant advantage during gas-specific rationing, as they could continue driving normally while gas-powered vehicles face restrictions.',
  },
  {
    category: 'Alternatives',
    question: 'Is carpooling effective during fuel rationing?',
    answer: 'Carpooling is one of the most effective strategies during fuel rationing. A 4-person carpool reduces each person\'s fuel consumption by 75% and extends each person\'s fuel runway by 4x. During the 1973 oil crisis, carpool participation surged. Many employers and communities organized formal carpool matching programs. Our Savings Calculator shows exactly how much you could save by carpooling your specific routes.',
  },
  {
    category: 'State Rules',
    question: 'Does every state use the same rationing rules?',
    answer: 'No. Rationing rules are typically set at the state level, though the federal government can issue national guidelines. During the 1973 and 1979 crises, states implemented different systems. Some used odd-even license plate rationing, others used coupon systems, and some imposed minimum purchase requirements or maximum gallon limits. Our state-specific guides detail the likely approach for each state based on historical precedent and current infrastructure.',
  },
  {
    category: 'State Rules',
    question: 'Who decides when to implement gas rationing?',
    answer: 'Gas rationing can be implemented at the federal level by the President through executive order (typically under the Energy Policy and Conservation Act), or at the state level by governors through emergency declarations. In practice, the 1973 and 1979 rationing programs were primarily state-level initiatives, though guided by federal recommendations. Local governments may also impose additional restrictions.',
  },
  {
    category: 'Tools',
    question: 'How does the Fuel Rationing Survival Planner work?',
    answer: 'Our planner has two modes. Pre-Rationing mode calculates your fuel runway (days before you need to refuel), weekly fuel costs at crisis price levels ($7-$9/gallon), and helps you budget. Rationing Active mode takes your license plate number and state to generate a personalized calendar of eligible purchase days under odd-even rationing, calculates your realistic weekly fuel acquisition, and creates a prioritized driving schedule separating essential from deferrable trips.',
  },
  {
    category: 'Tools',
    question: 'Is the calculator accurate?',
    answer: 'Our calculators use standard fuel consumption formulas and historical rationing rules. The fuel runway calculation (tank capacity / daily consumption) is mathematically precise given accurate inputs. The odd-even rationing calendar follows the standard rules used in the 1973 and 1979 crises. Cost projections are estimates based on crisis pricing scenarios. Actual rationing rules and prices would depend on the specific circumstances of any future implementation.',
  },
];
