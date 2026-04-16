import { PromotionsApi, PublicPromotionResponseDto, PaginatedPublicPromotionResponseDto, CheckPromotionEligibilityResponseDto } from 'corebridge';
import { UserPromotionsApi, UserPromotionResponseDto } from 'corebridge';

export interface PromotionData {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  excerpt: string | null;
  image: string | null;
  type: string;
  enabled: boolean | null;
  ctaText: string | null;
  ctaHref: string | null;
  startDate: Date | null;
  endDate: Date | null;
  displayOrder: number | null;
  conditions: Record<string, any> | null;
  termsAndConditions: string | null;
  redeemButton: string | null;
  playCurrency: string | null;
  currency1Highest: number | null;
  currency2Highest: number | null;
}

function mapPublicPromotion(dto: PublicPromotionResponseDto): PromotionData {
  return {
    id: dto.id,
    title: dto.title,
    subtitle: dto.subtitle,
    description: dto.description,
    excerpt: dto.excerpt,
    image: dto.image,
    type: dto.type,
    enabled: dto.enabled,
    ctaText: dto.cta_text ?? null,
    ctaHref: dto.cta_href ?? null,
    startDate: dto.start_date,
    endDate: dto.end_date,
    displayOrder: dto.display_order,
    conditions: dto.conditions,
    termsAndConditions: dto.terms_and_conditions,
    redeemButton: dto.redeem_button,
    playCurrency: dto.play_currency ?? null,
    currency1Highest: dto.currency_1_highest,
    currency2Highest: dto.currency_2_highest,
  };
}

export class PromotionService {
  static async getAllPromotions(page = 1, limit = 50): Promise<{ promotions: PromotionData[]; total: number }> {
    try {
      const response: PaginatedPublicPromotionResponseDto = await PromotionsApi.findAll({
        page,
        limit,
        sortBy: 'display_order',
        order: 'asc',
        enabled: true,
      });
      return {
        promotions: response.data.map(mapPublicPromotion),
        total: response.total,
      };
    } catch (error) {
      console.error('[PromotionService] Failed to fetch promotions:', error);
      return { promotions: [], total: 0 };
    }
  }

  static async getPromotionById(id: string): Promise<PromotionData | null> {
    try {
      const dto = await PromotionsApi.findOne(id);
      return mapPublicPromotion(dto);
    } catch (error) {
      console.error(`[PromotionService] Failed to fetch promotion ${id}:`, error);
      return null;
    }
  }

  static async checkEligibility(id: string, eventData?: Record<string, any>): Promise<CheckPromotionEligibilityResponseDto | null> {
    try {
      return await PromotionsApi.checkEligibility(id, eventData);
    } catch (error) {
      console.error(`[PromotionService] Failed to check eligibility for ${id}:`, error);
      return null;
    }
  }

  static async claimPromotion(id: string, eventData?: Record<string, any>): Promise<boolean> {
    try {
      const result = await PromotionsApi.claimPromotion(id, eventData);
      return result.granted;
    } catch (error) {
      console.error(`[PromotionService] Failed to claim promotion ${id}:`, error);
      return false;
    }
  }

  static async getActiveUserPromotions(): Promise<UserPromotionResponseDto[]> {
    try {
      return await UserPromotionsApi.getActivePromotions();
    } catch (error) {
      console.error('[PromotionService] Failed to fetch active user promotions:', error);
      return [];
    }
  }

  static async getUnseenPromotions(): Promise<UserPromotionResponseDto[]> {
    try {
      return await UserPromotionsApi.getUnseenPromotions();
    } catch (error) {
      console.error('[PromotionService] Failed to fetch unseen promotions:', error);
      return [];
    }
  }

  static async getUnacceptedPromotions(): Promise<UserPromotionResponseDto[]> {
    try {
      return await UserPromotionsApi.getUnacceptedPromotions();
    } catch (error) {
      console.error('[PromotionService] Failed to fetch unaccepted promotions:', error);
      return [];
    }
  }

  static async markAsSeen(userPromotionId: string): Promise<void> {
    try {
      await UserPromotionsApi.markPromotionAsSeen(userPromotionId);
    } catch (error) {
      console.error(`[PromotionService] Failed to mark promotion ${userPromotionId} as seen:`, error);
    }
  }

  static async acceptPromotion(userPromotionId: string): Promise<UserPromotionResponseDto | null> {
    try {
      return await UserPromotionsApi.acceptPromotion(userPromotionId);
    } catch (error) {
      console.error(`[PromotionService] Failed to accept promotion ${userPromotionId}:`, error);
      return null;
    }
  }

  static async redeemPromotion(userPromotionId: string): Promise<UserPromotionResponseDto | null> {
    try {
      return await UserPromotionsApi.redeemPromotion(userPromotionId);
    } catch (error) {
      console.error(`[PromotionService] Failed to redeem promotion ${userPromotionId}:`, error);
      return null;
    }
  }
}
