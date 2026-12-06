/* Fridge Pop — US food pack (English, real home recipes) */
window.PACKS = window.PACKS || {};
window.PACKS.US = {
  STAGE_DAY: [1, 11],
  WHO: ['College kid next door', 'Night-shift nurse', 'Mail carrier', 'Little Timmy', 'Gym buddy', 'Hungry teen', 'Camping couple', 'Grandma Rose', 'Delivery driver', 'Book club friend'],
  ING: {
    egg: { n: 'Egg' }, bread: { n: 'Bread' }, cheese: { n: 'Cheese' }, bacon: { n: 'Bacon' }, tomato: { n: 'Tomato' }, lettuce: { n: 'Lettuce' },
    beef: { n: 'Ground beef' }, onion: { n: 'Onion' }, pasta: { n: 'Pasta' }, potato: { n: 'Potato' }
  },
  STAGES: [
    { n: 'Studio Apartment Fridge', at: 0, ing: ['egg', 'bread', 'cheese', 'bacon', 'tomato', 'lettuce'] },
    { n: 'Family Kitchen Fridge', at: 120, ing: ['egg', 'bread', 'cheese', 'bacon', 'tomato', 'lettuce', 'beef', 'onion', 'pasta', 'potato'] }
  ],
  RECIPES: [
    { id: 'us_seggs', n: 'Scrambled Eggs on Toast', need: ['egg', 'bread'],
      art: { v: 'plate', base: '#FFFFFF', top: ['toast', 'eggbits', 'gonion'] },
      real: { serv: '1 serving', time: '8 min', lv: 'Easy',
        ing: [['Eggs', '2'], ['Bread', '1–2 slices'], ['Butter', '1 tbsp'], ['Milk', '1 tbsp (optional)']],
        sauce: [['Salt & pepper', 'to taste'], ['Chives', 'a pinch (optional)']],
        steps: [
          { t: 'Toast the bread and keep it warm.', sec: 120 },
          { t: 'Whisk the eggs with milk, salt and pepper.' },
          { t: 'Melt butter in a pan over low heat and pour in the eggs.' },
          { t: 'Stir slowly with a spatula until softly set.', sec: 120 },
          { t: 'Spoon the eggs over the toast and sprinkle with chives.' }
        ],
        tip: 'Take the pan off the heat while the eggs still look a little wet — they finish cooking on the plate.' } },

    { id: 'us_grilled', n: 'Grilled Cheese', need: ['bread', 'cheese'],
      art: { v: 'plate', base: '#FFFFFF', top: ['sandwich', 'cheesedrip'] },
      real: { serv: '1 serving', time: '10 min', lv: 'Easy',
        ing: [['Bread', '2 slices'], ['Cheddar or American cheese', '2 slices'], ['Butter', '1 tbsp, softened']],
        sauce: [],
        steps: [
          { t: 'Butter one side of each slice of bread.' },
          { t: 'Place one slice butter-side down in a pan over medium-low heat.' },
          { t: 'Add the cheese and top with the second slice, butter-side up.' },
          { t: 'Cook until golden, then flip and cook the other side until the cheese melts.', sec: 240 }
        ],
        tip: 'Low heat is the secret: the bread gets crisp while the cheese has time to melt.' } },

    { id: 'us_blt', n: 'BLT Sandwich', need: ['bacon', 'lettuce', 'tomato', 'bread'],
      art: { v: 'plate', base: '#FFFFFF', top: ['sandwich', 'lettuceleaf', 'tomatoslice', 'bacon'] },
      real: { serv: '1 serving', time: '15 min', lv: 'Easy',
        ing: [['Bacon', '3–4 strips'], ['Lettuce', '2 leaves'], ['Tomato', '3 slices'], ['Bread', '2 slices']],
        sauce: [['Mayonnaise', '1 tbsp'], ['Salt & pepper', 'a pinch']],
        steps: [
          { t: 'Cook the bacon in a skillet until crisp, then drain on paper towels.', sec: 420 },
          { t: 'Toast the bread.', sec: 120 },
          { t: 'Spread mayonnaise on the toast.' },
          { t: 'Layer lettuce, tomato (season with salt and pepper) and bacon, then close the sandwich.' }
        ],
        tip: 'Pat the tomato slices dry so the toast stays crunchy.' } },

    { id: 'us_baconegg', n: 'Bacon & Eggs', need: ['bacon', 'egg'],
      art: { v: 'plate', base: '#FFFFFF', top: ['bacon', 'fried'] },
      real: { serv: '1 serving', time: '12 min', lv: 'Easy',
        ing: [['Bacon', '3 strips'], ['Eggs', '2']],
        sauce: [['Salt & pepper', 'to taste']],
        steps: [
          { t: 'Lay the bacon in a cold skillet, then turn the heat to medium.' },
          { t: 'Cook, turning once, until crisp. Move to a plate.', sec: 420 },
          { t: 'Crack the eggs into the bacon fat and fry to your liking.', sec: 180 },
          { t: 'Season and serve together.' }
        ],
        tip: 'Starting bacon in a cold pan renders the fat slowly for crispier strips.' } },

    { id: 'us_omelette', n: 'Cheese Omelette', need: ['egg', 'cheese'],
      art: { v: 'plate', base: '#FFFFFF', top: ['omelet', 'cheesedrip'] },
      real: { serv: '1 serving', time: '10 min', lv: 'Medium',
        ing: [['Eggs', '3'], ['Shredded cheese', '1/4 cup'], ['Butter', '1 tbsp']],
        sauce: [['Salt & pepper', 'a pinch']],
        steps: [
          { t: 'Beat the eggs with salt and pepper.' },
          { t: 'Melt butter in a nonstick pan over medium-low heat and add the eggs.' },
          { t: 'Gently pull the edges toward the center as the eggs set.', sec: 90 },
          { t: 'Sprinkle cheese over one half, fold, and slide onto a plate.', sec: 30 }
        ],
        tip: 'Keep the top slightly soft before folding for a creamy center.' } },

    { id: 'us_salad', n: 'Garden Salad', need: ['lettuce', 'tomato'],
      art: { v: 'bowl', base: '#8FD16A', top: ['lettuceleaf', 'tomatoslice', 'onionsl'] },
      real: { serv: '2 servings', time: '10 min', lv: 'Easy',
        ing: [['Lettuce', '1 small head'], ['Tomatoes', '2'], ['Cucumber', '1/2 (optional)'], ['Red onion', 'a few slices (optional)']],
        sauce: [['Olive oil', '3 tbsp'], ['Vinegar or lemon juice', '1 tbsp'], ['Honey', '1 tsp'], ['Salt & pepper', 'to taste']],
        steps: [
          { t: 'Wash the lettuce and dry it well, then tear into pieces.' },
          { t: 'Cut the tomatoes into wedges and slice the other vegetables.' },
          { t: 'Whisk the dressing ingredients together.' },
          { t: 'Toss everything just before serving.' }
        ],
        tip: 'Dry leaves hold dressing better — a salad spinner makes a big difference.' } },

    { id: 'us_tomsoup', n: 'Tomato Soup', need: ['tomato', 'onion'],
      art: { v: 'bowl', base: '#E5492E', top: ['cream', 'gonion'] },
      real: { serv: '3 servings', time: '30 min', lv: 'Easy',
        ing: [['Canned whole tomatoes', '1 can (28 oz / 800 g)'], ['Onion', '1'], ['Garlic', '2 cloves'], ['Butter', '2 tbsp'], ['Broth', '2 cups'], ['Heavy cream', '1/4 cup (optional)']],
        sauce: [['Sugar', '1 tsp'], ['Salt & pepper', 'to taste']],
        steps: [
          { t: 'Melt butter and cook the chopped onion until soft.', sec: 360 },
          { t: 'Add garlic and cook for 1 minute.', sec: 60 },
          { t: 'Add tomatoes, broth and sugar; simmer.', sec: 900 },
          { t: 'Blend until smooth, stir in the cream and season.' }
        ],
        tip: 'Serve with grilled cheese for dipping — a classic combo.' } },

    { id: 'us_burger', n: 'Cheeseburger', need: ['beef', 'bread', 'cheese', 'lettuce'],
      art: { v: 'plate', base: '#FFFFFF', top: ['burger'] },
      real: { serv: '2 servings', time: '20 min', lv: 'Medium',
        ing: [['Ground beef (80/20)', '1/2 lb (225 g)'], ['Burger buns', '2'], ['Cheese slices', '2'], ['Lettuce', '2 leaves'], ['Tomato & pickles', 'optional']],
        sauce: [['Salt & pepper', 'to taste'], ['Ketchup & mustard', 'to taste']],
        steps: [
          { t: 'Shape the beef into 2 patties slightly wider than the buns. Press a dimple in the center.' },
          { t: 'Season both sides generously with salt and pepper.' },
          { t: 'Cook in a hot skillet, about 3 minutes per side.', sec: 360 },
          { t: 'Top with cheese during the last minute and cover to melt.', sec: 60 },
          { t: 'Toast the buns and build the burger with lettuce and sauces.' }
        ],
        tip: 'The dimple keeps the patty flat instead of puffing up as it cooks.' } },

    { id: 'us_mac', n: 'Mac and Cheese', need: ['pasta', 'cheese'],
      art: { v: 'bowl', base: '#F4B92E', top: ['macaroni'] },
      real: { serv: '3 servings', time: '20 min', lv: 'Easy',
        ing: [['Elbow macaroni', '2 cups (200 g)'], ['Shredded cheddar', '2 cups'], ['Milk', '1 1/2 cups'], ['Butter', '2 tbsp'], ['Flour', '2 tbsp']],
        sauce: [['Salt', 'to taste'], ['Mustard powder', '1/2 tsp (optional)']],
        steps: [
          { t: 'Boil the macaroni in salted water until just tender, then drain.', sec: 480 },
          { t: 'Melt butter in a pot, whisk in the flour and cook for 1 minute.', sec: 60 },
          { t: 'Slowly whisk in the milk and simmer until thickened.', sec: 240 },
          { t: 'Turn off the heat and stir in the cheese until smooth.' },
          { t: 'Fold in the macaroni and season.' }
        ],
        tip: 'Add cheese off the heat so the sauce stays silky instead of grainy.' } },

    { id: 'us_spag', n: 'Spaghetti Bolognese', need: ['pasta', 'beef', 'tomato'],
      art: { v: 'plate', base: '#FFFFFF', top: ['noodle', 'meatsauce', 'gonion'] },
      real: { serv: '4 servings', time: '40 min', lv: 'Medium',
        ing: [['Spaghetti', '14 oz (400 g)'], ['Ground beef', '1 lb (450 g)'], ['Crushed tomatoes', '1 can (28 oz)'], ['Onion', '1'], ['Garlic', '2 cloves'], ['Olive oil', '2 tbsp'], ['Parmesan', 'to serve']],
        sauce: [['Dried oregano', '1 tsp'], ['Salt & pepper', 'to taste']],
        steps: [
          { t: 'Cook the chopped onion in olive oil until soft, then add garlic.', sec: 360 },
          { t: 'Add the beef and brown it, breaking it up.', sec: 360 },
          { t: 'Stir in tomatoes and oregano; simmer gently.', sec: 1200 },
          { t: 'Meanwhile, cook the spaghetti in salted water.', sec: 600 },
          { t: 'Toss the pasta with the sauce and top with parmesan.' }
        ],
        tip: 'Save a splash of pasta water — it helps the sauce cling to the noodles.' } },

    { id: 'us_hash', n: 'Hash Browns', need: ['potato', 'onion'],
      art: { v: 'pan', base: '#E0A84A', top: ['pancake', 'gonion'] },
      real: { serv: '2 servings', time: '20 min', lv: 'Easy',
        ing: [['Potatoes (russet)', '2'], ['Onion', '1/4, grated (optional)'], ['Oil or butter', '2 tbsp']],
        sauce: [['Salt & pepper', 'to taste']],
        steps: [
          { t: 'Grate the potatoes and squeeze out as much water as possible in a towel.' },
          { t: 'Mix with onion, salt and pepper.' },
          { t: 'Spread in a hot oiled skillet and press flat.' },
          { t: 'Cook without stirring until golden, then flip.', sec: 300 },
          { t: 'Cook the other side until crisp.', sec: 240 }
        ],
        tip: 'Squeezing out the water is what makes them crispy.' } },

    { id: 'us_bakedpot', n: 'Loaded Baked Potato', need: ['potato', 'bacon', 'cheese'],
      art: { v: 'plate', base: '#FFFFFF', top: ['potato', 'cheesedrip', 'bacon', 'gonion'] },
      real: { serv: '2 servings', time: '60 min', lv: 'Easy',
        ing: [['Potatoes (russet)', '2'], ['Bacon', '3 strips, cooked'], ['Shredded cheddar', '1/2 cup'], ['Sour cream', '2 tbsp'], ['Green onion', '1']],
        sauce: [['Olive oil & salt', 'for the skin']],
        steps: [
          { t: 'Preheat the oven to 425°F (220°C). Prick the potatoes and rub with oil and salt.' },
          { t: 'Bake until tender.', sec: 2700 },
          { t: 'Split open and fluff the inside with a fork.' },
          { t: 'Top with cheese, crumbled bacon, sour cream and green onion.' }
        ],
        tip: 'Bake directly on the rack for the crispiest skin.' } }
  ]
};
