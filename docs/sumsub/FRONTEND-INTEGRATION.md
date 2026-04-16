# KYC Integration Guide (iDenfy + OTP)

Questa guida spiega come integrare il flusso completo di **verifica utente** in un progetto frontend, che include:
1. **Completamento Profilo** (dati personali e indirizzo)
2. **Verifica OTP** (SMS al numero di telefono)
3. **KYC** (verifica identità via iDenfy)

## Panoramica

Il flusso di verifica completo è composto da 3 step sequenziali:

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   STEP 0        │────►│   STEP 1        │────►│   STEP 2        │
│   ACCOUNT       │     │   OTP           │     │   KYC           │
│   (Profilo)     │     │   (SMS)         │     │   (iDenfy)      │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

### Flusso Dettagliato

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                         VERIFICA COMPLETA UTENTE                              │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│  1. GET /profile/me/verification                                              │
│     └─► Controlla stato: kyc, phone_verified, soft_kyc_verified              │
│                                                                               │
│  2. Se profilo incompleto → STEP 0 (Account)                                 │
│     └─► PUT /profile/me (aggiorna dati profilo)                              │
│                                                                               │
│  3. Se phone_verified = false → STEP 1 (OTP)                                 │
│     ├─► POST /api/v1/otp (invia SMS)                                         │
│     └─► POST /api/v1/otp/verify (verifica codice)                            │
│                                                                               │
│  4. Se kyc = false → STEP 2 (KYC)                                            │
│     ├─► POST /api/v1/identity (ottieni URL iDenfy)                           │
│     ├─► Mostra iframe con URL                                                │
│     └─► WebSocket notification "KYC verified" al completamento               │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## Endpoint API

### 1. Verifica Status Completo

Controlla lo stato di verifica dell'utente (profilo, OTP, KYC).

**Endpoint:** `GET /profile/me/verification`

**Headers:**
- `Authorization`: Bearer Token (Sessione Utente)

**Risposta:**

```json
{
  "kyc": true,
  "phone_verified": true,
  "soft_kyc_verified": true,
  "already_verified": true
}
```

| Campo | Tipo | Descrizione |
|:------|:-----|:------------|
| `kyc` | `boolean` | `true` se l'utente ha completato la verifica KYC (iDenfy) |
| `phone_verified` | `boolean` | `true` se l'utente ha verificato il numero di telefono via OTP |
| `soft_kyc_verified` | `boolean` | `true` se l'utente ha completato la verifica soft KYC |
| `already_verified` | `boolean` | `true` se la verifica era già stata completata |

---

### 2. Aggiorna Profilo Utente

Aggiorna i dati del profilo utente (Step 0).

**Endpoint:** `PUT /profile/me`

**Headers:**
- `Authorization`: Bearer Token (Sessione Utente)
- `Content-Type`: `application/json`

**Body:**

```json
{
  "username": "john_doe",
  "given_name": "John",
  "family_name": "Doe",
  "phone": "+1234567890",
  "address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "postal_code": "10001",
  "sex": "Male"
}
```

| Campo | Tipo | Obbligatorio | Descrizione |
|:------|:-----|:-------------|:------------|
| `given_name` | `string` | Sì | Nome |
| `family_name` | `string` | Sì | Cognome |
| `phone` | `string` | Sì | Numero telefono (formato E.164: +1234567890) |
| `address` | `string` | Sì | Indirizzo |
| `city` | `string` | Sì | Città |
| `state` | `string` | Sì | Stato/Provincia (ID dallo stato) |
| `postal_code` | `string` | Sì | CAP |
| `sex` | `string` | No | Sesso: "Male", "Female", "Non-Binary" |

---

### 3. Invia OTP via SMS

Invia un codice OTP al numero di telefono dell'utente (Step 1).

**Endpoint:** `POST /api/v1/otp`

**Headers:**
- `Authorization`: Bearer Token (Sessione Utente)
- `Content-Type`: `application/json`

**Body:**

```json
{
  "phone_number": "+1234567890"
}
```

**Risposta Successo:**

```json
{
  "success": true,
  "message": "OTP sent successfully"
}
```

**Risposta se già verificato:**

```json
{
  "already_verified": true
}
```

---

### 4. Verifica Codice OTP

Verifica il codice OTP inserito dall'utente.

**Endpoint:** `POST /api/v1/otp/verify`

**Headers:**
- `Authorization`: Bearer Token (Sessione Utente)
- `Content-Type`: `application/json`

**Body:**

```json
{
  "phone_number": "+1234567890",
  "code": "123456"
}
```

**Risposta Successo:**

```json
{
  "success": true,
  "message": "Phone verified successfully"
}
```

**Risposta Errore:**

```json
{
  "success": false,
  "message": "Invalid OTP code"
}
```

---

### 5. Ottieni URL KYC (iDenfy)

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
// Dati profilo utente
interface VerificationData {
    username?: string;
    given_name: string;
    family_name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    postal_code: string;
    date_of_birth: string;
    sex?: "Male" | "Female" | "Non-Binary";
}

interface ApiResponse {
    status?: number;
    success?: boolean;
    kyc?: boolean;
    phone_verified?: boolean;
    soft_kyc_verified?: boolean;
    already_verified?: boolean;
    idenfyUrl?: string;
    message?: string;
    [key: string]: unknown;
}

// States per gestire il flusso a 3 step
const [verificationStep, setVerificationStep] = useState(0); // 0: Profile, 1: OTP, 2: KYC
const [isProcessing, setIsProcessing] = useState(false);
const [kycUrl, setKycUrl] = useState<string | null>(null);

// OTP states
const [otpInputs, setOtpInputs] = useState(['', '', '', '', '', '']);
const [isOtpVerified, setIsOtpVerified] = useState(false);
const [isSendingOtp, setIsSendingOtp] = useState(false);
const [canResendOtp, setCanResendOtp] = useState(true);
const [resendTimer, setResendTimer] = useState(0);

// Profile data
const [verificationData, setVerificationData] = useState<VerificationData>({
    given_name: "",
    family_name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postal_code: "",
    date_of_birth: "",
    sex: "Male"
});
```

### 2. Verifica Status Iniziale e Determinazione Step

```typescript
const checkVerificationStatus = async () => {
    try {
        const response = await APIClient.request('/profile/me/verification', {
            method: 'GET',
            requiresAuth: true
        }) as ApiResponse;

        // Determina lo step iniziale basandosi sullo stato
        const isProfileComplete = checkProfileCompleteness();
        const isPhoneVerified = response?.phone_verified !== false;
        const isKycVerified = response?.kyc === true;

        if (!isProfileComplete) {
            setVerificationStep(0); // Profilo incompleto
        } else if (!isPhoneVerified) {
            setVerificationStep(1); // OTP non verificato
        } else if (!isKycVerified) {
            setVerificationStep(2); // KYC non completato
            await getKycUrl();
        } else {
            // Tutto verificato - procedi
            onComplete();
        }

        setIsOtpVerified(isPhoneVerified);
    } catch (error) {
        console.error('Errore verifica status:', error);
    }
};

// Controlla se il profilo è completo
const checkProfileCompleteness = () => {
    return !!(
        verificationData.given_name &&
        verificationData.family_name &&
        verificationData.phone &&
        verificationData.address &&
        verificationData.city &&
        verificationData.state &&
        verificationData.postal_code
    );
};
```

### 3. Funzioni OTP (Step 1)

```typescript
// Invia OTP al numero di telefono
const sendOtpCode = async () => {
    if (!verificationData.phone || !canResendOtp) return;

    try {
        setIsSendingOtp(true);

        const response = await APIClient.request('/api/v1/otp', {
            method: 'POST',
            requiresAuth: true,
            body: { phone_number: verificationData.phone }
        }) as ApiResponse;

        if (response?.already_verified) {
            setIsOtpVerified(true);
            return;
        }

        // Avvia timer per re-invio (60 secondi)
        setCanResendOtp(false);
        setResendTimer(60);

        const countdownInterval = setInterval(() => {
            setResendTimer((prev) => {
                if (prev <= 1) {
                    clearInterval(countdownInterval);
                    setCanResendOtp(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

    } catch (error) {
        console.error('Errore invio OTP:', error);
        toast.error('Impossibile inviare il codice. Riprova.');
    } finally {
        setIsSendingOtp(false);
    }
};

// Verifica codice OTP
const verifyOTP = async () => {
    try {
        const response = await APIClient.request('/api/v1/otp/verify', {
            method: 'POST',
            requiresAuth: true,
            body: {
                phone_number: verificationData.phone,
                code: otpInputs.join('')
            }
        }) as ApiResponse;

        if (response?.success) {
            setIsOtpVerified(true);
            // Procedi al KYC
            await getKycUrl();
            setVerificationStep(2);
        } else {
            toast.error(response?.message || 'Codice OTP non valido');
        }
    } catch (error) {
        console.error('Errore verifica OTP:', error);
        toast.error('Codice OTP non valido');
    }
};

// Gestione input OTP (6 cifre separate)
const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return; // Solo numeri

    const newInputs = [...otpInputs];
    newInputs[index] = value.substring(0, 1);
    setOtpInputs(newInputs);

    // Auto-focus input successivo
    if (value && index < 5) {
        otpInputRefs[index + 1]?.current?.focus();
    }
};

// Gestione paste OTP
const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').substring(0, 6);

    if (digits) {
        const newInputs = [...otpInputs];
        for (let i = 0; i < Math.min(digits.length, 6); i++) {
            newInputs[i] = digits[i];
        }
        setOtpInputs(newInputs);
    }
};
```

### 4. Funzione per Ottenere URL KYC (Step 2)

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
            return response.idenfyUrl;
        }
        throw new Error('URL KYC non ricevuto');
    } catch (error) {
        console.error('Errore recupero URL KYC:', error);
        toast.error('Impossibile caricare la verifica identità');
        return null;
    }
};
```

### 5. Aggiornamento Profilo (Step 0)

```typescript
const updateProfile = async () => {
    try {
        await ProfileApi.updateMyProfile({
            username: verificationData.username,
            given_name: verificationData.given_name,
            family_name: verificationData.family_name,
            phone: verificationData.phone,
            address: verificationData.address,
            city: verificationData.city,
            postal_code: verificationData.postal_code,
            state: verificationData.state,
            sex: verificationData.sex || "Male"
        });

        // Refresh user data
        await refreshUser();
    } catch (error) {
        console.error('Errore aggiornamento profilo:', error);
        throw error;
    }
};
```

### 6. Effect per Inizializzazione e Auto-invio OTP

```typescript
// Inizializza quando il modal si apre
useEffect(() => {
    if (isOpen && user) {
        // Carica dati utente esistenti
        loadUserData();
        // Verifica status
        checkVerificationStatus();
    }
}, [isOpen, user]);

// Auto-invia OTP quando si arriva allo step 1
useEffect(() => {
    if (verificationStep === 1 && canResendOtp && !isOtpVerified && verificationData.phone) {
        sendOtpCode();
    }
}, [verificationStep, canResendOtp, isOtpVerified, verificationData.phone]);
```

### 7. Componente UI Completo (3 Step)

```tsx
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { AnimatePresence, motion } from 'framer-motion';

return (
    <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-[550px]">
            {/* Stepper Header */}
            <div className="flex items-center justify-center mb-8">
                {/* Step 1: Account */}
                <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        verificationStep > 0 ? 'bg-green-500' : 
                        verificationStep === 0 ? 'bg-blue-500' : 'bg-gray-300'
                    }`}>
                        {verificationStep > 0 ? '✓' : '1'}
                    </div>
                    <span className="ml-2 text-sm">Account</span>
                    <div className={`w-12 h-0.5 mx-2 ${verificationStep > 0 ? 'bg-green-500' : 'bg-gray-300'}`} />
                </div>

                {/* Step 2: OTP */}
                <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        verificationStep > 1 ? 'bg-green-500' : 
                        verificationStep === 1 ? 'bg-blue-500' : 'bg-gray-300'
                    }`}>
                        {verificationStep > 1 ? '✓' : '2'}
                    </div>
                    <span className="ml-2 text-sm">OTP</span>
                    <div className={`w-12 h-0.5 mx-2 ${verificationStep > 1 ? 'bg-green-500' : 'bg-gray-300'}`} />
                </div>

                {/* Step 3: KYC */}
                <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        verificationStep === 2 ? 'bg-blue-500' : 'bg-gray-300'
                    }`}>
                        3
                    </div>
                    <span className="ml-2 text-sm">KYC</span>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {/* STEP 0: Profile Form */}
                {verificationStep === 0 && (
                    <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <h3>Completa il tuo profilo</h3>
                        {/* Form fields: given_name, family_name, phone, address, etc. */}
                        <input 
                            value={verificationData.given_name}
                            onChange={(e) => setVerificationData({...verificationData, given_name: e.target.value})}
                            placeholder="Nome"
                        />
                        {/* ... altri campi ... */}
                    </motion.div>
                )}

                {/* STEP 1: OTP Verification */}
                {verificationStep === 1 && (
                    <motion.div key="otp" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <h3>Verifica Telefono</h3>
                        <p>Abbiamo inviato un codice a {verificationData.phone}</p>
                        
                        {/* 6 input per OTP */}
                        <div className="flex gap-2 justify-center">
                            {otpInputs.map((value, index) => (
                                <input
                                    key={index}
                                    ref={otpInputRefs[index]}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={1}
                                    value={value}
                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                    onPaste={index === 0 ? handleOtpPaste : undefined}
                                    className="w-12 h-14 text-center text-xl border rounded"
                                />
                            ))}
                        </div>

                        {/* Resend OTP */}
                        <p className="text-center mt-4">
                            Non hai ricevuto il codice?{' '}
                            {canResendOtp ? (
                                <button onClick={sendOtpCode} disabled={isSendingOtp}>
                                    {isSendingOtp ? 'Invio...' : 'Rinvia codice'}
                                </button>
                            ) : (
                                <span>Riprova tra {resendTimer}s</span>
                            )}
                        </p>
                    </motion.div>
                )}

                {/* STEP 2: KYC iframe */}
                {verificationStep === 2 && (
                    <motion.div key="kyc" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <h3>Verifica Identità</h3>
                        {kycUrl ? (
                            <iframe
                                src={kycUrl}
                                className="w-full h-[600px] rounded-lg"
                                allow="camera; microphone; fullscreen; geolocation; clipboard-read; clipboard-write"
                                sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-top-navigation"
                            />
                        ) : (
                            <div>Caricamento...</div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Footer Actions */}
            <div className="flex justify-between mt-6">
                {verificationStep > 0 && (
                    <button onClick={() => setVerificationStep(prev => prev - 1)}>
                        Indietro
                    </button>
                )}
                
                {verificationStep < 2 && (
                    <button onClick={handleNext} disabled={isProcessing}>
                        {verificationStep === 0 ? 'Continua' : 'Verifica Codice'}
                    </button>
                )}
            </div>
        </DialogContent>
    </Dialog>
);
```

---

## Completamento KYC via WebSocket

Il completamento del KYC viene notificato tramite WebSocket. Non serve più il polling.

```typescript
import { useRealtimeNotifications } from 'corebridge/realtime';

// Nel componente:
const [isWaitingForKyc, setIsWaitingForKyc] = useState(false);

// Quando si carica l'iframe KYC, attiva l'attesa
useEffect(() => {
    if (verificationStep === 2 && kycUrl) {
        setIsWaitingForKyc(true);
    }
}, [verificationStep, kycUrl]);

// Ascolta le notifiche WebSocket
useRealtimeNotifications((notification) => {
    const notificationData = notification.data as { title?: string; body?: string };

    if (isWaitingForKyc && notificationData?.title === 'KYC verified') {
        console.log('KYC completato!');
        
        // Mostra messaggio di successo
        toast.success(notificationData.body || 'Identità verificata con successo!');
        
        // Redirect alla pagina desiderata
        router.push('/redeem');
        
        // Chiudi il modal
        onClose();
    }
}, [isWaitingForKyc]);
```

**Struttura Notifica WebSocket:**

```json
{
  "data": {
    "title": "KYC verified",
    "body": "Identity verification completed successfully!"
  }
}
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

### Sicurezza
1. **Verifica Server-Side**: Tutti gli step (profilo, OTP, KYC) devono essere verificati lato server prima di operazioni sensibili
2. **HTTPS**: L'iframe KYC richiede HTTPS per accedere a camera/microfono
3. **Formato Telefono**: Utilizzare sempre il formato E.164 per i numeri di telefono (es. `+1234567890`)

### OTP
1. **Cooldown**: Implementare un cooldown di 60 secondi tra gli invii OTP
2. **Tentativi**: Il backend può limitare il numero di tentativi OTP
3. **Scadenza**: I codici OTP scadono tipicamente dopo 5-10 minuti
4. **Auto-invio**: Inviare automaticamente l'OTP quando l'utente raggiunge lo step 1

### KYC (iDenfy)
1. **Mobile**: Testare su dispositivi mobili per assicurarsi che la camera funzioni
2. **Timeout**: Gestire il caso in cui l'utente abbandona il processo
3. **Retry**: Permettere all'utente di riprovare se la verifica fallisce
4. **WebSocket**: Preferire WebSocket per il completamento invece del polling

### UX
1. **Step Indicator**: Mostrare chiaramente all'utente in quale step si trova
2. **Auto-focus**: Auto-focus sugli input OTP per UX fluida
3. **Paste Support**: Supportare il paste del codice OTP completo
4. **Back Navigation**: Permettere all'utente di tornare indietro negli step
