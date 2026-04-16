// Import all promotion templates
import {
  halloweenTemplate,
  fallForFeaturesTemplate,
  holdAndWinTemplate,
  referAFriendTemplate,
  goldCoinJackpotsTemplate,
  collectFreeCoinsTemplate
} from './templates/index.js'

// Promo data extracted from HTML structure
const promoData = [
  {
    id: "hallo-wins",
    title: "Hello, WINS",
    description: "Spooky season has taken a terrifying turn with Death Drops and Hallo-Wins! Over 2.8M Gold Coins and 14,000 Free Sweepstakes Coins in a joint Prize Drop and Tourney combo!",
    image: {
      src: "https://cool-casino.s3.amazonaws.com/frontend/promo-death-drops-and-hallowins-cool-casino.jpg",
      alt: "promo-death-drops-and-hallowins-cool-casino",
      width: 360,
      height: 108
    },
    link: "/promotions/death-drops-and-hallowins",
    buttonText: "learn more",
    requireAuth: true,
    templateData: fallForFeaturesTemplate // Use the fall for features template
  },
  {
    id: "howl-o-win-weekends",
    title: "Howl-O-Win Weekends",
    description: "It's spooky season… but there's nothing scary about winning weekends! Any single spin could win you a random prize drop or get you to the top of the leaderboard. Get spinning, start winning!",
    image: {
      src: "https://cool-casino.s3.amazonaws.com/frontend/promo-cool-casino-howl-o-win-weekends.jpg",
      alt: "promo-cool-casino-howl-o-win-weekends",
      width: 360,
      height: 108
    },
    link: "/promotions/howl-o-win-weekends",
    buttonText: "learn more",
    requireAuth: true,
    templateData: fallForFeaturesTemplate // Use the fall for features template
  },
  {
    id: "fall-for-features",
    title: "Fall for Features",
    description: "NEW: win a FEATURE round on top games! Play selected games, earn prize draw entries and you could be rewarded with a rapid route to wins on two of our hottest slots.",
    image: {
      src: "https://cool-casino.s3.amazonaws.com/frontend/promo-fall-for-features-cool-casino.jpg",
      alt: "promo-fall-for-features-cool-casino",
      width: 360,
      height: 108
    },
    link: "/promotions/fall-for-features",
    buttonText: "learn more",
    requireAuth: true,
    templateData: fallForFeaturesTemplate // Use the fall for features template
  },
  {
    id: "tuesdays-hold-and-win-tournaments",
    title: "Tuesdays Hold and Win Tournaments",
    description: "3 Oaks Tournaments are… BACK! Spin and win every Tuesday in our Hold & Win Tournaments. Climb the leaderboard and grab your share of the GC 200,000 and SC 1,000 prize pools!",
    image: {
      src: "https://cool-casino.s3.amazonaws.com/frontend/promo-hold-and-win-cool-casino.jpg",
      alt: "promo-hold-and-win-cool-casino",
      width: 360,
      height: 108
    },
    link: "/promotions/tuesdays-hold-and-win-tournaments",
    buttonText: "learn more",
    requireAuth: true,
    templateData: holdAndWinTemplate // Use the hold and win template
  },
  {
    id: "refer-a-friend",
    title: "Refer a Friend",
    description: "Invite a friend to play at Cool Casino and receive a reward! Get 6,000 Gold Coins plus FREE 30 Sweepstakes Coins for each friend you bring, collect up to FREE 300 Sweepstakes Coins if you bring 10 friends!",
    image: {
      src: "https://cool-casino.s3.amazonaws.com/frontend/source-968-968.jpg",
      alt: "Refer a friend to get rewards",
      width: 360,
      height: 108
    },
    link: "/promotions/refer-a-friend",
    buttonText: "learn more",
    requireAuth: true,
    templateData: referAFriendTemplate // Use the refer a friend template
  },
  {
    id: "gold-coin-jackpots",
    title: "Gold Coin Jackpots",
    description: "Enter the progressive Gold Mine Jackpot for the chance to hit a minimum GC 1,000,000 prize each week. Plus, stash away a reserve of Gold Coins in My Stash, your very own personal weekly jackpot that could hit up to a 1,000x multiplier.",
    image: {
      src: "https://cool-casino.s3.amazonaws.com/frontend/source-969-969.jpg",
      alt: "gold-coin-jackpots-promo",
      width: 360,
      height: 108
    },
    link: "/promotions/gold-coin-jackpots",
    buttonText: "learn more",
    templateData: goldCoinJackpotsTemplate // Use the gold coin jackpots template
  },
  {
    id: "collect-free-coins",
    title: "Collect Free Coins",
    description: "You can win free Gold Coins (+ FREE Sweepstakes Coins) every week in our free giveaway promotions on social media. Follow us on Facebook, Instagram, X and TikTok to join.",
    image: {
      src: "https://cool-casino.s3.amazonaws.com/frontend/source-10-10.jpg",
      alt: "collect-free-coins",
      width: 360,
      height: 108
    },
    link: "/promotions/collect-free-coins",
    buttonText: "learn more",
    requireAuth: true,
    templateData: collectFreeCoinsTemplate // Use the collect free coins template
  },
  // {
  //   id: "halloween-13-games-2025",
  //   title: "13 Games of Halloween",
  //   description: "Feeling superstitious? Try your luck on our 13 Games of Halloween. Collect up to nine prize draw entries over nine days for the chance to win a share of 2 Million Gold Coins, 5,500 Free Sweepstakes Coins + 20,000 Free SC Spins!",
  //   image: {
  //     src: "https://cool-casino.s3.amazonaws.com/frontend/halloween-13-games.jpg",
  //     alt: "13 Games of Halloween promotion",
  //     width: 360,
  //     height: 108
  //   },
  //   link: "/promotions/halloween-13-games-2025",
  //   buttonText: "Opt in",
  //   templateData: halloweenTemplate // Use the halloween template
  // }
];

export default promoData;
