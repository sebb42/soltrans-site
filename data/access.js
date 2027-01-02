// Step-free access across SolTrans. The game has none of this, so it's fiction, written the way real operators
// report it (TfL, BART, Amtrak, National Rail): street to platform, platform to train, lifts, staff help.
//
// The rule: every station is step-free from the street to every platform, with level boarding. New stations
// were built that way, and the city stations were rebuilt to it over the years. The few that aren't there
// yet are listed below by name, with the reason and the plan. js/access.js works out the rest (how many lifts
// a station has, staff, toilets) and today's lift outages.
//
//   step: 'none'     no step-free route to any platform
//         'partial'  step-free to some platforms only: platforms says which (true = step-free)
//   board: 'ramp'    step-free to the platform, but the train sits higher than the platform: staff bring a
//                    boarding ramp (no booking needed, they meet every train)
//   why / plan       shown on the station page and the accessibility page
//   alt              step-free stations nearby, suggested instead
window.SOLTRANS_ACCESS = {
  updated: '2026-12-01',
  stations: {
    '22nd Street': {
      step: 'none', built: 1907,
      why: 'The platforms are in a 1907 cutting below the street, reached by long stairways from 22nd St and Pennsylvania Ave. The slope is too steep for a ramp, and there is no room for a lift.',
      plan: 'A rebuilt station with a lift to each platform is designed. Work starts in summer 2027, and it opens step-free in 2029.',
      alt: ['San Francisco 4th & King', 'Bayshore'],
    },
    'Broadway': {
      step: 'none', built: 1913,
      why: 'Broadway is being rebuilt for the grade separation, which takes the tracks under the road. Until then the only way to the temporary platforms is a stairway from the Broadway overpass.',
      plan: 'The new station opens step-free, with ramps to both platforms, in spring 2028.',
      alt: ['Burlingame', 'Millbrae'],
    },
    'Forest Hill': {
      step: 'partial', built: 1918, platforms: { 1: false, 2: true },
      why: 'One of the oldest subway stations in the West (1918), deep under Laguna Honda. The lift from the street reaches the inbound platform only; the outbound platform is a stairway from the mezzanine.',
      plan: 'A second lift, to the outbound platform, is being built and opens in late 2027. Until then, ride to West Portal and come back on the inbound train.',
      alt: ['West Portal', 'Castro'],
    },
    'Santa Barbara': {
      board: 'ramp', built: 1905,
      why: 'The 1905 Mission Revival depot and its platform are a protected landmark, so the platform can\'t be raised to the height of the train. Everything else is step-free.',
    },
    'Paso Robles': {
      board: 'ramp', built: 1886,
      why: 'The historic platform sits lower than the train. Everything else is step-free.',
    },
    'Ferndale': {
      board: 'ramp', built: 1911,
      why: 'Ferndale\'s platform is at street level, in the middle of the Victorian village, and can\'t be raised. Everything else is step-free.',
    },
  },
};
