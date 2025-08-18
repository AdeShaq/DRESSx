'use client';

import * as React from 'react';

export type SubscriptionTier = 'free' | 'tier1' | 'tier2' | 'tier3';

export function useSubscription(): { tier: SubscriptionTier } {
  const [tier, setTier] = React.useState<SubscriptionTier>('free');

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const storedCredentialsJSON = localStorage.getItem('user_credentials');
        if (storedCredentialsJSON) {
          const storedCredentials = JSON.parse(storedCredentialsJSON);
          if (storedCredentials.tier) {
            setTier(storedCredentials.tier);
          }
        }
      } catch (error) {
        console.error("Could not parse user credentials from localStorage", error);
      }
    }
  }, []);

  return { tier };
}
