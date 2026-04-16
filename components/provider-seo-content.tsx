import BGamingSeo from "./seo/bgaming-seo"
import HabaneroSeo from "./seo/habanero-seo"
import RubyPlaySeo from "./seo/rubyplay-seo"
import RelaxGamingSeo from "./seo/relax-gaming-seo"
import FantasmaGamesSeo from "./seo/fantasma-games-seo"
import PlaysonSeo from "./seo/playson-seo"
import ThreeOaksGamingSeo from "./seo/3oaks-gaming-seo"
import BoomingGamesSeo from "./seo/booming-games-seo"
import EvoplaySeo from "./seo/evoplay-seo"
import SlotmillSeo from "./seo/slotmill-seo"
import OctopusSeo from "./seo/octopus-seo"
import KalambaGamesSeo from "./seo/kalamba-games-seo"
import PrintStudiosSeo from "./seo/print-studios-seo"
import SpadeGamingSeo from "./seo/spade-gaming-seo"
import SlotopiaSeo from "./seo/slotopia-seo"
import GamingCorpsSeo from "./seo/gaming-corps-seo"
import AvatarUxSeo from "./seo/avatar-ux-seo"
import SwinttSeo from "./seo/swintt-seo"

interface ProviderSeoContentProps {
  providerId: string
}

export default function ProviderSeoContent({ providerId }: ProviderSeoContentProps) {
  // Map provider IDs to their SEO components
  const seoComponents: Record<string, React.ComponentType> = {
    'bgaming': BGamingSeo,
    'habanero': HabaneroSeo,
    'rubyplay': RubyPlaySeo,
    'relax-gaming': RelaxGamingSeo,
    'fantasma-games': FantasmaGamesSeo,
    'playson': PlaysonSeo,
    '3oaks-gaming': ThreeOaksGamingSeo,
    'booming-games': BoomingGamesSeo,
    'evoplay': EvoplaySeo,
    'slotmill': SlotmillSeo,
    'octopus': OctopusSeo,
    'kalamba-games': KalambaGamesSeo,
    'print-studios': PrintStudiosSeo,
    'spade-gaming': SpadeGamingSeo,
    'slotopia': SlotopiaSeo,
    'gaming-corps': GamingCorpsSeo,
    'avatar-ux': AvatarUxSeo,
    'swintt': SwinttSeo,
  }

  const SeoComponent = seoComponents[providerId]

  if (!SeoComponent) {
    return null
  }

  return <SeoComponent />
}
