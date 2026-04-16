'use client';

import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import {
  setPendingPromotions,
  setActivePromotions,
  selectPendingPromotions,
  selectRealtimeCampaign,
} from '@/lib/redux/slices/promotionSlice';
import { PromotionService } from '@/lib/services/promotion-service';
import { CampaignBanner } from './CampaignBanner';
import { BonusNotification } from './BonusNotification';
import type { UserPromotion } from '@/lib/redux/slices/promotionSlice';

function mapUserPromotionDto(dto: any): UserPromotion {
  return {
    id: dto.id,
    promotionId: dto.promotion,
    title: dto.promotion_details?.title || 'Promotion',
    subtitle: dto.promotion_details?.subtitle || null,
    description: dto.promotion_details?.description || null,
    image: dto.promotion_details?.image || null,
    type: dto.promotion_details?.type || 'STANDARD',
    givenAt: dto.given_at ? new Date(dto.given_at).toISOString() : new Date().toISOString(),
    seenAt: dto.seen_at ? new Date(dto.seen_at).toISOString() : null,
    acceptedAt: dto.accepted_at ? new Date(dto.accepted_at).toISOString() : null,
    expiresAt: dto.expires_at ? new Date(dto.expires_at).toISOString() : null,
    redeemedAt: dto.redeemed_at ? new Date(dto.redeemed_at).toISOString() : null,
    isExpired: dto.isExpired || false,
    grantNode: dto.grant_node,
    ctaText: dto.promotion_details?.cta_text || null,
    ctaHref: dto.promotion_details?.cta_href || null,
  };
}

export function PromotionPopupManager() {
  const { isAuthenticated } = useAuth();
  const dispatch = useAppDispatch();
  const hasFetched = useRef(false);

  // Fetch user promotions on auth
  useEffect(() => {
    if (!isAuthenticated) {
      hasFetched.current = false;
      return;
    }
    if (hasFetched.current) return;
    hasFetched.current = true;

    async function loadUserPromotions() {
      try {
        const [active, unseen] = await Promise.all([
          PromotionService.getActiveUserPromotions(),
          PromotionService.getUnseenPromotions(),
        ]);

        dispatch(setActivePromotions(active.map(mapUserPromotionDto)));
        dispatch(setPendingPromotions(unseen.map(mapUserPromotionDto)));
      } catch (error) {
        console.error('[PromotionPopupManager] Failed to load user promotions:', error);
      }
    }

    loadUserPromotions();
  }, [isAuthenticated, dispatch]);

  return (
    <>
      <BonusNotification />
      <CampaignBanner />
    </>
  );
}
