'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { PromotionService } from '@/lib/services/promotion-service';
import type { CheckPromotionEligibilityResponseDto } from 'corebridge';

interface PromotionEligibilityProps {
  promotionId: string;
}

export function PromotionEligibility({ promotionId }: PromotionEligibilityProps) {
  const { isAuthenticated } = useAuth();
  const [eligibility, setEligibility] = useState<CheckPromotionEligibilityResponseDto | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;

    async function check() {
      setLoading(true);
      const result = await PromotionService.checkEligibility(promotionId);
      setEligibility(result);
      setLoading(false);
    }
    check();
  }, [promotionId, isAuthenticated]);

  if (!isAuthenticated) return null;

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Checking eligibility...</span>
      </div>
    );
  }

  if (!eligibility) return null;

  return (
    <div className={`flex items-center gap-2 p-3 rounded-lg text-sm ${
      eligibility.isEligible
        ? 'bg-green-500/10 text-green-600 dark:text-green-400'
        : 'bg-muted text-muted-foreground'
    }`}>
      {eligibility.isEligible ? (
        <>
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{eligibility.message || 'You are eligible for this promotion!'}</span>
        </>
      ) : (
        <>
          <XCircle className="h-4 w-4 shrink-0" />
          <span>{eligibility.message || 'You are not currently eligible for this promotion.'}</span>
        </>
      )}
    </div>
  );
}
