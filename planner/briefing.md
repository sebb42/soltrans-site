# SolTrans: the railway on one page

Worked out from the live data by `tools/brief.mjs`, from the game save of 2026-12-21 21:32. Don't edit by hand: it's written again whenever the network changes.

SolTrans is a fictional railway for California, Nevada and Utah, built by one person in the game NIMBY Rails and shown on a website and in a phone app called Wave. The trains, timetables and prices are invented. The places are real, and so are the city buses the planner uses for the first and last mile.

## At a glance

- **121 lines** and **1276 named stations**.
- Unless a line has its own hours, trains run from 6:00 to 23:30. A change takes at least 3 minutes.
- By kind: 30 Metro (the Grid), 28 S-Bahn, 19 Tram, 20 RE (regional express), 5 Airport shuttle, 7 IC (InterCity), 6 ICE (high speed), 5 Crossrail, 1 Heritage steam.
- Operators: Transit Los Angeles (TLA), Transit San Diego (TSD), Transit Palm Springs (TPS), Transit San Francisco (TSF), Transit Sacramento (TSC), Transit Utah (UT), Transit Las Vegas (TLV).

## Lines

Every = minutes between trains. Time and length are end to end. Fare = base + per km.

### The Grid (17)

| Line | Name | Kind | From | To | Stops | Time | km | Every | Fare | Train | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A | Harbor-Foothill Line | Metro (the Grid) | Downtown Long Beach | Claremont | 48 | 2 h 00 | 93 | 4 | $1.50 + $0.08/km | Pacific Stock | runs 6:00–23:30 |
| B | Studio Line | Metro (the Grid) | Burbank Airport North | 6th/River | 19 | 41 min | 30 | 3 | $1.50 + $0.08/km | Pacific Stock | runs 6:00–23:30 |
| D | Pacific Line | Metro (the Grid) | 4th/Wilshire | 6th/River | 20 | 39 min | 29 | 3 | $1.50 + $0.08/km | Pacific Stock | surf racks; runs 6:00–23:30 |
| C | Hollywood Line | Metro (the Grid) | Norwalk Transit Center | Hollywood/Highland | 27 | 1 h 03 | 48 | 4 | $1.50 + $0.08/km | Pacific Stock | runs 6:00–23:30 |
| E1 | Mission Line | Metro (the Grid) | Santa Monica | Peck | 34 | 1 h 07 | 46 | 7 | $1.50 + $0.08/km | Pacific Stock | surf racks; runs 6:00–23:30 |
| E2 | Mission Line | Metro (the Grid) | Santa Monica | Buena Park | 41 | 1 h 23 | 60 | 8 | $1.50 + $0.08/km | Pacific Stock | surf racks; runs 6:00–23:30 |
| K | Orange Line | Metro (the Grid) | 7th & Metro | Santa Ana | 24 | 1 h 02 | 54 | 4 | $1.50 + $0.08/km | Stadler METRO | runs 6:00–23:30 |
| L1 | Bay Line | Metro (the Grid) | Union Station | Long Beach Airport | 34 | 1 h 18 | 62 | 8 | $1.50 + $0.08/km | Pacific Stock | surf racks; runs 6:00–23:30 |
| L2 | Bay Line | Metro (the Grid) | Union Station | CSULB | 34 | 1 h 18 | 62 | 8 | $1.50 + $0.08/km | Pacific Stock | surf racks; runs 6:00–23:30 |
| N | Venice Line | Metro (the Grid) | Venice Beach | El Monte | 32 | 1 h 07 | 50 | 4 | $1.50 + $0.08/km | Pacific Stock | surf racks; runs 6:00–23:30 |
| J | Sepulveda Line | Metro (the Grid) | LAX Transfer | Van Nuys Transit Center | 14 | 37 min | 32 | 5 | $1.50 + $0.08/km | Pacific Stock | runs 6:00–23:30 |
| G | Rancho Line | Metro (the Grid) | Van Nuys | San Fernando | 12 | 20 min | 13 | 6 | $1.50 + $0.08/km | Stadler METRO | runs 6:00–23:30 |
| F | Rose Line | Metro (the Grid) | Memorial Park | Chatsworth | 31 | 1 h 09 | 54 | 5 | $1.50 + $0.08/km | Pacific Stock | runs 6:00–23:30 |
| M | Unity Line | Metro (the Grid) | W 25th Street | Burbank Airport North | 34 | 1 h 18 | 61 | 4 | $1.50 + $0.08/km | Pacific Stock | surf racks; runs 6:00–23:30 |
| O | Ocean Line | Metro (the Grid) | Huntington Beach | Palisades Beach | 30 | 1 h 20 | 69 | 5 | $1.50 + $0.08/km | Stadler METRO | surf racks; runs 6:00–23:30 |
| H | Citrus Line | Metro (the Grid) | Huntington Beach | La Habra | 17 | 39 min | 32 | 4 | $1.50 + $0.08/km | Pacific Stock | surf racks; runs 6:00–23:30 |
| P | Crescenta Line | Metro (the Grid) | Memorial Park | San Fernando | 19 | 50 min | 40 | 10 | $1.50 + $0.08/km | Stadler METRO | runs 6:00–23:30 |

### Coastline (20)

| Line | Name | Kind | From | To | Stops | Time | km | Every | Fare | Train | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| S2 | Santa Clarita to Corona Del Mar | S-Bahn | Santa Clarita | Corona Del Mar | 22 | 1 h 29 | 121 | 15 | $2.50 + $0.10/km | Stadler KISS | runs 6:00–23:30 |
| RE 17 | Santa Clarita to CSULB | RE (regional express) | Santa Clarita | CSULB Coastline | 10 | 1 h 12 | 131 | 30 | $3 + $0.12/km | Stadler KISS | runs 6:00–23:30 |
| S1 | Ventura to San Bernardino | S-Bahn | Ventura | San Bernardino | 38 | 2 h 37 | 204 | 15 | $2.50 + $0.10/km | Stadler KISS | runs 6:00–23:30 |
| RE 11 | Oxnard to San Bernardino | RE (regional express) | Oxnard | San Bernardino | 12 | 1 h 33 | 184 | 30 | $3 + $0.12/km | Stadler KISS | runs 6:00–23:30 |
| S3 | Union to San Bernardino | S-Bahn | Union Station | San Bernardino | 17 | 1 h 18 | 109 | 15 | $2.50 + $0.10/km | Stadler KISS | runs 6:00–23:30 |
| RE 12 | Union to San Bernardino | RE (regional express) | Union Station | San Bernardino | 6 | 55 min | 106 | 30 | $3 + $0.12/km | Stadler KISS | runs 6:00–23:30 |
| S4 | Union to Temecula | S-Bahn | Union Station | Temecula | 23 | 1 h 32 | 131 | 15 | $2.50 + $0.10/km | Stadler KISS | runs 6:00–23:30 |
| RE 14 | Union to Palm Springs | RE (regional express) | Union Station | Palm Springs Central | 12 | 1 h 29 | 164 | 30 | $3 + $0.12/km | Stadler KISS | runs 6:00–23:30 |
| S6 | Union to Highland | S-Bahn | Union Station | Highland | 20 | 1 h 18 | 104 | 15 | $2.50 + $0.10/km | Stadler KISS | runs 6:00–23:30 |
| S7 | Union to San Bernardino via Montebello | S-Bahn | San Bernardino | Union Station | 18 | 1 h 07 | 93 | 15 | $2.50 + $0.10/km | Stadler KISS | runs 6:00–23:30 |
| S8 | San Bernardino to Big Bear City | S-Bahn | San Bernardino | Big Bear City | 11 | 45 min | 50 | 30 | $2.50 + $0.10/km | SolTrans FLIRT 400 | ski racks; runs 6:00–23:30 |
| RE 15 | Union to San Diego | RE (regional express) | Union Station | San Diego | 13 | 1 h 32 | 185 | 30 | $3 + $0.12/km | Stadler KISS | runs 6:00–23:30 |
| RE16 | LAX to Santa Ana | RE (regional express) | LAX Transfer | Santa Ana | 4 | 27 min | 55 | 30 | $3 + $0.12/km | Stadler KISS | runs 6:00–23:30 |
| RE 13 | San Bernardino to Victorville | RE (regional express) | San Bernardino | Victorville | 6 | 36 min | 51 | 37 | $3 + $0.12/km | AltaLink | runs 6:00–23:30 |
| S9 | Union to CSULB | S-Bahn | Union Station | CSULB Coastline | 22 | 1 h 18 | 91 | 15 | $2.50 + $0.10/km | Stadler KISS | runs 6:00–23:30 |
| S51 | Palmdale to Oxnard via Santa Clarita & Ventura | S-Bahn | Oxnard | Palmdale | 13 | 1 h 18 | 122 | 30 | $2.50 + $0.10/km | SolTrans FLIRT 400 | runs 6:00–23:30 |
| RE 18 | Union to Bakersfield | RE (regional express) | Union Station | Bakersfield | 11 | 2 h 19 | 230 | 30 | $3 + $0.12/km | AltaLink | runs 6:00–23:30 |
| S10 | Union to Santa Barbara Airport | S-Bahn | Union Station | Goleta | 27 | 1 h 51 | 166 | 15 | $2.50 + $0.10/km | Stadler KISS | runs 6:00–23:30 |
| S52 | Ventura to Ojai | S-Bahn | Ventura | Ojai | 6 | 18 min | 22 | 20 | $2.50 + $0.10/km | SolTrans FLIRT 400 | runs 6:00–23:30 |
| HR1 | San Luis Obispo to Avila Beach | Heritage steam | San Luis Obispo | Avila Beach | 6 | 21 min | 13 | 30 | $6 + $0/km | Steam train | runs 6:00–23:30 |

### Trams & Shuttles (5)

| Line | Name | Kind | From | To | Stops | Time | km | Every | Fare | Train | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | Inglewood Tram | Tram | Downtown Inglewood | Clyde Woodworth Elementary School | 10 | 12 min | 5 | 5 | $1.75 + $0.04/km | Stadler Variobahn | runs 6:00–23:30 |
| LAX SHTL 1 | LAX Shuttle East Side Transfer | Airport shuttle | SoFi Stadium | LAX International Terminal | 9 | 13 min | 7 | 5 | $0 + $0/km | Skyline people mover | runs 6:00–23:30 |
| LAX EXP | LAX to Union | Airport shuttle | LAX Transfer | Union Station | 2 | 14 min | 18 | 10 | $3 + $0.12/km | SolTrans FLIRT 400 | runs 6:00–23:30 |
| LAX SHTL 3 | LAX Shuttle Outer Terminal Loop | Airport shuttle | LAX International Terminal | LAX Terminals 1, 2, 3 | 2 | 1 min | 1 | 4 | $0 + $0/km | Skyline people mover | runs 6:00–23:30 |
| LAX SHTL 2 | LAX Shuttle West Side Transfer | Airport shuttle | LAX Transfer West Side | LAX International Terminal | 3 | 3 min | 3 | 4 | $0 + $0/km | Skyline people mover | runs 6:00–23:30 |

### San Diego (12)

| Line | Name | Kind | From | To | Stops | Time | km | Every | Fare | Train | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| S2 | San Diego to San Bernardino | S-Bahn | San Diego | San Bernardino | 34 | 1 h 59 | 165 | 20 | $2.50 + $0.10/km | SolTrans FLIRT 400 | runs 6:00–23:30 |
| 1 | Baja Line | Metro (the Grid) | UTC Transit Center | San Ysidro Transit Center | 31 | 1 h 03 | 47 | 5 | $1.50 + $0.08/km | Stadler Citylink | runs 6:00–23:30 |
| S1 | San Diego to Huntington Beach | S-Bahn | San Diego | Huntington Beach | 24 | 1 h 33 | 136 | 20 | $2.50 + $0.10/km | SolTrans FLIRT 400 | runs 6:00–23:30 |
| 2 | Mesa Line | Metro (the Grid) | San Diego | Santee Town Center Station | 27 | 48 min | 31 | 5 | $1.50 + $0.08/km | Stadler Citylink | runs 6:00–23:30 |
| 3 | Cabrillo Line | Metro (the Grid) | Coronado City Beach | Lakeside | 36 | 1 h 10 | 47 | 5 | $1.50 + $0.08/km | Stadler Citylink | runs 6:00–23:30 |
| 4 | Compass Line | Metro (the Grid) | 32nd/Commercial | Muir Lane | 17 | 36 min | 31 | 5 | $1.50 + $0.08/km | Stadler Citylink | runs 6:00–23:30 |
| 4 | Compass Line | Metro (the Grid) | Muir Lane | 32nd/Commercial | 17 | 37 min | 32 | 5 | $1.50 + $0.08/km | Stadler Citylink | runs 6:00–23:30 |
| S3 | Oceanside to Escondido | S-Bahn | Oceanside | Escondido Transit Center | 16 | 39 min | 33 | 13 | $2.50 + $0.10/km | Siemens S700 | runs 6:00–23:30 |
| RE 51 | San Diego to Palm Springs | RE (regional express) | San Diego | Palm Springs Central | 17 | 1 h 52 | 207 | 30 | $3 + $0.12/km | Stadler KISS | runs 6:00–23:30 |
| 5 | Central Line | Metro (the Grid) | Point Loma Nayarene University | Jamacha Village | 29 | 1 h 00 | 45 | 5 | $1.50 + $0.08/km | Stadler Citylink | runs 6:00–23:30 |
| S21 | Perris to San Jacinto via Hemet | S-Bahn | Perris | San Jacinto | 6 | 18 min | 31 | 15 | $2.50 + $0.10/km | SolTrans FLIRT 400 | runs 6:00–23:30 |
| S4 | Oceanside to Fallbrook via MCAS Camp Pendleton | S-Bahn | Oceanside | Fallbrook | 5 | 17 min | 25 | 15 | $2.50 + $0.10/km | SolTrans FLIRT 400 | runs 6:00–23:30 |

### Alta InterCity (10)

| Line | Name | Kind | From | To | Stops | Time | km | Every | Fare | Train | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| IC13 | Santa Barbara to Palm Springs | IC (InterCity) | Santa Barbara | Palm Springs Central | 7 | 2 h 20 | 310 | 30 | $8 + $0.12/km | Stadler KISS | runs 6:00–23:30 |
| IC11 | Union to San Diego | IC (InterCity) | Union Station | San Diego | 5 | 1 h 18 | 181 | 30 | $8 + $0.12/km | Stadler KISS | runs 6:00–23:30 |
| ICE1 | San Francisco to San Diego via Los Angeles | ICE (high speed) | San Diego | Redwood City | 6 | 3 h 13 | 705 | 45 | $12 + $0.13/km | Avelia Horizon | runs 6:00–23:30 |
| ICE2 | Los Angeles to Park City via Las Vegas & Salt Lake City | ICE (high speed) | Arts District-La Grande | Park City | 5 | 4 h 34 | 1006 | 45 | $12 + $0.13/km | Avelia Horizon | runs 6:00–23:30 |
| IC14 | Union to Bakersfield | IC (InterCity) | Union Station | Bakersfield | 3 | 1 h 58 | 179 | 45 | $8 + $0.12/km | Stadler KISS | runs 6:00–23:30 |
| ICE3 | Los Angeles to San Francisco | ICE (high speed) | Arts District-La Grande | Redwood City | 6 | 2 h 32 | 563 | 45 | $12 + $0.13/km | Avelia Horizon | runs 6:00–23:30 |
| ICE4 | Los Angeles to San Jose | ICE (high speed) | Arts District-La Grande | San Jose Diridon | 2 | 1 h 59 | 493 | 15 | $12 + $0.13/km | Avelia Horizon | runs 6:00–23:30 |
| ICE5 | Los Angeles to Salt Lake City via Las Vegas | ICE (high speed) | Arts District-La Grande | Salt Lake Central | 4 | 3 h 58 | 970 | 30 | $12 + $0.13/km | Avelia Horizon | runs 6:00–23:30 |
| ICE6 | Los Angeles to Sacramento via Fresno | ICE (high speed) | Arts District-La Grande | Sacramento | 5 | 2 h 36 | 593 | 30 | $12 + $0.13/km | Avelia Horizon | runs 6:00–23:30 |
| IC12 | Union to SF 4th & King via Paso Robles | IC (InterCity) | Union Station | San Francisco 4th & King | 22 | 5 h 15 | 642 | 30 | $8 + $0.10/km | Stadler KISS | long distance, seats reserved; runs 6:00–23:30 |

### Palm Springs (3)

| Line | Name | Kind | From | To | Stops | Time | km | Every | Fare | Train | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| DL1 | North Palm Springs to Coachella via West Side | Tram | Desert Highland Park | Coachella | 19 | 56 min | 48 | 15 | $1.75 + $0.04/km | Siemens S700 | runs 6:00–23:30 |
| DL2 | North Palm Springs to Coachella via East Side | Tram | Desert Highland Park | Coachella | 19 | 55 min | 47 | 15 | $1.75 + $0.04/km | Siemens S700 | runs 6:00–23:30 |
| DL3 | Palm Springs to Twentynine Palms | S-Bahn | Palm Springs Central | Twentynine Palms | 7 | 44 min | 77 | 30 | $2.50 + $0.10/km | SolTrans FLIRT 400 | runs 6:00–23:30 |

### San Francisco (36)

| Line | Name | Kind | From | To | Stops | Time | km | Every | Fare | Train | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 5XX | Caltrain Baby Bullet | RE (regional express) | San Francisco 4th & King | San Jose Diridon | 11 | 45 min | 73 | 20 | $3 + $0.12/km | Stadler KISS | runs 6:00–23:30 |
| 4XX | Caltrain Limited | RE (regional express) | San Francisco 4th & King | San Jose Diridon | 17 | 55 min | 73 | 20 | $2.50 + $0.10/km | Stadler KISS | runs 6:00–23:30 |
| 1XX | Caltrain Local | S-Bahn | San Francisco 4th & King | San Jose Diridon | 25 | 1 h 07 | 73 | 20 | $2.50 + $0.10/km | Stadler KISS | runs 6:00–23:30 |
| S1 | SF Transbay to Santa Cruz | S-Bahn | Transbay Transit Center | Santa Cruz Boardwalk | 20 | 1 h 51 | 169 | 30 | $2.50 + $0.10/km | Stadler KISS | runs 6:00–23:30 |
| O | VTA Orange Line | Tram | Mountain View | Eastridge | 28 | 50 min | 30 | 8 | $1.75 + $0.04/km | Siemens S700 | runs 6:00–23:30 |
| G | VTA Green Line | Tram | Old Ironsides | Winchester | 26 | 40 min | 21 | 8 | $1.75 + $0.04/km | Siemens S700 | runs 6:00–23:30 |
| B | VTA Blue Line | Tram | Baypointe | Santa Teresa | 26 | 45 min | 26 | 8 | $1.75 + $0.04/km | Siemens S700 | runs 6:00–23:30 |
| R | BART Red Line | Metro (the Grid) | Millbrae | Richmond | 24 | 1 h 03 | 56 | 20 | $1.50 + $0.08/km | BART Legacy Fleet | runs 6:00–23:30 |
| O | BART Orange Line | Metro (the Grid) | San Jose Diridon | Richmond | 25 | 1 h 19 | 86 | 10 | $1.50 + $0.08/km | BART Legacy Fleet | runs 6:00–23:30 |
| G | BART Green Line | Metro (the Grid) | Daly City | San Jose Diridon | 26 | 1 h 24 | 90 | 20 | $1.50 + $0.08/km | BART Legacy Fleet | runs 6:00–23:30 |
| B | BART Blue Line | Metro (the Grid) | Daly City | Dublin/Pleasanton | 18 | 59 min | 61 | 20 | $1.50 + $0.08/km | BART Legacy Fleet | runs 6:00–23:30 |
| Y | BART Yellow | Metro (the Grid) | San Francisco International Airport (SFO) | Antioch | 27 | 1 h 29 | 92 | 10 | $1.50 + $0.08/km | BART Legacy Fleet | runs 6:00–23:30 |
| N | MUNI N Judah | Tram | San Francisco 4th & King | Judah Street & La Playa Street | 24 | 33 min | 14 | 10 | $1.75 + $0.04/km | Siemens LRV4 | runs 6:00–23:30 |
| L | MUNI L Taraval | Tram | SF Zoo | Embarcadero | 18 | 26 min | 12 | 10 | $1.75 + $0.04/km | Siemens LRV4 | runs 6:00–23:30 |
| J | MUNI J Church | Tram | Balboa Park | Embarcadero | 20 | 26 min | 10 | 10 | $1.75 + $0.04/km | Siemens LRV4 | runs 6:00–23:30 |
| M | MUNI M Ocean View | Tram | Balboa Park | Embarcadero | 21 | 29 min | 14 | 10 | $1.75 + $0.04/km | Siemens LRV4 | runs 6:00–23:30 |
| K | MUNI K Ingleside | Tram | Balboa Park | Embarcadero | 18 | 25 min | 12 | 10 | $1.75 + $0.04/km | Siemens LRV4 | runs 6:00–23:30 |
| T | MUNI Third St | Tram | Chinatown - Rose Pak | Sunnydale | 20 | 25 min | 11 | 10 | $1.75 + $0.04/km | Siemens LRV4 | runs 6:00–23:30 |
| OAK SHTL | OAK Shuttle | Airport shuttle | Oakland Coliseum/Airport | Oakland International Airport | 3 | 5 min | 5 | 5 | $0 + $0/km | Skyline people mover | runs 6:00–23:30 |
| S3 | SF Transbay to Healdsburg | S-Bahn | Healdsburg | Transbay Transit Center | 20 | 1 h 23 | 121 | 15 | $2.50 + $0.10/km | Stadler KISS | runs 6:00–23:30 |
| S1 | SF Transbay to Monterey | S-Bahn | Transbay Transit Center | Monterey | 21 | 2 h 00 | 197 | 30 | $2.50 + $0.10/km | Stadler KISS | runs 6:00–23:30 |
| RE 21 | Transbay to SJ Diridon | RE (regional express) | Transbay Transit Center | San Jose Diridon | 3 | 31 min | 72 | 15 | $3 + $0.12/km | Stadler KISS | runs 6:00–23:30 |
| King SHTL | MUNI King Street Shuttle | Tram | San Francisco 4th & King | Transbay Transit Center | 3 | 3 min | 2 | 4 | $1 + $0/km | Siemens LRV4 | runs 6:00–23:30 |
| S2 | SF Transbay to Stockton via Tracy | S-Bahn | Transbay Transit Center | Stockton | 10 | 1 h 09 | 123 | 30 | $2.50 + $0.10/km | Stadler KISS | runs 6:00–23:30 |
| S4 | SF Transbay to Calistoga | S-Bahn | Transbay Transit Center | Calistoga | 18 | 1 h 18 | 113 | 30 | $2.50 + $0.10/km | Stadler KISS | runs 6:00–23:30 |
| RE 22 | SF Transbay to Sacramento via Fairfield | RE (regional express) | Transbay Transit Center | Sacramento | 12 | 1 h 18 | 137 | 30 | $3 + $0.12/km | Stadler KISS | runs 6:00–23:30 |
| BART | Oakland Shuttle | Metro (the Grid) | 12th St/Oakland City Center | West Oakland | 2 | 2 min | 2 | 4 | $1 + $0/km | BART Legacy Fleet | runs 6:00–23:30 |
| IC21 | SF Transbay to Sacramento | IC (InterCity) | Transbay Transit Center | Sacramento | 4 | 1 h 02 | 129 | 30 | $8 + $0.12/km | Stadler KISS | runs 6:00–23:30 |
| RE 23 | SF Transbay to Sacramento via Stockton | RE (regional express) | Transbay Transit Center | Sacramento | 11 | 1 h 40 | 189 | 30 | $3 + $0.12/km | Stadler KISS | runs 6:00–23:30 |
| IC22 | SJ Diridon to Sacramento | IC (InterCity) | San Jose Diridon | Sacramento | 4 | 1 h 18 | 162 | 30 | $8 + $0.12/km | Stadler KISS | runs 6:00–23:30 |
| RE 24 | San Jose Diridon to Fresno | RE (regional express) | San Jose Diridon | Fresno | 9 | 1 h 59 | 270 | 30 | $3 + $0.12/km | Stadler KISS | runs 6:00–23:30 |
| IC23 | SF Transbay to Eureka via Santa Rosa | IC (InterCity) | Transbay Transit Center | Eureka | 6 | 3 h 52 | 382 | 60 | $6 + $0.11/km | FLIRT North Coast | long distance, seats reserved; runs 6:00–23:30 |
| RE 26 | Ferndale to Crescent City via Eureka | RE (regional express) | Ferndale | Crescent City | 13 | 1 h 33 | 141 | 60 | $3 + $0.12/km | FLIRT North Coast | runs 6:00–23:30 |
| RE 25 | SF Transbay to Eureka via Santa Rosa | RE (regional express) | Transbay Transit Center | Eureka | 21 | 4 h 03 | 395 | 60 | $4 + $0.09/km | FLIRT North Coast | long distance, seats reserved; runs 6:00–23:30 |
| S | BART Silver Line | Metro (the Grid) | Hayward Park | Dublin/Pleasanton | 10 | 39 min | 43 | 15 | $1.50 + $0.08/km | Stadler CQ400 | runs 6:00–23:30 |
| S5 | Sausalito to Santa Rosa via Sonoma & Glen Ellen | S-Bahn | Sausalito | Santa Rosa Downtown | 20 | 1 h 40 | 85 | 20 | $2.50 + $0.10/km | SolTrans FLIRT 400 | runs 6:00–23:30 |

### Utah & Nevada (9)

| Line | Name | Kind | From | To | Stops | Time | km | Every | Fare | Train | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| SLC | Emma Line | Tram | Salt Lake Central | Alta | 12 | 39 min | 39 | 20 | $1.75 + $0.04/km | Stadler Capricorn | ski racks; runs 6:00–23:30 |
| PC | Prospect Line | Tram | Utah Olympic Park | Solamere Drive | 15 | 29 min | 16 | 15 | $1.75 + $0.04/km | Stadler Citylink | ski racks; runs 6:00–23:30 |
| BL | UTA Blue Line | Tram | Salt Lake Central | Draper Town Square | 25 | 45 min | 30 | 10 | $1.75 + $0.04/km | Siemens S700 | runs 6:00–23:30 |
| GL | UTA Green Line | Tram | Salt Lake City International Airport | West Valley Central | 19 | 35 min | 20 | 10 | $1.75 + $0.04/km | Siemens S700 | runs 6:00–23:30 |
| RL | UTA Red Line | Tram | University Medical Center | Daybreak Parkway | 26 | 50 min | 36 | 10 | $1.75 + $0.04/km | Siemens S700 | runs 6:00–23:30 |
| FS | UTA Fairmont Shuttle | Tram | Central Pointe | Fairmont | 7 | 7 min | 3 | 8 | $1.75 + $0.04/km | Siemens S700 | runs 6:00–23:30 |
| RE 41 | SLC to Park City | RE (regional express) | Salt Lake Central | Park City | 4 | 24 min | 42 | 30 | $3 + $0.12/km | SolTrans FLIRT 400 | ski racks; runs 6:00–23:30 |
| S1 | Desert Oasis to Valley | S-Bahn | Desert Oasis | LV Valley | 10 | 27 min | 34 | 20 | $2.50 + $0.10/km | Stadler KISS | runs 6:00–23:30 |
| S1 | Salt Lake Central to American Fork | S-Bahn | Salt Lake Central | American Fork | 7 | 28 min | 46 | 15 | $2.50 + $0.10/km | Stadler KISS | runs 6:00–23:30 |

### Sacramento (4)

| Line | Name | Kind | From | To | Stops | Time | km | Every | Fare | Train | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| RE 31 | Sacramento to Fresno | RE (regional express) | Sacramento | Fresno | 6 | 1 h 51 | 263 | 60 | $3 + $0.12/km | SolTrans FLIRT 400 | runs 6:00–23:30 |
| S1 | Sacramento to Fresno | S-Bahn | Sacramento | Fresno | 23 | 2 h 19 | 271 | 30 | $2.50 + $0.10/km | Stadler KISS | runs 6:00–23:30 |
| S2 | Sacramento to Redding via Yuba City | S-Bahn | Sacramento | Redding | 19 | 2 h 05 | 242 | 30 | $2.50 + $0.10/km | SolTrans FLIRT 400 | runs 6:00–23:30 |
| RE 32 | Sacramento to Redding via Yuba City | RE (regional express) | Sacramento | Redding | 5 | 1 h 44 | 238 | 60 | $3 + $0.12/km | SolTrans FLIRT 400 | runs 6:00–23:30 |

### Crossrail (5)

| Line | Name | Kind | From | To | Stops | Time | km | Every | Fare | Train | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| X1B | Santa Monica to Corona via Long Beach & Ontario | Crossrail | Corona | Santa Monica Triangle Square | 39 | 1 h 59 | 121 | 20 | $2.50 + $0.08/km | FLIRT Crossrail | runs 6:00–23:30 |
| X1A | Santa Monica to San Bernardino via Long Beach | Crossrail | Wildwood Park | Santa Monica Triangle Square | 45 | 2 h 20 | 151 | 15 | $2.50 + $0.08/km | FLIRT Crossrail | runs 6:00–23:30 |
| X1C | West Hollywood to Riverside via Bixby Knolls & Ontario | Crossrail | Riverside | Santa Monica/Fairfax | 46 | 2 h 19 | 134 | 20 | $2.50 + $0.08/km | FLIRT Crossrail | runs 6:00–23:30 |
| X2A | West Hollywood to Santa Ana via El Rancho & Yorba Linda | Crossrail | Santa Monica/Fairfax | Santa Ana | 28 | 1 h 18 | 78 | 20 | $2.50 + $0.08/km | FLIRT Crossrail | runs 6:00–23:30 |
| X2B | West Hollywood to Santa Ana via Pico Rivera & Yorba Linda | Crossrail | Santa Monica/Fairfax | Santa Ana | 26 | 1 h 11 | 77 | 20 | $2.50 + $0.08/km | FLIRT Crossrail | runs 6:00–23:30 |

## Where each line stops

In order, one way. Stations without a name in the game are left out.

- **A** Harbor-Foothill Line: Downtown Long Beach › 1st St › 5th St › Anaheim St. › PCH/Long Beach › Willow St › Wardlow › Del Amo › Gateway TC › Compton › Rosa Parks › Watts Towers › Firestone › Florence/Graham › Slauson Junction › Vernon/Long Beach › Washington/Long Beach › San Pedro › LATTC › Pico/Flower › 7th & Metro › Bunker Hill › Historic Broadway › Little Tokyo › Union Station › Chinatown › Cypress Park › Heritage Square › Southwest Museum › Highland Park › South Pasadena › Arroyo › Del Mar › Memorial Park › Lake › Allen › Sierra Madre › Arcadia › Monrovia › Duarte › Irwindale › Azusa › APU/Citrus College › Glendora › San Dimas › La Verne › North Pomona › Claremont — and back: Claremont › North Pomona › La Verne › San Dimas › Glendora › APU/Citrus College › Azusa › Irwindale › Duarte › Monrovia › Arcadia › Sierra Madre › Allen › Lake › Memorial Park › Del Mar › Arroyo › South Pasadena › Highland Park › Southwest Museum › Heritage Square › Cypress Park › Chinatown › Union Station › Little Tokyo › Historic Broadway › Bunker Hill › 7th & Metro › Pico/Flower › LATTC › San Pedro › Washington/Long Beach › Vernon/Long Beach › Slauson Junction › Florence/Graham › Firestone › Watts Towers › Rosa Parks › Compton › Gateway TC › Del Amo › Wardlow › Willow St › PCH/Long Beach › Anaheim St. › Pacific Ave › Downtown Long Beach
- **B** Studio Line: Burbank Airport North › Burbank Airport South › Vineland › North Hollywood › Studio City › Hollywood/Highland › Hollywood/Vine › Hollywood/Western › Vermont/Sunset › City College › Beverly/Vermont › Wilshire/Vermont › Westlake › 7th & Metro › Pershing Square › Civic Center › Union Station › Arts District-La Grande › 6th/River
- **D** Pacific Line: 4th/Wilshire › 14th/Wilshire › Bundy/Wilshire › VA Hospital › Westwood Village › Century City › Rodeo › Wilshire/La Cienega › Wilshire/Fairfax › Wilshire/La Brea › Wilshire/Western › Wilshire/Normandie › Wilshire/Vermont › Westlake › 7th & Metro › Pershing Square › Civic Center › Union Station › Arts District-La Grande › 6th/River
- **C** Hollywood Line: Norwalk Transit Center › 105/605 › 105/Lakewood › Hollydale › 105/Long Beach › Rosa Parks › 105/Avalon › 105/Harbor Fwy › Athens › 105/Crenshaw › 105/Hawthorne › Aviation/Imperial › Aviation/Century › LAX Transfer › Manchester Aviation › Downtown Inglewood › Fairview Heights › Hyde Park › Liemert Park › MLK Jr. › Expo/Crenshaw › Adams/Crenshaw › Vineyard › Wilshire/La Brea › Beverly/La Brea › Santa Monica/La Brea › Hollywood/Highland
- **E1** Mission Line: Santa Monica › 17th/SMC › 26th/Bergamot › Expo/Bundy › Expo/Sepulveda › Westwood Pavilion › Palms › Culver City › Jefferson/La Cienega › Expo/La Brea › Farmdale › Expo/Crenshaw › Expo/Western › Expo/Vermont › USC/Expo Park › Jefferson/USC › LATTC/Ortho Institute › Pico/Flower › 7th & Metro › Bunker Hill › Historic Broadway › Little Tokyo › Union Station › Pico/Aliso › Mariachi Plaza › Soto › Indiana › Maravilla › East LA Civic Center › Atlantic › Garfield › Upper Montebello › Santa Anita › Peck
- **E2** Mission Line: Santa Monica › 17th/SMC › 26th/Bergamot › Expo/Bundy › Expo/Sepulveda › Westwood Pavilion › Palms › Culver City › Jefferson/La Cienega › Expo/La Brea › Farmdale › Expo/Crenshaw › Expo/Western › Expo/Vermont › USC/Expo Park › Jefferson/USC › LATTC/Ortho Institute › Pico/Flower › 7th & Metro › Bunker Hill › Historic Broadway › Little Tokyo › Union Station › Pico/Aliso › Mariachi Plaza › Soto › Indiana › Maravilla › East LA Civic Center › Atlantic › Whittier/Atlantic › The Citadel › Greenwood › Laguna › Unsworth › Wilderness Park › Norwalk Transit Center › Norwalk › Ramona Park › Alondra › Buena Park
- **K** Orange Line: 7th & Metro › South Park › 7th/Alameda › Washington/Long Beach › Vernon/Long Beach › Slauson Junction › Huntington Park › Salt Lake/Florence › Cudahy › Gardendale › Hollydale › Paramount › Lakewood Blvd › Bellflower › Ruth R. Coruthers Park › Rosewood Park › Pioneer › Valley View/Cypress College › Stanton › Chapman › Garden Grove › Harbor Blvd › Main St › Santa Ana
- **S2** Santa Clarita to Corona Del Mar: Santa Clarita › Newhall › San Fernando › Burbank Airport North › Burbank Station › Grandview/Sonora › Broadway/Colorado › Glendale Station › Union Station › Commerce › Stonewood › Norwalk Transit Center › Buena Park › West Anaheim › Disneyland › Angel Stadium › Depot Park › Santa Ana › Irvine › John Wayne Airport › UC Irvine › Corona Del Mar
- **T1** Inglewood Tram: Downtown Inglewood › Miracle Theater › Market Street Fountain › Inglewood › Victory Outreach › La Brea/Century › Prairie/Century › Century Plaza › The Village at Century › Clyde Woodworth Elementary School
- **L1** Bay Line: Union Station › Alameda › 7th/Alameda › Washington/Long Beach › Vernon/Long Beach › Slauson Junction › Slauson/Avalon › Slauson/Harbor Fwy › Slauson/Vermont › Chesterfield Square › Fairview Heights › Downtown Inglewood › Manchester Aviation › LAX Transfer › Aviation/Century › Aviation/Imperial › Mariposa › El Segundo Blvd › Douglas › Marine › Manhattan Beach › Artesia/Aviation › Hermosa Beach › Redondo Beach Transit Center › Clifton › Old Town Torrance › Sepulveda/Western › Harbor College › PCH/Avalon › PCH/Santa Fe › PCH/Long Beach › PCH/Alametos › Circle Area › Long Beach Airport
- **L2** Bay Line: Union Station › Alameda › 7th/Alameda › Washington/Long Beach › Vernon/Long Beach › Slauson Junction › Slauson/Avalon › Slauson/Harbor Fwy › Slauson/Vermont › Chesterfield Square › Fairview Heights › Downtown Inglewood › Manchester Aviation › LAX Transfer › Aviation/Century › Aviation/Imperial › Mariposa › El Segundo Blvd › Douglas › Marine › Manhattan Beach › Artesia/Aviation › Hermosa Beach › Redondo Beach Transit Center › Clifton › Old Town Torrance › Sepulveda/Western › Harbor College › PCH/Avalon › PCH/Santa Fe › PCH/Long Beach › PCH/Alametos › Circle Area › CSULB
- **N** Venice Line: Venice Beach › Venice/Abbot Kinny › Venice/Lincoln › Venice/Centinela › Venice/Sepulveda › Culver Center › Culver City › Venice/La Cienega › Pico/La Cienega › Wilshire/La Cienega › Beverly Grove › Santa Monica/San Vincent › Santa Monica/La Cienega › Santa Monica/Fairfax › Santa Monica/La Brea › Santa Monica/Vine › Santa Monica/Western › City College › Sunset Junction › Silver Lake › Echo Park › Dodger Stadium › Union Station › USC Medical › Cal State › South Fremont › Mission/Atlantic › Ramona › Mission/Garfield › San Gabriel › Rosemead › El Monte
- **J** Sepulveda Line: LAX Transfer › Manchester/Sepulveda › Jefferson › Washington › Venice/Centinela › Santa Monica Airport › Expo/Bundy › Japantown › Santa Monica/Westwood › Westwood Village › UCLA › Ventura › Van Nuys › Van Nuys Transit Center
- **G** Rancho Line: Van Nuys › Vanowen › Sherman › Van Nuys Transit Center › Panorama City › Nordhoff › Woodman › Arleta › Laurel Canyon › Pacoima › Maclay › San Fernando
- **F** Rose Line: Memorial Park › San Rafael Avenue › Colorado/Figueroa › Colorado/Eagle Rock › Colorado/Verdugo › Americana › Lexington/Brand › Glenoaks/Central › Glenoaks/Sonora › Glenoaks/Alameda › Burbank Station › Olive/Victory › Olive/Buena Vista › Alameda/Pass › Riverside/Cahuenga › North Hollywood › Laurel Canyon › Valley College › Woodman › Van Nuys › Woodley › Balboa › Reseda › Tampa › Pierce College › De Soto › Warner Center › Sherman Way › Roscoe › Nordhoff › Chatsworth
- **M** Unity Line: W 25th Street › San Pedro › Bandini Park › Wilmington › Harbor College › Palo Woods › West Carson › UCLA Medical Center › Harbor Gateway › Artesia Transit Center › Gardena › El Segundo/Vermont › Athens › Century/Vermont › Manchester/Vermont › Florence/Vermont › Slauson/Vermont › Expo/Vermont › Pico-Union › Wilshire/Vermont › Alvarado/Beverly › Echo Park › Silver Lake Heights › Atwater Village › Glendale Station › Chevy Chase/Brand › Americana › Lexington/Brand › Glenoaks/Central › Glenoaks/Sonora › Glenoaks/Alameda › Burbank Station › Empire Center › Burbank Airport North
- **RE 17** Santa Clarita to CSULB: Santa Clarita › San Fernando › Burbank Station › Union Station › Norwalk Transit Center › Disneyland › Santa Ana › John Wayne Airport North › Boulevard Gardens › CSULB Coastline
- **LAX SHTL 1** LAX Shuttle East Side Transfer: SoFi Stadium › Prairie/Century › Century/Inglewood › LAX Transfer › 96th/Airport › Taxi Staging Lot › LAX Parking P1 & P7 › LAX Terminals 1, 2, 3 › LAX International Terminal — and back: LAX International Terminal › LAX Terminals 5, 6, 7 › LAX Parking P1 & P7 › Taxi Staging Lot › 96th/Airport › LAX Transfer › Century/Inglewood › Prairie/Century › SoFi Stadium
- **S1** Ventura to San Bernardino: Ventura › Camino › Montalvo › Oxnard › Camarillo › Newbury Park › Los Robles › Oakbrook › Rancho › Simi Valley › East Simi Valley › Chatsworth › Northridge › Van Nuys Airport › Van Nuys Transit Center › Hewitt › Burbank Airport South › Burbank Station › Grandview/Sonora › Broadway/Colorado › Glendale Station › Union Station › USC Medical Upper › Ahlambra › San Gabriel › El Monte › Baldwin Park › Covina › Charter Oak › North Pomona › Claremont › Montclair › Upland › Rancho Cucamonga › Kaiser › Fontana › Rialto › San Bernardino
- **RE 11** Oxnard to San Bernardino: Oxnard › Camarillo › Moorpark › Simi Valley › Van Nuys Transit Center › Burbank Station › Union Station › El Monte › Baldwin Park › Claremont › Fontana › San Bernardino
- **S3** Union to San Bernardino: Union Station › Commerce › Stonewood › Norwalk Transit Center › Buena Park › Fullerton › Placentia › Fairlynn › Canyon › Coronita › Corona › La Sierra › Ramona › Riverside › Highgrove › Colton › San Bernardino
- **RE 12** Union to San Bernardino: Union Station › Norwalk Transit Center › Fullerton › Corona › Riverside › San Bernardino
- **S4** Union to Temecula: Union Station › Commerce › Stonewood › Norwalk Transit Center › Buena Park › Fullerton › Placentia › Fairlynn › Canyon › Coronita › Corona › Corona Spectrum › El Cerrito › Wildrose › Temescal Valley › Horsethief › Lake Elsinore › Sedco Hills › Wildomar › Murrieta › Linda Rosa › North Temecula › Temecula
- **S2** San Diego to San Bernardino: San Diego › Old Town San Diego › Linda Vista › Kearny Mesa › Mira Mesa › Sabre Springs › Carmel Mountain Ranch › Rancho Bernardo › Kit Carson › Escondido West › North Broadway › Jesmond Dene › Lawrence Welk Resort › Mount Ararat › Fallbrook Junction › Red Mountain › Rainbow › Temecula › North Temecula › Murrieta Hot Springs › Antelope Hills › Mapleton › Menifee › Sun City › Romoland › Perris › Val Verde › West March › Box Springs › UCR › Hunter Park › Highgrove › Colton › San Bernardino
- **IC13** Santa Barbara to Palm Springs: Santa Barbara › Oxnard › Van Nuys Transit Center › Burbank Station › Union Station › San Bernardino › Palm Springs Central
- **RE 14** Union to Palm Springs: Union Station › El Monte › South Pomona › Ontario › San Bernardino › North Loma Linda › Redlands › Dunlap Acres › Calimesa › Beaumont › Banning › Palm Springs Central
- **S6** Union to Highland: Union Station › USC Medical Upper › Ahlambra › San Gabriel › El Monte › Bassett › La Puente › South San Jose Hills › Walnut › Spadra › South Pomona › Narod › Ontario › Ontario Int. Airport › South Fontana › Bloomington › Colton › San Bernardino › San Bernardino Int. Airport › Highland
- **DL1** North Palm Springs to Coachella via West Side: Desert Highland Park › Racquet Club/Palm Canyon › Las Palmas › Palm Springs Central › Tahquitz River Estates › Palm Canyon/Challe Palo Fierro › Frontage Road › Canyon Sands › Cathedral City › Greater Palm Springs › Rancho Mirage › Palm Desert › Indian Wells › Washington St. › La Quinta › Via Portofino › Coachella Festival Site › West Coachella › Coachella
- **DL2** North Palm Springs to Coachella via East Side: Desert Highland Park › Coyote Run › Sunrise Vista Chino › Katherine Finchy Elementary School › Palm Springs Central › Jane Augustine Patencio Cemetery › Palm Springs Int. Airport › Lakeview Circle › Ramon Rd. › Patriot Park › Wimbledon Court › Desert Gateway › Shadow Ridge › University of California, Riverside - Palm Desert Campus › Bermuda Dunes › Burr Park › Indio › Las Flores › Coachella
- **S7** Union to San Bernardino via Montebello: San Bernardino › Colton › Bloomington › South Fontana › Ontario Int. Airport › Ontario › Narod › South Pomona › Spadra › Walnut › South San Jose Hills › Puente Junction › Hillgrove › Rose Hills › El Rancho › Montebello › Downey Road › Union Station
- **S8** San Bernardino to Big Bear City: San Bernardino › San Bernardino Int. Airport › Highland › Running Springs › Snow Valley Mountain Resort › Boulder Bay › Big Bear Lake › Snow Summit › Bristlecone Trail › Interlaken Center › Big Bear City
- **LAX EXP** LAX to Union: LAX Transfer › Union Station
- **RE 15** Union to San Diego: Union Station › Norwalk Transit Center › Santa Ana › Irvine Spectrum › Lake Forest › Mission Viejo › Laguna Niguel › San Juan Capistrano › Capistrano Beach › San Clemente › Oceanside › UCSD Transfer › San Diego
- **IC11** Union to San Diego: Union Station › Norwalk Transit Center › Santa Ana › Oceanside › San Diego
- **1** Baja Line: UTC Transit Center › Executive Drive › UC San Diego Health La Jolla › UC San Diego Central Campus › VA Medical Center › Nobel Drive › UCSD Transfer › Balboa Avenue Transit Center › Clairemont Drive › Tecolote Road › Old Town San Diego › Washington Street › Middletown › County Center/Little Italy › San Diego › Seaport Village › Convention Center › Gaslamp Quarter › 12th & Imperial Transit Center › Barrio Logan › Harborside › Pacific Fleet › 8th Street › 24th Street › E Street › H Street › Palomar Street › Palm Avenue › Iris Avenue › Beyer Boulevard › San Ysidro Transit Center
- **S1** San Diego to Huntington Beach: San Diego › Old Town San Diego › UCSD Transfer › Sorrento Valley › Torrey Pines State Beach › Solana Beach › Cardiff by the Sea › Encinitas › Leucadia › Carlsbad Poinsettia › Carlsbad Farr › Carlsbad Village › Oceanside › Naval Hospital Camp Pendleton › San Onofre State Beach › San Clemente Pier › San Clemente › Dana Point Post Office › South Laguna › Victoria Beach › Laguna Beach › Corona Del Mar › Newport Beach › Huntington Beach
- **2** Mesa Line: San Diego › America Plaza › Courthouse › Civic Center › 5th Avenue › City College › Park & Market › 12th & Imperial Transit Center › 25th/Commercial › 32nd/Commercial › Morrison Street › 47th Street › Euclid Avenue › Encanto/62nd Street › Massachusetts Avenue › Lemon Grove Depot › Spring Street › La Mesa › Jackson Drive › Grossmont › Amaya Drive › Grossmont High School › El Cajon › Arnele Avenue › Cuyamaca Business Park › Gillespie Field › Santee Town Center Station
- **3** Cabrillo Line: Coronado City Beach › Spreckels Park › Tidelands Park › Barrio Logan › 12th & Imperial Transit Center › Gaslamp Quarter › Convention Center › Seaport Village › San Diego › County Center/Little Italy › Middletown › Washington Street › Old Town San Diego › Morena/Linda Vista › Fashion Valley › Hazard Center › Mission Valley Center › Rio Vista › Fenton Parkway › Snapdragon Stadium › Mission San Diego › Union Grantville › SDSU Transit Center › UC San Diego Health East › 70th Street › Jackson Drive › Grossmont › Amaya Drive › Grossmont High School › El Cajon › El Cajon Downtown › Jamacha Village › Bostonia › Winter Gardens › Riverview Farms › Lakeside
- **4** Compass Line: 32nd/Commercial › Stockton (SD) › Bayridge › Azela Park › East San Diego › Kensington › Rancho Mission Road › University of Phoenix - Kearny Mesa Campus › Coleman University › Balboa/Convoy › Clairemont › North Clairemont › University City › UTC Transit Center › Executive Drive › UC San Diego Health La Jolla › Muir Lane — and back: Muir Lane › La Jolla Heights › La Jolla › Lower Hermosa › The Muirlands › Palisades Park › Avalon Plaza › Pacific Beach › Crown Point › SeaWorld › Collier & Bill Cleator Park › Chatsworth Blvd › Nimitz/Laning › San Diego Int. Airport › County Center/Little Italy › San Diego › Seaport Village › Convention Center › Gaslamp Quarter › 12th & Imperial Transit Center › 25th/Commercial › 32nd/Commercial
- **4** Compass Line: Muir Lane › UC San Diego Health La Jolla › Executive Drive › UTC Transit Center › University City › North Clairemont › Clairemont › Balboa/Convoy › Coleman University › University of Phoenix - Kearny Mesa Campus › Rancho Mission Road › Kensington › East San Diego › Azela Park › Bayridge › Stockton (SD) › 32nd/Commercial — and back: 32nd/Commercial › 25th/Commercial › 12th & Imperial Transit Center › Gaslamp Quarter › Convention Center › Seaport Village › San Diego › County Center/Little Italy › San Diego Int. Airport › Nimitz/Laning › Liberty Station › Gateway Village › Sports Arena San Diego Complex › SeaWorld › Crown Point › Pacific Beach › Avalon Plaza › Palisades Park › The Muirlands › Lower Hermosa › La Jolla › La Jolla Heights › Muir Lane
- **RE16** LAX to Santa Ana: LAX Transfer › Norwalk Transit Center › Disneyland › Santa Ana
- **RE 13** San Bernardino to Victorville: San Bernardino › Muscoy › Verdemont › Hesperia › Thorn › Victorville
- **S3** Oceanside to Escondido: Oceanside › Coast Highway › Crouch Street › El Camino Real › Rancho Del Oro › College Boulevard › Melrose Drive › Vista Transit Center › Civic Center Vista › Buena Creek Road › Palomar College › San Marcos Civic Center › Cal State San Marcos › Nordahl › Escondido West › Escondido Transit Center
- **RE 51** San Diego to Palm Springs: San Diego › Oceanside › San Luis Rey › Mission Vista › Temecula › Temecula Creek Village › Temecula Creek North › Aguanga › Lake Riverside › Anza › Pinyon Pines › Cahuilla Hills › Palm Desert South › College of the Desert › Lakeshore Drive › Desert Gateway Transfer › Palm Springs Central
- **O** Ocean Line: Huntington Beach › Huntington Dog Beach › Sunset Beach › Seal Beach › Belmont Beach › Junipero Beach › Downtown Long Beach › Lower West Side › Lower East Wilmington › Wilmington Blvd › Harbor College › Harbor City › Torrance Towne Center › Walteria › Hollywood Riviera › Redondo Beach › Redondo Beach Transit Center › Kay Etow Park › Hermosa Promenade › Manhattan Beach Pier › El Porto › El Segundo › LAX Transfer West Side › Playa del Rey › Marina del Rey › Marina Peninsula › Venice Beach › Ocean View Park › Santa Monica Pier › Palisades Beach
- **5** Central Line: Point Loma Nayarene University › Fleetridge › Nimitz/Laning › San Diego Int. Airport › County Center/Little Italy › San Diego › Seaport Village › Convention Center › Gaslamp Quarter › 12th & Imperial Transit Center › Park & Market › Balboa Stadium › San Diego Zoo › The Egyptian › University Heights › El Cajon Blvd / Jacob Dekema Fwy › Little Saigon › Mid-City (SD) › El Cajon Blvd / 70th St › La Mesa › Spring Street › Spring Valley › Casa de Oro › Homelands › Jamacha Junction › Rancho San Diego › Rancho Valhalla › Hillsdale › Jamacha Village
- **ICE1** San Francisco to San Diego via Los Angeles: San Diego › Arts District-La Grande › San Jose Diridon › Mountain View › Palo Alto › Redwood City — and back: Redwood City › San Jose Diridon › Arts District-La Grande › San Diego
- **ICE2** Los Angeles to Park City via Las Vegas & Salt Lake City: Arts District-La Grande › San Bernardino › Las Vegas Station › Salt Lake Central › Park City
- **S9** Union to CSULB: Union Station › Downey Road › Simons › Pico Rivera › Santa Fe Springs › Zimmerman Park › La Mirada › Coyote Creek › Fullerton › North Anaheim › Anaheim › Angel Stadium › Depot Park › Santa Ana › Irvine › John Wayne Airport North › South Coast Metro › Fountain Valley › Boulevard Gardens › Westminster Blvd. › Leisure World › CSULB Coastline
- **H** Citrus Line: Huntington Beach › Seabridge › Yorktown › Ellis Ave. › Oak View › Ocean View › Boulevard Gardens › Midway City › Westminster › Lampson Ave. › Katella Ave. › Schweitzer Park › Knott's › Buena Park › Smith-Murphy Park › Hillsborough Park › La Habra
- **S51** Palmdale to Oxnard via Santa Clarita & Ventura: Oxnard › East Ventura › Cabrillo Village › Santa Paula › Fillmore › Piru › Six Flags › College of the Canyons - Valencia Campus › Placerita › Santa Clarita › Canyon Country › Acton › Palmdale
- **RE 18** Union to Bakersfield: Union Station › Burbank Station › San Fernando › Santa Clarita › Canyon Country › Palmdale › Lancaster › Rosamond › Mojave › Tehachapi › Bakersfield
- **P** Crescenta Line: Memorial Park › Rose Bowl › Garfield Heights › Charles White Park › Friedman Field › La Cañada Flintridge › Ocean View Boulevard › Foothill/Pennsylvania › Cooks Canyon › Tujunga › Sunland › Shadow Hills › Lake View Terrace › Hansem Dam › Griffith Ranch › Foothill/Sayre › Sylmar › Polk › San Fernando
- **IC14** Union to Bakersfield: Union Station › Palmdale › Bakersfield
- **S10** Union to Santa Barbara Airport: Union Station › Glendale Station › Broadway/Colorado › Los Angeles Zoo › Warner Brothers Studio › North Hollywood › Sherman Village › Sherman Oaks › Encino › Tarzana › Woodland Hills › Calabasas › Las Virgenes › Agoura Hills › Westlake Village › Thousand Oaks › Los Robles › Newbury Park › Camarillo › Oxnard › Montalvo › Camino › Ventura › Carpinteria › Montecito › Santa Barbara › Goleta
- **DL3** Palm Springs to Twentynine Palms: Palm Springs Central › Desert Hot Springs › Morongo Valley › Palm Wells › Yucca Valley › Joshua Tree › Twentynine Palms
- **S52** Ventura to Ojai: Ventura › Wadstrom › Casitas Springs › Oak View › Mira Monte › Ojai
- **5XX** Caltrain Baby Bullet: San Francisco 4th & King › 22nd Street › South San Francisco › Millbrae › San Mateo › Hillsdale › Redwood City › Palo Alto › Mountain View › Sunnyvale › San Jose Diridon
- **4XX** Caltrain Limited: San Francisco 4th & King › 22nd Street › South San Francisco › Millbrae › San Mateo › Hayward Park › Hillsdale › Redwood City › Menlo Park › Palo Alto › California Avenue › San Antonio › Mountain View › Sunnyvale › Lawrence › Santa Clara › San Jose Diridon
- **1XX** Caltrain Local: San Francisco 4th & King › 22nd Street › Bayshore › South San Francisco › San Bruno › Millbrae › Broadway › Burlingame › San Mateo › Hayward Park › Hillsdale › Belmont › San Carlos › Redwood City › Menlo Park › Palo Alto › Stanford › California Avenue › San Antonio › Mountain View › Sunnyvale › Lawrence › Santa Clara › College Park › San Jose Diridon
- **S1** SF Transbay to Santa Cruz: Transbay Transit Center › Oakland Central › Oakland Coliseum/Airport › San Leandro › Hayward › East Fremont › Wayne › San Jose Diridon › Tamien › Capitol › Blossom Hill › Morgan Hill › San Martin › Gilroy › Watsonville Junction › Watsonville › Rio Del Mar › Capitola › Live Oak › Santa Cruz Boardwalk
- **ICE3** Los Angeles to San Francisco: Arts District-La Grande › Fresno › San Jose Diridon › Mountain View › Palo Alto › Redwood City — and back: Redwood City › San Jose Diridon › Fresno › Arts District-La Grande
- **ICE4** Los Angeles to San Jose: Arts District-La Grande › San Jose Diridon
- **O** VTA Orange Line: Mountain View › Whisman › Middlefield › Bayshore/NASA › Moffet Park › Lockheed Martin › Borregas › Crossman › Fair Oaks › Vienna › Reamwood › Old Ironsides › Great America › Lick Mill › Champion › Baypointe › Cisco Way › Alder › Great Mall › Milpitas › Cropley › Hostetter › Berryessa › Penitencia Creek › McKee › Alum Rock › Hillview Park › Eastridge
- **G** VTA Green Line: Old Ironsides › Great America › Lick Mill › Champion › Tasman › River Oaks › Orchard › Bonaventura › Component › Karina › Metro/Airport › Gish › Civic Center › Japantown/Ayer › Saint James › Santa Clara › Paseo de San Antonio › Convention Center › San Fernando › San Jose Diridon › Race › Fruitdale › Bascom › Hamilton › Downtown Campbell › Winchester
- **B** VTA Blue Line: Baypointe › Tasman › River Oaks › Orchard › Bonaventura › Component › Karina › Metro/Airport › Gish › Civic Center › Japantown/Ayer › Saint James › Santa Clara › Paseo de San Antonio › Convention Center › Children's Discovery Museum › Virginia › Tamien › Curtner › Capitol › Branham › Ohlone/Chynoweth › Blossom Hill › Snell › Cottle › Santa Teresa
- **R** BART Red Line: Millbrae › San Francisco International Airport (SFO) › San Bruno › South San Francisco BART › Colma › Daly City › Balboa Park › Glen Park › 24th Street Mission › 16th Street Mission › Civic Center/UN Plaza › Powell St › Montgomery St › Embarcadero › West Oakland › 12th St/Oakland City Center › 19th St/Oakland › MacArthur › Ashby › Downtown Berkeley › North Berkeley › El Cerrito Plaza › El Cerrito Del Norte › Richmond
- **O** BART Orange Line: San Jose Diridon › Santa Clara › Roosevelt Park › Berryessa/North San José › Milpitas › Warm Springs/South Fremont › East Fremont › Fremont › Union City › South Hayward › Hayward BART › Bay Fair › San Leandro › Oakland Coliseum/Airport › Fruitvale › Lake Merritt › 12th St/Oakland City Center › 19th St/Oakland › MacArthur › Ashby › Downtown Berkeley › North Berkeley › El Cerrito Plaza › El Cerrito Del Norte › Richmond
- **G** BART Green Line: Daly City › Balboa Park › Glen Park › 24th Street Mission › 16th Street Mission › Civic Center/UN Plaza › Powell St › Montgomery St › Embarcadero › West Oakland › Lake Merritt › Fruitvale › Oakland Coliseum/Airport › San Leandro › Bay Fair › Hayward BART › South Hayward › Union City › Fremont › East Fremont › Warm Springs/South Fremont › Milpitas › Berryessa/North San José › Roosevelt Park › Santa Clara › San Jose Diridon
- **B** BART Blue Line: Daly City › Balboa Park › Glen Park › 24th Street Mission › 16th Street Mission › Civic Center/UN Plaza › Powell St › Montgomery St › Embarcadero › West Oakland › Lake Merritt › Fruitvale › Oakland Coliseum/Airport › San Leandro › Bay Fair › Castro Valley › West Dublin/Pleasanton › Dublin/Pleasanton
- **Y** BART Yellow: San Francisco International Airport (SFO) › San Bruno › South San Francisco BART › Colma › Daly City › Balboa Park › Glen Park › 24th Street Mission › 16th Street Mission › Civic Center/UN Plaza › Powell St › Montgomery St › Embarcadero › West Oakland › 12th St/Oakland City Center › 19th St/Oakland › MacArthur › Rockridge › Orinda › Lafayette › Walnut Creek › Pleasant Hill/Contra Costa Center › Concord › North Concord/Martinez › Pittsburg/Bay Point › Pittsburg Center › Antioch
- **N** MUNI N Judah: San Francisco 4th & King › 2nd & King › Brannan › Folsom › Embarcadero › Montgomery St › Powell St › Civic Center/UN Plaza › Van Ness › Duboce & Church › Duboce & Noe › Carl & Cole › Stanyan › Hillway › UCSF Parnassus › Irving & 5th/6th Avenue › Judah & 9th Avenue › 15th Avenue › Judah & 19th Avenue › 25th Avenue › 31st Avenue › Judah & Sunset › 43rd Avenue › Judah Street & La Playa Street
- **L** MUNI L Taraval: SF Zoo › Vicente › Taraval & 46th Avenue › 42nd Avenue › Taraval & Sunset › 30th Avenue › 22nd Avenue › 19th Avenue › Uiloa & Forest Side › West Portal › Forest Hill › Castro › Church/Church & Market › Van Ness › Civic Center/UN Plaza › Powell St › Montgomery St › Embarcadero
- **J** MUNI J Church: Balboa Park › Santa Ynez › Santa Rosa › Glen Park › San Jose & Randall › 30th Street & Dolores › Church & Day › Church & 26th Street › Church & 24th Street › 21st Street › 20th Street › Church & 18th Street › 16th Street › Church/Church & Market › Duboce & Church › Van Ness › Civic Center/UN Plaza › Powell St › Montgomery St › Embarcadero
- **M** MUNI M Ocean View: Balboa Park › Mount Vernon › San Jose & Farallones › Broad & Plymouth › Broad & Orizaba › Randolph & Arch › Junipero Serra › S.F. State › Stonestown › Ocean Avenue › Sloat & St. Francis › 14th Avenue › West Portal › Forest Hill › Castro › Church/Church & Market › Van Ness › Civic Center/UN Plaza › Powell St › Montgomery St › Embarcadero
- **K** MUNI K Ingleside: Balboa Park › City College › Lee › Miramar › Jules › Aptos › Junipero Serra & Ocean › Sloat & St. Francis › 14th Avenue › West Portal › Forest Hill › Castro › Church/Church & Market › Van Ness › Civic Center/UN Plaza › Powell St › Montgomery St › Embarcadero
- **T** MUNI Third St: Chinatown - Rose Pak › Union Square/Market St › Yerba Buena/Moscone › Fourth/Brannan › San Francisco 4th & King › Mission Rock › UCSF/Chase Center › UCSF Medical Center › 20th Street › 23rd Street › 3rd Street & Marin Street › Evans › Kirkwood/La Salle › Oadale/Palou › Williams › Carroll › Gilman/Paul › Le Conte › Arleta › Sunnydale
- **OAK SHTL** OAK Shuttle: Oakland Coliseum/Airport › Airport Parking › Oakland International Airport
- **S3** SF Transbay to Healdsburg: Healdsburg › Windsor › Sonoma County Airport › Santa Rosa North › Santa Rosa Downtown › Rohnert Park › Cotati › Petaluma North › Petaluma Downtown › Novato San Marin › Novato Downtown › Novato Hamilton › Marin Civic Center › San Rafael Downtown › Larkspur › Richmond › Berkeley › Emeryville › Oakland Central › Transbay Transit Center
- **SLC** Emma Line: Salt Lake Central › Murray Central Station West › Fashion Place West › Midvale › Cottonwood Heights › Altawood › Grit Mill › Lisa Falls › Tanners Campground › Gad Valley › Snowbird › Alta
- **PC** Prospect Line: Utah Olympic Park › Kimball Junction › Snyderville › Waldorf Gondola › Park City Mountain Cabriolet Ski Lift › Payday Drive › Fresh Market › Park City › Park City Resort › Mawhinney Park › Town Lift Plaza › Banksy › Stonebridge Circle › Deer Valley Resort › Solamere Drive
- **ICE5** Los Angeles to Salt Lake City via Las Vegas: Arts District-La Grande › San Bernardino › Las Vegas Station › Salt Lake Central
- **S1** SF Transbay to Monterey: Transbay Transit Center › Oakland Central › Oakland Coliseum/Airport › San Leandro › Hayward › East Fremont › Wayne › San Jose Diridon › Tamien › Capitol › Blossom Hill › Morgan Hill › San Martin › Gilroy › Watsonville Junction › Del Monte Junction › Salinas › Marina › Sand City › Monterey State Beach › Monterey
- **RE 21** Transbay to SJ Diridon: Transbay Transit Center › Oakland Central › San Jose Diridon
- **King SHTL** MUNI King Street Shuttle: San Francisco 4th & King › 2nd & King › Transbay Transit Center
- **S2** SF Transbay to Stockton via Tracy: Transbay Transit Center › Oakland Central › Oakland Coliseum/Airport › San Leandro › Hayward › Pleasanton › Livermore › Tracy › Lathrop › Stockton
- **S4** SF Transbay to Calistoga: Transbay Transit Center › Oakland Central › Emeryville › Berkeley › Richmond › Rheem › San Pablo Bay › Hercules › Crockett › Vallejo › American Canyon › Napa County Airport › Napa › Salvador › Yountville › Rutherford › St. Helena › Calistoga
- **RE 22** SF Transbay to Sacramento via Fairfield: Transbay Transit Center › Oakland Central › Richmond › Martinez › Port of Benicia › Fairfield › Vacaville Junction › Vacaville › Dixon › Davis › West Sacramento › Sacramento
- **BART** Oakland Shuttle: 12th St/Oakland City Center › West Oakland — and back: West Oakland › Oakland Central › 12th St/Oakland City Center
- **IC21** SF Transbay to Sacramento: Transbay Transit Center › Oakland Central › Richmond › Sacramento
- **RE 23** SF Transbay to Sacramento via Stockton: Transbay Transit Center › Oakland Central › Tracy › Stockton › Valley Oak › Lodi › Galt › Elk Grove › Florin › East Sacramento › Sacramento
- **IC22** SJ Diridon to Sacramento: San Jose Diridon › Tracy › Stockton › Sacramento
- **RE 31** Sacramento to Fresno: Sacramento › Stockton › Modesto › Merced › Madera › Fresno
- **S1** Sacramento to Fresno: Sacramento › East Sacramento › Florin › Elk Grove › Galt › Lodi › Valley Oak › Stockton › Lathrop › Manteca › Ripon › Salida › Modesto › Ceres › Turlock › Livingston › Atwater › Merced › Chowchilla › Madera › Highway City › Fresno Clinton Ave › Fresno
- **RE 24** San Jose Diridon to Fresno: San Jose Diridon › Pleasanton › Tracy › Manteca › Modesto › Turlock › Merced › Madera › Fresno
- **ICE6** Los Angeles to Sacramento via Fresno: Arts District-La Grande › Bakersfield › Fresno › Stockton › Sacramento
- **S2** Sacramento to Redding via Yuba City: Sacramento › Del Paso › Trowbridge › Plumas Lake › Olivehurst › Yuba City › Live Oak › Gridley › Biggs › Richvale › Durham › Chico › Vina › Los Molinos › Proberta › Red Bluff › Cottonwood › Anderson › Redding
- **RE 32** Sacramento to Redding via Yuba City: Sacramento › Yuba City › Chico › Red Bluff › Redding
- **IC23** SF Transbay to Eureka via Santa Rosa: Transbay Transit Center › Oakland Central › Santa Rosa Downtown › Ukiah › Fortuna › Eureka
- **RE 26** Ferndale to Crescent City via Eureka: Ferndale › Loleta › Fields Landing › Eureka › Arcata › McKinleyville › Westhaven › Trinidad › Patricks Point › Big Lagoon › Orick › Klamath › Crescent City
- **RE 25** SF Transbay to Eureka via Santa Rosa: Transbay Transit Center › Oakland Central › Richmond › San Rafael Downtown › Novato Hamilton › Petaluma Downtown › Santa Rosa Downtown › Healdsburg › Cloverdale › Hopland › Ukiah › Redwood Valley › Willits › Laytonville › Leggett › Garberville & Redway › Miranda › Weott › Rio Dell › Fortuna › Eureka
- **X1B** Santa Monica to Corona via Long Beach & Ontario: Corona › Norco › Eastvale › Creekside › Lower Ontario › De Anza Park › Ontario › Montclair › Pomona › West Pomona › California State Polytechnic University, Pomona › Mt. San Antonio College › Creekside Park › South San Jose Hills › Rowland Heights › Vista Road › La Habra › East Whittier › La Mirada › Alondra › Artesia › Ruth R. Coruthers Park › Lakewood Blvd › Ramona Park › Hamilton › Gateway TC › Cypress Circle › Artesia Transit Center › Artesia/Western › La Fresa › Lawndale › Hawthorne › Aviation/Imperial › LAX International Terminal › West Westchester › Spyglass Park › Venice/Lincoln › Ozone Park › Santa Monica Triangle Square
- **X1A** Santa Monica to San Bernardino via Long Beach: Wildwood Park › Wilson & Valencia › Downtown Station San Bernardino › San Bernardino › Alessandro › North Rialto › Rancho Fontana › Etiwanda › Grapeland › Alta Loma › Mountain Plaza › Claremont › Pomona › West Pomona › California State Polytechnic University, Pomona › Mt. San Antonio College › Creekside Park › South San Jose Hills › Rowland Heights › Vista Road › La Habra › East Whittier › La Mirada › Alondra › Cerritos › Pioneer › Gridley Park › Lakewood › Long Beach Airport › East Side › Downtown Long Beach › South Wrigley › Upper Westside › Carson › Artesia Transit Center › La Fresa › Lawndale › Hawthorne › Aviation/Imperial › LAX International Terminal › West Westchester › Spyglass Park › Venice/Lincoln › Ozone Park › Santa Monica Triangle Square
- **X1C** West Hollywood to Riverside via Bixby Knolls & Ontario: Riverside › Downtown Riverside › Rubidoux › Jurupa Hills › Pedley › Jurupa Valley › Lower Ontario › De Anza Park › Ontario › Montclair › Pomona › West Pomona › California State Polytechnic University, Pomona › Mt. San Antonio College › Creekside Park › South San Jose Hills › Rowland Heights › Vista Road › La Habra › East Whittier › La Mirada › Alondra › Cerritos › Pioneer › Gridley Park › Northwest Lakewood › Bixby Knolls › Del Amo › Carson › Artesia Transit Center › La Fresa › Lawndale › Hawthorne › 105/Hawthorne › La Brea/Century › Inglewood › Downtown Inglewood › Ladera Heights › Baldwin Hills › Expo/La Brea › Mid-City › Wilshire Vista › Wilshire/Fairfax › The Grove › Melrose/Fairfax › Santa Monica/Fairfax
- **S** BART Silver Line: Hayward Park › Edgewater Blvd › Foster City › Clawiter Rd › Southgate › Jackson Triangle › Hayward BART › Castro Valley › West Dublin/Pleasanton › Dublin/Pleasanton
- **IC12** Union to SF 4th & King via Paso Robles: Union Station › Burbank Station › Van Nuys Transit Center › Oxnard › Santa Barbara › Lompoc › Santa Maria › Grover Beach › San Luis Obispo › Atascadero › Templeton › Paso Robles › King City › Soledad › Gonzales › Salinas › Gilroy › San Jose Diridon › Palo Alto › Redwood City › Millbrae › San Francisco 4th & King
- **BL** UTA Blue Line: Salt Lake Central › Old Greek Town › Planetarium › Arena › Temple Square › City Creek › Gallivan Plaza › Courthouse › 600 South › 900 South › Ballpark › Central Pointe › Millcreek › Meadowbrook › Murray North › Murray Central Station › Fashion Place West › Midvale Fort Union › Midvale Center › Historic Sandy › Sandy Expo › Sandy Civic Center › Crescent View › Kimballs Lane › Draper Town Square
- **GL** UTA Green Line: Salt Lake City International Airport › 1940 W North Temple › Power › Fairpark › Jackson/Euclid › North Temple Bridge/Guadalupe › Arena › Temple Square › City Creek › Gallivan Plaza › Courthouse › 600 South › 900 South › Ballpark › Central Pointe › River Trail › Redwood Junction › Decker Lake › West Valley Central
- **RL** UTA Red Line: University Medical Center › Fort Douglas › University South Campus › Stadium › 900 East › Trolley › Library › Courthouse › 600 South › 900 South › Ballpark › Central Pointe › Millcreek › Meadowbrook › Murray North › Murray Central Station › Fashion Place West › Bingham Junction › Historic Gardner › West Jordan City Center › 2700 West Sugar Factory Road › Jordan Valley › 4800 W Old Bingham Hwy › Ewok Park › South Jordan Parkway › Daybreak Parkway
- **FS** UTA Fairmont Shuttle: Central Pointe › South Salt Lake City › 300 East › 500 East › 700 East › Sugarmont › Fairmont
- **RE 41** SLC to Park City: Salt Lake Central › Canyon Rim › Woodward Park City › Park City
- **X2A** West Hollywood to Santa Ana via El Rancho & Yorba Linda: Santa Monica/Fairfax › Melrose/Fairfax › The Grove › Wilshire/Fairfax › Vineyard › Arlington Heights › Adams-Normandie › USC North Side › South-Central › Washington/Long Beach › Downey Road › The Citadel › Montebello › El Rancho › Palm Park › Whittier › Friendly Hills › East La Miranda › La Habra › Brea › Carlton › Yorba Linda › Fairlynn › Anaheim Canyon › Olive › Sunny Slope › Depot Park › Santa Ana
- **X2B** West Hollywood to Santa Ana via Pico Rivera & Yorba Linda: Santa Monica/Fairfax › Melrose/Fairfax › The Grove › Wilshire/Fairfax › Vineyard › Arlington Heights › Adams-Normandie › USC North Side › South-Central › Washington/Long Beach › Downey Road › Simons › Pico Rivera › Valla › Friendly Hills › East La Miranda › La Habra › Brea › Carlton › Yorba Linda › Fairlynn › Anaheim Canyon › Olive › Sunny Slope › Depot Park › Santa Ana
- **LAX SHTL 3** LAX Shuttle Outer Terminal Loop: LAX International Terminal › LAX Terminals 1, 2, 3 — and back: LAX Terminals 1, 2, 3 › LAX Terminals 5, 6, 7 › LAX International Terminal
- **LAX SHTL 2** LAX Shuttle West Side Transfer: LAX Transfer West Side › LAX Cargo › LAX International Terminal
- **S1** Desert Oasis to Valley: Desert Oasis › Enterprise › Boulder Junction › Flamingo › Paradise › Las Vegas Festival Grounds › Las Vegas Station › North Las Vegas › Wann › LV Valley
- **S1** Salt Lake Central to American Fork: Salt Lake Central › Murray Central Station › Fashion Place West › South Jordan › Draper › Lehi › American Fork
- **S21** Perris to San Jacinto via Hemet: Perris › Menifee › Winchester › Egan › Hemet › San Jacinto
- **S4** Oceanside to Fallbrook via MCAS Camp Pendleton: Oceanside › Naval Hospital Camp Pendleton › Marine Corps Air Station Camp Pendleton › Camp Pendleton North › Fallbrook
- **HR1** San Luis Obispo to Avila Beach: San Luis Obispo › Rotary Garden › Old Mission Cemetery › San Luis Obispo Lower › Avila Village › Avila Beach
- **S5** Sausalito to Santa Rosa via Sonoma & Glen Ellen: Sausalito › Waldo › Manzanita › Bayfront Park › Mill Valley Alto › Larkspur Downtown › Larkspur › San Rafael Downtown › Marin Civic Center › Novato Hamilton › Black Point › Schellville › Sonoma › Eldridge › Glen Ellen › Kenwood › Oakmont › Melita › Montgomery Village › Santa Rosa Downtown

## Interchanges

Stations with three or more lines, busiest first.

| Station | Lines | Which |
|---|---|---|
| Union Station | 27 | A, B, D, E1, E2, S2, L1, L2, N, RE 17, S1, RE 11, S3, RE 12, S4, IC13, RE 14, S6, S7, LAX EXP, RE 15, IC11, S9, RE 18, IC14, S10, IC12 |
| San Bernardino | 14 | S1, RE 11, S3, RE 12, S2, IC13, RE 14, S6, S7, S8, RE 13, ICE2, ICE5, X1A |
| San Jose Diridon | 13 | ICE1, 5XX, 4XX, 1XX, S1, ICE3, ICE4, G, O, RE 21, IC22, RE 24, IC12 |
| Oakland Central | 11 | S1, S3, RE 21, S2, S4, RE 22, BART, IC21, RE 23, IC23, RE 25 |
| San Diego | 11 | S2, RE 15, IC11, 1, S1, 2, 3, 4, RE 51, 5, ICE1 |
| Transbay Transit Center | 11 | S1, S3, RE 21, King SHTL, S2, S4, RE 22, IC21, RE 23, IC23, RE 25 |
| Norwalk Transit Center | 10 | C, E2, S2, RE 17, S3, RE 12, S4, RE 15, IC11, RE16 |
| Burbank Station | 9 | S2, F, M, RE 17, S1, RE 11, IC13, RE 18, IC12 |
| Civic Center/UN Plaza | 9 | R, G, B, Y, N, L, J, M, K |
| Embarcadero | 9 | R, G, B, Y, N, L, J, M, K |
| Montgomery St | 9 | R, G, B, Y, N, L, J, M, K |
| Powell St | 9 | R, G, B, Y, N, L, J, M, K |
| Sacramento | 9 | RE 22, IC21, RE 23, IC22, RE 31, S1, ICE6, S2, RE 32 |
| Santa Ana | 9 | K, S2, RE 17, RE 15, IC11, RE16, S9, X2A, X2B |
| Arts District-La Grande | 8 | B, D, ICE1, ICE2, ICE3, ICE4, ICE5, ICE6 |
| Balboa Park | 7 | R, G, B, Y, J, M, K |
| LAX Transfer | 7 | C, L1, L2, J, LAX SHTL 1, LAX EXP, RE16 |
| Richmond | 7 | R, O, S3, S4, RE 22, IC21, RE 25 |
| San Francisco 4th & King | 7 | 5XX, 4XX, 1XX, N, T, King SHTL, IC12 |
| 7th & Metro | 6 | A, B, D, E1, E2, K |
| Convention Center | 6 | 1, 3, 4, 5, G, B |
| La Habra | 6 | H, X1B, X1A, X1C, X2A, X2B |
| Mountain View | 6 | ICE1, 5XX, 4XX, 1XX, ICE3, O |
| Oakland Coliseum/Airport | 6 | S1, O, G, B, OAK SHTL, S2 |
| Oceanside | 6 | RE 15, IC11, S1, S3, RE 51, S4 |
| Oxnard | 6 | S1, RE 11, IC13, S51, S10, IC12 |
| Palm Springs Central | 6 | IC13, RE 14, DL1, DL2, RE 51, DL3 |
| Palo Alto | 6 | ICE1, 5XX, 4XX, 1XX, ICE3, IC12 |
| Redwood City | 6 | ICE1, 5XX, 4XX, 1XX, ICE3, IC12 |
| Salt Lake Central | 6 | ICE2, SLC, ICE5, BL, RE 41, S1 |
| Stockton | 6 | S2, RE 23, IC22, RE 31, S1, ICE6 |
| Van Nuys Transit Center | 6 | J, G, S1, RE 11, IC13, IC12 |
| Washington/Long Beach | 6 | A, K, L1, L2, X2A, X2B |
| 12th & Imperial Transit Center | 5 | 1, 2, 3, 4, 5 |
| Aviation/Imperial | 5 | C, L1, L2, X1B, X1A |
| Buena Park | 5 | E2, S2, S3, S4, H |
| Downtown Inglewood | 5 | C, T1, L1, L2, X1C |
| El Monte | 5 | N, S1, RE 11, RE 14, S6 |
| Fresno | 5 | ICE3, RE 31, S1, RE 24, ICE6 |
| Glen Park | 5 | R, G, B, Y, J |
| LAX International Terminal | 5 | LAX SHTL 1, X1B, X1A, LAX SHTL 3, LAX SHTL 2 |
| Millbrae | 5 | 5XX, 4XX, 1XX, R, IC12 |
| Ontario | 5 | RE 14, S6, S7, X1B, X1C |
| San Fernando | 5 | S2, G, RE 17, RE 18, P |
| San Leandro | 5 | S1, O, G, B, S2 |
| Santa Clara | 5 | 4XX, 1XX, G, B, O |
| South San Jose Hills | 5 | S6, S7, X1B, X1A, X1C |
| Van Ness | 5 | N, L, J, M, K |
| West Oakland | 5 | R, G, B, Y, BART |
| 12th St/Oakland City Center | 4 | R, O, Y, BART |
| 16th Street Mission | 4 | R, G, B, Y |
| 24th Street Mission | 4 | R, G, B, Y |
| Alondra | 4 | E2, X1B, X1A, X1C |
| Artesia Transit Center | 4 | M, X1B, X1A, X1C |
| Central Pointe | 4 | BL, GL, RL, FS |
| Church/Church & Market | 4 | L, J, M, K |
| City College | 4 | B, N, 2, K |
| Civic Center | 4 | B, D, 2, G |
| Claremont | 4 | A, S1, RE 11, X1A |
| Colton | 4 | S3, S2, S6, S7 |
| Corona | 4 | S3, RE 12, S4, X1B |
| County Center/Little Italy | 4 | 1, 3, 4, 5 |
| Courthouse | 4 | 2, BL, GL, RL |
| Daly City | 4 | R, G, B, Y |
| Depot Park | 4 | S2, S9, X2A, X2B |
| Downey Road | 4 | S7, S9, X2A, X2B |
| Fairlynn | 4 | S3, S4, X2A, X2B |
| Fashion Place West | 4 | SLC, BL, RL, S1 |
| Fullerton | 4 | S3, RE 12, S4, S9 |
| Gaslamp Quarter | 4 | 1, 3, 4, 5 |
| Glendale Station | 4 | S2, M, S1, S10 |
| Harbor College | 4 | L1, L2, M, O |
| Hillsdale | 4 | 5, 5XX, 4XX, 1XX |
| La Mirada | 4 | S9, X1B, X1A, X1C |
| Old Town San Diego | 4 | S2, 1, S1, 3 |
| Santa Clarita | 4 | S2, RE 17, S51, RE 18 |
| Santa Monica/Fairfax | 4 | N, X1C, X2A, X2B |
| Santa Rosa Downtown | 4 | S3, IC23, RE 25, S5 |
| Seaport Village | 4 | 1, 3, 4, 5 |
| Slauson Junction | 4 | A, K, L1, L2 |
| Tracy | 4 | S2, RE 23, IC22, RE 24 |
| Ventura | 4 | J, S1, S10, S52 |
| Vernon/Long Beach | 4 | A, K, L1, L2 |
| Wilshire/Fairfax | 4 | D, X1C, X2A, X2B |
| 19th St/Oakland | 3 | R, O, Y |
| 22nd Street | 3 | 5XX, 4XX, 1XX |
| 600 South | 3 | BL, GL, RL |
| 7th/Alameda | 3 | K, L1, L2 |
| 900 South | 3 | BL, GL, RL |
| Aviation/Century | 3 | C, L1, L2 |
| Bakersfield | 3 | RE 18, IC14, ICE6 |
| Ballpark | 3 | BL, GL, RL |
| Bay Fair | 3 | O, G, B |
| Boulevard Gardens | 3 | RE 17, S9, H |
| Broadway/Colorado | 3 | S2, S1, S10 |
| Bunker Hill | 3 | A, E1, E2 |
| Burbank Airport North | 3 | B, S2, M |
| California State Polytechnic University, Pomona | 3 | X1B, X1A, X1C |
| Camarillo | 3 | S1, RE 11, S10 |
| Castro | 3 | L, M, K |
| Commerce | 3 | S2, S3, S4 |
| Creekside Park | 3 | X1B, X1A, X1C |
| Culver City | 3 | E1, E2, N |
| Disneyland | 3 | S2, RE 17, RE16 |
| Downtown Long Beach | 3 | A, O, X1A |
| East Fremont | 3 | S1, O, G |
| East Whittier | 3 | X1B, X1A, X1C |
| Eureka | 3 | IC23, RE 26, RE 25 |
| Expo/Bundy | 3 | E1, E2, J |
| Expo/Crenshaw | 3 | C, E1, E2 |
| Expo/La Brea | 3 | E1, E2, X1C |
| Expo/Vermont | 3 | E1, E2, M |
| Fairview Heights | 3 | C, L1, L2 |
| Forest Hill | 3 | L, M, K |
| Fruitvale | 3 | O, G, B |
| Hawthorne | 3 | X1B, X1A, X1C |
| Hayward BART | 3 | O, G, S |
| Hayward Park | 3 | 4XX, 1XX, S |
| Historic Broadway | 3 | A, E1, E2 |
| Huntington Beach | 3 | S1, O, H |
| La Fresa | 3 | X1B, X1A, X1C |
| Lake Merritt | 3 | O, G, B |
| Las Vegas Station | 3 | ICE2, ICE5, S1 |
| Lawndale | 3 | X1B, X1A, X1C |
| Little Tokyo | 3 | A, E1, E2 |
| MacArthur | 3 | R, O, Y |
| Madera | 3 | RE 31, S1, RE 24 |
| Manchester Aviation | 3 | C, L1, L2 |
| Melrose/Fairfax | 3 | X1C, X2A, X2B |
| Memorial Park | 3 | A, F, P |
| Merced | 3 | RE 31, S1, RE 24 |
| Modesto | 3 | RE 31, S1, RE 24 |
| Montclair | 3 | S1, X1B, X1C |
| Mt. San Antonio College | 3 | X1B, X1A, X1C |
| Murray Central Station | 3 | BL, RL, S1 |
| North Hollywood | 3 | B, F, S10 |
| Novato Hamilton | 3 | S3, RE 25, S5 |
| Palmdale | 3 | S51, RE 18, IC14 |
| Park City | 3 | ICE2, PC, RE 41 |
| PCH/Long Beach | 3 | A, L1, L2 |
| Pico/Flower | 3 | A, E1, E2 |
| Pioneer | 3 | K, X1A, X1C |
| Pomona | 3 | X1B, X1A, X1C |
| Redondo Beach Transit Center | 3 | L1, L2, O |
| Riverside | 3 | S3, RE 12, X1C |
| Rowland Heights | 3 | X1B, X1A, X1C |
| San Bruno | 3 | 1XX, R, Y |
| San Gabriel | 3 | N, S1, S6 |
| San Mateo | 3 | 5XX, 4XX, 1XX |
| San Rafael Downtown | 3 | S3, RE 25, S5 |
| Santa Barbara | 3 | IC13, S10, IC12 |
| Slauson/Vermont | 3 | L1, L2, M |
| South Pomona | 3 | RE 14, S6, S7 |
| South San Francisco | 3 | 5XX, 4XX, 1XX |
| Stonewood | 3 | S2, S3, S4 |
| Sunnyvale | 3 | 5XX, 4XX, 1XX |
| Temecula | 3 | S4, S2, RE 51 |
| The Grove | 3 | X1C, X2A, X2B |
| UCSD Transfer | 3 | RE 15, 1, S1 |
| Van Nuys | 3 | J, G, F |
| Venice/Lincoln | 3 | N, X1B, X1A |
| Vineyard | 3 | C, X2A, X2B |
| Vista Road | 3 | X1B, X1A, X1C |
| West Pomona | 3 | X1B, X1A, X1C |
| West Portal | 3 | L, M, K |
| Wilshire/Vermont | 3 | B, D, M |

## Where the fast trains stop

**ICE stations (14):** Arts District-La Grande, Bakersfield, Fresno, Las Vegas Station, Mountain View, Palo Alto, Park City, Redwood City, Sacramento, Salt Lake Central, San Bernardino, San Diego, San Jose Diridon, Stockton

**InterCity stations (40):** Atascadero, Bakersfield, Burbank Station, Eureka, Fortuna, Gilroy, Gonzales, Grover Beach, King City, Lompoc, Millbrae, Norwalk Transit Center, Oakland Central, Oceanside, Oxnard, Palm Springs Central, Palmdale, Palo Alto, Paso Robles, Redwood City, Richmond, Sacramento, Salinas, San Bernardino, San Diego, San Francisco 4th & King, San Jose Diridon, San Luis Obispo, Santa Ana, Santa Barbara, Santa Maria, Santa Rosa Downtown, Soledad, Stockton, Templeton, Tracy, Transbay Transit Center, Ukiah, Union Station, Van Nuys Transit Center

**Crossrail stations (109):** 105/Hawthorne, Adams-Normandie, Alessandro, Alondra, Alta Loma, Anaheim Canyon, Arlington Heights, Artesia, Artesia Transit Center, Artesia/Western, Aviation/Imperial, Baldwin Hills, Bixby Knolls, Brea, California State Polytechnic University, Pomona, Carlton, Carson, Cerritos, Claremont, Corona, Creekside, Creekside Park, Cypress Circle, De Anza Park, Del Amo, Depot Park, Downey Road, Downtown Inglewood, Downtown Long Beach, Downtown Riverside, Downtown Station San Bernardino, East La Miranda, East Side, East Whittier, Eastvale, El Rancho, Etiwanda, Expo/La Brea, Fairlynn, Friendly Hills, Gateway TC, Grapeland, Gridley Park, Hamilton, Hawthorne, Inglewood, Jurupa Hills, Jurupa Valley, LAX International Terminal, La Brea/Century, La Fresa, La Habra, La Mirada, Ladera Heights, Lakewood, Lakewood Blvd, Lawndale, Long Beach Airport, Lower Ontario, Melrose/Fairfax, Mid-City, Montclair, Montebello, Mountain Plaza, Mt. San Antonio College, Norco, North Rialto, Northwest Lakewood, Olive, Ontario, Ozone Park, Palm Park, Pedley, Pico Rivera, Pioneer, Pomona, Ramona Park, Rancho Fontana, Riverside, Rowland Heights, Rubidoux, Ruth R. Coruthers Park, San Bernardino, Santa Ana, Santa Monica Triangle Square, Santa Monica/Fairfax, Simons, South San Jose Hills, South Wrigley, South-Central, Spyglass Park, Sunny Slope, The Citadel, The Grove, USC North Side, Upper Westside, Valla, Venice/Lincoln, Vineyard, Vista Road, Washington/Long Beach, West Pomona, West Westchester, Whittier, Wildwood Park, Wilshire Vista, Wilshire/Fairfax, Wilson & Valencia, Yorba Linda

## Every station

With the lines that call there.

- 105/605: C
- 105/Avalon: C
- 105/Crenshaw: C
- 105/Harbor Fwy: C
- 105/Hawthorne: C, X1C
- 105/Lakewood: C
- 105/Long Beach: C
- 12th & Imperial Transit Center: 1, 2, 3, 4, 5
- 12th St/Oakland City Center: R, O, Y, BART
- 14th Avenue: M, K
- 14th/Wilshire: D
- 15th Avenue: N
- 16th Street: J
- 16th Street Mission: R, G, B, Y
- 17th/SMC: E1, E2
- 1940 W North Temple: GL
- 19th Avenue: L
- 19th St/Oakland: R, O, Y
- 1st St: A
- 20th Street: J, T
- 21st Street: J
- 22nd Avenue: L
- 22nd Street: 5XX, 4XX, 1XX
- 23rd Street: T
- 24th Street: 1
- 24th Street Mission: R, G, B, Y
- 25th Avenue: N
- 25th/Commercial: 2, 4
- 26th/Bergamot: E1, E2
- 2700 West Sugar Factory Road: RL
- 2nd & King: N, King SHTL
- 300 East: FS
- 30th Avenue: L
- 30th Street & Dolores: J
- 31st Avenue: N
- 32nd/Commercial: 2, 4
- 3rd Street & Marin Street: T
- 42nd Avenue: L
- 43rd Avenue: N
- 47th Street: 2
- 4800 W Old Bingham Hwy: RL
- 4th/Wilshire: D
- 500 East: FS
- 5th Avenue: 2
- 5th St: A
- 600 South: BL, GL, RL
- 6th/River: B, D
- 700 East: FS
- 70th Street: 3
- 7th & Metro: A, B, D, E1, E2, K
- 7th/Alameda: K, L1, L2
- 8th Street: 1
- 900 East: RL
- 900 South: BL, GL, RL
- 96th/Airport: LAX SHTL 1
- Acton: S51
- Adams-Normandie: X2A, X2B
- Adams/Crenshaw: C
- Agoura Hills: S10
- Aguanga: RE 51
- Ahlambra: S1, S6
- Airport Parking: OAK SHTL
- Alameda: L1, L2
- Alameda/Pass: F
- Alder: O
- Alessandro: X1A
- Allen: A
- Alondra: E2, X1B, X1A, X1C
- Alta: SLC
- Alta Loma: X1A
- Altawood: SLC
- Alum Rock: O
- Alvarado/Beverly: M
- Amaya Drive: 2, 3
- America Plaza: 2
- American Canyon: S4
- American Fork: S1
- Americana: F, M
- Anaheim: S9
- Anaheim Canyon: X2A, X2B
- Anaheim St.: A
- Anderson: S2
- Angel Stadium: S2, S9
- Antelope Hills: S2
- Antioch: Y
- Anza: RE 51
- Aptos: K
- APU/Citrus College: A
- Arcadia: A
- Arcata: RE 26
- Arena: BL, GL
- Arleta: G, T
- Arlington Heights: X2A, X2B
- Arnele Avenue: 2
- Arroyo: A
- Artesia: X1B
- Artesia Transit Center: M, X1B, X1A, X1C
- Artesia/Aviation: L1, L2
- Artesia/Western: X1B
- Arts District-La Grande: B, D, ICE1, ICE2, ICE3, ICE4, ICE5, ICE6
- Ashby: R, O
- Atascadero: IC12
- Athens: C, M
- Atlantic: E1, E2
- Atwater: S1
- Atwater Village: M
- Avalon Plaza: 4
- Aviation/Century: C, L1, L2
- Aviation/Imperial: C, L1, L2, X1B, X1A
- Avila Beach: HR1
- Avila Village: HR1
- Azela Park: 4
- Azusa: A
- Bakersfield: RE 18, IC14, ICE6
- Balboa: F
- Balboa Avenue Transit Center: 1
- Balboa Park: R, G, B, Y, J, M, K
- Balboa Stadium: 5
- Balboa/Convoy: 4
- Baldwin Hills: X1C
- Baldwin Park: S1, RE 11
- Ballpark: BL, GL, RL
- Bandini Park: M
- Banksy: PC
- Banning: RE 14
- Barrio Logan: 1, 3
- Bascom: G
- Bassett: S6
- Bay Fair: O, G, B
- Bayfront Park: S5
- Baypointe: O, B
- Bayridge: 4
- Bayshore: 1XX
- Bayshore/NASA: O
- Beaumont: RE 14
- Bellflower: K
- Belmont: 1XX
- Belmont Beach: O
- Berkeley: S3, S4
- Bermuda Dunes: DL2
- Berryessa: O
- Berryessa/North San José: O, G
- Beverly Grove: N
- Beverly/La Brea: C
- Beverly/Vermont: B
- Beyer Boulevard: 1
- Big Bear City: S8
- Big Bear Lake: S8
- Big Lagoon: RE 26
- Biggs: S2
- Bingham Junction: RL
- Bixby Knolls: X1C
- Black Point: S5
- Bloomington: S6, S7
- Blossom Hill: S1, B
- Bonaventura: G, B
- Borregas: O
- Bostonia: 3
- Boulder Bay: S8
- Boulder Junction: S1
- Boulevard Gardens: RE 17, S9, H
- Box Springs: S2
- Branham: B
- Brannan: N
- Brea: X2A, X2B
- Bristlecone Trail: S8
- Broad & Orizaba: M
- Broad & Plymouth: M
- Broadway: 1XX
- Broadway/Colorado: S2, S1, S10
- Buena Creek Road: S3
- Buena Park: E2, S2, S3, S4, H
- Bundy/Wilshire: D
- Bunker Hill: A, E1, E2
- Burbank Airport North: B, S2, M
- Burbank Airport South: B, S1
- Burbank Station: S2, F, M, RE 17, S1, RE 11, IC13, RE 18, IC12
- Burlingame: 1XX
- Burr Park: DL2
- Cabrillo Village: S51
- Cahuilla Hills: RE 51
- Cal State: N
- Cal State San Marcos: S3
- Calabasas: S10
- California Avenue: 4XX, 1XX
- California State Polytechnic University, Pomona: X1B, X1A, X1C
- Calimesa: RE 14
- Calistoga: S4
- Camarillo: S1, RE 11, S10
- Camino: S1, S10
- Camp Pendleton North: S4
- Canyon: S3, S4
- Canyon Country: S51, RE 18
- Canyon Rim: RE 41
- Canyon Sands: DL1
- Capistrano Beach: RE 15
- Capitol: S1, B
- Capitola: S1
- Cardiff by the Sea: S1
- Carl & Cole: N
- Carlsbad Farr: S1
- Carlsbad Poinsettia: S1
- Carlsbad Village: S1
- Carlton: X2A, X2B
- Carmel Mountain Ranch: S2
- Carpinteria: S10
- Carroll: T
- Carson: X1A, X1C
- Casa de Oro: 5
- Casitas Springs: S52
- Castro: L, M, K
- Castro Valley: B, S
- Cathedral City: DL1
- Central Pointe: BL, GL, RL, FS
- Century City: D
- Century Plaza: T1
- Century/Inglewood: LAX SHTL 1
- Century/Vermont: M
- Ceres: S1
- Cerritos: X1A, X1C
- Champion: O, G
- Chapman: K
- Charles White Park: P
- Charter Oak: S1
- Chatsworth: F, S1
- Chatsworth Blvd: 4
- Chesterfield Square: L1, L2
- Chevy Chase/Brand: M
- Chico: S2, RE 32
- Children's Discovery Museum: B
- Chinatown: A
- Chinatown - Rose Pak: T
- Chowchilla: S1
- Church & 18th Street: J
- Church & 24th Street: J
- Church & 26th Street: J
- Church & Day: J
- Church/Church & Market: L, J, M, K
- Circle Area: L1, L2
- Cisco Way: O
- City College: B, N, 2, K
- City Creek: BL, GL
- Civic Center: B, D, 2, G
- Civic Center Vista: S3
- Civic Center/UN Plaza: R, G, B, Y, N, L, J, M, K
- Clairemont: 4
- Clairemont Drive: 1
- Claremont: A, S1, RE 11, X1A
- Clawiter Rd: S
- Clifton: L1, L2
- Cloverdale: RE 25
- Clyde Woodworth Elementary School: T1
- Coachella: DL1, DL2
- Coachella Festival Site: DL1
- Coast Highway: S3
- Coleman University: 4
- College Boulevard: S3
- College of the Canyons - Valencia Campus: S51
- College of the Desert: RE 51
- College Park: 1XX
- Collier & Bill Cleator Park: 4
- Colma: R, Y
- Colorado/Eagle Rock: F
- Colorado/Figueroa: F
- Colorado/Verdugo: F
- Colton: S3, S2, S6, S7
- Commerce: S2, S3, S4
- Component: G, B
- Compton: A
- Concord: Y
- Convention Center: 1, 3, 4, 5, G, B
- Cooks Canyon: P
- Corona: S3, RE 12, S4, X1B
- Corona Del Mar: S2, S1
- Corona Spectrum: S4
- Coronado City Beach: 3
- Coronita: S3, S4
- Cotati: S3
- Cottle: B
- Cottonwood: S2
- Cottonwood Heights: SLC
- County Center/Little Italy: 1, 3, 4, 5
- Courthouse: 2, BL, GL, RL
- Covina: S1
- Coyote Creek: S9
- Coyote Run: DL2
- Creekside: X1B
- Creekside Park: X1B, X1A, X1C
- Crescent City: RE 26
- Crescent View: BL
- Crockett: S4
- Cropley: O
- Crossman: O
- Crouch Street: S3
- Crown Point: 4
- CSULB: L2
- CSULB Coastline: RE 17, S9
- Cudahy: K
- Culver Center: N
- Culver City: E1, E2, N
- Curtner: B
- Cuyamaca Business Park: 2
- Cypress Circle: X1B
- Cypress Park: A
- Daly City: R, G, B, Y
- Dana Point Post Office: S1
- Davis: RE 22
- Daybreak Parkway: RL
- De Anza Park: X1B, X1C
- De Soto: F
- Decker Lake: GL
- Deer Valley Resort: PC
- Del Amo: A, X1C
- Del Mar: A
- Del Monte Junction: S1
- Del Paso: S2
- Depot Park: S2, S9, X2A, X2B
- Desert Gateway: DL2
- Desert Gateway Transfer: RE 51
- Desert Highland Park: DL1, DL2
- Desert Hot Springs: DL3
- Desert Oasis: S1
- Disneyland: S2, RE 17, RE16
- Dixon: RE 22
- Dodger Stadium: N
- Douglas: L1, L2
- Downey Road: S7, S9, X2A, X2B
- Downtown Berkeley: R, O
- Downtown Campbell: G
- Downtown Inglewood: C, T1, L1, L2, X1C
- Downtown Long Beach: A, O, X1A
- Downtown Riverside: X1C
- Downtown Station San Bernardino: X1A
- Draper: S1
- Draper Town Square: BL
- Duarte: A
- Dublin/Pleasanton: B, S
- Duboce & Church: N, J
- Duboce & Noe: N
- Dunlap Acres: RE 14
- Durham: S2
- E Street: 1
- East Fremont: S1, O, G
- East LA Civic Center: E1, E2
- East La Miranda: X2A, X2B
- East Sacramento: RE 23, S1
- East San Diego: 4
- East Side: X1A
- East Simi Valley: S1
- East Ventura: S51
- East Whittier: X1B, X1A, X1C
- Eastridge: O
- Eastvale: X1B
- Echo Park: N, M
- Edgewater Blvd: S
- Egan: S21
- El Cajon: 2, 3
- El Cajon Blvd / 70th St: 5
- El Cajon Blvd / Jacob Dekema Fwy: 5
- El Cajon Downtown: 3
- El Camino Real: S3
- El Cerrito: S4
- El Cerrito Del Norte: R, O
- El Cerrito Plaza: R, O
- El Monte: N, S1, RE 11, RE 14, S6
- El Porto: O
- El Rancho: S7, X2A
- El Segundo: O
- El Segundo Blvd: L1, L2
- El Segundo/Vermont: M
- Eldridge: S5
- Elk Grove: RE 23, S1
- Ellis Ave.: H
- Embarcadero: R, G, B, Y, N, L, J, M, K
- Emeryville: S3, S4
- Empire Center: M
- Encanto/62nd Street: 2
- Encinitas: S1
- Encino: S10
- Enterprise: S1
- Escondido Transit Center: S3
- Escondido West: S2, S3
- Etiwanda: X1A
- Euclid Avenue: 2
- Eureka: IC23, RE 26, RE 25
- Evans: T
- Ewok Park: RL
- Executive Drive: 1, 4
- Expo/Bundy: E1, E2, J
- Expo/Crenshaw: C, E1, E2
- Expo/La Brea: E1, E2, X1C
- Expo/Sepulveda: E1, E2
- Expo/Vermont: E1, E2, M
- Expo/Western: E1, E2
- Fair Oaks: O
- Fairfield: RE 22
- Fairlynn: S3, S4, X2A, X2B
- Fairmont: FS
- Fairpark: GL
- Fairview Heights: C, L1, L2
- Fallbrook: S4
- Fallbrook Junction: S2
- Farmdale: E1, E2
- Fashion Place West: SLC, BL, RL, S1
- Fashion Valley: 3
- Fenton Parkway: 3
- Ferndale: RE 26
- Fields Landing: RE 26
- Fillmore: S51
- Firestone: A
- Flamingo: S1
- Fleetridge: 5
- Florence/Graham: A
- Florence/Vermont: M
- Florin: RE 23, S1
- Folsom: N
- Fontana: S1, RE 11
- Foothill/Pennsylvania: P
- Foothill/Sayre: P
- Forest Hill: L, M, K
- Fort Douglas: RL
- Fortuna: IC23, RE 25
- Foster City: S
- Fountain Valley: S9
- Fourth/Brannan: T
- Fremont: O, G
- Fresh Market: PC
- Fresno: ICE3, RE 31, S1, RE 24, ICE6
- Fresno Clinton Ave: S1
- Friedman Field: P
- Friendly Hills: X2A, X2B
- Frontage Road: DL1
- Fruitdale: G
- Fruitvale: O, G, B
- Fullerton: S3, RE 12, S4, S9
- Gad Valley: SLC
- Gallivan Plaza: BL, GL
- Galt: RE 23, S1
- Garberville & Redway: RE 25
- Garden Grove: K
- Gardena: M
- Gardendale: K
- Garfield: E1
- Garfield Heights: P
- Gaslamp Quarter: 1, 3, 4, 5
- Gateway TC: A, X1B
- Gateway Village: 4
- Gillespie Field: 2
- Gilman/Paul: T
- Gilroy: S1, IC12
- Gish: G, B
- Glen Ellen: S5
- Glen Park: R, G, B, Y, J
- Glendale Station: S2, M, S1, S10
- Glendora: A
- Glenoaks/Alameda: F, M
- Glenoaks/Central: F, M
- Glenoaks/Sonora: F, M
- Goleta: S10
- Gonzales: IC12
- Grandview/Sonora: S2, S1
- Grapeland: X1A
- Great America: O, G
- Great Mall: O
- Greater Palm Springs: DL1
- Greenwood: E2
- Gridley: S2
- Gridley Park: X1A, X1C
- Griffith Ranch: P
- Grit Mill: SLC
- Grossmont: 2, 3
- Grossmont High School: 2, 3
- Grover Beach: IC12
- H Street: 1
- Hamilton: G, X1B
- Hansem Dam: P
- Harbor Blvd: K
- Harbor City: O
- Harbor College: L1, L2, M, O
- Harbor Gateway: M
- Harborside: 1
- Hawthorne: X1B, X1A, X1C
- Hayward: S1, S2
- Hayward BART: O, G, S
- Hayward Park: 4XX, 1XX, S
- Hazard Center: 3
- Healdsburg: S3, RE 25
- Hemet: S21
- Hercules: S4
- Heritage Square: A
- Hermosa Beach: L1, L2
- Hermosa Promenade: O
- Hesperia: RE 13
- Hewitt: S1
- Highgrove: S3, S2
- Highland: S6, S8
- Highland Park: A
- Highway City: S1
- Hillgrove: S7
- Hillsborough Park: H
- Hillsdale: 5, 5XX, 4XX, 1XX
- Hillview Park: O
- Hillway: N
- Historic Broadway: A, E1, E2
- Historic Gardner: RL
- Historic Sandy: BL
- Hollydale: C, K
- Hollywood Riviera: O
- Hollywood/Highland: B, C
- Hollywood/Vine: B
- Hollywood/Western: B
- Homelands: 5
- Hopland: RE 25
- Horsethief: S4
- Hostetter: O
- Hunter Park: S2
- Huntington Beach: S1, O, H
- Huntington Dog Beach: O
- Huntington Park: K
- Hyde Park: C
- Indian Wells: DL1
- Indiana: E1, E2
- Indio: DL2
- Inglewood: T1, X1C
- Interlaken Center: S8
- Iris Avenue: 1
- Irvine: S2, S9
- Irvine Spectrum: RE 15
- Irving & 5th/6th Avenue: N
- Irwindale: A
- Jackson Drive: 2, 3
- Jackson Triangle: S
- Jackson/Euclid: GL
- Jamacha Junction: 5
- Jamacha Village: 3, 5
- Jane Augustine Patencio Cemetery: DL2
- Japantown: J
- Japantown/Ayer: G, B
- Jefferson: J
- Jefferson/La Cienega: E1, E2
- Jefferson/USC: E1, E2
- Jesmond Dene: S2
- John Wayne Airport: S2
- John Wayne Airport North: RE 17, S9
- Jordan Valley: RL
- Joshua Tree: DL3
- Judah & 19th Avenue: N
- Judah & 9th Avenue: N
- Judah & Sunset: N
- Judah Street & La Playa Street: N
- Jules: K
- Junipero Beach: O
- Junipero Serra: M
- Junipero Serra & Ocean: K
- Jurupa Hills: X1C
- Jurupa Valley: X1C
- Kaiser: S1
- Karina: G, B
- Katella Ave.: H
- Katherine Finchy Elementary School: DL2
- Kay Etow Park: O
- Kearny Mesa: S2
- Kensington: 4
- Kenwood: S5
- Kimball Junction: PC
- Kimballs Lane: BL
- King City: IC12
- Kirkwood/La Salle: T
- Kit Carson: S2
- Klamath: RE 26
- Knott's: H
- La Brea/Century: T1, X1C
- La Cañada Flintridge: P
- La Fresa: X1B, X1A, X1C
- La Habra: H, X1B, X1A, X1C, X2A, X2B
- La Jolla: 4
- La Jolla Heights: 4
- La Mesa: 2, 5
- La Mirada: S9, X1B, X1A, X1C
- La Puente: S6
- La Quinta: DL1
- La Sierra: S3
- La Verne: A
- Ladera Heights: X1C
- Lafayette: Y
- Laguna: E2
- Laguna Beach: S1
- Laguna Niguel: RE 15
- Lake: A
- Lake Elsinore: S4
- Lake Forest: RE 15
- Lake Merritt: O, G, B
- Lake Riverside: RE 51
- Lake View Terrace: P
- Lakeshore Drive: RE 51
- Lakeside: 3
- Lakeview Circle: DL2
- Lakewood: X1A
- Lakewood Blvd: K, X1B
- Lampson Ave.: H
- Lancaster: RE 18
- Larkspur: S3, S5
- Larkspur Downtown: S5
- Las Flores: DL2
- Las Palmas: DL1
- Las Vegas Festival Grounds: S1
- Las Vegas Station: ICE2, ICE5, S1
- Las Virgenes: S10
- Lathrop: S2, S1
- LATTC: A
- LATTC/Ortho Institute: E1, E2
- Laurel Canyon: G, F
- Lawndale: X1B, X1A, X1C
- Lawrence: 4XX, 1XX
- Lawrence Welk Resort: S2
- LAX Cargo: LAX SHTL 2
- LAX International Terminal: LAX SHTL 1, X1B, X1A, LAX SHTL 3, LAX SHTL 2
- LAX Parking P1 & P7: LAX SHTL 1
- LAX Terminals 1, 2, 3: LAX SHTL 1, LAX SHTL 3
- LAX Terminals 5, 6, 7: LAX SHTL 1, LAX SHTL 3
- LAX Transfer: C, L1, L2, J, LAX SHTL 1, LAX EXP, RE16
- LAX Transfer West Side: O, LAX SHTL 2
- Laytonville: RE 25
- Le Conte: T
- Lee: K
- Leggett: RE 25
- Lehi: S1
- Leisure World: S9
- Lemon Grove Depot: 2
- Leucadia: S1
- Lexington/Brand: F, M
- Liberty Station: 4
- Library: RL
- Lick Mill: O, G
- Liemert Park: C
- Linda Rosa: S4
- Linda Vista: S2
- Lisa Falls: SLC
- Little Saigon: 5
- Little Tokyo: A, E1, E2
- Live Oak: S1, S2
- Livermore: S2
- Livingston: S1
- Lockheed Martin: O
- Lodi: RE 23, S1
- Loleta: RE 26
- Lompoc: IC12
- Long Beach Airport: L1, X1A
- Los Angeles Zoo: S10
- Los Molinos: S2
- Los Robles: S1, S10
- Lower East Wilmington: O
- Lower Hermosa: 4
- Lower Ontario: X1B, X1C
- Lower West Side: O
- LV Valley: S1
- MacArthur: R, O, Y
- Maclay: G
- Madera: RE 31, S1, RE 24
- Main St: K
- Manchester Aviation: C, L1, L2
- Manchester/Sepulveda: J
- Manchester/Vermont: M
- Manhattan Beach: L1, L2
- Manhattan Beach Pier: O
- Manteca: S1, RE 24
- Manzanita: S5
- Mapleton: S2
- Maravilla: E1, E2
- Mariachi Plaza: E1, E2
- Marin Civic Center: S3, S5
- Marina: S1
- Marina del Rey: O
- Marina Peninsula: O
- Marine: L1, L2
- Marine Corps Air Station Camp Pendleton: S4
- Mariposa: L1, L2
- Market Street Fountain: T1
- Martinez: RE 22
- Massachusetts Avenue: 2
- Mawhinney Park: PC
- McKee: O
- McKinleyville: RE 26
- Meadowbrook: BL, RL
- Melita: S5
- Melrose Drive: S3
- Melrose/Fairfax: X1C, X2A, X2B
- Memorial Park: A, F, P
- Menifee: S2, S21
- Menlo Park: 4XX, 1XX
- Merced: RE 31, S1, RE 24
- Metro/Airport: G, B
- Mid-City: X1C
- Mid-City (SD): 5
- Middlefield: O
- Middletown: 1, 3
- Midvale: SLC
- Midvale Center: BL
- Midvale Fort Union: BL
- Midway City: H
- Mill Valley Alto: S5
- Millbrae: 5XX, 4XX, 1XX, R, IC12
- Millcreek: BL, RL
- Milpitas: O, G
- Mira Mesa: S2
- Mira Monte: S52
- Miracle Theater: T1
- Miramar: K
- Miranda: RE 25
- Mission Rock: T
- Mission San Diego: 3
- Mission Valley Center: 3
- Mission Viejo: RE 15
- Mission Vista: RE 51
- Mission/Atlantic: N
- Mission/Garfield: N
- MLK Jr.: C
- Modesto: RE 31, S1, RE 24
- Moffet Park: O
- Mojave: RE 18
- Monrovia: A
- Montalvo: S1, S10
- Montclair: S1, X1B, X1C
- Montebello: S7, X2A
- Montecito: S10
- Monterey: S1
- Monterey State Beach: S1
- Montgomery St: R, G, B, Y, N, L, J, M, K
- Montgomery Village: S5
- Moorpark: RE 11
- Morena/Linda Vista: 3
- Morgan Hill: S1
- Morongo Valley: DL3
- Morrison Street: 2
- Mount Ararat: S2
- Mount Vernon: M
- Mountain Plaza: X1A
- Mountain View: ICE1, 5XX, 4XX, 1XX, ICE3, O
- Mt. San Antonio College: X1B, X1A, X1C
- Muir Lane: 4
- Murray Central Station: BL, RL, S1
- Murray Central Station West: SLC
- Murray North: BL, RL
- Murrieta: S4
- Murrieta Hot Springs: S2
- Muscoy: RE 13
- Napa: S4
- Napa County Airport: S4
- Narod: S6, S7
- Naval Hospital Camp Pendleton: S1, S4
- Newbury Park: S1, S10
- Newhall: S2
- Newport Beach: S1
- Nimitz/Laning: 4, 5
- Nobel Drive: 1
- Norco: X1B
- Nordahl: S3
- Nordhoff: G, F
- North Anaheim: S9
- North Berkeley: R, O
- North Broadway: S2
- North Clairemont: 4
- North Concord/Martinez: Y
- North Hollywood: B, F, S10
- North Las Vegas: S1
- North Loma Linda: RE 14
- North Pomona: A, S1
- North Rialto: X1A
- North Temecula: S4, S2
- North Temple Bridge/Guadalupe: GL
- Northridge: S1
- Northwest Lakewood: X1C
- Norwalk: E2
- Norwalk Transit Center: C, E2, S2, RE 17, S3, RE 12, S4, RE 15, IC11, RE16
- Novato Downtown: S3
- Novato Hamilton: S3, RE 25, S5
- Novato San Marin: S3
- Oadale/Palou: T
- Oak View: H, S52
- Oakbrook: S1
- Oakland Central: S1, S3, RE 21, S2, S4, RE 22, BART, IC21, RE 23, IC23, RE 25
- Oakland Coliseum/Airport: S1, O, G, B, OAK SHTL, S2
- Oakland International Airport: OAK SHTL
- Oakmont: S5
- Ocean Avenue: M
- Ocean View: H
- Ocean View Boulevard: P
- Ocean View Park: O
- Oceanside: RE 15, IC11, S1, S3, RE 51, S4
- Ohlone/Chynoweth: B
- Ojai: S52
- Old Greek Town: BL
- Old Ironsides: O, G
- Old Mission Cemetery: HR1
- Old Town San Diego: S2, 1, S1, 3
- Old Town Torrance: L1, L2
- Olive: X2A, X2B
- Olive/Buena Vista: F
- Olive/Victory: F
- Olivehurst: S2
- Ontario: RE 14, S6, S7, X1B, X1C
- Ontario Int. Airport: S6, S7
- Orchard: G, B
- Orick: RE 26
- Orinda: Y
- Oxnard: S1, RE 11, IC13, S51, S10, IC12
- Ozone Park: X1B, X1A
- Pacific Ave: A
- Pacific Beach: 4
- Pacific Fleet: 1
- Pacoima: G
- Palisades Beach: O
- Palisades Park: 4
- Palm Avenue: 1
- Palm Canyon/Challe Palo Fierro: DL1
- Palm Desert: DL1
- Palm Desert South: RE 51
- Palm Park: X2A
- Palm Springs Central: IC13, RE 14, DL1, DL2, RE 51, DL3
- Palm Springs Int. Airport: DL2
- Palm Wells: DL3
- Palmdale: S51, RE 18, IC14
- Palms: E1, E2
- Palo Alto: ICE1, 5XX, 4XX, 1XX, ICE3, IC12
- Palo Woods: M
- Palomar College: S3
- Palomar Street: 1
- Panorama City: G
- Paradise: S1
- Paramount: K
- Park & Market: 2, 5
- Park City: ICE2, PC, RE 41
- Park City Mountain Cabriolet Ski Lift: PC
- Park City Resort: PC
- Paseo de San Antonio: G, B
- Paso Robles: IC12
- Patricks Point: RE 26
- Patriot Park: DL2
- Payday Drive: PC
- PCH/Alametos: L1, L2
- PCH/Avalon: L1, L2
- PCH/Long Beach: A, L1, L2
- PCH/Santa Fe: L1, L2
- Peck: E1
- Pedley: X1C
- Penitencia Creek: O
- Perris: S2, S21
- Pershing Square: B, D
- Petaluma Downtown: S3, RE 25
- Petaluma North: S3
- Pico Rivera: S9, X2B
- Pico-Union: M
- Pico/Aliso: E1, E2
- Pico/Flower: A, E1, E2
- Pico/La Cienega: N
- Pierce College: F
- Pinyon Pines: RE 51
- Pioneer: K, X1A, X1C
- Piru: S51
- Pittsburg Center: Y
- Pittsburg/Bay Point: Y
- Placentia: S3, S4
- Placerita: S51
- Planetarium: BL
- Playa del Rey: O
- Pleasant Hill/Contra Costa Center: Y
- Pleasanton: S2, RE 24
- Plumas Lake: S2
- Point Loma Nayarene University: 5
- Polk: P
- Pomona: X1B, X1A, X1C
- Port of Benicia: RE 22
- Powell St: R, G, B, Y, N, L, J, M, K
- Power: GL
- Prairie/Century: T1, LAX SHTL 1
- Proberta: S2
- Puente Junction: S7
- Race: G
- Racquet Club/Palm Canyon: DL1
- Rainbow: S2
- Ramon Rd.: DL2
- Ramona: N, S3
- Ramona Park: E2, X1B
- Rancho: S1
- Rancho Bernardo: S2
- Rancho Cucamonga: S1
- Rancho Del Oro: S3
- Rancho Fontana: X1A
- Rancho Mirage: DL1
- Rancho Mission Road: 4
- Rancho San Diego: 5
- Rancho Valhalla: 5
- Randolph & Arch: M
- Reamwood: O
- Red Bluff: S2, RE 32
- Red Mountain: S2
- Redding: S2, RE 32
- Redlands: RE 14
- Redondo Beach: O
- Redondo Beach Transit Center: L1, L2, O
- Redwood City: ICE1, 5XX, 4XX, 1XX, ICE3, IC12
- Redwood Junction: GL
- Redwood Valley: RE 25
- Reseda: F
- Rheem: S4
- Rialto: S1
- Richmond: R, O, S3, S4, RE 22, IC21, RE 25
- Richvale: S2
- Rio Del Mar: S1
- Rio Dell: RE 25
- Rio Vista: 3
- Ripon: S1
- River Oaks: G, B
- River Trail: GL
- Riverside: S3, RE 12, X1C
- Riverside/Cahuenga: F
- Riverview Farms: 3
- Rockridge: Y
- Rodeo: D
- Rohnert Park: S3
- Romoland: S2
- Roosevelt Park: O, G
- Rosa Parks: A, C
- Rosamond: RE 18
- Roscoe: F
- Rose Bowl: P
- Rose Hills: S7
- Rosemead: N
- Rosewood Park: K
- Rotary Garden: HR1
- Rowland Heights: X1B, X1A, X1C
- Rubidoux: X1C
- Running Springs: S8
- Ruth R. Coruthers Park: K, X1B
- Rutherford: S4
- S.F. State: M
- Sabre Springs: S2
- Sacramento: RE 22, IC21, RE 23, IC22, RE 31, S1, ICE6, S2, RE 32
- Saint James: G, B
- Salida: S1
- Salinas: S1, IC12
- Salt Lake Central: ICE2, SLC, ICE5, BL, RE 41, S1
- Salt Lake City International Airport: GL
- Salt Lake/Florence: K
- Salvador: S4
- San Antonio: 4XX, 1XX
- San Bernardino: S1, RE 11, S3, RE 12, S2, IC13, RE 14, S6, S7, S8, RE 13, ICE2, ICE5, X1A
- San Bernardino Int. Airport: S6, S8
- San Bruno: 1XX, R, Y
- San Carlos: 1XX
- San Clemente: RE 15, S1
- San Clemente Pier: S1
- San Diego: S2, RE 15, IC11, 1, S1, 2, 3, 4, RE 51, 5, ICE1
- San Diego Int. Airport: 4, 5
- San Diego Zoo: 5
- San Dimas: A
- San Fernando: S2, G, RE 17, RE 18, P
- San Francisco 4th & King: 5XX, 4XX, 1XX, N, T, King SHTL, IC12
- San Francisco International Airport (SFO): R, Y
- San Gabriel: N, S1, S6
- San Jacinto: S21
- San Jose & Farallones: M
- San Jose & Randall: J
- San Jose Diridon: ICE1, 5XX, 4XX, 1XX, S1, ICE3, ICE4, G, O, RE 21, IC22, RE 24, IC12
- San Juan Capistrano: RE 15
- San Leandro: S1, O, G, B, S2
- San Luis Obispo: IC12, HR1
- San Luis Obispo Lower: HR1
- San Luis Rey: RE 51
- San Marcos Civic Center: S3
- San Martin: S1
- San Mateo: 5XX, 4XX, 1XX
- San Onofre State Beach: S1
- San Pablo Bay: S4
- San Pedro: A, M
- San Rafael Avenue: F
- San Rafael Downtown: S3, RE 25, S5
- San Ysidro Transit Center: 1
- Sand City: S1
- Sandy Civic Center: BL
- Sandy Expo: BL
- Santa Ana: K, S2, RE 17, RE 15, IC11, RE16, S9, X2A, X2B
- Santa Anita: E1
- Santa Barbara: IC13, S10, IC12
- Santa Clara: 4XX, 1XX, G, B, O
- Santa Clarita: S2, RE 17, S51, RE 18
- Santa Cruz Boardwalk: S1
- Santa Fe Springs: S9
- Santa Maria: IC12
- Santa Monica: E1, E2
- Santa Monica Airport: J
- Santa Monica Pier: O
- Santa Monica Triangle Square: X1B, X1A
- Santa Monica/Fairfax: N, X1C, X2A, X2B
- Santa Monica/La Brea: C, N
- Santa Monica/La Cienega: N
- Santa Monica/San Vincent: N
- Santa Monica/Vine: N
- Santa Monica/Western: N
- Santa Monica/Westwood: J
- Santa Paula: S51
- Santa Rosa: J
- Santa Rosa Downtown: S3, IC23, RE 25, S5
- Santa Rosa North: S3
- Santa Teresa: B
- Santa Ynez: J
- Santee Town Center Station: 2
- Sausalito: S5
- Schellville: S5
- Schweitzer Park: H
- SDSU Transit Center: 3
- Seabridge: H
- Seal Beach: O
- Seaport Village: 1, 3, 4, 5
- SeaWorld: 4
- Sedco Hills: S4
- Sepulveda/Western: L1, L2
- SF Zoo: L
- Shadow Hills: P
- Shadow Ridge: DL2
- Sherman: G
- Sherman Oaks: S10
- Sherman Village: S10
- Sherman Way: F
- Sierra Madre: A
- Silver Lake: N
- Silver Lake Heights: M
- Simi Valley: S1, RE 11
- Simons: S9, X2B
- Six Flags: S51
- Slauson Junction: A, K, L1, L2
- Slauson/Avalon: L1, L2
- Slauson/Harbor Fwy: L1, L2
- Slauson/Vermont: L1, L2, M
- Sloat & St. Francis: M, K
- Smith-Murphy Park: H
- Snapdragon Stadium: 3
- Snell: B
- Snow Summit: S8
- Snow Valley Mountain Resort: S8
- Snowbird: SLC
- Snyderville: PC
- SoFi Stadium: LAX SHTL 1
- Solamere Drive: PC
- Solana Beach: S1
- Soledad: IC12
- Sonoma: S5
- Sonoma County Airport: S3
- Sorrento Valley: S1
- Soto: E1, E2
- South Coast Metro: S9
- South Fontana: S6, S7
- South Fremont: N
- South Hayward: O, G
- South Jordan: S1
- South Jordan Parkway: RL
- South Laguna: S1
- South Park: K
- South Pasadena: A
- South Pomona: RE 14, S6, S7
- South Salt Lake City: FS
- South San Francisco: 5XX, 4XX, 1XX
- South San Francisco BART: R, Y
- South San Jose Hills: S6, S7, X1B, X1A, X1C
- South Wrigley: X1A
- South-Central: X2A, X2B
- Southgate: S
- Southwest Museum: A
- Spadra: S6, S7
- Sports Arena San Diego Complex: 4
- Spreckels Park: 3
- Spring Street: 2, 5
- Spring Valley: 5
- Spyglass Park: X1B, X1A
- St. Helena: S4
- Stadium: RL
- Stanford: 1XX
- Stanton: K
- Stanyan: N
- Stockton: S2, RE 23, IC22, RE 31, S1, ICE6
- Stockton (SD): 4
- Stonebridge Circle: PC
- Stonestown: M
- Stonewood: S2, S3, S4
- Studio City: B
- Sugarmont: FS
- Sun City: S2
- Sunland: P
- Sunny Slope: X2A, X2B
- Sunnydale: T
- Sunnyvale: 5XX, 4XX, 1XX
- Sunrise Vista Chino: DL2
- Sunset Beach: O
- Sunset Junction: N
- Sylmar: P
- Tahquitz River Estates: DL1
- Tamien: S1, B
- Tampa: F
- Tanners Campground: SLC
- Taraval & 46th Avenue: L
- Taraval & Sunset: L
- Tarzana: S10
- Tasman: G, B
- Taxi Staging Lot: LAX SHTL 1
- Tecolote Road: 1
- Tehachapi: RE 18
- Temecula: S4, S2, RE 51
- Temecula Creek North: RE 51
- Temecula Creek Village: RE 51
- Temescal Valley: S4
- Temple Square: BL, GL
- Templeton: IC12
- The Citadel: E2, X2A
- The Egyptian: 5
- The Grove: X1C, X2A, X2B
- The Muirlands: 4
- The Village at Century: T1
- Thorn: RE 13
- Thousand Oaks: S10
- Tidelands Park: 3
- Torrance Towne Center: O
- Torrey Pines State Beach: S1
- Town Lift Plaza: PC
- Tracy: S2, RE 23, IC22, RE 24
- Transbay Transit Center: S1, S3, RE 21, King SHTL, S2, S4, RE 22, IC21, RE 23, IC23, RE 25
- Trinidad: RE 26
- Trolley: RL
- Trowbridge: S2
- Tujunga: P
- Turlock: S1, RE 24
- Twentynine Palms: DL3
- UC Irvine: S2
- UC San Diego Central Campus: 1
- UC San Diego Health East: 3
- UC San Diego Health La Jolla: 1, 4
- UCLA: J
- UCLA Medical Center: M
- UCR: S2
- UCSD Transfer: RE 15, 1, S1
- UCSF Medical Center: T
- UCSF Parnassus: N
- UCSF/Chase Center: T
- Uiloa & Forest Side: L
- Ukiah: IC23, RE 25
- Union City: O, G
- Union Grantville: 3
- Union Square/Market St: T
- Union Station: A, B, D, E1, E2, S2, L1, L2, N, RE 17, S1, RE 11, S3, RE 12, S4, IC13, RE 14, S6, S7, LAX EXP, RE 15, IC11, S9, RE 18, IC14, S10, IC12
- University City: 4
- University Heights: 5
- University Medical Center: RL
- University of California, Riverside - Palm Desert Campus: DL2
- University of Phoenix - Kearny Mesa Campus: 4
- University South Campus: RL
- Unsworth: E2
- Upland: S1
- Upper Montebello: E1
- Upper Westside: X1A
- USC Medical: N
- USC Medical Upper: S1, S6
- USC North Side: X2A, X2B
- USC/Expo Park: E1, E2
- Utah Olympic Park: PC
- UTC Transit Center: 1, 4
- VA Hospital: D
- VA Medical Center: 1
- Vacaville: RE 22
- Vacaville Junction: RE 22
- Val Verde: S2
- Valla: X2B
- Vallejo: S4
- Valley College: F
- Valley Oak: RE 23, S1
- Valley View/Cypress College: K
- Van Ness: N, L, J, M, K
- Van Nuys: J, G, F
- Van Nuys Airport: S1
- Van Nuys Transit Center: J, G, S1, RE 11, IC13, IC12
- Vanowen: G
- Venice Beach: N, O
- Venice/Abbot Kinny: N
- Venice/Centinela: N, J
- Venice/La Cienega: N
- Venice/Lincoln: N, X1B, X1A
- Venice/Sepulveda: N
- Ventura: J, S1, S10, S52
- Verdemont: RE 13
- Vermont/Sunset: B
- Vernon/Long Beach: A, K, L1, L2
- Via Portofino: DL1
- Vicente: L
- Victoria Beach: S1
- Victorville: RE 13
- Victory Outreach: T1
- Vienna: O
- Vina: S2
- Vineland: B
- Vineyard: C, X2A, X2B
- Virginia: B
- Vista Road: X1B, X1A, X1C
- Vista Transit Center: S3
- W 25th Street: M
- Wadstrom: S52
- Waldo: S5
- Waldorf Gondola: PC
- Walnut: S6, S7
- Walnut Creek: Y
- Walteria: O
- Wann: S1
- Wardlow: A
- Warm Springs/South Fremont: O, G
- Warner Brothers Studio: S10
- Warner Center: F
- Washington: J
- Washington St.: DL1
- Washington Street: 1, 3
- Washington/Long Beach: A, K, L1, L2, X2A, X2B
- Watsonville: S1
- Watsonville Junction: S1
- Watts Towers: A
- Wayne: S1
- Weott: RE 25
- West Anaheim: S2
- West Carson: M
- West Coachella: DL1
- West Dublin/Pleasanton: B, S
- West Jordan City Center: RL
- West March: S2
- West Oakland: R, G, B, Y, BART
- West Pomona: X1B, X1A, X1C
- West Portal: L, M, K
- West Sacramento: RE 22
- West Valley Central: GL
- West Westchester: X1B, X1A
- Westhaven: RE 26
- Westlake: B, D
- Westlake Village: S10
- Westminster: H
- Westminster Blvd.: S9
- Westwood Pavilion: E1, E2
- Westwood Village: D, J
- Whisman: O
- Whittier: X2A
- Whittier/Atlantic: E2
- Wilderness Park: E2
- Wildomar: S4
- Wildrose: S4
- Wildwood Park: X1A
- Williams: T
- Willits: RE 25
- Willow St: A
- Wilmington: M
- Wilmington Blvd: O
- Wilshire Vista: X1C
- Wilshire/Fairfax: D, X1C, X2A, X2B
- Wilshire/La Brea: D, C
- Wilshire/La Cienega: D, N
- Wilshire/Normandie: D
- Wilshire/Vermont: B, D, M
- Wilshire/Western: D
- Wilson & Valencia: X1A
- Wimbledon Court: DL2
- Winchester: G, S21
- Windsor: S3
- Winter Gardens: 3
- Woodland Hills: S10
- Woodley: F
- Woodman: G, F
- Woodward Park City: RE 41
- Yerba Buena/Moscone: T
- Yorba Linda: X2A, X2B
- Yorktown: H
- Yountville: S4
- Yuba City: S2, RE 32
- Yucca Valley: DL3
- Zimmerman Park: S9

## Fares and passes

- A ticket costs each line's base fare plus its price per km (see the tables). Recommended values by kind: Tram $1.75 + $0.04/km, every 10 min; Metro (the Grid) $1.50 + $0.08/km, every 6 min; Airport shuttle $0 + $0/km, every 5 min; Crossrail $2.50 + $0.08/km, every 10 min; S-Bahn $2.50 + $0.10/km, every 15 min; RE (regional express) $3 + $0.12/km, every 30 min; IC (InterCity) $8 + $0.12/km, every 60 min; ICE (high speed) $12 + $0.13/km, every 60 min; Heritage steam $6 + $0/km, every 20 min.
- City travel is capped: $7.50 a day, $28 a week, $100 a month.
- First class costs 1.5× as much. Children pay 0.5× the fare. A seat reservation is $5.
- **FreePass** (day $49, month $390, year $3900): Every train and tram in the SolTrans family, InterCity included, as often as you like. Half price on ICE.
- **FreePass Local** (month $60): Everything one city operator runs: metro, tram, Crossrail, S-Bahn and RE, as often as you like.
- **HalfPass** (month $25, year $250): Half price on every single and return ticket, Alta included. Pays for itself in about four trips.
- **Mountain Pass**: Every train in the mountains we serve, plus your lift ticket in winter and the best of the mountains in summer.
- FreePass Local, by city: TLA $20 a day, $190 a month; TSF $18 a day, $180 a month; TSD $16 a day, $150 a month; TSC $22 a day, $170 a month; UT $12 a day, $110 a month; TPS $10 a day, $70 a month; TLV $8 a day, $60 a month.
- Mountain Pass: winter $119 a day or $799 a season; summer $49 a day or $249 a season.

## How lines are named, numbered and priced

The house rules, from the line builder. A new line has to fit them.

### 2. Code and name

The in-game name is `CODE|Title`. The site splits it at `|`: the badge is the code (city prefix removed) and the rest
is the title.

- **Title:** `A to B`, or `A to B via C` (`via C & D` for two). Use the station names from the game, e.g.
  `Union`, `SF Transbay`, `SJ Diridon`. Grid lines are `Letter|Name Line`.
- **RE and IC:** product + **region digit** + number: `RE15`, `IC23`. Regions (kept in the comment above
  `REGION_GROUP` in `js/core.js`):
  1 Los Angeles, Ventura & Inland Empire · 2 Bay Area & North Coast · 3 Sacramento & the Valley ·
  4 Utah & Nevada · 5 San Diego & the desert.
  The region is the one the line belongs to (usually its main city end). Take the next free number in that series.
- **ICE:** its own single-digit series (`ICE7` next).
- **S-Bahn:** city prefix + `S` + number, numbered per operator: `TLA S1`, `TSF S3`, `TSD S2`, `TSC S1`,
  `TLV S1`, `SLC S1`. Take the next free number for that operator.
- **Branches** add a digit to the parent's number: a branch of S2 is `S21`. If the parent is renamed too, the
  pattern is S5 → `S51` (main) + `S52` (branch). Renaming a parent means moving its entry in
  `data/settings.js` and any other reference to the old code (`grep -rn "OLD CODE" js data tests`).
- **Heritage steam (HR):** one network-wide series, `HR1`, `HR2`… (`HR1|San Luis Obispo to Avila Beach`).
  The mode comes from the code. The line goes to TLA Coastline by default; for another operator add it to
  `LINE_GROUP` in `js/core.js` (e.g. `HR2: 'tsf'`). Suggest the user creates a "Heritage" mode in the game.
- **Crossrail:** `TLA X` + number + letter for the variant (`X1A`, `X2B`).
- **Grid (LA metro):** a free letter (`A`–`P` match the group test); variants get a digit (`E1`, `E2`).
- Real-world systems (BART, MUNI, VTA, UTA, Caltrain) keep their real names.

Before suggesting a code, check that it's free in the data, and check that it isn't already in use, as `IC12`
once was by two lines.

### 3. Fare and frequency

Every line's fare is base + per-km × distance on that line, rounded to 5 cents (`js/fares.js`, `RECOMMENDED`). Use the mode's
recommended values unless the user wants otherwise:

| Mode | Base | Per km | Default every |
|---|---|---|---|
| Tram / shuttle | $1.75 | $0.04 | 10 min |
| Metro (Grid) | $1.50 | $0.08 | 6 min |
| Airport people mover | free | free | 5 min |
| Crossrail X | $2.50 | $0.08 | 10 min |
| S-Bahn | $2.50 | $0.10 | 15 min |
| RE | $3.00 | $0.12 | 30 min |
| IC | $8.00 | $0.12 | 60 min |
| ICE | $12.00 | $0.13 | 60 min |
| Heritage steam (HR) | $6.00 flat | $0 | 30 min |

Read `RECOMMENDED` in `js/fares.js` first in case these have changed. When a price comes up, show a small table of sample
rides (end to end and a couple of popular pairs). Each line is charged separately, so a trip that changes lines pays
both. Day and month passes (`LOCAL` in `fares.js`) cap what regulars pay; mention this when it's relevant.

In NIMBY Rails the same base and per-km values go into the line's ticket price, so tell the user what to enter in the
game.

