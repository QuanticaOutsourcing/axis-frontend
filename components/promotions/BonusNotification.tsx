'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';
import { useAppSelector, useAppDispatch } from '@/lib/redux/hooks';
import { selectPendingPromotions, updatePromotion } from '@/lib/redux/slices/promotionSlice';
import { PromotionService } from '@/lib/services/promotion-service';

export function BonusNotification() {
  const pendingPromotions = useAppSelector(selectPendingPromotions);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const unseenPromos = pendingPromotions.filter(p => !p.seenAt);
    
    unseenPromos.forEach((promo) => {
      toast.success(
        `New bonus: ${promo.title}`,
        {
          description: promo.description || 'You received a new promotion!',
          duration: 8000,
          action: promo.ctaHref ? {
            label: promo.ctaText || 'View',
            onClick: () => {
              window.location.href = promo.ctaHref || `/promotions/${promo.promotionId}`;
            },
          } : undefined,
        }
      );

      PromotionService.markAsSeen(promo.id);
      dispatch(updatePromotion({
        id: promo.id,
        changes: { seenAt: new Date().toISOString() },
      }));
    });
  }, [pendingPromotions, dispatch]);

  return null;
}
