'use client';

import { useAppSelector, useAppDispatch } from '@/lib/redux/hooks';
import { selectRealtimeCampaign, clearRealtimeCampaign } from '@/lib/redux/slices/promotionSlice';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export function CampaignBanner() {
  const campaign = useAppSelector(selectRealtimeCampaign);
  const dispatch = useAppDispatch();

  if (!campaign) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm w-full animate-in slide-in-from-bottom-5 fade-in duration-300">
      <div className="bg-card border border-primary/30 rounded-lg shadow-xl overflow-hidden">
        {campaign.image && (
          <div className="relative w-full h-32">
            <Image
              src={campaign.image}
              alt={campaign.title}
              fill
              className="object-cover"
              sizes="400px"
            />
          </div>
        )}
        <div className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-semibold text-sm">{campaign.title}</h4>
            <button
              onClick={() => dispatch(clearRealtimeCampaign())}
              className="text-muted-foreground hover:text-foreground shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="text-sm text-muted-foreground">{campaign.body}</p>
          {campaign.ctaHref && (
            <Button size="sm" className="w-full" asChild>
              <Link href={campaign.ctaHref}>
                {campaign.ctaText || 'View Offer'}
              </Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
