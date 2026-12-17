/* =========================================================================
   Resources page data - the ONE place to edit. Rendered by resources/index.html.

   PRODUCTS  our own products, each with a "Preorder (no payment)" button that
             saves an email + phone to D1 (POST /api/preorder) so we can reach
             out when it's ready. `id` is what gets stored - don't rename it
             once people have signed up.
             `img` is a portrait thumbnail (about 440x640); `emoji` shows if it's missing.
   PICKS     affiliate links to things we use and like.
   ========================================================================= */
window.PRODUCTS = [
  { id: 'novels',    name: 'Novels',     emoji: '📖', img: '/assets/img/resources/novels.png',
    blurb: 'A set-collecting card game built from the greatest novels of Western literature. Ask the other players for the cards you need, just like Go Fish, and complete sets as you go. Whoever collects the most sets wins.' },
  { id: 'novels-jr', name: 'Novels Jr.', emoji: '🧸', img: '/assets/img/resources/novels-jr.png',
    blurb: 'All the set-collecting fun of Novels, made for younger readers with beloved children\'s classics. It plays like Go Fish: ask for the cards you need, complete your sets, and collect the most to win.' },
  { id: 'circa',     name: 'Circa',      emoji: '⏳', img: '/assets/img/resources/circa.png',
    blurb: 'Flip a card showing a moment in history. Everyone plays the card from their hand they think is closest in date, then all cards flip to reveal the years. The closest card takes them all, and whoever wins the most cards wins the game. 216 cards spanning 3600 BC to 1990 AD.' },
];

window.PICKS = [
  { name: 'ChompSaw', by: 'Chompshop', emoji: '🪚',
    url: 'https://chompshop.com/12900836',
    why: 'A kid-safe power tool that cuts cardboard, so kids can build real 3D projects from boxes you already have. This is an affiliate link, so we earn a small commission if you buy, at no extra cost to you.' },
];

// Affiliate links: say so right in the item's `why` text (FTC wants the disclosure next to the link).
