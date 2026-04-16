'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, Gift, Star } from 'lucide-react';
import type { PromotionData } from '@/lib/services/promotion-service';

interface PromotionCardProps {
  promotion: PromotionData;
  isClaimed?: boolean;
  userStatus?: 'new' | 'accepted' | 'redeemed' | 'expired' | null;
  showCountdown?: boolean;
}

function useCountdown(endDate: Date | null) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    if (!endDate) return;

    function update() {
      const now = new Date();
      const end = new Date(endDate!);
      const diff = end.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeLeft('Expired');
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);

      if (days > 7) {
        setTimeLeft(`${days}d left`);
      } else if (days > 0) {
        setTimeLeft(`${days}d ${hours}h left`);
      } else if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m left`);
      } else {
        setTimeLeft(`${minutes}m left`);
      }
    }

    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, [endDate]);

  return timeLeft;
}

function getStatusBadge(userStatus: PromotionCardProps['userStatus']) {
  switch (userStatus) {
    case 'new':
      return <Badge variant="default">New</Badge>;
    case 'accepted':
      return <Badge variant="secondary">Accepted</Badge>;
    case 'redeemed':
      return <Badge variant="outline">Redeemed</Badge>;
    case 'expired':
      return <Badge variant="destructive">Expired</Badge>;
    default:
      return null;
  }
}

function getTypeBadge(type: string) {
  const typeConfig: Record<string, { label: string; icon: typeof Gift }> = {
    STANDARD: { label: 'Bonus', icon: Gift },
    MISSION: { label: 'Mission', icon: Star },
    COIN_PACKAGE: { label: 'Coin Package', icon: Gift },
    VIP_POINTS: { label: 'VIP', icon: Star },
  };

  const config = typeConfig[type];
  if (!config) return null;

  const Icon = config.icon;
  return (
    <Badge variant="outline" className="text-xs gap-1">
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}

export function PromotionCard({ promotion, isClaimed, userStatus, showCountdown = true }: PromotionCardProps) {
  const countdown = useCountdown(showCountdown ? promotion.endDate : null);

  return (
    <div className="h-full">
      <Link href={`/promotions/${promotion.id}`} className="h-full block">
        <Card className="group hover:shadow-lg hover:shadow-primary/10 hover:scale-101 transition-all duration-300 cursor-pointer overflow-hidden pt-0 h-full flex flex-col">
          {promotion.image && (
            <div className="relative w-full h-48 overflow-hidden">
              <Image
                src={promotion.image}
                alt={promotion.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
              {/* Countdown overlay */}
              {countdown && countdown !== 'Expired' && (
                <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {countdown}
                </div>
              )}
            </div>
          )}
          <CardHeader className="flex-shrink-0">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-lg line-clamp-1">{promotion.title}</CardTitle>
              <div className="flex items-center gap-1 shrink-0">
                {getStatusBadge(userStatus)}
                {isClaimed && !userStatus && <Badge variant="outline">Claimed</Badge>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {getTypeBadge(promotion.type)}
            </div>
            <CardDescription className="line-clamp-3">
              {promotion.excerpt || promotion.description || ''}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col justify-end gap-2">
            {/* Prize info */}
            {(promotion.currency1Highest || promotion.currency2Highest) && (
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                {promotion.currency1Highest != null && (
                  <span>Up to {promotion.currency1Highest.toLocaleString()} GC</span>
                )}
                {promotion.currency2Highest != null && (
                  <span>Up to {promotion.currency2Highest.toLocaleString()} SC</span>
                )}
              </div>
            )}
            {promotion.endDate && (
              <p className="text-xs text-muted-foreground">
                Ends: {new Date(promotion.endDate).toLocaleDateString()}
              </p>
            )}
          </CardContent>
        </Card>
      </Link>
    </div>
  );
}
