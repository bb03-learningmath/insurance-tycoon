/* =====================================================================
   OFFICE - the things you can put in your office (iterations 47-48)
   A side quest for people who like to decorate. It has its own coins and
   never touches cash, capital or any other number of the game.
   All prices are ASSUMED. Sizes are floor tiles: w across, d deep.
     kind: floor (default) | rug (lies under things) | wall (hangs; w only)
     stage: the office you need first (0 shophouse ... 4 landmark tower)
   ===================================================================== */
(function (IT) {
  'use strict';
  IT.CONFIG.office = {
    coins: { start: 25, level: 5, stage: 30, goal: 10, profit: 3, streak: 3 },   // ASSUMED: earned per level, new office, board goal met, quarter with a profit
    // room size in tiles, windows [wall, from, tiles], the door is always in wall 2 (the front)
    // walls: 0 back, 1 right, 2 front, 3 left
    rooms: [
      { w: 8, d: 6, door: 3, win: [[0, 1, 2], [0, 5, 2]], wall: 'cream', floor: 'tile' },
      { w: 10, d: 8, door: 4, win: [[0, 1, 3], [0, 6, 3], [3, 2, 3]], wall: 'cream', floor: 'carpet' },
      { w: 12, d: 9, door: 5, win: [[0, 1, 3], [0, 8, 3], [1, 3, 3], [3, 3, 3]], wall: 'mint', floor: 'wood' },
      { w: 14, d: 10, door: 6, win: [[0, 0, 5], [0, 9, 5], [1, 1, 3], [1, 6, 3], [3, 1, 3]], wall: 'sky', floor: 'wood' },
      { w: 16, d: 11, door: 7, win: [[0, 0, 6], [0, 10, 6], [1, 0, 4], [1, 7, 4], [3, 0, 4]], wall: 'cream', floor: 'marble' }
    ],
    // what the company itself puts in: [item, x, z, turn (0-3), from this many office upgrades]. Wall things: [item, along, wall, 0, from]
    layouts: [
      [['desk', 1, 1, 0], ['shelf', 5, 0, 0], ['counter', 2, 3, 0], ['fern', 0, 0, 0], ['files', 7, 0, 0], ['chair', 6, 4, 2], ['chair', 7, 4, 2], ['fan', 0, 5, 0], ['clock', 3, 0, 0]],
      [['rug', 1, 1, 0], ['desk', 1, 1, 0], ['desk', 4, 1, 0], ['desk', 7, 1, 0], ['counter', 3, 5, 0], ['files', 0, 0, 0], ['files', 1, 0, 0], ['shelf', 8, 0, 0], ['cooler', 9, 3, 3], ['fern', 0, 7, 0], ['sofa', 7, 7, 2], ['fern', 9, 7, 0], ['clock', 4, 0, 0], ['aircon', 3, 1, 0]],
      [['desk', 1, 1, 0], ['desk', 4, 1, 0], ['desk', 1, 3, 0], ['desk', 4, 3, 0], ['meet', 8, 1, 0], ['board', 9, 0, 0], ['counter', 4, 6, 0], ['files', 0, 0, 0], ['cooler', 0, 5, 1], ['palm', 11, 0, 0], ['palm', 0, 8, 0], ['round', 8, 6, 0], ['sofa', 9, 8, 2], ['ctable', 9, 6, 0], ['fern', 11, 8, 0], ['clock', 5, 0, 0], ['map', 1, 3, 0], ['shelf', 7, 0, 0], ['desk', 1, 5, 0, 3], ['printer', 6, 0, 0, 3]],
      [['desk', 1, 1, 0], ['desk', 4, 1, 0], ['desk', 7, 1, 0], ['desk', 1, 3, 0], ['desk', 4, 3, 0], ['desk', 7, 3, 0], ['boss', 11, 1, 0], ['shelf', 11, 0, 0], ['counter', 5, 7, 0], ['palm', 0, 0, 0], ['palm', 13, 0, 0], ['cooler', 0, 4, 1], ['clock', 6, 0, 0], ['map', 5, 3, 0], ['fern', 0, 9, 0], ['server', 13, 4, 3], ['server', 13, 5, 3], ['meet', 10, 4, 0, 5],
        ['round', 10, 7, 0, 6], ['sofa', 10, 9, 2, 6], ['ctable', 10, 7, 0, 6], ['arm', 13, 8, 3, 6], ['board', 0, 6, 1, 7], ['chair', 2, 6, 3, 7], ['chair', 2, 7, 3, 7], ['desk', 3, 5, 0, 8], ['desk', 6, 5, 0, 8]],
      [['desk', 1, 1, 0], ['desk', 4, 1, 0], ['desk', 7, 1, 0], ['desk', 1, 3, 0], ['desk', 4, 3, 0], ['desk', 7, 3, 0], ['desk', 1, 5, 0], ['desk', 4, 5, 0], ['boss', 12, 1, 0], ['shelf', 11, 0, 0], ['shelf', 13, 0, 0], ['counter', 6, 7, 0], ['palm', 0, 0, 0], ['palm', 15, 0, 0], ['cooler', 0, 4, 1], ['clock', 7, 0, 0], ['map', 5, 3, 0], ['meet', 11, 4, 0], ['rug', 11, 4, 0],
        ['server', 15, 4, 3], ['server', 15, 5, 3], ['round', 12, 8, 0], ['sofa', 12, 10, 2], ['ctable', 12, 8, 0], ['arm', 15, 9, 3], ['fern', 0, 10, 0], ['palm', 10, 10, 0], ['server', 15, 6, 3, 10], ['desk', 7, 5, 0, 11], ['map', 8, 3, 0, 12], ['bench', 1, 10, 2, 13], ['globe', 10, 0, 0, 15], ['tiger', 4, 9, 0, 17], ['bamboo', 0, 7, 1, 20], ['case', 2, 8, 0, 21], ['aquarium', 5, 0, 0, 23], ['picture', 5, 1, 0, 25]]
    ],
    cats: [['work', 'Work'], ['sit', 'Seats'], ['green', 'Plants'], ['wall', 'Walls'], ['cosy', 'Cosy'], ['fun', 'Fun'], ['paint', 'Paint']],
    items: [
      { id: 'chair', name: 'Chair', cat: 'sit', price: 4, w: 1, d: 1 }, { id: 'arm', name: 'Armchair', cat: 'sit', price: 12, w: 1, d: 1 }, { id: 'bean', name: 'Beanbag', cat: 'sit', price: 8, w: 1, d: 1 },
      { id: 'sofa', name: 'Sofa', cat: 'sit', price: 18, w: 2, d: 1 }, { id: 'bench', name: 'Bench', cat: 'sit', price: 9, w: 2, d: 1 }, { id: 'kopi', name: 'Kopitiam set', cat: 'sit', price: 20, w: 3, d: 1 },
      { id: 'desk', name: 'Desk', cat: 'work', price: 12, w: 2, d: 1 }, { id: 'boss', name: 'Boss desk', cat: 'work', price: 35, w: 2, d: 1, stage: 1 }, { id: 'counter', name: 'Counter', cat: 'work', price: 24, w: 3, d: 1 }, { id: 'meet', name: 'Meeting table', cat: 'work', price: 36, w: 3, d: 2, stage: 1 },
      { id: 'shelf', name: 'Bookshelf', cat: 'work', price: 14, w: 2, d: 1 }, { id: 'files', name: 'Cabinet', cat: 'work', price: 7, w: 1, d: 1 }, { id: 'server', name: 'Server rack', cat: 'work', price: 18, w: 1, d: 1, stage: 1 }, { id: 'board', name: 'Whiteboard', cat: 'work', price: 10, w: 2, d: 1 }, { id: 'printer', name: 'Printer', cat: 'work', price: 9, w: 1, d: 1 },
      { id: 'fern', name: 'Fern', cat: 'green', price: 5, w: 1, d: 1 }, { id: 'orchid', name: 'Orchid', cat: 'green', price: 9, w: 1, d: 1 }, { id: 'palm', name: 'Palm', cat: 'green', price: 10, w: 1, d: 1 }, { id: 'bonsai', name: 'Bonsai', cat: 'green', price: 15, w: 1, d: 1 }, { id: 'bamboo', name: 'Bamboo', cat: 'green', price: 16, w: 2, d: 1 }, { id: 'pond', name: 'Koi pond', cat: 'green', price: 60, w: 2, d: 2, stage: 2 },
      { id: 'clock', name: 'Clock', cat: 'wall', price: 5, w: 1, kind: 'wall' }, { id: 'picture', name: 'Sea painting', cat: 'wall', price: 8, w: 2, kind: 'wall' }, { id: 'map', name: 'Johor map', cat: 'wall', price: 12, w: 2, kind: 'wall' }, { id: 'wau', name: 'Wau kite', cat: 'wall', price: 18, w: 2, kind: 'wall' }, { id: 'batik', name: 'Batik', cat: 'wall', price: 15, w: 1, kind: 'wall' }, { id: 'award', name: 'Trophy shelf', cat: 'wall', price: 14, w: 2, kind: 'wall' }, { id: 'tv', name: 'Big screen', cat: 'wall', price: 26, w: 2, kind: 'wall', stage: 1 }, { id: 'neon', name: 'Neon sign', cat: 'wall', price: 24, w: 2, kind: 'wall', stage: 1 }, { id: 'aircon', name: 'Air con', cat: 'wall', price: 10, w: 2, kind: 'wall' },
      { id: 'rug', name: 'Blue rug', cat: 'cosy', price: 10, w: 3, d: 2, kind: 'rug' }, { id: 'round', name: 'Round rug', cat: 'cosy', price: 12, w: 3, d: 3, kind: 'rug' }, { id: 'mat', name: 'Pandan mat', cat: 'cosy', price: 7, w: 2, d: 2, kind: 'rug' }, { id: 'lamp', name: 'Floor lamp', cat: 'cosy', price: 8, w: 1, d: 1 }, { id: 'lantern', name: 'Lanterns', cat: 'cosy', price: 13, w: 1, d: 1 }, { id: 'ctable', name: 'Coffee table', cat: 'cosy', price: 8, w: 2, d: 1 }, { id: 'fan', name: 'Fan', cat: 'cosy', price: 6, w: 1, d: 1 }, { id: 'cooler', name: 'Water cooler', cat: 'cosy', price: 7, w: 1, d: 1 },
      { id: 'cat', name: 'Office cat', cat: 'fun', price: 30, w: 1, d: 1 }, { id: 'globe', name: 'Globe', cat: 'fun', price: 11, w: 1, d: 1 }, { id: 'durian', name: 'Giant durian', cat: 'fun', price: 17, w: 1, d: 1 }, { id: 'carrom', name: 'Carrom', cat: 'fun', price: 16, w: 1, d: 1 }, { id: 'aquarium', name: 'Aquarium', cat: 'fun', price: 32, w: 2, d: 1, stage: 1 }, { id: 'arcade', name: 'Arcade', cat: 'fun', price: 38, w: 1, d: 1, stage: 1 }, { id: 'scooter', name: 'Old scooter', cat: 'fun', price: 45, w: 2, d: 1, stage: 2 }, { id: 'case', name: 'Glass case', cat: 'fun', price: 28, w: 2, d: 1, stage: 2 }, { id: 'tiger', name: 'Tiger statue', cat: 'fun', price: 75, w: 2, d: 1, stage: 3 }
    ],
    // paint: bought once, then yours to use as often as you like
    walls: [{ id: 'cream', name: 'Cream', col: '#fbeccb', price: 0 }, { id: 'white', name: 'White', col: '#f5f7fa', price: 0 }, { id: 'mint', name: 'Mint', col: '#c5ebd6', price: 8 }, { id: 'sky', name: 'Sky', col: '#c3e2fa', price: 8 }, { id: 'coral', name: 'Coral', col: '#ffb9a3', price: 8 }, { id: 'lilac', name: 'Lilac', col: '#dccdf5', price: 8 }, { id: 'sun', name: 'Sunshine', col: '#ffe08a', price: 8 }, { id: 'navy', name: 'Navy', col: '#38587f', price: 14 }],
    floors: [{ id: 'tile', name: 'Grey tiles', col: ['#e4e7eb', '#cfd5dc'], price: 0 }, { id: 'carpet', name: 'Carpet', col: ['#8fa9c9', '#86a1c3'], price: 0 }, { id: 'wood', name: 'Wood', col: ['#d6a066', '#c98f55'], price: 10 }, { id: 'terra', name: 'Terracotta', col: ['#d98460', '#c97350'], price: 10 }, { id: 'marble', name: 'Marble', col: ['#f4f2ee', '#dcd8d0'], price: 16 }, { id: 'nyonya', name: 'Peranakan', col: ['#5fb7a8', '#f6d9d5'], price: 20 }],
    // side quests: a friend asks for something; the reward is coins. need: how many of which things stand in the room
    quests: [
      { id: 'green', who: 'siti', title: 'Three plants', say: 'My pupils breathe better near plants. So do customers.', need: [[3, 'cat:green']], coins: 10 },
      { id: 'kopi', who: 'tan', title: 'A corner for kopi', say: 'No table for kopi? How to talk business?', need: [[1, 'kopi'], [1, 'fan']], coins: 15 },
      { id: 'wait', who: 'rokiah', title: 'Somewhere to wait', say: 'My feet hurt, boss. I stand all morning already.', need: [[2, 'sofa|arm|bean|bench'], [1, 'ctable'], [1, 'cooler']], coins: 15 },
      { id: 'paint', who: 'aishah', title: 'New paint', say: 'These walls have seen every claim since we opened.', need: [[1, 'paint']], coins: 8 },
      { id: 'johor', who: 'tan', title: 'Proud of Johor', say: 'Hang the wau. Let them know where you are from.', need: [[1, 'wau'], [1, 'batik'], [1, 'map']], coins: 20 },
      { id: 'play', who: 'ravi', title: 'A place to play', say: 'My friend\'s office has games. Just saying.', need: [[1, 'carrom|arcade'], [1, 'bean']], coins: 15 },
      { id: 'light', who: 'aishah', title: 'Light it up', say: 'I work late. It gets dark in the corners.', need: [[3, 'lamp|lantern|neon']], coins: 15 },
      { id: 'cat', who: 'rokiah', title: 'A cat needs a home', say: 'There is a cat behind my stall. She likes offices.', need: [[1, 'cat'], [1, 'cat:rug']], coins: 15 },
      { id: 'show', who: 'helena', title: 'Better than mine?', say: 'A pond? In an office? I have only a fountain.', need: [[1, 'pond'], [1, 'tiger|scooter'], [1, 'case|aquarium']], coins: 40 }
    ]
  };
})(globalThis.IT = globalThis.IT || {});
