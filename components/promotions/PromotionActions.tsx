'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Loader2, Gift, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth-context';
import { PromotionService } from '@/lib/services/promotion-service';
import { optimoveTracking } from '@/lib/services/optimove-tracking';

interface PromotionActionsProps {
  promotionId: string;
  ctaText?: string | null;
  ctaHref?: string | null;
  userPromotionId?: string;
}

export function PromotionActions({ promotionId, ctaText, ctaHref, userPromotionId }: PromotionActionsProps) {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [claiming, setClaiming] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const [redeeming, setRedeeming] = useState(false);

  const handleClaim = async () => {
    setClaiming(true);
    const success = await PromotionService.claimPromotion(promotionId);
    setClaiming(false);

    if (success) {
      setClaimed(true);
      optimoveTracking.trackPromotionClaim(promotionId, '');
      toast.success('Promotion claimed successfully!');
    } else {
      toast.error('Could not claim this promotion. You may not be eligible.');
    }
  };

  const handleAccept = async () => {
    if (!userPromotionId) return;
    setAccepting(true);
    const result = await PromotionService.acceptPromotion(userPromotionId);
    setAccepting(false);

    if (result) {
      toast.success('Promotion accepted!');
    } else {
      toast.error('Could not accept this promotion.');
    }
  };

  const handleRedeem = async () => {
    if (!userPromotionId) return;
    setRedeeming(true);
    const result = await PromotionService.redeemPromotion(userPromotionId);
    setRedeeming(false);

    if (result) {
      toast.success('Promotion redeemed! Check your balance.');
    } else {
      toast.error('Could not redeem this promotion.');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex justify-center">
        <Button size="lg" className="px-8" onClick={() => router.push('/login')}>
          Log In to Claim
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap justify-center gap-3">
      {/* CTA link button */}
      {ctaHref && (
        <Button size="lg" className="px-8" asChild>
          <a href={ctaHref}>
            {ctaText || 'Learn More'}
            <ExternalLink className="ml-2 h-4 w-4" />
          </a>
        </Button>
      )}

      {/* Claim button */}
      {!claimed && !userPromotionId && (
        <Button
          size="lg"
          className="px-8"
          onClick={handleClaim}
          disabled={claiming}
        >
          {claiming ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Gift className="mr-2 h-4 w-4" />
          )}
          {claiming ? 'Claiming...' : 'Claim Promotion'}
        </Button>
      )}

      {claimed && (
        <Button size="lg" className="px-8" variant="secondary" disabled>
          Claimed
        </Button>
      )}

      {/* Accept button for user promotions */}
      {userPromotionId && (
        <Button
          size="lg"
          variant="outline"
          className="px-6"
          onClick={handleAccept}
          disabled={accepting}
        >
          {accepting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {accepting ? 'Accepting...' : 'Accept'}
        </Button>
      )}

      {/* Redeem button for user promotions */}
      {userPromotionId && (
        <Button
          size="lg"
          className="px-6"
          onClick={handleRedeem}
          disabled={redeeming}
        >
          {redeeming ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {redeeming ? 'Redeeming...' : 'Redeem'}
        </Button>
      )}
    </div>
  );
}
