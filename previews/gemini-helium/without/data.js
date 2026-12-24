/* Default smart home state, color presets, scenes, and schedules */
(function (global) {
  'use strict';

  var COLOR_SWATCHES = [
    { id: 'candle', label: 'Candle', hex: '#FFB35C', kelvin: 2200, bgLight: '#FFEAC9', bgDark: '#3E2B14', inkLight: '#4F2B00', inkDark: '#FFDCA8' },
    { id: 'warm', label: 'Warm', hex: '#FFD57E', kelvin: 2700, bgLight: '#FFF2CE', bgDark: '#3B3014', inkLight: '#473300', inkDark: '#FFE8A9' },
    { id: 'soft', label: 'Soft White', hex: '#FFF0D6', kelvin: 3500, bgLight: '#F7F0E2', bgDark: '#342F26', inkLight: '#3B3221', inkDark: '#F2E7D2' },
    { id: 'daylight', label: 'Daylight', hex: '#CFE8FF', kelvin: 5500, bgLight: '#DFEEFF', bgDark: '#1A3045', inkLight: '#0E3557', inkDark: '#C9E5FF' },
    { id: 'sunset', label: 'Sunset', hex: '#FF8A65', kelvin: null, bgLight: '#FFE0D4', bgDark: '#44241B', inkLight: '#581D0A', inkDark: '#FFC5B0' },
    { id: 'lavender', label: 'Lavender', hex: '#B8A8FF', kelvin: null, bgLight: '#EAE4FF', bgDark: '#2E2552', inkLight: '#2B1B68', inkDark: '#DDD5FF' },
    { id: 'sage', label: 'Sage', hex: '#86D9A6', kelvin: null, bgLight: '#D8F5E3', bgDark: '#183827', inkLight: '#0F4026', inkDark: '#BEF2D1' },
    { id: 'sky', label: 'Sky', hex: '#6EC8F5', kelvin: null, bgLight: '#D6F0FF', bgDark: '#143347', inkLight: '#0A3955', inkDark: '#BDE7FF' }
  ];

  var PALETTES = [
    { id: 'terracotta', label: 'Terracotta', swatch: '#B44B27', soft: '#FFDAD0' },
    { id: 'iris', label: 'Iris', swatch: '#5B4DC7', soft: '#E5DEFF' },
    { id: 'botanical', label: 'Botanical', swatch: '#2D6A4F', soft: '#C9F2D9' },
    { id: 'ocean', label: 'Ocean', swatch: '#1B6499', soft: '#CEE5FF' }
  ];

  function createDefaultState() {
    return {
      homeName: 'Maple House',
      activeTab: 'home',
      activeScene: 'evening',
      roomFilter: 'all',
      cameraFilter: 'all',
      prefs: {
        theme: 'light',
        palette: 'terracotta',
        unit: 'F',
        reduceMotion: false
      },
      rooms: [
        { id: 'living', name: 'Living Room' },
        { id: 'kitchen', name: 'Kitchen' },
        { id: 'bedroom', name: 'Bedroom' },
        { id: 'entry', name: 'Entryway' },
        { id: 'outdoors', name: 'Outdoors' }
      ],
      lights: [
        {
          id: 'l-living-floor',
          name: 'Floor Lamp',
          room: 'living',
          icon: 'lampFloor',
          on: true,
          brightness: 78,
          colorId: 'warm',
          favorite: true,
          watts: 9.5
        },
        {
          id: 'l-living-coving',
          name: 'Cove Strip',
          room: 'living',
          icon: 'stripLight',
          on: true,
          brightness: 55,
          colorId: 'sunset',
          favorite: true,
          watts: 11.2
        },
        {
          id: 'l-kitchen-pendants',
          name: 'Island Pendants',
          room: 'kitchen',
          icon: 'ceilingLight',
          on: true,
          brightness: 88,
          colorId: 'soft',
          favorite: true,
          watts: 14.0
        },
        {
          id: 'l-kitchen-under',
          name: 'Under-Cabinet',
          room: 'kitchen',
          icon: 'stripLight',
          on: false,
          brightness: 60,
          colorId: 'daylight',
          favorite: false,
          watts: 6.4
        },
        {
          id: 'l-bed-main',
          name: 'Bedside Lamps',
          room: 'bedroom',
          icon: 'sconce',
          on: false,
          brightness: 35,
          colorId: 'candle',
          favorite: false,
          watts: 7.2
        },
        {
          id: 'l-entry-hall',
          name: 'Foyer Pendant',
          room: 'entry',
          icon: 'ceilingLight',
          on: true,
          brightness: 62,
          colorId: 'warm',
          favorite: false,
          watts: 8.0
        },
        {
          id: 'l-porch',
          name: 'Front Porch',
          room: 'outdoors',
          icon: 'sconce',
          on: true,
          brightness: 90,
          colorId: 'warm',
          favorite: true,
          watts: 10.0
        },
        {
          id: 'l-patio',
          name: 'Patio Strings',
          room: 'outdoors',
          icon: 'lightbulb',
          on: true,
          brightness: 68,
          colorId: 'candle',
          favorite: false,
          watts: 12.6
        }
      ],
      climate: {
        activeZone: 'main',
        outdoorTemp: 41,
        outdoorCondition: 'Clear evening',
        zones: [
          {
            id: 'main',
            name: 'Downstairs',
            currentTemp: 70,
            targetTemp: 72,
            mode: 'heat',
            humidity: 44,
            aqi: 18,
            aqiLabel: 'Good',
            fan: 'auto',
            schedule: [
              { hour: '6a', temp: 71 },
              { hour: '9a', temp: 68 },
              { hour: '12p', temp: 67 },
              { hour: '3p', temp: 69 },
              { hour: '6p', temp: 72 },
              { hour: '9p', temp: 71 },
              { hour: '12a', temp: 66 }
            ]
          },
          {
            id: 'upstairs',
            name: 'Upstairs',
            currentTemp: 68,
            targetTemp: 68,
            mode: 'eco',
            humidity: 42,
            aqi: 14,
            aqiLabel: 'Crisp',
            fan: 'auto',
            schedule: [
              { hour: '6a', temp: 69 },
              { hour: '9a', temp: 65 },
              { hour: '12p', temp: 64 },
              { hour: '3p', temp: 66 },
              { hour: '6p', temp: 68 },
              { hour: '9p', temp: 68 },
              { hour: '12a', temp: 65 }
            ]
          }
        ]
      },
      cameras: [
        {
          id: 'cam-porch',
          name: 'Front Porch',
          location: 'Entryway',
          scene: 'porch',
          status: 'online',
          linkedLightId: 'l-porch',
          nightVision: false,
          spotlight: false,
          muted: true,
          privacy: false,
          lastMotion: '4 min ago',
          motionBadge: 'Package',
          battery: 'Wired',
          resolution: '2K HDR',
          events: [
            { id: 'e1', time: '7:42 PM', pct: 84, type: 'Package', detail: 'Delivered near mat' },
            { id: 'e2', time: '6:15 PM', pct: 58, type: 'Person', detail: 'Maya arrived home' },
            { id: 'e3', time: '3:08 PM', pct: 26, type: 'Motion', detail: 'Squirrel on steps' }
          ]
        },
        {
          id: 'cam-driveway',
          name: 'Driveway',
          location: 'Outdoors',
          scene: 'driveway',
          status: 'online',
          linkedLightId: 'l-porch',
          nightVision: false,
          spotlight: false,
          muted: true,
          privacy: false,
          lastMotion: '18 min ago',
          motionBadge: 'Vehicle',
          battery: 'Wired',
          resolution: '2K HDR',
          events: [
            { id: 'e4', time: '7:28 PM', pct: 76, type: 'Vehicle', detail: 'Car passed on street' },
            { id: 'e5', time: '5:54 PM', pct: 49, type: 'Vehicle', detail: 'Sedan parked' }
          ]
        },
        {
          id: 'cam-patio',
          name: 'Backyard Patio',
          location: 'Outdoors',
          scene: 'patio',
          status: 'online',
          linkedLightId: 'l-patio',
          nightVision: false,
          spotlight: false,
          muted: true,
          privacy: false,
          lastMotion: '1 hr ago',
          motionBadge: null,
          battery: '86%',
          resolution: '1080p',
          events: [
            { id: 'e6', time: '6:40 PM', pct: 64, type: 'Animal', detail: 'Neighborhood cat' },
            { id: 'e7', time: '4:12 PM', pct: 34, type: 'Motion', detail: 'Breeze in olive tree' }
          ]
        },
        {
          id: 'cam-living',
          name: 'Living Room',
          location: 'Indoor',
          scene: 'living',
          status: 'online',
          linkedLightId: 'l-living-floor',
          nightVision: false,
          spotlight: false,
          muted: false,
          privacy: false,
          lastMotion: '2 min ago',
          motionBadge: null,
          battery: 'Plugged in',
          resolution: '1080p',
          events: [
            { id: 'e8', time: '7:44 PM', pct: 88, type: 'Motion', detail: 'Lights changed to Evening' }
          ]
        }
      ],
      locks: [
        {
          id: 'lock-front',
          name: 'Front Door',
          location: 'Main Entry',
          icon: 'door',
          locked: true,
          doorClosed: true,
          battery: 88,
          autoLockSec: 120,
          lastAction: 'Locked · 6:18 PM',
          lastActor: 'Auto-lock',
          favorite: true,
          pins: [
            { id: 'p1', label: 'Family PIN', code: '4829', active: true, expires: 'Never' },
            { id: 'p2', label: 'Dog Walker', code: '7310', active: true, expires: 'Fri 5:00 PM' }
          ],
          history: [
            { time: '6:18 PM', action: 'Locked', actor: 'Auto-lock (2 min)' },
            { time: '6:15 PM', action: 'Unlocked', actor: 'Maya · Keypad' },
            { time: '8:22 AM', action: 'Locked', actor: 'Sam · Phone' }
          ]
        },
        {
          id: 'lock-back',
          name: 'Back Patio',
          location: 'Garden Deck',
          icon: 'door',
          locked: true,
          doorClosed: true,
          battery: 74,
          autoLockSec: 300,
          lastAction: 'Locked · 5:05 PM',
          lastActor: 'Sam',
          favorite: false,
          pins: [
            { id: 'p3', label: 'Family PIN', code: '4829', active: true, expires: 'Never' }
          ],
          history: [
            { time: '5:05 PM', action: 'Locked', actor: 'Sam · App' },
            { time: '4:42 PM', action: 'Unlocked', actor: 'Thumbturn' }
          ]
        },
        {
          id: 'lock-garage',
          name: 'Garage Entry',
          location: 'Mudroom',
          icon: 'garage',
          locked: true,
          doorClosed: true,
          battery: 92,
          autoLockSec: 60,
          lastAction: 'Locked · 5:57 PM',
          lastActor: 'Auto-lock',
          favorite: false,
          pins: [],
          history: [
            { time: '5:57 PM', action: 'Locked', actor: 'Auto-lock (1 min)' },
            { time: '5:55 PM', action: 'Unlocked', actor: 'Maya · Phone' }
          ]
        },
        {
          id: 'lock-gate',
          name: 'Side Gate',
          location: 'North Fence',
          icon: 'gate',
          locked: false,
          doorClosed: true,
          battery: 41,
          autoLockSec: 0,
          lastAction: 'Unlocked · 7:10 PM',
          lastActor: 'Delivery PIN',
          favorite: true,
          pins: [
            { id: 'p4', label: 'Gardener', code: '2954', active: true, expires: 'Monthly' }
          ],
          history: [
            { time: '7:10 PM', action: 'Unlocked', actor: 'Delivery PIN' },
            { time: '2:15 PM', action: 'Locked', actor: 'Sam · App' }
          ]
        }
      ],
      scenes: [
        {
          id: 'morning',
          name: 'Morning',
          subtitle: 'Bright & warm',
          icon: 'coffee',
          accent: '#D9822B'
        },
        {
          id: 'focus',
          name: 'Focus',
          subtitle: 'Crisp daylight',
          icon: 'focus',
          accent: '#2D6A9F'
        },
        {
          id: 'evening',
          name: 'Evening',
          subtitle: 'Cozy glow',
          icon: 'sparkles',
          accent: '#B44B27'
        },
        {
          id: 'movie',
          name: 'Movie Night',
          subtitle: 'Dimmed & locked',
          icon: 'film',
          accent: '#6E4BB4'
        },
        {
          id: 'away',
          name: 'Away',
          subtitle: 'Eco & secured',
          icon: 'briefcase',
          accent: '#2E6F52'
        },
        {
          id: 'goodnight',
          name: 'Goodnight',
          subtitle: 'Lights out',
          icon: 'bed',
          accent: '#3F4B7E'
        }
      ],
      activity: [
        { id: 'a1', icon: 'videocamFilled', tone: 'primary', title: 'Package detected at Front Porch', time: '7:42 PM' },
        { id: 'a2', icon: 'lockOpen', tone: 'warning', title: 'Side Gate unlocked by Delivery PIN', time: '7:10 PM' },
        { id: 'a3', icon: 'lock', tone: 'success', title: 'Front Door auto-locked', time: '6:18 PM' },
        { id: 'a4', icon: 'flame', tone: 'primary', title: 'Downstairs heating to 72°', time: '6:00 PM' }
      ],
      snapshots: 0
    };
  }

  global.HomeData = {
    COLOR_SWATCHES: COLOR_SWATCHES,
    PALETTES: PALETTES,
    createDefaultState: createDefaultState
  };
})(window);
