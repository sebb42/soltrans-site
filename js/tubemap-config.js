// Settings for the Grid map (map.html): a hand-drawn schematic, Tube-map style.
//
// The map is designed on a grid. One unit is about one station spacing; x grows to the east, y to the south,
// and Union Station sits at 0, 0. Lines run at 0, 45 or 90 degrees only.
//
//   layout  where each junction sits (and any other station you want to pin). Stations between two of these
//           are spaced evenly along the line, so new stops in the game slot in by themselves.
//   via     bend points for the stretch between two layout stations, in order from the first to the second.
//           A leg that isn't at 0/45/90 degrees gets one bend, diagonal first. When two stretches join the
//           same pair of stations, add a station from the one you mean: "7th & Metro|Union Station|Civic Center".
//
// Station names are as shown on the website (game names, or the names from admin.html for unnamed ones).
// Open map.html?edit to drag junctions around; the new positions appear in a box to copy back in here.
window.TUBEMAP_CONFIG = {
  // the London look: Gill Sans (Johnston's close relative, on Macs and iPhones; DM Sans elsewhere), level names only
  font: '"Gill Sans", "Gill Sans MT", "DM Sans", system-ui, sans-serif',
  tiltLabels: false,

  // groups drawn as coloured lines (lines that share a colour, like E1/E2, become one line on the map)
  color: ['grid', 'cr'],
  // groups shown as a regional rail symbol at the stations where you can change to them
  railMark: ['coast', 'alta'],
  railWalkKm: 0.3,
  // other lines drawn too, by line code: here the LAX people movers, as one thin grey line
  extra: [
    { match: '^LAX SHTL', color: '#8f98a3', badge: 'LAX', title: 'Airport shuttles (people movers)', thin: true },
  ],

  // walking transfers between separate stations, drawn as a white link between the two
  walk: [
    ['Santa Monica', 'Santa Monica Triangle Square'],     // E - X1, 230 m
    ['Santa Monica Triangle Square', 'Santa Monica Pier'], // X1 - O, 240 m
    ['Jefferson/USC', 'USC North Side'],                   // E - X2, 560 m (the only place they meet)
    ['Stanton', 'Katella Ave.'],                           // K - H, 630 m (the only place they meet)
  ],

  // places worth knowing, shown as a symbol after a station's name (hover it for the name): campus, airport
  // or venue (stadiums and attractions). area: a soft circle of that radius around the station.
  poi: {
    'UCLA': { kind: 'campus', name: 'UCLA', area: 1.1 },
    'USC/Expo Park': { kind: 'campus', name: 'University of Southern California, the LA Memorial Coliseum and Exposition Park', area: 1.25 },
    'CSULB': { kind: 'campus', name: 'Cal State Long Beach', area: 1 },
    'California State Polytechnic University, Pomona': { kind: 'campus', name: 'Cal Poly Pomona', area: 1.1 },
    'Cal State': { kind: 'campus', name: 'Cal State LA' },
    'City College': { kind: 'campus', name: 'Los Angeles City College' },
    'LATTC': { kind: 'campus', name: 'LA Trade-Technical College' },
    'Pierce College': { kind: 'campus', name: 'Pierce College' },
    'Valley College': { kind: 'campus', name: 'Los Angeles Valley College' },
    'Harbor College': { kind: 'campus', name: 'Los Angeles Harbor College' },
    'APU/Citrus College': { kind: 'campus', name: 'Azusa Pacific University and Citrus College' },
    'Mt. San Antonio College': { kind: 'campus', name: 'Mt. San Antonio College' },
    'Valley View/Cypress College': { kind: 'campus', name: 'Cypress College' },
    '17th/SMC': { kind: 'campus', name: 'Santa Monica College' },
    'Claremont': { kind: 'campus', name: 'The Claremont Colleges' },
    'Colorado/Eagle Rock': { kind: 'campus', name: 'Occidental College' },
    'Allen': { kind: 'campus', name: 'Pasadena City College' },
    'Lake': { kind: 'campus', name: 'Caltech' },
    'West Westchester': { kind: 'campus', name: 'Loyola Marymount University' },
    'Cypress Circle': [{ kind: 'campus', name: 'Cal State Dominguez Hills' }, { kind: 'venue', name: 'Dignity Health Sports Park' }],
    'Depot Park': { kind: 'campus', name: 'Chapman University' },
    'Atlantic': { kind: 'campus', name: 'East Los Angeles College' },
    'Main St': { kind: 'campus', name: 'Santa Ana College' },
    'LAX Transfer': { kind: 'airport', name: 'LAX, Los Angeles International Airport' },
    'LAX International Terminal': { kind: 'airport', name: 'LAX Tom Bradley International Terminal' },
    'LAX Transfer West Side': { kind: 'airport', name: 'LAX, west side' },
    'Burbank Airport North': { kind: 'airport', name: 'Hollywood Burbank Airport', area: 1 },
    'Burbank Airport South': { kind: 'airport', name: 'Hollywood Burbank Airport' },
    'Long Beach Airport': { kind: 'airport', name: 'Long Beach Airport', area: 1 },
    'Santa Monica Airport': { kind: 'airport', name: 'Santa Monica Airport' },
    'Dodger Stadium': { kind: 'venue', name: 'Dodger Stadium' },
    'SoFi Stadium': { kind: 'venue', name: 'SoFi Stadium and the Kia Forum' },
    'Prairie/Century': { kind: 'venue', name: 'Intuit Dome' },
    'Rose Bowl': { kind: 'venue', name: 'Rose Bowl' },
    'Pico/Flower': { kind: 'venue', name: 'Crypto.com Arena and LA Live' },
    'Studio City': { kind: 'venue', name: 'Universal Studios Hollywood' },
    'Hollywood/Highland': { kind: 'venue', name: 'Hollywood Walk of Fame and the Hollywood Bowl' },
    "Knott's": { kind: 'venue', name: "Knott's Berry Farm" },
    'Santa Monica Pier': { kind: 'venue', name: 'Santa Monica Pier' },
    'Downtown Long Beach': { kind: 'venue', name: 'Aquarium of the Pacific and the Queen Mary' },
  },

  layout: {
    // downtown
    'Union Station': [0, 0],
    'Pico/Aliso': [4, 0],
    'Arts District-La Grande': [1.75, 1.75],
    '7th & Metro': [-7, 3.75],
    'Pico/Flower': [-7, 7],
    '7th/Alameda': [-1.5, 9.25],
    'Washington/Long Beach': [-1.5, 12.5],
    '6th/River': [1.75, 4.25],
    'Echo Park': [-5, -3.75],
    // Vermont
    'City College': [-12.5, -1.25],
    'Wilshire/Vermont': [-12.5, 3.75],
    'Expo/Vermont': [-12.5, 12.5],
    'Slauson/Vermont': [-12.5, 17.5],
    'Athens': [-12.5, 25],
    'Artesia Transit Center': [-12.5, 30],
    'Harbor College': [-12.5, 37.5],
    'W 25th Street': [-12.5, 46.25],
    // X2 across South LA, pinned clear of the crossings with M and E
    'Adams-Normandie': [-15, 10.5],
    'USC North Side': [-9, 10.5],
    // Long Beach Blvd
    'Slauson Junction': [-1.5, 17.5],
    'Rosa Parks': [-1.5, 25],
    'Gateway TC': [-1.5, 30],
    'Del Amo': [-1.5, 32.5],
    'PCH/Long Beach': [-1.5, 37.5],
    'Anaheim St.': [-1.5, 40],
    'Downtown Long Beach': [-1.5, 45],
    'Pacific Ave': [1, 42.5],
    'Upper Westside': [-6.875, 35],
    'Chinatown': [0, -2.5],
    'Carson': [-6.875, 32.5],
    // Long Beach east, Gateway Cities
    'Circle Area': [3.75, 37.5],
    'CSULB': [3.75, 40],
    'Long Beach Airport': [7.5, 37.5],
    'Gridley Park': [7.5, 32.5],
    'Pioneer': [11.25, 32.5],
    'Hollydale': [5, 25],
    'Norwalk Transit Center': [12.5, 25],
    'Ruth R. Coruthers Park': [8.75, 30],
    'Alondra': [13.75, 30],
    'Buena Park': [16.25, 32.5],
    'La Habra': [18.75, 25],
    'Friendly Hills': [15, 21.25],
    'Stanton': [15.5, 36.75],
    'Katella Ave.': [16.25, 36],
    'Santa Ana': [22.5, 38.75],
    'Huntington Beach': [16.25, 57.5],
    // East LA, San Gabriel Valley, Inland Empire
    'Downey Road': [5, 12.5],
    'The Citadel': [11.25, 10],
    'Atlantic': [11.25, 5],
    'Peck': [16.25, 5],
    'El Monte': [15, -3.75],
    'Pomona': [26.25, 10],
    'Claremont': [26.25, 7.5],
    'Wildwood Park': [41.25, 5],
    'Lower Ontario': [32.5, 12.5],
    'Corona': [32.5, 20],
    'Riverside': [41.25, 12.5],
    // Pasadena, Glendale, the Valley
    'Memorial Park': [7.5, -11.25],
    'Americana': [-5, -11.25],
    'Burbank Station': [-12.5, -15],
    'Burbank Airport North': [-17.5, -20],
    'North Hollywood': [-22.5, -15],
    'Van Nuys': [-32.5, -15],
    'Van Nuys Transit Center': [-32.5, -20],
    'San Fernando': [-27.5, -27.5],
    'Chatsworth': [-43.75, -22.5],
    // Hollywood, Mid-City, Westside
    'Hollywood/Highland': [-20, -5],
    'Santa Monica/La Brea': [-20, -1.25],
    'Santa Monica/Fairfax': [-22.5, -1.25],
    'Wilshire/La Brea': [-20, 3.75],
    'Wilshire/Fairfax': [-22.5, 3.75],
    'Wilshire/La Cienega': [-25, 3.75],
    'Vineyard': [-20, 6.25],
    'Expo/Crenshaw': [-20, 12.5],
    'Expo/La Brea': [-23.75, 12.5],
    'Culver City': [-27.5, 12.5],
    'Westwood Village': [-32.5, 3.75],
    '4th/Wilshire': [-41.25, 3.75],
    'Expo/Bundy': [-35, 12.5],
    'Santa Monica': [-41.25, 12.5],
    'Santa Monica Triangle Square': [-41.25, 13.75],
    'Venice/Centinela': [-35, 17.5],
    'Venice/Lincoln': [-37.5, 17.5],
    'Venice Beach': [-43.75, 18.75],
    'Palisades Beach': [-43.75, 11.25],
    // Inglewood, LAX, South Bay
    'Fairview Heights': [-20, 17.5],
    'Downtown Inglewood': [-22.5, 20],
    'LAX Transfer': [-26.25, 20],
    'Aviation/Imperial': [-26.25, 25],
    '105/Hawthorne': [-22.5, 25],
    'Hawthorne': [-23.75, 27.5],
    'La Fresa': [-18.75, 30],
    'LAX International Terminal': [-32.5, 22.5],
    'LAX Terminals 1, 2, 3': [-30.625, 20.625],
    'LAX Parking P1 & P7': [-28.75, 22.5],
    'LAX Terminals 5, 6, 7': [-30.625, 24.375],
    'LAX Transfer West Side': [-38.75, 23.75],
    'SoFi Stadium': [-18.5, 22.5],
    'Aviation/Century': [-26.25, 23.5],
    'Redondo Beach Transit Center': [-30, 35],
  },

  via: {
    'LAX Transfer West Side|Redondo Beach Transit Center': [[-30, 32.5]],
    'Pico/Aliso|Atlantic': [[6.25, 0]],
    'SoFi Stadium|LAX Transfer': [[-23.75, 22.5]],
    'LAX Transfer West Side|LAX International Terminal': [[-33.75, 23.75]],
    'Aviation/Imperial|LAX International Terminal': [[-32.5, 25]],
    'Chinatown|Memorial Park': [[0, -3.75]],
    'Upper Westside|Downtown Long Beach': [[-6.875, 39.625]],
    'Stanton|Santa Ana': [[17.5, 38.75]],
    // downtown: A/E under Bunker Hill, B/D under Pershing Square
    '7th & Metro|Union Station|Bunker Hill': [[-7, 1.25], [-5.75, 0]],
    '7th & Metro|Union Station|Civic Center': [[-3.75, 3.75]],
    'Union Station|7th/Alameda': [[0, 7.75]],
    'Union Station|Echo Park': [[-3.75, -3.75]],
    'Echo Park|City College': [[-10, -3.75]],
    'Union Station|El Monte': [[3.75, -3.75]],
    // Glendale, Burbank, the Valley
    'Americana|Burbank Station': [[-8.75, -15]],
    'Hollywood/Highland|North Hollywood': [[-20, -12.5]],
    'City College|Hollywood/Highland': [[-12.5, -5]],
    'Memorial Park|San Fernando': [[-8.75, -27.5]],
    'Van Nuys|Chatsworth': [[-43.75, -15]],
    'Van Nuys Transit Center|San Fernando': [[-32.5, -22.5]],
    // Mid-City and the Westside
    'Santa Monica/Fairfax|Wilshire/La Cienega': [[-25, -1.25]],
    'Wilshire/Fairfax|Expo/La Brea': [[-22.5, 11.25]],
    'Wilshire/La Cienega|Culver City': [[-25, 10]],
    'Vineyard|Adams-Normandie': [[-15.75, 10.5]],
    'USC North Side|Washington/Long Beach': [[-7, 12.5]],
    'Westwood Village|Expo/Bundy': [[-32.5, 10]],
    'Culver City|Venice/Centinela': [[-32.5, 17.5]],
    'Venice/Lincoln|Venice Beach': [[-42.5, 17.5]],
    'Venice/Centinela|LAX Transfer': [[-33.75, 18.75], [-27.5, 18.75]],
    // Inglewood, LAX, South Bay
    'Expo/La Brea|Downtown Inglewood': [[-23.75, 18.75]],
    '105/Hawthorne|Hawthorne': [[-22.5, 26.25]],
    'Hawthorne|La Fresa': [[-21.25, 30]],
    'Aviation/Imperial|Redondo Beach Transit Center': [[-26.25, 31.25]],
    'Redondo Beach Transit Center|Harbor College|Clifton': [[-27.5, 37.5]],
    'Redondo Beach Transit Center|Harbor College|Walteria': [[-30, 41.25], [-16.25, 41.25]],
    'Harbor College|Downtown Long Beach': [[-5, 45]],
    'Artesia Transit Center|Carson': [[-10, 32.5]],
    // Long Beach and the Gateway Cities
    'Slauson Junction|Hollydale': [[5, 24]],
    'Hollydale|Ruth R. Coruthers Park': [[8.75, 28.75]],
    'Downtown Long Beach|Long Beach Airport': [[2.5, 45], [7.5, 40]],
    'Norwalk Transit Center|Alondra': [[12.5, 28.75]],
    'Buena Park|La Habra': [[18.75, 30]],
    'Downtown Long Beach|Huntington Beach': [[11, 57.5]],
    'La Habra|Santa Ana': [[22.5, 28.75]],
    'La Habra|Pomona': [[18.75, 17.5]],
    'Downey Road|The Citadel': [[7.5, 10]],
    'Downey Road|Friendly Hills': [[6.25, 12.5]],
    'The Citadel|Friendly Hills': [[15, 10]],
    'The Citadel|Norwalk Transit Center': [[12.5, 11.25]],
    // the foothills and the Inland Empire
    'Memorial Park|Claremont': [[15, -11.25], [26.25, 0]],
    'Claremont|Wildwood Park': [[38.75, 7.5]],
    'Pomona|Lower Ontario': [[30, 10]],
  },

  // shorter names printed on the map where space is tight (the full name shows when you hover the station)
  short: {
    'LAX Terminals 1, 2, 3': 'Terminals 1-3',
    'LAX Terminals 5, 6, 7': 'Terminals 5-7',
    'LAX Parking P1 & P7': 'Parking',
    'Taxi Staging Lot': 'Taxi Lot',
    '96th/Airport': '96th St',
    'LAX Cargo': 'Cargo',
    'LAX International Terminal': 'International Terminal',
  },

  // label sides, where the automatic choice isn't the best: n ne e se s sw w nw, or r + a diagonal for tilted
  label: {
    'Westlake': 'n',
    'Bunker Hill': 'w',
    'Ocean View Park': 'w',
    'Echo Park': 'ne',
    'Civic Center': 'w',
    'Chinatown': 'w',
    'Mariachi Plaza': 'n',
    'Pico/Aliso': 's',
    'Soto': 's',
    'Gridley Park': 'sw',
    'East Whittier': 'nw',
    'Norwalk Transit Center': 'sw',
    'Burbank Station': 'se',
    'LAX Transfer': 'nw',
    'Aviation/Century': 'w',
    'Century/Inglewood': 'nw',
    'USC/Expo Park': 's',
    'Adams-Normandie': 's',
    'Prairie/Century': 's',
    'Inglewood': 'e',
    'La Brea/Century': 'w',
    'LAX Parking P1 & P7': 'e',
    'Mid-City': 'e',
    'Harbor Blvd': 'n',
    'Main St': 's',
  },

  // the Pacific, land on the left going round: Malibu, Santa Monica Bay, Palos Verdes, San Pedro Bay, Orange County
  coast: [
    [-100, 7.5], [-46.25, 7.5], [-46.25, 20.625], [-33.125, 33.75], [-33.125, 43.125], [-27.5, 48.75], [-0.625, 48.75], [10.625, 60], [100, 60],
    [100, 112.5], [-100, 112.5],
  ],
  // areas drawn by hand under the lines: the airport grounds at LAX
  areas: [
    { kind: 'airport', name: 'Los Angeles International Airport', pts: [[-35.6, 22.2], [-34.2, 19.9], [-29, 19.9], [-27.4, 21.2], [-27.4, 26.4], [-28.5, 27.5], [-34.5, 27.5], [-35.6, 26.3]] },
  ],

  // rivers, drawn under the lines (stations keep clear of where they cross)
  rivers: [
    { name: 'Los Angeles River', pts: [[-47, -11.25], [-10, -11.25], [-4, -5.25], [1, -5.25], [1, -1.5], [3.25, 0.75], [3.25, 31.25], [-4, 38.5], [-4, 49.5]] },
    { name: 'Rio Hondo', pts: [[13, -9], [13, 6], [8, 11], [8, 13], [3.25, 17.75]] },
    { name: 'San Gabriel River', pts: [[21, -8], [17.5, -4.5], [17.5, 9], [10, 16.5], [10, 46.5], [3, 53.5]] },
    { name: 'Santa Ana River', pts: [[45, 6], [26, 25], [26, 31], [21, 36], [21, 61]] },
  ],

  // hills and mountains: outlines that get smoothed, drawn under everything else
  hills: [
    { name: 'Santa Monica Mountains', pts: [[-100, -10], [-48, -10], [-34, -9.75], [-21, -9.75], [-14, -9.75], [-9, -9.6], [-6.8, -7.8], [-7.6, -6], [-12, -5.8], [-19, -5.9], [-21.5, -4.4], [-27, -3.4], [-31, -2.2], [-34, 0.8], [-40, 2.4], [-45, 5], [-48, 6.6], [-100, 6.6]] },
    { name: 'Verdugo Mountains', pts: [[-13.5, -18.5], [-9, -21], [-3, -21.2], [1.8, -16.8], [2.4, -14.2], [-1, -13.6], [-6, -16.4], [-10, -17]] },
    { name: 'San Gabriel Mountains', pts: [[-60, -31.5], [-28, -30], [-8.2, -30], [6.6, -15.2], [8.2, -13.4], [15.6, -13.4], [27.6, -1.6], [28.6, 3.6], [38, 3.6], [42.6, -0.8], [70, -0.8], [70, -70], [-60, -70]] },
    { name: 'Puente Hills', pts: [[15.7, 16], [17.2, 13.4], [21, 12.9], [25, 14.4], [28, 17.4], [30.8, 21], [30.8, 24], [28, 26.6], [24.6, 26.6], [21, 22.9], [17.5, 22.8], [15.8, 20]] },
    { name: 'Santa Ana Mountains', pts: [[27, 30], [31, 26.6], [36, 24], [41, 26], [45, 32], [44, 42], [37, 45], [30, 40], [26.6, 35]] },
    { name: 'Baldwin Hills', pts: [[-26, 15], [-25, 13.6], [-22, 13.5], [-20.8, 15], [-21.5, 17], [-24, 17.6], [-25.8, 16.8]] },
    { name: 'Palos Verdes Hills', pts: [[-32.5, 38.5], [-31, 42.5], [-28.5, 46.2], [-24, 47.8], [-18.5, 47.5], [-15.5, 45.5], [-17, 43], [-22, 42.4], [-28.5, 42.2]] },
  ],

  // names on the map. kind: area (the default), hill, river or sea. Give several spots in [[x, y], ...]:
  // each name goes on the first spot where it touches no station, line or other name, and is left out if none fits.
  places: [
    { text: 'Pacific Ocean', kind: 'sea', at: [-55, 38], size: 1.1 },
    { text: 'Downtown', at: [[-4, 1.05], [-3.6, 5.4]], size: 0.52 },
    { text: 'Hollywood', at: [[-16.2, -3.1], [-16, -7.6], [-25.5, -6.5]] },
    { text: 'San Fernando Valley', at: [[-38, -12.7], [-38.5, -19]], size: 0.6 },
    { text: 'Burbank', at: [[-9.6, -18.6], [-17.5, -18]] },
    { text: 'Glendale', at: [[-1.6, -14.6], [-8.6, -7], [-1, -8]] },
    { text: 'Pasadena', at: [[10.6, -14.6], [4.5, -7], [11, -8.5]] },
    { text: 'San Gabriel\nValley', at: [[9.5, -7.2], [21, -1.5], [8, 1.8]], size: 0.72 },
    { text: 'Santa Monica', at: [[-38.2, 8], [-38, 6.8]] },
    { text: 'South LA', at: [[-7, 21.4], [-7.2, 15], [-16.3, 21.5]] },
    { text: 'Inglewood', at: [[-16.4, 21.4], [-17, 23]] },
    { text: 'LAX', kind: 'airport', at: [[-30.6, 26.5], [-34, 26.4]], size: 0.62 },
    { text: 'South Bay', at: [[-22.5, 33.2], [-22, 35.5]] },
    { text: 'East LA', at: [[5.8, 6.8], [7, 2.5]] },
    { text: 'Compton', at: [[3.2, 27.6], [-7, 27.6]] },
    { text: 'Long Beach', at: [[7.6, 44.6], [6.5, 47]] },
    { text: 'Anaheim', at: [[20.4, 34.2], [20.3, 31], [19.5, 44]] },
    { text: 'Orange County', at: [[26, 49], [30, 52]], size: 0.72 },
    { text: 'Inland Empire', at: [[37.5, 16.5], [37, 20], [36, -1.5]], size: 0.72 },
    { text: 'Santa Monica Mountains', kind: 'hill', at: [[-42, -6], [-42, -3]] },
    { text: 'Griffith Park', kind: 'hill', at: [[-13.5, -8.3], [-11, -7.4]] },
    { text: 'Verdugo Mountains', kind: 'hill', at: [[-4.5, -18], [-6, -19]] },
    { text: 'San Gabriel Mountains', kind: 'hill', at: [[10, -25], [20, -18], [0, -29]] },
    { text: 'Puente Hills', kind: 'hill', at: [[23.2, 17.6], [25.5, 20], [22, 21.5]] },
    { text: 'Santa Ana Mountains', kind: 'hill', at: [[36, 34], [37, 38]] },
    { text: 'Palos Verdes', kind: 'hill', at: [[-24, 45.4], [-22, 44.8]] },
    { text: 'Los Angeles River', kind: 'river', at: [[-40, -10.5], [-28, -10.5]] },
    { text: 'San Gabriel River', kind: 'river', at: [[18.2, 1.5], [10.6, 40]], rotate: 90 },
    { text: 'Santa Ana River', kind: 'river', at: [[21.7, 48], [21.7, 52]], rotate: 90 },
  ],
};
