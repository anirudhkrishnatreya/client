// The whiteboard tutor's doodle library, beyond the 74 drawn by hand in src/platform/live/tutor/doodles.js: drawings from Tabler
// Icons (MIT licence, https://tabler.io/icons), chosen for what students ask about, grouped by subject. Each entry is
// "the name the tutor uses": "the Tabler icon". scripts/build-doodles.mjs turns them into the library.
export const SUBJECTS = {
  'Body and health': {
    heartbeat: 'heartbeat', pulse: 'activity-heartbeat', heart_broken: 'heart-broken', heart_monitor: 'heart-rate-monitor', skull: 'skull', bone: 'bone',
    ear: 'ear', glasses: 'eyeglass', footsteps: 'footsteps', fingerprint: 'fingerprint', microscope: 'microscope', stethoscope: 'stethoscope',
    thermometer: 'thermometer', test_tube: 'test-pipe', test_tubes: 'test-pipe-2', round_flask: 'flask-2', virus: 'virus', syringe: 'vaccine',
    vaccine_bottle: 'vaccine-bottle', pills: 'pills', syrup: 'medicine-syrup', bandage: 'bandage', first_aid: 'first-aid-kit', hospital: 'building-hospital',
    hospital_sign: 'hospital', medical_cross: 'medical-cross', ambulance: 'ambulance', face_mask: 'face-mask', wheelchair: 'wheelchair', nurse: 'nurse',
    doctor_checklist: 'checkup-list', baby_bottle: 'baby-bottle', baby: 'baby-carriage', old_person: 'old', crutches: 'crutches', smoking: 'smoking',
    no_smoking: 'smoking-no', hand_sanitizer: 'hand-sanitizer', empathy: 'empathize', blind: 'blind', deaf: 'deaf', braille: 'braille', dental: 'dental',
    brain_circuit: 'brain-circuit', dna_helix: 'dna-2', exercise: 'stretching', sleep_bed: 'bed', massage: 'massage', physiotherapy: 'physiotherapist'
  },
  'Nature and living things': {
    seedling: 'seedling', sapling: 'plant-2', twig: 'twig', maple_leaf: 'leaf-maple', leaf_round: 'leaf-2', clover: 'clover', cactus: 'cactus', acorn: 'acorn',
    mushroom: 'mushroom', pine_tree: 'christmas-tree', trees: 'trees', wood_log: 'wood', growth: 'growth', feather: 'feather', butterfly: 'butterfly',
    spider: 'spider', snail: 'snail', bug: 'bug', bat: 'bat', cat: 'cat', dog: 'dog', deer: 'deer', horse: 'horse', pig: 'pig', paw: 'paw', fish_bone: 'fish-bone',
    egg: 'egg', egg_cracked: 'egg-cracked', eggs: 'eggs', iceberg: 'iceberg', volcano: 'volcano', beach: 'beach', droplets: 'droplets', ripple: 'ripple',
    flame: 'flame', campfire: 'campfire', recycle: 'recycle', biohazard: 'biohazard', radioactive: 'radioactive', fish_hook: 'fish-hook', wheat: 'wheat',
    tractor: 'tractor', windmill: 'windmill', wind_turbine: 'building-wind-turbine', solar_panel: 'solar-panel'
  },
  'Space and weather': {
    planet: 'planet', orbit: 'orbit', orbits: 'orbits', comet: 'comet', meteor: 'meteor', satellite: 'satellite', telescope: 'telescope', ufo: 'ufo', alien: 'alien',
    stars: 'stars', moon_stars: 'moon-stars', sun_moon: 'sun-moon', sunrise: 'sunrise', sunset: 'sunset', sun_high: 'sun-high', sun_low: 'sun-low', uv: 'uv-index',
    cloud_rain: 'cloud-rain', cloud_snow: 'cloud-snow', cloud_storm: 'cloud-storm', fog: 'cloud-fog', storm: 'storm', tornado: 'tornado', wind: 'wind', whirl: 'whirl',
    rainbow: 'rainbow', snowflake: 'snowflake', snowman: 'snowman', flood: 'flood', mist: 'mist', haze: 'haze', umbrella: 'umbrella', temperature: 'temperature',
    hot: 'temperature-sun', cold: 'temperature-snow', celsius: 'temperature-celsius', fahrenheit: 'temperature-fahrenheit', earth_globe: 'world',
    latitude: 'world-latitude', longitude: 'world-longitude', world_map: 'world-map', compass: 'compass'
  },
  'Physics and electricity': {
    pendulum: 'pendulum', lens_convex: 'lens-convex', lens_concave: 'lens-concave', prism: 'prism', aperture: 'aperture', shadow: 'shadow', brightness: 'brightness',
    focus: 'focus', wave_sine: 'wave-sine', wave_square: 'wave-square', wave_sawtooth: 'wave-saw-tool', waveform: 'waveform', antenna: 'antenna', radar: 'radar',
    plug: 'plug', power: 'power', battery_charging: 'battery-charging', bolt: 'bolt', speed: 'gauge', engine: 'engine', propeller: 'propeller', parachute: 'parachute',
    circuit_battery: 'circuit-battery', circuit_cell: 'circuit-cell', circuit_bulb: 'circuit-bulb', circuit_resistor: 'circuit-resistor',
    circuit_variable_resistor: 'circuit-resistor-variable', circuit_switch_open: 'circuit-switch-open', circuit_switch_closed: 'circuit-switch-closed',
    circuit_ammeter: 'circuit-ammeter', circuit_voltmeter: 'circuit-voltmeter', circuit_galvanometer: 'circuit-galvanometer', circuit_capacitor: 'circuit-capacitor',
    circuit_inductor: 'circuit-inductor', circuit_diode: 'circuit-diode', circuit_led: 'circuit-led', circuit_transistor: 'circuit-transistor-npn',
    circuit_ground: 'circuit-ground', circuit_motor: 'circuit-motor', circuit_generator: 'circuit-generator', circuit_transformer: 'circuit-transformer',
    circuit_ac_source: 'circuit-source-ac', circuit_dc_source: 'circuit-source-dc', circuit_fuse: 'circuit-fuse', circuit_heater: 'circuit-heater',
    circuit_buzzer: 'circuit-buzzer', circuit_speaker: 'circuit-speaker', circuit_relay: 'circuit-relay', circuit_junction: 'circuit-junction',
    circuit_potentiometer: 'circuit-potentiometer', circuit_thermistor: 'circuit-thermistor', circuit_photodiode: 'circuit-photodiode', circuit_opamp: 'circuit-opamp',
    logic_and: 'logic-and', logic_or: 'logic-or', logic_not: 'logic-not', logic_nand: 'logic-nand', logic_nor: 'logic-nor', logic_xor: 'logic-xor', logic_xnor: 'logic-xnor'
  },
  'Maths': {
    abacus: 'abacus', calculator: 'calculator', plus: 'plus', minus: 'minus', divide: 'divide', equal: 'equal', not_equal: 'equal-not', percentage: 'percentage',
    square_root: 'square-root', sum_sigma: 'sum', pi: 'math-pi', infinity: 'infinity', integral: 'math-integral', function: 'math-function', function_graph: 'math-function-y',
    sine: 'math-sin', cosine: 'math-cos', tangent: 'math-tg', greater_than: 'math-greater', less_than: 'math-lower', average: 'math-avg', exponent: 'x-power-y',
    variable: 'variable', matrix: 'matrix', math_symbols: 'math-symbols', tally: 'tallymarks', decimal: 'decimal', omega: 'omega', congruent: 'congruent-to',
    bell_curve: 'gaussian-distribution', fraction_half: 'math-1-divide-2', ruler: 'ruler-2', measure: 'ruler-measure', geometry_compass: 'geometry', dice: 'dice',
    shape_triangle: 'triangle', shape_square: 'square', shape_rectangle: 'rectangle', shape_circle: 'circle', shape_oval: 'oval', shape_pentagon: 'pentagon',
    shape_hexagon: 'hexagon', shape_octagon: 'octagon', shape_diamond: 'diamond', cube: 'cube', cuboid: 'rectangular-prism', cylinder: 'cylinder', cone: 'cone',
    sphere: 'sphere', hemisphere: 'hemisphere', pyramid: 'pyramid', hexagonal_prism: 'hexagonal-prism', octahedron: 'octahedron',
    frustum: 'frustum', perspective: 'perspective', venn_circles: 'circles-relation'
  },
  'Charts and data': {
    bar_chart: 'chart-bar', line_chart: 'chart-line', pie_chart: 'chart-pie', donut_chart: 'chart-donut', area_chart: 'chart-area-line', scatter_plot: 'chart-dots',
    histogram: 'chart-histogram', candle_chart: 'chart-candle', funnel: 'chart-funnel', radar_chart: 'chart-radar', bubble_chart: 'chart-bubble', infographic: 'chart-infographic',
    trending_up: 'trending-up', trending_down: 'trending-down', table: 'table', database: 'database', filter: 'filter', search: 'search', zoom_in: 'zoom-in',
    timeline: 'timeline-event', sitemap: 'sitemap', relation: 'relation-one-to-many', schema: 'schema'
  },
  'Computers and technology': {
    desktop: 'device-desktop', computer: 'device-imac', tablet: 'device-tablet', tv: 'device-tv', old_tv: 'device-tv-old', gamepad: 'device-gamepad', smartwatch: 'device-watch',
    cpu: 'cpu', gpu: 'gpu', memory_chip: 'memory', server: 'server', cloud_computing: 'cloud-computing', network: 'network', wifi: 'wifi', router: 'router',
    broadcast_tower: 'building-broadcast-tower', bluetooth: 'bluetooth', usb: 'usb', sd_card: 'device-sd-card', floppy_disk: 'device-floppy', keyboard: 'keyboard',
    mouse: 'mouse', printer: 'printer', qr_code: 'qrcode', binary: 'binary', binary_tree: 'binary-tree', code: 'code', terminal: 'terminal', api: 'api', robot: 'robot',
    robot_face: 'robot-face', ai: 'ai', ai_brain: 'brain-ai', cctv: 'device-cctv', projector: 'device-projector', speaker: 'device-speaker', headphones: 'headphones',
    microphone: 'microphone', camera: 'camera', video_camera: 'video', movie: 'movie', photo: 'photo', music: 'music', piano: 'piano', radio: 'radio', vinyl: 'vinyl',
    cassette: 'device-audio-tape', topology_star: 'topology-star', topology_ring: 'topology-ring', topology_bus: 'topology-bus', load_balancer: 'load-balancer',
    website: 'world-www', browser: 'browser', password: 'password', shield: 'shield', email: 'mail', message: 'message', chat: 'messages', send: 'send',
    phone_call: 'phone-call', landline: 'device-landline-phone', bell: 'bell', alarm: 'alarm', hourglass: 'hourglass', stopwatch: 'stopwatch', link: 'link',
    settings: 'settings', puzzle: 'puzzle', git_branch: 'git-branch'
  },
  'Transport and places': {
    bus: 'bus', truck: 'truck', delivery_truck: 'truck-delivery', bike: 'bike', motorbike: 'motorbike', scooter: 'scooter', ship: 'ship', sailboat: 'sailboat',
    submarine: 'submarine', helicopter: 'helicopter', drone: 'drone', firetruck: 'firetruck', tank: 'tank', crane: 'crane', forklift: 'forklift', bulldozer: 'bulldozer',
    hot_air_balloon: 'air-balloon', steering_wheel: 'steering-wheel', gas_station: 'gas-station', charging_station: 'charging-pile', traffic_lights: 'traffic-lights',
    traffic_cone: 'traffic-cone', road: 'road', road_sign: 'road-sign', route: 'route', map: 'map', map_pin: 'map-pin', navigation: 'navigation', gps: 'gps',
    anchor: 'anchor', parking: 'parking', bus_stop: 'bus-stop', railway_track: 'track', wheel: 'wheel', building: 'building', skyscraper: 'building-skyscraper',
    bank: 'building-bank', warehouse: 'building-warehouse', bridge: 'building-bridge', castle: 'building-castle', fort: 'building-fortress', church: 'building-church',
    mosque: 'building-mosque', monument: 'building-monument', stadium: 'building-stadium', tunnel: 'building-tunnel', tower: 'tower', arch: 'building-arch',
    community_hall: 'building-community', cottage: 'building-cottage', store: 'building-store', airport: 'building-airport', eiffel_tower: 'building-eiffel-tower',
    door: 'door', window: 'window', stairs: 'stairs', elevator: 'elevator', fence: 'fence', wall: 'wall', tent: 'tent', prison: 'prison', fountain: 'fountain',
    theatre: 'masks-theater', podium: 'podium', desk: 'desk', sofa: 'sofa', bath: 'bath', tap: 'faucet', flag: 'flag', grave: 'grave', home_eco: 'home-eco'
  },
  'Food and home': {
    banana: 'banana', carrot: 'carrot', cherry: 'cherry', grapes: 'grape', lemon: 'lemon', melon: 'melon', avocado: 'avocado', bread: 'bread', cheese: 'cheese',
    milk: 'milk', meat: 'meat', pizza: 'pizza', burger: 'burger', cake: 'cake', cookie: 'cookie', candy: 'candy', chocolate: 'chocolate', ice_cream: 'ice-cream',
    soup: 'soup', salad: 'salad', bowl: 'bowl', rice_bowl: 'bowl-chopsticks', coffee: 'coffee', tea_pot: 'teapot', mug: 'mug', glass: 'glass', salt: 'salt',
    pepper: 'pepper', nut: 'nut', chef_hat: 'chef-hat', kitchen_tools: 'tools-kitchen-2', pressure_cooker: 'cooker', microwave: 'microwave', fridge: 'fridge',
    blender: 'blender', grill: 'grill', dumpling: 'dumpling', lollipop: 'lollipop', egg_fried: 'egg-fried', washing_machine: 'wash-machine', air_conditioner: 'air-conditioning',
    lamp: 'lamp', candle: 'candle', trash: 'trash', bucket: 'bucket', basket: 'basket', gift: 'gift', balloon: 'balloon', shirt: 'shirt', shoe: 'shoe',
    hanger: 'hanger', tools: 'tools', hammer: 'hammer', axe: 'axe', shovel: 'shovel', pickaxe: 'pick', ladder: 'ladder', tool: 'tool', scissors: 'scissors'
  },
  'Money and work': {
    rupee: 'currency-rupee', rupee_coin: 'coin-rupee', dollar: 'currency-dollar', euro: 'currency-euro', pound: 'currency-pound', yen: 'currency-yen',
    bitcoin: 'currency-bitcoin', coins: 'coins', cash: 'cash', banknote: 'cash-banknote', credit_card: 'credit-card', wallet: 'wallet', moneybag: 'moneybag',
    piggy_bank: 'pig-money', receipt: 'receipt', rupee_receipt: 'receipt-rupee', tax: 'tax', discount: 'discount', shopping_cart: 'shopping-cart',
    shopping_bag: 'shopping-bag', package: 'package', price_tag: 'tag', cash_register: 'cash-register', business_plan: 'businessplan', rupee_transaction: 'transaction-rupee',
    briefcase: 'briefcase', money_report: 'report-money', handshake: 'heart-handshake', gavel: 'gavel', crown: 'crown', sword: 'sword', swords: 'swords',
    helmet: 'helmet', military_rank: 'military-rank', ballot: 'checkbox', speakerphone: 'speakerphone', news: 'news', id_card: 'id', passport: 'e-passport'
  },
  'Learning and school': {
    books: 'books', notebook: 'notebook', bookmark: 'bookmark', certificate: 'certificate', file: 'file', document: 'file-text', clipboard: 'clipboard',
    checklist: 'checklist', license: 'license', notes: 'notes', backpack: 'backpack', ballpen: 'ballpen', eraser: 'eraser', paperclip: 'paperclip', highlighter: 'highlight',
    graduation_cap: 'school', teacher: 'chalkboard-teacher', blackboard: 'chalkboard', presentation: 'presentation', analytics_board: 'presentation-analytics',
    award: 'award', medal: 'medal', language: 'language', abc: 'abc', alphabet: 'alphabet-latin', greek: 'alphabet-greek', writing: 'writing',
    palette: 'palette', paint_brush: 'paint', idea: 'bulb', info: 'info-circle', bubble_speech: 'bubble-text', thinking: 'thinking-medium', sparkles: 'sparkles',
    refresh_cycle: 'refresh', rotate: 'rotate', exchange: 'arrows-exchange', repeat: 'repeat', split: 'arrows-split', join: 'arrows-join', shuffle: 'arrows-shuffle'
  },
  'People and feelings': {
    user: 'user', users: 'users', group: 'users-group', man: 'man', woman: 'woman', friends: 'friends', user_question: 'user-question', happy: 'mood-happy',
    smile: 'mood-smile', sad: 'mood-sad', angry: 'mood-angry', confused: 'mood-confused', surprised: 'mood-surprised', nervous: 'mood-nervous', crying: 'mood-cry',
    sick: 'mood-sick', neutral: 'mood-neutral', nerd: 'mood-nerd', kid: 'mood-kid', thumbs_up: 'thumb-up', thumbs_down: 'thumb-down', hand_stop: 'hand-stop',
    hand_click: 'hand-click', hand_grab: 'hand-grab', pointing: 'hand-finger', two_fingers: 'hand-two-fingers', run: 'run', walk: 'walk', swim: 'swimming',
    yoga: 'yoga', trekking: 'trekking', om: 'om', peace: 'peace', yin_yang: 'yin-yang', ribbon: 'ribbon-health'
  },
  'Sports and games': {
    football: 'ball-football', cricket: 'cricket', basketball: 'ball-basketball', tennis: 'ball-tennis', volleyball: 'ball-volleyball', baseball: 'ball-baseball',
    chess: 'chess', chess_knight: 'chess-knight', chess_king: 'chess-king', olympics: 'olympics', olympic_torch: 'olympic-torch', dumbbell: 'dumbbell',
    barbell: 'barbell', archery: 'target-arrow', scoreboard: 'scoreboard', playing_card: 'play-card', puzzle_piece: 'puzzle-2', skateboard: 'skateboard',
    kayak: 'kayak', ping_pong: 'ping-pong', tic_tac_toe: 'tic-tac', treasure_chest: 'treasure-chest', joker: 'joker', ghost: 'ghost'
  }
};
