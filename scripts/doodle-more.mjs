// The doodle library's second batch (December 2026): more Tabler Icons (MIT) chosen for what students ask about, by subject, in the
// same shape as doodle-list.mjs ("the name the tutor's finder answers with": "the Tabler icon"). Left out on purpose: brand logos,
// app and screen furniture (alignment, window, layout icons), status variants (-off, -plus, -x …), and anything unsuited to
// children (alcohol, smoking gear, gambling, rude gestures, weapons).
export const SUBJECTS = {
  'Body and health': {
    ecg: 'activity', walking_stick: 'cane', broken_tooth: 'dental-broken', hospital_bed: 'emergency-bed', eye_chart: 'eye-table',
    person_falling: 'fall', fingerprint_scan: 'fingerprint-scan', lab_flask: 'flask', prescription: 'prescription', sunglasses: 'sunglasses',
    medical_report: 'report-medical', heart_rate_watch: 'device-heart-monitor', disabled_person: 'disabled', body_scan: 'body-scan',
    male_symbol: 'mars', female_symbol: 'venus', praying_hands: 'pray'
  },
  'Nature and living things': {
    solar_power: 'sun-electricity', wind_power: 'wind-electricity', horseshoe: 'horseshoe', starfruit: 'carambola', steam: 'steam',
    spiral: 'spiral', yarn: 'yarn', barrel: 'barrel', shovel_and_fork: 'shovel-pitchforks', wheelbarrow: 'garden-cart', lawn_mower: 'lawn-mower',
    trowel: 'trowel', spray: 'spray'
  },
  'Space and weather': {
    galaxy: 'galaxy', universe: 'universe', windsock: 'windsock', sunny_windy: 'sun-wind', binoculars: 'binoculars', globe: 'globe'
  },
  'Physics and electricity': {
    magnetic_field: 'magnetic', prism_light: 'prism-light', electric_waves: 'waves-electricity', rollercoaster: 'rollercoaster',
    wrecking_ball: 'wrecking-ball', carousel: 'building-carousel', pool_table: 'sport-billiard', weight: 'weight', oscilloscope: 'circuit-oscilloscope',
    circuit_breaker: 'circuit-breaker', circuit_capacitor_polarized: 'circuit-capacitor-polarized', circuit_capacitor_variable: 'circuit-capacitor-variable',
    circuit_zener_diode: 'circuit-diode-zener', circuit_inductor_core: 'circuit-inductor-core', circuit_microphone: 'circuit-microphone',
    circuit_mosfet: 'circuit-mosfet-n', circuit_ohmmeter: 'circuit-ohmmeter', circuit_ldr: 'circuit-photoresistor', circuit_push_button: 'circuit-pushbutton',
    circuit_resistor_box: 'circuit-resistor-iec', circuit_current_source: 'circuit-source-current', circuit_pnp_transistor: 'circuit-transistor-pnp',
    circuit_wattmeter: 'circuit-wattmeter', circuit_antenna: 'circuit-antenna', circuit_wires_crossing: 'circuit-wire-crossing',
    fire_extinguisher: 'fire-extinguisher', matchstick: 'matchstick', glasses_3d: 'stereo-glasses', view_360: 'view-360', rotate_3d: 'rotate-3d',
    gauge: 'dashboard', crosshair: 'crosshair', contrast: 'contrast', photo_sensor: 'photo-sensor'
  },
  Maths: {
    braces: 'braces', brackets: 'brackets', parentheses: 'parentheses', integrals: 'math-integrals', secant: 'math-sec', cotangent: 'math-ctg',
    x_divide_y: 'math-x-divide-y', x_plus_y: 'math-x-plus-y', x_minus_y: 'math-x-minus-y', x_times_y: 'math-xy', greater_or_equal: 'math-equal-greater',
    less_or_equal: 'math-equal-lower', percent_10: 'percentage-10', percent_25: 'percentage-25', percent_33: 'percentage-33', percent_50: 'percentage-50',
    percent_75: 'percentage-75', percent_100: 'percentage-100', uniform_distribution: 'uniform-distribution', triangular_distribution: 'triangular-distribution',
    times_two: 'multiplier-2x', times_half: 'multiplier-0-5x', angle: 'angle', polygon: 'polygon', icosahedron: 'icosahedron', hexagon_3d: 'hexagon-3d',
    hexagonal_pyramid: 'hexagonal-pyramid', polyhedron: 'irregular-polyhedron', rhombus: 'square-rotated', triangle_upside_down: 'triangle-inverted',
    triangles: 'triangles', circle_dashed: 'circle-dashed', capsule: 'capsule', cube_net: 'cube-unfolded', cubic_metre: 'meter-cube',
    grid: 'grid-3x3', golden_ratio: 'grid-goldenratio', bezier_curve: 'vector-bezier', set_union: 'layers-union', set_intersection: 'layers-intersect',
    set_difference: 'layers-difference', dimensions: 'dimensions', alpha: 'alpha', beta: 'beta', delta: 'delta', lambda: 'lambda', graph: 'graph',
    card_clubs: 'clubs', card_diamonds: 'diamonds', card_spades: 'spade', card_hearts: 'hearts', curly_loop: 'curly-loop'
  },
  'Charts and data': {
    gantt_chart: 'chart-gantt', sankey_diagram: 'chart-sankey', treemap: 'chart-treemap', scatter_3d: 'chart-scatter-3d', column_chart: 'chart-column',
    ppf_curve: 'chart-ppf', covariance: 'chart-covariate', growth_arrows: 'chart-arrows', relation_one_to_one: 'relation-one-to-one',
    relation_many_to_many: 'relation-many-to-many', table_row: 'table-row', table_column: 'table-column', database_import: 'database-import',
    database_export: 'database-export', report: 'report', report_analytics: 'report-analytics', spreadsheet: 'file-spreadsheet', hierarchy: 'hierarchy',
    tournament_bracket: 'tournament'
  },
  'Computers and technology': {
    ai_agent: 'ai-agent', pipeline: 'pipeline', packages: 'packages', webhook: 'webhook', connection: 'connection', firewall: 'firewall-flame',
    queue: 'queue-pop-in', logs: 'logs', apps: 'apps', ab_test: 'a-b', versions: 'versions', stack: 'stack', stack_push: 'stack-push', stack_pop: 'stack-pop',
    topology_mesh: 'topology-complex', topology_full_mesh: 'topology-full', topology_tree: 'topology-full-hierarchy', topology_hybrid: 'topology-star-ring',
    cloud_connection: 'cloud-data-connection', remote_control: 'remote-control', smoke_alarm: 'alarm-smoke', signal_4g: 'signal-4g', signal_5g: 'signal-5g',
    dialpad: 'dialpad', compact_disc: 'disc', nfc: 'nfc', sim_card: 'device-sim', vr_headset: 'cardboards', shredder: 'shredder', access_point: 'access-point',
    chatbot: 'message-chatbot', phone_ringing: 'phone-ringing', video_call: 'video-conference', rss_feed: 'rss', translate_chat: 'message-language',
    mailbox: 'mailbox', mail_opened: 'mail-opened', address_book: 'address-book', barcode: 'barcode', id_badge: 'id-badge', magic_wand: 'wand',
    library: 'library', selfie: 'camera-selfie', instant_photo: 'polaroid', screenshot: 'screenshot', clef: 'clef', music_staff: 'clef-staff',
    metronome: 'metronome', headset: 'headset', volume: 'volume', subtitles: 'subtitles', playlist: 'playlist', voice_wave: 'voice', album: 'album'
  },
  'Transport and places': {
    car_crash: 'car-crash', ferry: 'ferry', moped: 'moped', plane_departure: 'plane-departure', plane_arrival: 'plane-arrival',
    electric_scooter: 'scooter-electric', semi_truck: 'semi-trailer', speedboat: 'speedboat', unicycle: 'unicycle', airship: 'zeppelin',
    excavator: 'backhoe', camper_van: 'camper', suv: 'car-suv', cable_car: 'aerial-lift', car_battery: 'battery-automotive', gearbox: 'manual-gearbox',
    helipad: 'helicopter-landing', truck_loading: 'truck-loading', direction_sign: 'direction-sign', escalator: 'escalator', fire_hydrant: 'fire-hydrant',
    north: 'map-north', pushpin: 'pin', picnic_table: 'picnic-table', pennant: 'pennant', air_traffic_control: 'air-traffic-control', monkey_bars: 'monkeybar',
    location: 'location', lane: 'lane', armchair: 'armchair', school_bell: 'bell-school', circus: 'building-circus', lighthouse: 'building-lighthouse',
    pavilion: 'building-pavilion', city: 'buildings', garage: 'car-garage', exit_door: 'door-exit', smart_home: 'smart-home', pillow: 'pillow',
    housing_estate: 'building-estate', luggage: 'luggage', lifebuoy: 'lifebuoy', sos: 'sos', timezone: 'timezone', vault: 'vault'
  },
  'Food and home': {
    baguette: 'baguette', milkshake: 'milkshake', paper_bag: 'paper-bag', whisk: 'whisk', glass_of_water: 'glass-full', ladle: 'ladle', needle: 'needle',
    needle_and_thread: 'needle-thread', iron: 'ironing', vacuum_cleaner: 'vacuum-cleaner', drill: 'hammer-drill', chisel: 'chisel', brush: 'brush',
    paint_bucket: 'bucket-droplet', jacket: 'jacket', sock: 'sock', tie: 'tie', flip_flops: 'flip-flops', perfume: 'perfume', clothes_rack: 'clothes-rack',
    rocking_horse: 'horse-toy', confetti: 'confetti'
  },
  'Money and work': {
    cent: 'currency-cent', taka: 'currency-taka', dirham: 'currency-dirham', riyal: 'currency-riyal', ruble: 'currency-ruble', yuan: 'currency-renminbi',
    won: 'currency-won', peso: 'currency-peso', naira: 'currency-naira', ethereum: 'currency-ethereum', contract: 'contract',
    resume: 'file-cv', rubber_stamp: 'rubber-stamp', ticket: 'ticket', tags: 'tags', tip_jar: 'tip-jar', copyright: 'copyright', trademark: 'trademark',
    laurel_wreath: 'laurel-wreath', rosette: 'rosette'
  },
  'Learning and school': {
    archive: 'archive', article: 'article', folder: 'folder', folder_open: 'folder-open', files: 'files', note: 'note', scroll: 'script', pdf: 'file-type-pdf',
    zip_file: 'file-type-zip', sketching: 'sketching', colour_swatch: 'color-swatch', colour_picker: 'color-picker', cut: 'cut', devanagari: 'alphabet-devanagari',
    bangla: 'alphabet-bangla', arabic_script: 'alphabet-arabic', chinese_script: 'alphabet-chinese', quote: 'quote', signature: 'signature',
    superscript: 'superscript', subscript: 'subscript', vocabulary: 'vocabulary', grammar: 'text-grammar', spellcheck: 'text-spellcheck',
    numbered_list: 'list-numbers', scribble: 'scribble', postage_stamp: 'email-stamp'
  },
  'People and feelings': {
    puzzled: 'mood-puzzled', annoyed: 'mood-annoyed', wink: 'mood-wink', excited: 'mood-crazy-happy', bored: 'mood-unamused', singing: 'mood-sing',
    silent: 'mood-silence', blank_face: 'mood-empty', boy_face: 'mood-boy', three_fingers: 'hand-three-fingers', eye_closed: 'eye-closed', acrobat: 'acrobatic',
    sprint: 'run-sprint'
  },
  'Sports and games': {
    american_football: 'ball-american-football', bowling: 'bowling', chess_bishop: 'chess-bishop', chess_queen: 'chess-queen', chess_rook: 'chess-rook',
    golf: 'golf', gymnastics: 'gymnastics', hula_hoop: 'hula-hoop', ice_skating: 'ice-skating', jump_rope: 'jump-rope', karate: 'karate', rugby: 'rugby',
    scuba_diving: 'scuba-diving', skiing: 'ski-jumping', soccer_field: 'soccer-field', treadmill: 'treadmill', gym_rings: 'rings', go_game: 'go-game'
  }
};
