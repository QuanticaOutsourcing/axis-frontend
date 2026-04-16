# KYC Integration Guide (iDenfy)

Questa guida spiega come integrare il flusso di **KYC (Know Your Customer)** in un progetto frontend, utilizzando iDenfy come provider di verifica dell'identità.

## Panoramica

Il flusso KYC permette di verificare l'identità degli utenti prima di consentire operazioni sensibili come i prelievi (redeem). L'integrazione utilizza un iframe che carica l'interfaccia di verifica di iDenfy.

### Flusso Logico

```
┌─────────────────┐     ┌──────────────────────┐     ┌─────────────────┐
│  Check KYC      │────►│  Se non verificato   │────►│  Mostra iframe  │
│  /profile/me/   │     │  chiama /identity    │     │  KYC iDenfy     │
│  verification   │     │  per ottenere URL    │     │                 │
└─────────────────┘     └──────────────────────┘     └────────┬────────┘
                                                              │
                                                              ▼
                                                     ┌─────────────────┐
                                                     │  Poll ogni 3s   │
                                                     │  /verification  │
                                                     │  fino a kyc=true│
                                                     └─────────────────┘
```

---

## Endpoint API

### 1. Verifica Status KYC

Controlla se l'utente ha già completato la verifica KYC.

**Endpoint:** `GET /profile/me/verification`

**Headers:**
- `Authorization`: Bearer Token (Sessione Utente)

**Risposta:**

```json
{
  "kyc": true,
  "soft_kyc_verified": true,
  "already_verified": true
}
```

| Campo | Tipo | Descrizione |
|:------|:-----|:------------|
| `kyc` | `boolean` | `true` se l'utente ha completato la verifica KYC completa |
| `soft_kyc_verified` | `boolean` | `true` se l'utente ha completato la verifica soft KYC |
| `already_verified` | `boolean` | `true` se la verifica era già stata completata |

### 2. Ottieni URL KYC (iDenfy)

Genera un nuovo URL per iniziare la sessione di verifica KYC.

**Endpoint:** `POST /api/v1/identity`

**Headers:**
- `Authorization`: Bearer Token (Sessione Utente)
- `Content-Type`: `application/json`

**Body:** `{}` (oggetto vuoto)

**Risposta:**

```json
{
  "idenfyUrl": "https://ivs.idenfy.com/api/v2/redirect?authToken=xxx...",
  "status": 200
}
```

| Campo | Tipo | Descrizione |
|:------|:-----|:------------|
| `idenfyUrl` | `string` | URL da caricare nell'iframe per la verifica |

---

## Implementazione React/Next.js

### 1. State e Tipi

```typescript
interface ApiResponse {
    status?: number;
    kyc?: boolean;
    soft_kyc_verified?: boolean;
    already_verified?: boolean;
    idenfyUrl?: string;
    [key: string]: unknown;
}

// States
const [isUserVerified, setIsUserVerified] = useState<boolean | null>(null);
const [kycUrl, setKycUrl] = useState<string>("");
const [isLoading, setIsLoading] = useState<boolean>(true);
```

### 2. Funzione per Ottenere URL KYC

```typescript
const getKycUrl = async () => {
    try {
        const response = await APIClient.request('/api/v1/identity', {
            method: 'POST',
            requiresAuth: true,
            body: {}
        }) as ApiResponse;

        if (response?.idenfyUrl) {
            setKycUrl(response.idenfyUrl);
        }

        // Polling per verificare completamento KYC
        const interval = window.setInterval(async () => {
            const verificationResponse = await APIClient.request(
                '/profile/me/verification',
                { method: 'GET', requiresAuth: true }
            ) as ApiResponse;

            if (verificationResponse?.kyc) {
                setIsUserVerified(true);
                window.clearInterval(interval);
                setIsLoading(false);
            }
        }, 3000); // Poll ogni 3 secondi

        // Cleanup: ferma il polling dopo 10 minuti (timeout)
        setTimeout(() => {
            window.clearInterval(interval);
        }, 10 * 60 * 1000);

    } catch (error) {
        console.error('Errore durante il recupero URL KYC:', error);
    }
};
```

### 3. Funzione per Verificare Status Iniziale

```typescript
const checkKycStatus = async () => {
    try {
        const response = await APIClient.request('/profile/me/verification', {
            method: 'GET',
            requiresAuth: true
        }) as ApiResponse;

        if (response?.kyc) {
            setIsUserVerified(true);
            setIsLoading(false);
        } else {
            setIsUserVerified(false);
            await getKycUrl(); // Utente non verificato, ottieni URL
        }
    } catch (error) {
        console.error('Errore durante verifica KYC:', error);
        setIsUserVerified(false);
    }
};
```

### 4. Effect per Inizializzazione

```typescript
useEffect(() => {
    if (user) {
        checkKycStatus();
    }
}, [user]);
```

### 5. Componente UI con iframe

```tsx
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

// Nel return del componente:
return (
    <>
        {isUserVerified ? (
            // Contenuto principale quando verificato
            <div>
                {/* Il tuo contenuto protetto */}
            </div>
        ) : (
            // Modal KYC quando non verificato
            <Dialog open={!isUserVerified} onOpenChange={() => {}}>
                <DialogContent className="max-w-3xl">
                    <DialogTitle asChild>
                        <VisuallyHidden>
                            Verifica Identità Richiesta
                        </VisuallyHidden>
                    </DialogTitle>
                    
                    <div className="flex flex-col space-y-6">
                        {/* Header */}
                        <div className="text-center">
                            <h2 className="text-2xl font-bold">
                                Verifica Identità Richiesta
                            </h2>
                        </div>

                        {/* Descrizione */}
                        <p className="text-center text-gray-600">
                            Per procedere, è necessario verificare la tua identità.
                            Il processo richiede pochi minuti.
                        </p>

                        {/* iframe iDenfy */}
                        <iframe
                            className="w-full h-[600px] rounded-lg"
                            allow="camera; microphone; fullscreen; geolocation; clipboard-read; clipboard-write"
                            src={kycUrl}
                        />
                    </div>
                </DialogContent>
            </Dialog>
        )}
    </>
);
```

---

## Permessi iframe Richiesti

L'iframe KYC richiede i seguenti permessi per funzionare correttamente:

```html
allow="camera; microphone; fullscreen; geolocation; clipboard-read; clipboard-write"
```

| Permesso | Descrizione |
|:---------|:------------|
| `camera` | Accesso alla fotocamera per scattare foto del documento e selfie |
| `microphone` | Accesso al microfono (per alcune verifiche video) |
| `fullscreen` | Permette alla UI di andare a schermo intero |
| `geolocation` | Accesso alla posizione per verifica geografica |
| `clipboard-read` | Lettura appunti (per incollare codici) |
| `clipboard-write` | Scrittura appunti (per copiare codici) |

---

## Best Practices

### 1. Gestione Timeout

```typescript
// Imposta un timeout massimo per il polling
const MAX_POLLING_TIME = 10 * 60 * 1000; // 10 minuti
let pollingInterval: NodeJS.Timeout;

const startPolling = () => {
    pollingInterval = setInterval(checkVerification, 3000);
    
    // Timeout di sicurezza
    setTimeout(() => {
        clearInterval(pollingInterval);
        // Mostra messaggio all'utente
        showTimeoutMessage();
    }, MAX_POLLING_TIME);
};
```

### 2. Cleanup su Unmount

```typescript
useEffect(() => {
    let interval: NodeJS.Timeout;
    
    // ... logica di inizializzazione
    
    return () => {
        if (interval) {
            clearInterval(interval);
        }
    };
}, []);
```

### 3. Gestione Errori

```typescript
const getKycUrl = async () => {
    try {
        const response = await APIClient.request('/api/v1/identity', {
            method: 'POST',
            requiresAuth: true,
            body: {}
        });

        if (!response?.idenfyUrl) {
            throw new Error('URL KYC non ricevuto');
        }

        setKycUrl(response.idenfyUrl);
    } catch (error) {
        console.error('Errore KYC:', error);
        // Mostra toast o alert all'utente
        toast.error('Impossibile avviare la verifica. Riprova più tardi.');
    }
};
```

### 4. Loading State

```typescript
{isLoading && (
    <div className="flex items-center justify-center h-[600px]">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Caricamento verifica...</span>
    </div>
)}
```

---

## Bypass KYC (Solo Sviluppo)

Per testare senza KYC in ambiente di sviluppo:

```typescript
// ⚠️ SOLO per sviluppo/test - MAI in produzione!
const BYPASS_KYC = process.env.NODE_ENV === 'development' && 
                   process.env.NEXT_PUBLIC_BYPASS_KYC === 'true';

const checkKycStatus = async () => {
    if (BYPASS_KYC) {
        setIsUserVerified(true);
        return;
    }
    // ... logica normale
};
```

---

## Note Importanti

1. **Sicurezza**: Il KYC deve sempre essere verificato lato server prima di operazioni sensibili
2. **HTTPS**: L'iframe richiede HTTPS per accedere a camera/microfono
3. **Mobile**: Testare su dispositivi mobili per assicurarsi che camera funzioni
4. **Timeout**: Gestire il caso in cui l'utente abbandona il processo
5. **Retry**: Permettere all'utente di riprovare se la verifica fallisce
