# Missions System Integration Guide

Guida completa per integrare il sistema Missions su un frontend differente.

## Indice

1. [Panoramica del Sistema](#panoramica-del-sistema)
2. [Architettura](#architettura)
3. [API Endpoints](#api-endpoints)
4. [Tipi e Interfacce](#tipi-e-interfacce)
5. [Modalità di Visualizzazione](#modalità-di-visualizzazione)
6. [Template e Theming](#template-e-theming)
7. [Flusso di Integrazione](#flusso-di-integrazione)
8. [Componenti UI](#componenti-ui)
9. [Progressione Missioni](#progressione-missioni)
10. [Deep Linking](#deep-linking)
11. [Currency Switching](#currency-switching)
12. [Best Practices](#best-practices)

---

## Panoramica del Sistema

Il sistema Missions permette di presentare sfide/obiettivi agli utenti. Le missioni possono essere:
- **Standalone**: Missioni singole non raggruppate
- **In Folder**: Missioni raggruppate in cartelle tematiche
- **Calendar**: Missioni giornaliere in stile "calendario dell'avvento"

### Caratteristiche Principali

- **Configurazione dinamica** dal backend (template, colori, testi)
- **Progress tracking** per obiettivi numerici (bet count, deposit, wins, ecc.)
- **Due layout principali**: Mission Hub (griglia) e Calendar (carousel giornaliero)
- **Supporto folder** per raggruppare missioni correlate
- **Currency filtering** per missioni GC/SC specifiche
- **Deep linking** per aprire le missioni da URL esterni

---

## Architettura

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                     │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────┐     ┌─────────────────────┐                │
│  │ DynamicMissionServer│────▶│ DynamicMissionClient│                │
│  │   (Server-side)     │     │   (Client-side)     │                │
│  └─────────────────────┘     └──────────┬──────────┘                │
│                                         │                            │
│                    ┌────────────────────┼────────────────────┐       │
│                    ▼                    ▼                    ▼       │
│           ┌───────────────┐   ┌───────────────┐   ┌───────────────┐ │
│           │ MissionLayout1│   │CalendarLayout │   │   Folders     │ │
│           │  (Hub/Grid)   │   │  (Calendar)   │   │  (Drill-down) │ │
│           └───────────────┘   └───────────────┘   └───────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         COREBRIDGE SDK                               │
├─────────────────────────────────────────────────────────────────────┤
│  MissionSettingsApi  │  MissionsApi  │  MissionConfigurationsApi    │
│  PromotionFoldersApi │                                               │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
                          ┌─────────────────┐
                          │   Backend API   │
                          └─────────────────┘
```

---

## API Endpoints

### Global Settings

```typescript
// GET impostazioni globali delle missioni
MissionSettingsApi.getGlobalSettings(): Promise<MissionSettingsDto>

interface MissionSettingsDto {
  sidebar_cta_action: SidebarCtaAction;  // 'MISSION_HUB' | 'FOLDER' | 'NONE'
  sidebar_cta_text: string | null;       // Testo pulsante sidebar
  sidebar_cta_icon: string | null;       // Icona (Lucide name o URL)
  sidebar_cta_icon_type: string;         // 'ICON' | 'IMAGE'
  sidebar_linked_folder_id: string | null; // ID folder (per mode FOLDER)
  mission_configuration_id: string | null; // ID configurazione template
}

enum SidebarCtaAction {
  MISSION_HUB = 'MISSION_HUB',  // Mostra hub con tutti i folder + standalone
  FOLDER = 'FOLDER',            // Mostra direttamente un folder specifico
  NONE = 'NONE'                 // Non mostrare il pulsante missioni
}
```

### Mission Configurations

```typescript
// GET configurazione template specifica
MissionConfigurationsApi.findOne(id: string): Promise<MissionConfigurationDto>

interface MissionConfigurationDto {
  id: string;
  templateId: string;           // 'mission-hub' | 'calendar-layout'
  templateParameters: TemplateParameters;  // Parametri di theming
  name?: string;
  description?: string;
}

// TemplateParameters contiene tutti i colori/testi personalizzabili
interface TemplateParameters {
  [key: string]: string | number | boolean | null;
  // Esempi:
  dialog_border_color?: string;
  dialog_content_background?: string;
  dialog_title?: string;
  dialog_subtitle?: string;
  // ... molti altri parametri (vedi sezione Template)
}
```

### Missions Data

```typescript
// GET progresso missioni dell'utente (tutte le missioni)
MissionsApi.getMissionProgress(): Promise<{
  missions: MissionDto[];
}>

// GET progresso missioni di un folder specifico
MissionsApi.getFolderMissionProgress(
  folderId: string,
  currencyId?: string  // Opzionale: filtra per currency
): Promise<{
  folder: FolderResponseDto;
  missions: MissionDto[];
}>
```

### Folders

```typescript
// GET tutti i folder
PromotionFoldersApi.findAll(options?: { limit?: number }): Promise<{
  folders: FolderResponseDto[];
}>

interface FolderResponseDto {
  id: string;
  name: string;
  description?: string;
  image?: string;
  type: FolderType;  // 'STANDARD' | 'CALENDAR'
  mission_configuration_id?: string;  // Per theming specifico
  order?: number;
}

enum FolderType {
  STANDARD = 'STANDARD',
  CALENDAR = 'CALENDAR'
}
```

---

## Tipi e Interfacce

### MissionDto

```typescript
interface MissionDto {
  promotionId: string;              // ID univoco della missione
  title: string;                    // Titolo missione
  description?: string;             // Descrizione
  cta_text?: string;                // Testo pulsante CTA
  cta_href?: string;                // Link CTA
  isComplete: boolean;              // true se completata
  order?: number;                   // Ordine di visualizzazione
  
  // Path contiene i nodi con requisiti e progresso
  path: MissionPath;
  
  // Dati promozione associata
  promotion?: {
    id?: string;
    folder_id?: string;             // ID del folder contenitore
    image?: string;                 // Immagine header
    subtitle?: string;              // Sottotitolo/reward text
    redeem_button?: string;         // Testo pulsante alternativo
    start_date?: string | Date;     // Data inizio (per calendar)
    end_date?: string | Date;       // Data fine (per calendar)
  };
}
```

### MissionPath e Nodes

```typescript
interface MissionPath {
  nodes: { [nodeId: string]: MissionPathNodeDto };
  edges: MissionPathEdge[];
}

interface MissionPathNodeDto {
  id: string;
  type: string;  // 'BetCount' | 'Deposit' | 'WinCount' | 'LossCount' | 'LoginStreak' | etc.
  data?: {
    currency?: string;      // 'GC' | 'SC' | 'FC' (FC = SC on display)
    isCountMode?: boolean;  // true = count bets, false = bet amount
  };
  requirements?: MissionRequirement[];
}

interface MissionRequirement {
  type: string;               // Stesso del node type
  current: number | string;   // Valore attuale
  required: number | string;  // Valore richiesto (es. ">= 20" o 20)
  isSatisfied?: boolean;      // true se requisito soddisfatto
}
```

### Trackable Node Types

```typescript
type TrackableNodeType = 
  | 'BetCount'     // Numero o ammontare scommesse
  | 'Deposit'      // Ammontare depositi
  | 'WinCount'     // Numero o ammontare vincite
  | 'LossCount'    // Numero o ammontare perdite
  | 'LoginStreak'; // Streak login giornaliero
```

---

## Modalità di Visualizzazione

### 1. MISSION_HUB Mode

Mostra un hub centrale con:
- **Folders**: Card cliccabili che aprono un dialog secondario
- **Standalone Missions**: Missioni non in alcun folder

```typescript
// Flusso MISSION_HUB
async function loadMissionHub() {
  // 1. Carica settings globali
  const settings = await MissionSettingsApi.getGlobalSettings();
  
  if (settings.sidebar_cta_action !== SidebarCtaAction.MISSION_HUB) {
    return null;
  }
  
  // 2. Carica config template (opzionale)
  let templateData = null;
  if (settings.mission_configuration_id) {
    const config = await MissionConfigurationsApi.findOne(
      settings.mission_configuration_id
    );
    templateData = {
      templateId: config.templateId,
      templateParameters: config.templateParameters,
      missionConfigurationId: config.id,
    };
  }
  
  // 3. Carica folders e missioni in parallelo
  const [foldersResponse, missionsResponse] = await Promise.all([
    PromotionFoldersApi.findAll({ limit: 100 }),
    MissionsApi.getMissionProgress()
  ]);
  
  // 4. Filtra standalone (missioni senza folder)
  const standaloneMissions = missionsResponse.missions
    .filter(m => !m.promotion?.folder_id)
    .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity));
  
  return {
    templateData,
    folders: foldersResponse.folders,
    standaloneMissions,
  };
}
```

### 2. FOLDER Mode

Apre direttamente un folder specifico (bypassando l'hub):

```typescript
// Flusso FOLDER
async function loadFolderDirect(linkedFolderId: string) {
  // 1. Carica info folder e missioni
  const response = await MissionsApi.getFolderMissionProgress(linkedFolderId);
  
  // 2. Carica config template del folder
  let templateData = null;
  if (response.folder.mission_configuration_id) {
    const config = await MissionConfigurationsApi.findOne(
      response.folder.mission_configuration_id
    );
    templateData = {
      templateId: config.templateId,  // 'calendar-layout' per CALENDAR type
      templateParameters: config.templateParameters,
      missionConfigurationId: config.id,
    };
  } else {
    // Default template basato sul tipo folder
    templateData = {
      templateId: response.folder.type === FolderType.CALENDAR 
        ? 'calendar-layout' 
        : 'mission-hub',
      templateParameters: {},
      missionConfigurationId: '',
    };
  }
  
  // 3. Ordina missioni
  const missions = response.missions.sort(
    (a, b) => (a.order ?? Infinity) - (b.order ?? Infinity)
  );
  
  return {
    folder: response.folder,
    templateData,
    missions,
  };
}
```

### 3. Folder Drill-Down

Quando un folder viene cliccato nell'hub, apri un secondo dialog:

```typescript
async function handleFolderClick(folder: FolderResponseDto) {
  // 1. Carica config del folder specifico
  let templateData = null;
  if (folder.mission_configuration_id) {
    const config = await MissionConfigurationsApi.findOne(
      folder.mission_configuration_id
    );
    templateData = {
      templateId: config.templateId,
      templateParameters: config.templateParameters,
      missionConfigurationId: config.id,
    };
  } else {
    templateData = {
      templateId: folder.type === FolderType.CALENDAR 
        ? 'calendar-layout' 
        : 'mission-hub',
      templateParameters: {},
      missionConfigurationId: '',
    };
  }
  
  // 2. Carica missioni del folder
  const response = await MissionsApi.getFolderMissionProgress(folder.id);
  
  // 3. Ordina per data (calendar) o order
  const missions = response.missions.sort((a, b) => {
    const aStart = a.promotion?.start_date;
    const bStart = b.promotion?.start_date;
    if (aStart && bStart) {
      return new Date(aStart).getTime() - new Date(bStart).getTime();
    }
    return (a.order ?? Infinity) - (b.order ?? Infinity);
  });
  
  return { templateData, missions };
}
```

---

## Template e Theming

### Template Disponibili

| Template ID | Descrizione | Use Case |
|-------------|-------------|----------|
| `mission-hub` | Griglia orizzontale con card missione | Missioni standard, hub |
| `calendar-layout` | Carousel giornaliero con griglia calendario | Advent calendar, daily missions |

### Parametri Template Comuni

#### Dialog Parameters

```typescript
interface DialogParameters {
  dialog_border_color: string;           // Bordo dialog
  dialog_content_background: string;     // Background (gradient/color)
  dialog_title: string;                  // Titolo principale
  dialog_subtitle: string;               // Sottotitolo
  dialog_description: string;            // Descrizione
  dialog_image: string;                  // Immagine header
  dialog_image_position: string;         // 'center' | 'top' | etc.
  dialog_image_position_x: number | null; // Override X (0-100%)
  dialog_image_position_y: number | null; // Override Y (0-100%)
  dialog_header_overlay: string;         // 'dark-gradient' | 'dark-solid' | 'light-gradient' | 'none'
  dialog_header_gradient: string;        // Custom gradient CSS
}
```

#### Card Parameters

```typescript
interface CardParameters {
  card_border_color: string;             // Bordo card
  card_background_color: string;         // Background card
  card_header_gradient: string;          // Gradient su immagine header
  card_accent_color: string;             // Colore accent (badge)
  card_accent2_color: string;            // Colore shadow
  card_description_text_color: string;   // Colore testo descrizione
  card_completed_overlay_color: string;  // Overlay su card completate
  card_checkmark_color: string;          // Colore checkmark completato
}
```

#### Calendar-Specific Parameters

```typescript
interface CalendarParameters {
  // Grid
  calendar_text_color: string;           // Colore numero giorni
  calendar_border_color: string;         // Bordo celle inattive
  calendar_completed_color: string;      // Colore giorni completati
  calendar_locked_color: string;         // Colore giorni futuri
  
  // Current Day
  calendar_current_day_background: string;
  calendar_current_day_border_color: string;
  calendar_current_day_text_color: string;
  
  // Final Day (special styling)
  calendar_final_day_border_color: string;
  calendar_final_day_glow: string;       // Box-shadow CSS
  calendar_final_day_background: string;
  
  // Active Card
  calendar_highlighted_border_color: string;
  calendar_highlighted_text_color: string;
}
```

#### Progress Parameters

```typescript
interface ProgressParameters {
  progress_background_color: string;
  progress_border_color: string;
  progress_icon_color: string;
  progress_title_color: string;
  progress_current_color: string;
  progress_required_color: string;
  progress_bar_fill_color: string;
  progress_bar_empty_color: string;
  progress_count_text_color: string;
}
```

#### Currency Switcher Parameters

```typescript
interface CurrencySwitcherParameters {
  currency_switcher_enabled: boolean;    // Mostra/nascondi toggle
  currency_switcher_default: 'GC' | 'SC'; // Default selezionato
  currency_switcher_label_text: string;  // "{currency} CALENDAR ACTIVE"
  currency_switcher_label_color: string; // Colore label
}
```

---

## Flusso di Integrazione

### Step 1: Inizializzazione

```typescript
// All'avvio app, verifica se mostrare pulsante missioni
async function initMissions() {
  try {
    const settings = await MissionSettingsApi.getGlobalSettings();
    
    if (settings.sidebar_cta_action === SidebarCtaAction.NONE) {
      return { shouldRender: false };
    }
    
    return {
      shouldRender: true,
      action: settings.sidebar_cta_action,
      ctaText: settings.sidebar_cta_text || "Cosmic Missions",
      ctaIcon: settings.sidebar_cta_icon,
      ctaIconType: settings.sidebar_cta_icon_type,
      linkedFolderId: settings.sidebar_linked_folder_id,
      configId: settings.mission_configuration_id,
    };
  } catch (error) {
    console.error('Failed to init missions:', error);
    return { shouldRender: false };
  }
}
```

### Step 2: Pre-fetch Data

```typescript
// Prefetch data in background dopo init
async function prefetchMissionsData(config: MissionConfig) {
  const { action, linkedFolderId, configId } = config;
  
  // Carica template config
  let templateData = null;
  if (configId) {
    const templateConfig = await MissionConfigurationsApi.findOne(configId);
    templateData = {
      templateId: templateConfig.templateId,
      templateParameters: templateConfig.templateParameters,
      missionConfigurationId: templateConfig.id,
    };
  }
  
  if (action === SidebarCtaAction.FOLDER && linkedFolderId) {
    // FOLDER mode: carica missioni del folder
    const response = await MissionsApi.getFolderMissionProgress(linkedFolderId);
    return {
      templateData,
      missions: sortMissions(response.missions),
    };
  }
  
  if (action === SidebarCtaAction.MISSION_HUB) {
    // HUB mode: carica folders e standalone
    const [folders, missions] = await Promise.all([
      PromotionFoldersApi.findAll({ limit: 100 }),
      MissionsApi.getMissionProgress(),
    ]);
    
    const standalone = missions.missions
      .filter(m => !m.promotion?.folder_id)
      .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity));
    
    return {
      templateData,
      folders: folders.folders,
      standaloneMissions: standalone,
    };
  }
  
  return { templateData };
}
```

### Step 3: Rendering

```typescript
function MissionsButton({ config, prefetchedData }) {
  const [isOpen, setIsOpen] = useState(false);
  
  const handleClick = () => {
    setIsOpen(true);
  };
  
  const renderLayout = () => {
    const { templateId } = prefetchedData.templateData;
    
    switch (templateId) {
      case 'calendar-layout':
        return (
          <CalendarLayout
            templateParameters={prefetchedData.templateData.templateParameters}
            missions={prefetchedData.missions}
            loading={false}
            isOpen={isOpen}
            onOpenChange={setIsOpen}
          />
        );
      
      case 'mission-hub':
      default:
        return (
          <MissionHubLayout
            templateParameters={prefetchedData.templateData.templateParameters}
            missions={prefetchedData.standaloneMissions}
            folders={prefetchedData.folders}
            loading={false}
            isOpen={isOpen}
            onOpenChange={setIsOpen}
            onFolderClick={handleFolderClick}
          />
        );
    }
  };
  
  return (
    <>
      <button onClick={handleClick}>
        {config.ctaText}
      </button>
      {renderLayout()}
    </>
  );
}
```

---

## Componenti UI

### Mission Card

Elementi di una card missione:

```tsx
<MissionCard>
  {/* Badge numero missione */}
  <MissionBadge>MISSION {number}</MissionBadge>
  
  {/* Immagine header con gradient overlay */}
  <CardHeader>
    <Image src={mission.promotion?.image} />
    <GradientOverlay />
    <Title>{mission.title}</Title>
  </CardHeader>
  
  {/* Separatore */}
  <Separator />
  
  {/* Contenuto */}
  <CardContent>
    <Description>{mission.description}</Description>
    
    {/* Progress display per nodi tracciabili */}
    {hasTrackableNode(mission) && (
      <MissionProgressionDisplay mission={mission} />
    )}
    
    {/* CTA Button */}
    <CTAButton 
      href={mission.cta_href}
      disabled={!mission.cta_href || mission.isComplete}
    >
      {mission.cta_text}
    </CTAButton>
  </CardContent>
  
  {/* Overlay completamento */}
  {mission.isComplete && (
    <CompletedOverlay>
      <CheckmarkIcon />
    </CompletedOverlay>
  )}
</MissionCard>
```

### Calendar Layout

Struttura del layout calendario:

```tsx
<CalendarDialog>
  {/* Header con immagine */}
  <DialogHeader>
    <BackgroundImage src={dialogImage} />
    <Overlay />
    
    {/* Currency Switcher (opzionale) */}
    {currencySwitcherEnabled && (
      <CurrencySwitcher 
        value={selectedCurrency}
        onChange={handleCurrencyChange}
      />
    )}
    
    <Title>{dialogTitle}</Title>
  </DialogHeader>
  
  {/* Descrizione */}
  <Description>{dialogSubtitle} {dialogDescription}</Description>
  
  {/* Carousel missioni */}
  <MissionCarousel>
    <PreviousCard mission={prevMission} inactive />
    <CurrentCard mission={currentMission} active />
    <NextCard mission={nextMission} inactive />
  </MissionCarousel>
  
  {/* Griglia calendario */}
  <CalendarGrid>
    {days.map(day => (
      <CalendarDay
        key={day}
        number={day}
        isCompleted={isDayCompleted(day)}
        isCurrent={isDayCurrent(day)}
        isAvailable={isDayAvailable(day)}
        isFinalDay={day === totalDays}
      />
    ))}
  </CalendarGrid>
</CalendarDialog>
```

---

## Progressione Missioni

### Tipi di Nodi Tracciabili

```typescript
// Controlla se una missione ha nodi tracciabili
function hasTrackableNode(mission: MissionDto): boolean {
  const trackableTypes = ['BetCount', 'Deposit', 'WinCount', 'LossCount', 'LoginStreak'];
  
  for (const nodeId in mission.path.nodes) {
    const node = mission.path.nodes[nodeId];
    if (trackableTypes.includes(node.type)) {
      return true;
    }
  }
  return false;
}

// Trova tutti i nodi tracciabili
function findTrackableNodes(mission: MissionDto) {
  const nodes = mission.path.nodes;
  const trackableNodes = [];
  
  for (const nodeId in nodes) {
    const node = nodes[nodeId];
    const trackableTypes = ['BetCount', 'Deposit', 'WinCount', 'LossCount', 'LoginStreak'];
    
    if (trackableTypes.includes(node.type)) {
      trackableNodes.push({ node, type: node.type });
    }
  }
  
  return trackableNodes;
}
```

### Parsing Progress Values

```typescript
function parseProgressValues(node: MissionPathNodeDto, type: string) {
  const requirement = node.requirements?.find(r => r.type === type);
  if (!requirement) return null;
  
  let current = 0;
  let required = 0;
  
  // Parse current value
  if (type === 'BetCount' || type === 'WinCount' || type === 'LossCount') {
    current = Number(requirement.current) || 0;
  } else if (type === 'Deposit') {
    // Format: "$0.00"
    const match = String(requirement.current).match(/[\d.]+/);
    current = match ? Number(match[0]) : 0;
  }
  
  // Parse required value (può essere numero o stringa come ">= 20")
  if (typeof requirement.required === 'number') {
    required = requirement.required;
  } else {
    const match = String(requirement.required).match(/[\d.]+/);
    required = match ? Number(match[0]) : 0;
  }
  
  // Determina label in base al tipo e mode
  const currency = node.data?.currency;
  const isCountMode = node.data?.isCountMode;
  const displayCurrency = currency === 'FC' ? 'SC' : currency;
  
  let unitLabel = '';
  if (isCountMode) {
    const labels = {
      BetCount: 'BETS',
      WinCount: 'SPINS WIN',
      LossCount: 'LOSSES',
    };
    unitLabel = displayCurrency 
      ? `${displayCurrency} ${labels[type]}` 
      : labels[type];
  } else {
    const labels = {
      BetCount: 'bet amount',
      WinCount: 'Spin wins',
      LossCount: 'worth of spin loss',
      Deposit: 'USD',
    };
    unitLabel = displayCurrency
      ? `${displayCurrency} ${labels[type]}`
      : labels[type];
  }
  
  return {
    current,
    required,
    unitLabel,
    isSatisfied: requirement.isSatisfied ?? false,
    isCountMode,
  };
}
```

### Progress Display Component

```tsx
function MissionProgressDisplay({ mission }) {
  const trackableNodes = findTrackableNodes(mission);
  
  if (trackableNodes.length === 0) return null;
  
  return (
    <div className="progress-container">
      {trackableNodes.map(({ node, type }) => {
        const progress = parseProgressValues(node, type);
        if (!progress) return null;
        
        // Special handling per LoginStreak (text-based)
        if (type === 'LoginStreak') {
          return (
            <LoginStreakDisplay
              key={node.id}
              current={progress.current}
              required={progress.required}
              isSatisfied={progress.isSatisfied}
            />
          );
        }
        
        // Progress bar per tipi numerici
        return (
          <ProgressBar
            key={node.id}
            current={progress.current}
            required={progress.required}
            label={`${formatValue(progress.current)}/${formatValue(progress.required)} ${progress.unitLabel}`}
          />
        );
      })}
    </div>
  );
}
```

---

## Deep Linking

### URL Parameter

```typescript
// Supporto deep link: ?missionsOnPage=true
const searchParams = useSearchParams();

useEffect(() => {
  const missionsOnPage = searchParams?.get('missionsOnPage');
  
  if (missionsOnPage === 'true') {
    // Apri dialog missioni
    setIsDialogOpen(true);
    
    // Pulisci parametro dall'URL
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('missionsOnPage');
      window.history.replaceState({}, '', url.toString());
    }
  }
}, [searchParams]);
```

### Usage

```
https://yoursite.com/any-page?missionsOnPage=true
```

---

## Currency Switching

### Abilitazione

Il currency switcher è controllato da `templateParameters`:

```typescript
const currencySwitcherEnabled = templateParameters.currency_switcher_enabled ?? false;
const currencySwitcherDefault = templateParameters.currency_switcher_default ?? 'SC';
```

### Implementazione

```typescript
function useCurrencySwitcher(templateParameters, onCurrencyChange) {
  const [selectedCurrency, setSelectedCurrency] = useState<'GC' | 'SC'>(
    templateParameters.currency_switcher_enabled
      ? (templateParameters.currency_switcher_default || 'SC')
      : undefined
  );
  
  // Cache degli ID currency (da API o config globale)
  const [currencyIds, setCurrencyIds] = useState({ GC: null, SC: null });
  
  useEffect(() => {
    if (!templateParameters.currency_switcher_enabled) return;
    
    // Carica mapping currency name -> ID
    getCurrencyIds().then(setCurrencyIds);
  }, []);
  
  // Notifica parent quando cambia
  useEffect(() => {
    if (!onCurrencyChange || !selectedCurrency) return;
    
    const currencyId = currencyIds[selectedCurrency];
    if (currencyId) {
      onCurrencyChange(currencyId);
    }
  }, [selectedCurrency, currencyIds, onCurrencyChange]);
  
  const handleChange = (currency: 'GC' | 'SC') => {
    setSelectedCurrency(currency);
  };
  
  return {
    selectedCurrency,
    handleChange,
    isEnabled: templateParameters.currency_switcher_enabled,
  };
}
```

### Ricaricamento Missioni con Currency

```typescript
// Quando currency cambia, ricarica missioni filtrate
useEffect(() => {
  if (!currencyId || !folderId) return;
  
  const refetch = async () => {
    setLoading(true);
    try {
      const response = await MissionsApi.getFolderMissionProgress(
        folderId, 
        currencyId  // Passa currency ID per filtrare
      );
      setMissions(sortMissions(response.missions));
    } finally {
      setLoading(false);
    }
  };
  
  refetch();
}, [currencyId, folderId]);
```

---

## Best Practices

### 1. Prefetch Strategico

```typescript
// ✅ CORRETTO: Prefetch data dopo init, prima che user clicchi
useEffect(() => {
  if (sidebarCtaAction) {
    prefetchMissionsData();
  }
}, [sidebarCtaAction]);

// ❌ SBAGLIATO: Fetch solo quando user apre dialog
const handleOpen = async () => {
  setLoading(true);
  await fetchData();  // User aspetta
  setIsOpen(true);
};
```

### 2. Template Selection

```typescript
// ✅ CORRETTO: Usa template dal folder o default basato su tipo
const getTemplateId = (folder: FolderResponseDto, config: MissionConfigurationDto | null) => {
  if (config?.templateId) return config.templateId;
  return folder.type === FolderType.CALENDAR ? 'calendar-layout' : 'mission-hub';
};

// ❌ SBAGLIATO: Hardcode template
const templateId = 'mission-hub'; // Ignora folder.type
```

### 3. Sorting Missioni

```typescript
// Per Calendar: ordina per start_date
const sortCalendarMissions = (missions: MissionDto[]) =>
  missions.sort((a, b) => {
    const aStart = a.promotion?.start_date;
    const bStart = b.promotion?.start_date;
    if (!aStart || !bStart) return (a.order ?? 0) - (b.order ?? 0);
    return new Date(aStart).getTime() - new Date(bStart).getTime();
  });

// Per Hub: ordina per order
const sortHubMissions = (missions: MissionDto[]) =>
  missions.sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity));
```

### 4. Calendar Day Availability

```typescript
// Calcola disponibilità giorno basata su date UTC
const isDayAvailable = (day: number, missions: MissionDto[]) => {
  const mission = missions[day - 1];
  if (!mission) return false;
  
  // Completato = sempre disponibile
  if (mission.isComplete) return true;
  
  // Check date range
  const now = new Date();
  const start = mission.promotion?.start_date 
    ? new Date(mission.promotion.start_date) 
    : null;
  const end = mission.promotion?.end_date 
    ? new Date(mission.promotion.end_date) 
    : null;
  
  if (start && end) {
    return now >= start && now <= end;
  }
  
  // Fallback a ordine
  return day <= calculateCurrentDay(missions);
};
```

### 5. Cache Config

```typescript
// Usa cache per config folder già caricati
const configCache = useRef(new Map<string, MissionConfigurationDto>());

const getConfig = async (configId: string) => {
  if (configCache.current.has(configId)) {
    return configCache.current.get(configId);
  }
  
  const config = await MissionConfigurationsApi.findOne(configId);
  configCache.current.set(configId, config);
  return config;
};
```

### 6. Error Handling

```typescript
// Gestisci errori API con fallback graceful
const loadMissions = async () => {
  try {
    setLoading(true);
    const data = await fetchData();
    setMissions(data.missions);
  } catch (error) {
    console.error('Failed to load missions:', error);
    // Mostra comunque dialog con messaggio errore
    setError('Failed to load missions');
  } finally {
    setLoading(false);
  }
};
```

### 7. CTA Navigation

```typescript
// Gestisci sia link interni che esterni
const handleCTAClick = (ctaHref: string) => {
  if (!ctaHref) return;
  
  const isExternal = 
    ctaHref.startsWith('http://') || 
    ctaHref.startsWith('https://') || 
    ctaHref.startsWith('//');
  
  if (isExternal) {
    window.location.href = ctaHref;
  } else {
    router.push(ctaHref);
  }
};
```

---

## Esempio Completo

```typescript
// MissionsSystem.tsx - Implementazione completa

export function MissionsSystem() {
  // Stati
  const [config, setConfig] = useState<MissionConfig | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dataReady, setDataReady] = useState(false);
  
  const [templateData, setTemplateData] = useState<TemplateData | null>(null);
  const [missions, setMissions] = useState<MissionDto[]>([]);
  const [folders, setFolders] = useState<FolderResponseDto[]>([]);
  
  // Folder drill-down
  const [selectedFolder, setSelectedFolder] = useState<FolderResponseDto | null>(null);
  const [folderMissions, setFolderMissions] = useState<MissionDto[]>([]);
  const [folderTemplateData, setFolderTemplateData] = useState<TemplateData | null>(null);
  const [isFolderOpen, setIsFolderOpen] = useState(false);
  
  // Init
  useEffect(() => {
    initMissions().then(result => {
      if (result.shouldRender) {
        setConfig(result);
      }
    });
  }, []);
  
  // Prefetch
  useEffect(() => {
    if (!config) return;
    
    prefetchMissionsData(config).then(data => {
      setTemplateData(data.templateData);
      setMissions(data.standaloneMissions || data.missions || []);
      setFolders(data.folders || []);
      setDataReady(true);
    });
  }, [config]);
  
  // Handlers
  const handleFolderClick = async (folder: FolderResponseDto) => {
    setSelectedFolder(folder);
    setLoading(true);
    
    const data = await loadFolderData(folder);
    setFolderTemplateData(data.templateData);
    setFolderMissions(data.missions);
    setIsFolderOpen(true);
    setLoading(false);
  };
  
  const handleFolderBack = () => {
    setIsFolderOpen(false);
    setSelectedFolder(null);
    setFolderMissions([]);
    setFolderTemplateData(null);
  };
  
  // Non renderizzare se non configurato
  if (!config) return null;
  
  // Render button + dialogs
  return (
    <>
      <MissionsButton 
        config={config}
        onClick={() => setIsOpen(true)}
        loading={!dataReady}
      />
      
      {/* Main Dialog */}
      <MissionsDialog
        templateData={templateData}
        missions={missions}
        folders={folders}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        onFolderClick={handleFolderClick}
        loading={loading}
      />
      
      {/* Folder Drill-down Dialog */}
      {selectedFolder && folderTemplateData && (
        <FolderDialog
          folder={selectedFolder}
          templateData={folderTemplateData}
          missions={folderMissions}
          isOpen={isFolderOpen}
          onOpenChange={(open) => {
            if (!open) handleFolderBack();
            else setIsFolderOpen(open);
          }}
          loading={loading}
        />
      )}
    </>
  );
}
```

---

## Note Finali

- Le **configurazioni template** sono gestite dal backend admin
- Il **progress tracking** è calcolato lato backend e incluso in `MissionDto.path.nodes`
- Per **calendar missions**, le date `start_date`/`end_date` determinano disponibilità
- Il **currency switcher** filtra missioni via parametro API
- Usa **caching** per config e currency IDs per performance ottimali
- Supporta **deep linking** via `?missionsOnPage=true`
