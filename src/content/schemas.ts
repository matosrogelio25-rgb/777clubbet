import { z } from 'zod';
export const schemas = {
  pages: {
    home: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "title": z.string(),
        "highlight": z.string(),
        "subtitle": z.string(),
        "cta": z.string()
      }),
      "stats": z.array(z.object({
        "id": z.string(),
        "value": z.string(),
        "label": z.string()
      })),
      "promoCard": z.object({
        "eyebrow": z.string(),
        "title": z.string(),
        "subtitle": z.string()
      }),
      "vipCard": z.object({
        "eyebrow": z.string(),
        "title": z.string(),
        "subtitle": z.string()
      }),
      "hotGamesLabel": z.string(),
      "liveCasinoLabel": z.string(),
      "seeAllLabel": z.string()
    }),
    responsible_gaming: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "title": z.string(),
        "subtitle": z.string()
      }),
      "commitment": z.object({
        "heading": z.string(),
        "body": z.array(z.object({
          "id": z.string(),
          "text": z.string()
        }))
      }),
      "tools": z.object({
        "heading": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "icon": z.string(),
          "title": z.string(),
          "description": z.string()
        }))
      }),
      "warning_signs": z.object({
        "heading": z.string(),
        "intro": z.string(),
        "signs": z.array(z.object({
          "id": z.string(),
          "text": z.string()
        }))
      }),
      "resources": z.object({
        "heading": z.string(),
        "intro": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "name": z.string(),
          "description": z.string(),
          "contact": z.string(),
          "url": z.string()
        }))
      }),
      "cta": z.object({
        "heading": z.string(),
        "body": z.string(),
        "primaryLabel": z.string(),
        "secondaryLabel": z.string()
      }),
      "minAge": z.string(),
      "tagline": z.string()
    }),
    promotions: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "title": z.string(),
        "subtitle": z.string()
      }),
      "welcome": z.object({
        "badge": z.string(),
        "title": z.string(),
        "headline": z.string(),
        "description": z.string(),
        "steps": z.array(z.object({
          "id": z.string(),
          "step": z.string(),
          "label": z.string(),
          "detail": z.string()
        })),
        "terms": z.string(),
        "cta": z.string()
      }),
      "promotions": z.array(z.object({
        "id": z.string(),
        "badge": z.string(),
        "title": z.string(),
        "description": z.string(),
        "highlight": z.string(),
        "terms": z.string()
      })),
      "vip": z.object({
        "heading": z.string(),
        "subheading": z.string(),
        "tiers": z.array(z.object({
          "id": z.string(),
          "name": z.string(),
          "requirement": z.string(),
          "perks": z.array(z.string())
        }))
      }),
      "cta": z.object({
        "heading": z.string(),
        "body": z.string(),
        "primaryLabel": z.string(),
        "secondaryLabel": z.string()
      })
    }),
    vip: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "title": z.string(),
        "subtitle": z.string()
      }),
      "tiers": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "points": z.string(),
        "cashback": z.string(),
        "withdrawalLimit": z.string(),
        "depositLimit": z.string(),
        "support": z.string(),
        "manager": z.boolean(),
        "exclusiveGames": z.boolean(),
        "perks": z.array(z.string())
      })),
      "benefits": z.array(z.object({
        "id": z.string(),
        "icon": z.string(),
        "title": z.string(),
        "description": z.string()
      })),
      "howItWorks": z.object({
        "heading": z.string(),
        "steps": z.array(z.object({
          "id": z.string(),
          "step": z.string(),
          "title": z.string(),
          "detail": z.string()
        }))
      }),
      "cta": z.object({
        "heading": z.string(),
        "body": z.string(),
        "primaryLabel": z.string(),
        "secondaryLabel": z.string()
      })
    }),
    games: z.object({
      "PROVIDERS": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "color": z.string()
      })),
      "CATEGORIES": z.array(z.string())
    }),
    wallet: z.object({
      "title": z.string(),
      "tabs": z.object({
        "overview": z.string(),
        "deposit": z.string(),
        "withdraw": z.string()
      }),
      "deposit": z.object({
        "heading": z.string(),
        "minNote": z.string(),
        "cashappLabel": z.string(),
        "usdtLabel": z.string(),
        "amountPlaceholder": z.string(),
        "refPlaceholder": z.string(),
        "submitLabel": z.string(),
        "addressLabel": z.string()
      }),
      "withdraw": z.object({
        "heading": z.string(),
        "minNote": z.string(),
        "cashappLabel": z.string(),
        "usdtLabel": z.string(),
        "amountPlaceholder": z.string(),
        "addressPlaceholder": z.string(),
        "submitLabel": z.string()
      }),
      "history": z.object({
        "heading": z.string(),
        "emptyLabel": z.string()
      }),
      "TABS": z.array(z.object({
        "id": z.string(),
        "label": z.string()
      }))
    }),
    play: z.object({
      "demoLabel": z.string(),
      "realLabel": z.string(),
      "loadingText": z.string(),
      "errorHeading": z.string(),
      "tryAgainLabel": z.string(),
      "backLabel": z.string(),
      "demoBarHeading": z.string(),
      "demoBarSub": z.string(),
      "playRealLabel": z.string()
    }),
    profile: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "tabs": z.object({
        "overview": z.string(),
        "history": z.string(),
        "settings": z.string()
      }),
      "stats": z.object({
        "balance": z.string(),
        "deposits": z.string(),
        "referrals": z.string()
      }),
      "playerInfo": z.object({
        "heading": z.string(),
        "playerId": z.string(),
        "email": z.string(),
        "memberSince": z.string(),
        "status": z.string(),
        "statusValue": z.string()
      }),
      "quickActions": z.object({
        "wallet": z.string(),
        "referrals": z.string(),
        "vip": z.string(),
        "promos": z.string()
      }),
      "referralCard": z.object({
        "label": z.string()
      }),
      "history": z.object({
        "heading": z.string(),
        "totalDeposited": z.string(),
        "totalWithdrawn": z.string(),
        "empty": z.string(),
        "emptyLink": z.string()
      }),
      "settings": z.object({
        "accountHeading": z.string(),
        "displayName": z.string(),
        "displayNameSub": z.string(),
        "emailLabel": z.string(),
        "emailStatus": z.string(),
        "changePassword": z.string(),
        "changePasswordSub": z.string(),
        "comingSoon": z.string(),
        "prefsHeading": z.string(),
        "notifications": z.string(),
        "notificationsSub": z.string(),
        "responsibleGaming": z.string(),
        "responsibleGamingSub": z.string(),
        "signOut": z.string()
      })
    }),
    admin: z.object({
      "meta": z.object({
        "title": z.string(),
        "description": z.string()
      }),
      "header": z.object({
        "label": z.string(),
        "refresh": z.string()
      }),
      "tabs": z.object({
        "dashboard": z.string(),
        "users": z.string(),
        "games": z.string(),
        "transactions": z.string(),
        "settings": z.string()
      }),
      "kpis": z.object({
        "totalPlayers": z.string(),
        "totalDeposited": z.string(),
        "totalWithdrawn": z.string(),
        "netRevenue": z.string(),
        "pendingTransactions": z.string(),
        "pendingTransactionsSub": z.string(),
        "activeGames": z.string()
      }),
      "dashboard": z.object({
        "recentHeading": z.string(),
        "viewAll": z.string(),
        "empty": z.string()
      }),
      "users": z.object({
        "noName": z.string(),
        "adminBadge": z.string(),
        "empty": z.string()
      }),
      "games": z.object({
        "active": z.string(),
        "disabled": z.string(),
        "empty": z.string()
      }),
      "transactions": z.object({
        "empty": z.string()
      }),
      "settings": z.object({
        "credentialsHeading": z.string(),
        "demoMode": z.string(),
        "credentialsNote": z.string(),
        "siteHeading": z.string(),
        "siteName": z.string(),
        "minDeposit": z.string(),
        "minWithdrawal": z.string(),
        "depositMethods": z.string(),
        "gameProviders": z.string(),
        "quickLinksHeading": z.string()
      }),
      "error": z.object({
        "heading": z.string(),
        "backHome": z.string()
      }),
      "loading": z.string()
    })
  }
};
export type Schemas = typeof schemas;