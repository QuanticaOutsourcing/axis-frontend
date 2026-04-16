const rootImageUrlPrefix = "https://cool-casino.com"

// Import all promotion templates
import {
  halloweenTemplate,
  fallForFeaturesTemplate,
  holdAndWinTemplate,
  referAFriendTemplate,
  goldCoinJackpotsTemplate,
  collectFreeCoinsTemplate
} from './templates/index.js'

const promoData = {
  "cool-casino-promo-previews:034648ec": [
    {
      data: {
        imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/promo-fall-for-features-cool-casino.jpg",
        states: [
          {
            states: ["DE", "PA"],
            country: "US",
            action: "EXCLUDE",
          },
        ],
        imageAlt: "promo-fall-for-features-cool-casino/source.jpg",
        promoUrl: "/promotions/fall-for-features",
        currencyName: "SC",
        descriptionText:
          "NEW: win a FEATURE round on top games! Play selected games, earn prize draw entries and you could be rewarded with a rapid route to wins on two of our hottest slots.",
        templateData: fallForFeaturesTemplate, // Use the fall for features template
      },
      lastUpdated: 1758709028133,
      createdDate: 1758523848082,
      id: "1d621080479444df8f794e0050dbb71c",
      modelId: "710ee444da80441a9c95abb0813a2e38",
      meta: {
        lastPreviewUrl: "",
        kind: "data",
      },
      variations: {},
      name: "Fall for Features",
      query: [],
      testRatio: 1,
      published: "published",
      lastUpdatedBy: "WKOeBnMVBCXwNu8GY91fxN4aGix2",
      firstPublished: 1758523931779,
      createdBy: "WKOeBnMVBCXwNu8GY91fxN4aGix2",
      folders: [],
      rev: "kj38b1hiplq",
    },
    {
      createdDate: 1754989447424,
      id: "9cfb110ca69443d281db38ea1ae465ae",
      name: "Tuesday Hold & Win Tournaments AUG",
      modelId: "710ee444da80441a9c95abb0813a2e38",
      published: "published",
      meta: {
        kind: "data",
        originalContentId:
          "8cfe0b91d84f4635928d2de58d81a79a_50cbf5e0a8f548b1a6371e9d981f1f8f",
        lastPreviewUrl: "",
        winningTest: null,
      },
      query: [],
      data: {
        promoUrl: "/promotions/tuesdays-hold-and-win-tournaments",
        currencyName: "SC",
        imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/promo-hold-and-win-cool-casino.jpg",
        descriptionText:
          "3 Oaks Tournaments are… BACK! Spin and win every Tuesday in our Hold & Win Tournaments. Climb the leaderboard and grab your share of the GC 200,000 and SC 1,000 prize pools!",
        imageAlt: "Promo-hold-and-win-cool-casino/source.jpg",
        states: [
          {
            states: ["HI", "KY", "NY"],
            action: "EXCLUDE",
            country: "US",
          },
        ],
        templateData: holdAndWinTemplate, // Use the hold and win template
      },
      variations: {},
      lastUpdated: 1755086035754,
      firstPublished: 1754989462967,
      testRatio: 1,
      createdBy: "deOTww5SzsWAzSE2hvjYCUpeusR2",
      lastUpdatedBy: "WKOeBnMVBCXwNu8GY91fxN4aGix2",
      folders: [],
      rev: "kj38b1hiplq",
    },
    {
      createdDate: 1706772822170,
      id: "d94e6b41776c4c8282a047497fdec56e",
      name: "Refer a Friend 2025",
      modelId: "710ee444da80441a9c95abb0813a2e38",
      published: "published",
      meta: {
        lastPreviewUrl: "",
        kind: "data",
      },
      query: [],
      data: {
        descriptionText:
          "Invite a friend to play at Cool Casino and receive a reward! Get 6,000 Gold Coins plus FREE 30 Sweepstakes Coins for each friend you bring, collect up to FREE 300 Sweepstakes Coins if you bring 10 friends!",
        promoUrl: "/promotions/refer-a-friend",
        imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/promo-refer-a-friend.jpg",
        currencyName: "SC",
        imageAlt: "Refer a friend to get rewards",
        templateData: referAFriendTemplate, // Use the refer a friend template
      },
      variations: {},
      lastUpdated: 1754403650620,
      firstPublished: 1706772953123,
      testRatio: 1,
      createdBy: "deOTww5SzsWAzSE2hvjYCUpeusR2",
      lastUpdatedBy: "R3LmgMOp0IQdBb3OHGsXwqkdqiv1",
      folders: [],
      rev: "kj38b1hiplq",
    },
    {
      lastUpdatedBy: "eoNbBihquDhuEprA8lbJBXoEDsf2",
      folders: [],
      data: {
        currencyName: "ALL",
        promoUrl: "/promotions/gold-coin-jackpots",
        imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/gold-coin-jackpots-promo.jpg",
        descriptionText:
          "Enter the progressive Gold Mine Jackpot for the chance to hit a minimum GC 1,000,000 prize each week. Plus, stash away a reserve of Gold Coins in My Stash, your very own personal weekly jackpot that could hit up to a 1,000x multiplier.",
        imageAlt: "gold-coin-jackpots-promo",
        templateData: goldCoinJackpotsTemplate, // Use the gold coin jackpots template
      },
      modelId: "710ee444da80441a9c95abb0813a2e38",
      query: [],
      published: "published",
      firstPublished: 1686058833812,
      testRatio: 1,
      lastUpdated: 1691409947665,
      createdDate: 1686058778753,
      createdBy: "BEZeo7XLGwf1QEwaYdYctTglzFf2",
      meta: {
        kind: "data",
        lastPreviewUrl: "",
      },
      variations: {},
      name: "gold-coin-jackpots",
      id: "e15e279639d1482d811be6a0874460e9",
      rev: "kj38b1hiplq",
    },
    {
      lastUpdatedBy: "R3LmgMOp0IQdBb3OHGsXwqkdqiv1",
      folders: [],
      data: {
        currencyName: "SC",
        promoUrl: "/promotions/collect-free-coins",
        imageUrl:
          "https://cool-casino.s3.amazonaws.com/frontend/source-10-10.jpg",
        descriptionText:
          "You can win free Gold Coins (+ FREE Sweepstakes Coins) every week in our free giveaway promotions on social media. Follow us on Facebook, Instagram, X and TikTok to join.",
        imageAlt: "collect-free-coins",
        templateData: collectFreeCoinsTemplate, // Use the collect free coins template
      },
      modelId: "710ee444da80441a9c95abb0813a2e38",
      query: [],
      published: "published",
      firstPublished: 1685622352462,
      testRatio: 1,
      lastUpdated: 1696588993153,
      createdDate: 1685622266411,
      createdBy: "eoNbBihquDhuEprA8lbJBXoEDsf2",
      meta: {
        lastPreviewUrl: "",
        kind: "data",
      },
      variations: {},
      name: "promo-collect-free-coins",
      id: "f3c734924eb84df791db4b0bcc71a0a0",
      rev: "kj38b1hiplq",
    },
    {
      createdDate: 1758709028133,
      id: "halloween-13-games-2025",
      name: "13 Games of Halloween",
      modelId: "710ee444da80441a9c95abb0813a2e38",
      published: "published",
      meta: {
        kind: "data",
        lastPreviewUrl: "",
      },
      query: [],
      data: {
        promoUrl: "/promotions/opt-in?utm_optin=20251001_PRM4426",
        currencyName: "SC",
        imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/halloween-13-games.jpg",
        descriptionText: "Feeling superstitious? Try your luck on our 13 Games of Halloween. Collect up to nine prize draw entries over nine days for the chance to win a share of 2 Million Gold Coins, 5,500 Free Sweepstakes Coins + 20,000 Free SC Spins!",
        imageAlt: "13 Games of Halloween promotion",
        buttonText: "Opt in",
        templateData: halloweenTemplate, // Use the halloween template
      },
      variations: {},
      lastUpdated: 1758709028133,
      firstPublished: 1758709028133,
      testRatio: 1,
      createdBy: "WKOeBnMVBCXwNu8GY91fxN4aGix2",
      lastUpdatedBy: "WKOeBnMVBCXwNu8GY91fxN4aGix2",
      folders: [],
      rev: "kj38b1hiplq",
    },
  ],
};

// Export the promo data
export default promoData;