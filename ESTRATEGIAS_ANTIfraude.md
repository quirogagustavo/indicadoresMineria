# Estrategias Anti-Fraude para Registro de Empresas Mineras

## 🎯 Problema a Resolver

**Riesgo:** Una persona podría registrar una empresa minera legítima haciéndose pasar por su representante legal, obteniendo acceso no autorizado al sistema para:
- Ver datos confidenciales de la empresa
- Modificar información estratégica
- Acceder a estadísticas sensibles
- Comprometer la integridad de los datos

---

## 🛡️ Soluciones Propuestas (Por Nivel de Seguridad)

### **NIVEL 1: Validaciones Automáticas Básicas** ⭐
**Implementación:** Inmediata (2-3 horas)  
**Efectividad:** Media (30-40%)

#### 1.1 Verificación de CUIT contra AFIP
```php
// Integrar con API de AFIP para validar:
- Existencia del CUIT
- Razón social coincidente
- Estado activo de la empresa
- Actividad económica (minería)
```

**Implementación:**
```php
use Illuminate\Support\Facades\Http;

public function verificarCuitAfip($cuit, $razonSocial) {
    $response = Http::withHeaders([
        'Authorization' => 'Bearer ' . config('services.afip.token')
    ])->get('https://api.afip.gob.ar/v1/contribuyente', [
        'cuit' => $cuit
    ]);
    
    if (!$response->successful()) {
        return ['valido' => false, 'mensaje' => 'CUIT no encontrado en AFIP'];
    }
    
    $data = $response->json();
    
    // Verificar razón social
    $similitud = similar_text(
        strtolower($razonSocial),
        strtolower($data['razonSocial']),
        $porcentaje
    );
    
    if ($porcentaje < 70) {
        return [
            'valido' => false, 
            'mensaje' => 'La razón social no coincide con AFIP',
            'razon_social_afip' => $data['razonSocial']
        ];
    }
    
    return ['valido' => true, 'data' => $data];
}
```

#### 1.2 Verificación de Email Corporativo
```php
// Validar que el email sea del dominio de la empresa
// Ejemplo: juan@minerasanjorge.com (válido)
//          juan@gmail.com (sospechoso)

public function validarEmailCorporativo($email, $nombreEmpresa) {
    $domain = substr(strrchr($email, "@"), 1);
    
    // Lista de dominios públicos prohibidos
    $dominiosPublicos = [
        'gmail.com', 'hotmail.com', 'yahoo.com', 
        'outlook.com', 'live.com', 'icloud.com'
    ];
    
    if (in_array($domain, $dominiosPublicos)) {
        return [
            'valido' => false,
            'advertencia' => 'Usar email corporativo de la empresa'
        ];
    }
    
    return ['valido' => true];
}
```

#### 1.3 Rate Limiting Agresivo
```php
// En routes/api.php
Route::middleware('throttle:3,60')->group(function () {
    Route::post('/register-with-company', [AuthController::class, 'registerWithCompany']);
});
// Solo 3 intentos por hora desde la misma IP
```

#### 1.4 CAPTCHA / reCAPTCHA
```javascript
// En RegisterWithCompany.jsx
import ReCAPTCHA from "react-google-recaptcha";

<ReCAPTCHA
  sitekey="tu-site-key"
  onChange={handleCaptchaChange}
/>
```

---

### **NIVEL 2: Verificación Manual (Moderación)** ⭐⭐⭐
**Implementación:** 1 día  
**Efectividad:** Alta (70-80%)

#### 2.1 Estado "Pendiente de Aprobación"

**Flujo:**
```
1. Usuario completa registro
   ↓
2. Empresa creada con estado: "pendiente_aprobacion"
   ↓
3. Usuario creado con acceso limitado: "pre_admin"
   ↓
4. Super Admin recibe notificación
   ↓
5. Super Admin revisa y aprueba/rechaza
   ↓
6. Si aprueba: estado → "activo", rol → "admin_empresa"
   Si rechaza: eliminar empresa y usuario
```

**Migración:**
```php
// database/migrations/xxxx_add_estado_to_empresas_mineras.php
Schema::table('empresas_mineras', function (Blueprint $table) {
    $table->enum('estado', [
        'pendiente_aprobacion', 
        'activo', 
        'rechazado', 
        'suspendido'
    ])->default('pendiente_aprobacion');
    $table->text('notas_verificacion')->nullable();
    $table->timestamp('fecha_aprobacion')->nullable();
    $table->unsignedBigInteger('aprobado_por')->nullable();
});
```

**Vista de Moderación para Super Admin:**
```jsx
// PendingCompanies.jsx
- Lista de empresas pendientes
- Datos ingresados
- Botones: Aprobar / Rechazar / Solicitar Más Info
- Historial de verificaciones
```

#### 2.2 Documentación Requerida

**Al registrarse, solicitar:**
- ✅ Estatuto social (PDF)
- ✅ Acta de designación de autoridades
- ✅ Constancia de inscripción AFIP
- ✅ DNI del representante legal
- ✅ Poder notarial (si aplica)

```php
// En registerWithCompany()
$request->validate([
    'documentos.estatuto' => 'required|file|mimes:pdf|max:5120',
    'documentos.acta_autoridades' => 'required|file|mimes:pdf|max:5120',
    'documentos.constancia_afip' => 'required|file|mimes:pdf|max:5120',
    'documentos.dni_representante' => 'required|file|mimes:pdf,jpg,png|max:2048',
]);

// Guardar en storage
$paths = [];
foreach ($request->file('documentos') as $key => $file) {
    $paths[$key] = $file->store('verificacion_empresas/' . $empresa->id);
}

$empresa->update(['documentos_verificacion' => json_encode($paths)]);
```

---

### **NIVEL 3: Verificación Identidad Digital** ⭐⭐⭐⭐
**Implementación:** 2-3 días  
**Efectividad:** Muy Alta (85-95%)

#### 3.1 Integración con RENAPER (Argentina)
**Verificar identidad del representante:**
```php
// Validar DNI contra base de RENAPER
public function verificarDNI($nro_dni, $sexo, $fecha_nacimiento) {
    $response = Http::post('https://api.renaper.gob.ar/v1/validar', [
        'numero_documento' => $nro_dni,
        'sexo' => $sexo,
        'fecha_nacimiento' => $fecha_nacimiento
    ]);
    
    return $response->json();
}
```

#### 3.2 Verificación Biométrica (Selfie + DNI)
```javascript
// Usar servicio como Onfido, Jumio o Veriff
import { Onfido } from 'onfido-sdk-ui';

const onfido = Onfido.init({
  token: 'sdk-token',
  onComplete: function(data) {
    // Enviar data.documentId y data.faceId al backend
    verificarIdentidad(data);
  }
});
```

#### 3.3 Firma Digital con Token Fiscal
```php
// Validar que el representante tenga Token Fiscal AFIP
// y pueda firmar digitalmente la solicitud
```

---

### **NIVEL 4: Verificación Presencial/Notarial** ⭐⭐⭐⭐⭐
**Implementación:** Proceso manual  
**Efectividad:** Máxima (95-99%)

#### 4.1 Escribanía Digital
- Firma del representante ante escribano
- Certificación notarial de identidad
- Apostillado digital

#### 4.2 Visita de Campo (Para empresas grandes)
- Auditor visita las instalaciones
- Verifica existencia física de la empresa
- Entrevista al representante

---

## 🎯 Recomendación de Implementación Gradual

### **FASE 1: Lanzamiento Inicial (Semana 1-2)**
```
✅ CAPTCHA en formulario de registro
✅ Rate limiting (3 intentos/hora)
✅ Validación básica de email (no dominios públicos)
✅ Estado "pendiente_aprobacion" por defecto
✅ Dashboard de moderación para super_admin
```

### **FASE 2: Mejoras de Seguridad (Semana 3-4)**
```
✅ Integración con API AFIP (verificar CUIT)
✅ Upload de documentación obligatoria
✅ Sistema de notificaciones email
✅ Historial de aprobaciones/rechazos
```

### **FASE 3: Seguridad Avanzada (Mes 2)**
```
✅ Integración RENAPER (verificar DNI)
✅ Verificación biométrica (Selfie + DNI)
✅ Scoring de riesgo automatizado
✅ Lista negra de CUITs/emails sospechosos
```

---

## 💻 Implementación Rápida: Sistema de Aprobación

### Backend: Agregar Estado a Empresas

```php
// app/Models/EmpresaMinera.php
class EmpresaMinera extends Model
{
    protected $fillable = [
        'nombre', 'cuit', 'domicilio', 'localidad', 
        'telefono', 'email', 'estado', 'notas_verificacion'
    ];
    
    protected $casts = [
        'documentos_verificacion' => 'array'
    ];
    
    public function isPendiente()
    {
        return $this->estado === 'pendiente_aprobacion';
    }
    
    public function isActiva()
    {
        return $this->estado === 'activo';
    }
}
```

### Middleware: Bloquear Empresas Pendientes

```php
// app/Http/Middleware/EmpresaActivaMiddleware.php
public function handle($request, Closure $next)
{
    $user = $request->user();
    
    if ($user && $user->empresaMinera && $user->empresaMinera->isPendiente()) {
        return response()->json([
            'message' => 'Su empresa está pendiente de aprobación. Recibirá un email cuando sea activada.',
            'estado' => 'pendiente_aprobacion'
        ], 403);
    }
    
    return $next($request);
}
```

### AuthController: Modificar Registro

```php
public function registerWithCompany(Request $request)
{
    // ... validaciones existentes ...
    
    DB::beginTransaction();
    try {
        $empresa = EmpresaMinera::create([
            'nombre' => $request->input('empresa.nombre'),
            'cuit' => $request->input('empresa.cuit'),
            // ... otros campos ...
            'estado' => 'pendiente_aprobacion', // 👈 CAMBIO CLAVE
        ]);
        
        $user = User::create([
            // ... datos del usuario ...
            'rol' => 'pre_admin', // 👈 Rol temporal
        ]);
        
        // Enviar notificación a super admins
        Notification::send(
            User::where('rol', 'super_admin')->get(),
            new NuevaEmpresaPendiente($empresa, $user)
        );
        
        DB::commit();
        
        return response()->json([
            'message' => 'Registro exitoso. Su empresa está en proceso de verificación.',
            'empresa' => $empresa,
            'user' => $user,
            'access_token' => $token,
            'estado' => 'pendiente_aprobacion',
            'mensaje_adicional' => 'Recibirá un email cuando su empresa sea aprobada (1-3 días hábiles).'
        ], 201);
    }
    // ...
}
```

### Controlador de Aprobación

```php
// app/Http/Controllers/VerificacionEmpresaController.php
class VerificacionEmpresaController extends Controller
{
    public function pendientes()
    {
        // Solo super_admin
        $empresas = EmpresaMinera::where('estado', 'pendiente_aprobacion')
            ->with('users')
            ->orderBy('created_at', 'desc')
            ->get();
            
        return response()->json($empresas);
    }
    
    public function aprobar(Request $request, $id)
    {
        $empresa = EmpresaMinera::findOrFail($id);
        
        DB::beginTransaction();
        try {
            $empresa->update([
                'estado' => 'activo',
                'fecha_aprobacion' => now(),
                'aprobado_por' => auth()->id(),
                'notas_verificacion' => $request->notas
            ]);
            
            // Cambiar rol del usuario a admin_empresa
            $empresa->users()->update(['rol' => 'admin_empresa']);
            
            // Enviar email de aprobación
            Mail::to($empresa->users->first()->email)
                ->send(new EmpresaAprobada($empresa));
            
            DB::commit();
            
            return response()->json([
                'message' => 'Empresa aprobada exitosamente'
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
    
    public function rechazar(Request $request, $id)
    {
        $request->validate([
            'motivo' => 'required|string|min:10'
        ]);
        
        $empresa = EmpresaMinera::findOrFail($id);
        $email = $empresa->users->first()->email;
        
        DB::beginTransaction();
        try {
            // Enviar email explicando el rechazo
            Mail::to($email)->send(new EmpresaRechazada($empresa, $request->motivo));
            
            // Eliminar usuarios y empresa
            $empresa->users()->delete();
            $empresa->delete();
            
            DB::commit();
            
            return response()->json([
                'message' => 'Empresa rechazada y eliminada'
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
}
```

### Frontend: Vista de Verificación

```jsx
// PendingCompanies.jsx
const PendingCompanies = () => {
  const [empresas, setEmpresas] = useState([]);
  
  useEffect(() => {
    fetchPending();
  }, []);
  
  const fetchPending = async () => {
    const response = await fetch('/api/verificacion/pendientes', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    setEmpresas(await response.json());
  };
  
  const handleAprobar = async (id) => {
    if (!window.confirm('¿Aprobar esta empresa?')) return;
    
    await fetch(`/api/verificacion/${id}/aprobar`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ 
        notas: 'Documentación verificada correctamente' 
      })
    });
    
    fetchPending();
  };
  
  const handleRechazar = async (id) => {
    const motivo = prompt('Motivo del rechazo:');
    if (!motivo) return;
    
    await fetch(`/api/verificacion/${id}/rechazar`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ motivo })
    });
    
    fetchPending();
  };
  
  return (
    <div className="pending-companies">
      <h2>🔍 Empresas Pendientes de Verificación</h2>
      {empresas.map(empresa => (
        <div key={empresa.id} className="empresa-card">
          <h3>{empresa.nombre}</h3>
          <p>CUIT: {empresa.cuit}</p>
          <p>Registrado: {new Date(empresa.created_at).toLocaleDateString()}</p>
          <p>Usuario: {empresa.users[0]?.name} ({empresa.users[0]?.email})</p>
          
          <div className="actions">
            <button 
              onClick={() => handleAprobar(empresa.id)}
              className="btn-success"
            >
              ✅ Aprobar
            </button>
            <button 
              onClick={() => handleRechazar(empresa.id)}
              className="btn-danger"
            >
              ❌ Rechazar
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
```

---

## 📊 Scoring de Riesgo Automatizado

```php
public function calcularRiesgo($empresa, $usuario) {
    $score = 100; // Máxima confianza
    
    // Email público (-30 puntos)
    if ($this->esEmailPublico($usuario->email)) {
        $score -= 30;
    }
    
    // CUIT no encontrado en AFIP (-50 puntos)
    if (!$this->verificarCuitAfip($empresa->cuit)) {
        $score -= 50;
    }
    
    // Razón social no coincide (-40 puntos)
    if (!$this->validarRazonSocial($empresa->nombre, $empresa->cuit)) {
        $score -= 40;
    }
    
    // IP sospechosa (-20 puntos)
    if ($this->ipEnListaNegra(request()->ip())) {
        $score -= 20;
    }
    
    // Dominio de email recién creado (-15 puntos)
    if ($this->dominioNuevo(substr(strrchr($usuario->email, "@"), 1))) {
        $score -= 15;
    }
    
    return [
        'score' => max(0, $score),
        'nivel_riesgo' => $score >= 70 ? 'bajo' : ($score >= 40 ? 'medio' : 'alto'),
        'requiere_verificacion_manual' => $score < 70
    ];
}
```

---

## 🎯 Resumen de Recomendaciones

### **Para Lanzamiento Inmediato:**
1. ✅ **CAPTCHA** (2 horas)
2. ✅ **Rate Limiting** (30 min)
3. ✅ **Estado "Pendiente"** (4 horas)
4. ✅ **Dashboard Moderación** (6 horas)

**Total: ~1 día de desarrollo**

### **Para Semana 2:**
5. ✅ **Verificación AFIP** (1 día)
6. ✅ **Upload Documentos** (1 día)
7. ✅ **Sistema Notificaciones** (4 horas)

### **Futuro (Opcional):**
8. 🔄 Verificación biométrica
9. 🔄 Integración RENAPER
10. 🔄 Scoring de riesgo ML

---

## 💡 Conclusión

**La mejor estrategia es implementar capas de seguridad:**

```
Capa 1: CAPTCHA + Rate Limiting (evita bots)
   ↓
Capa 2: Estado Pendiente + Moderación (evita fraude humano)
   ↓
Capa 3: Verificación AFIP (valida empresa real)
   ↓
Capa 4: Documentación (prueba representación)
   ↓
Capa 5: Verificación Identidad Digital (confirma persona)
```

**Recomendación:** Empezar con **Capas 1 y 2** (1 día de desarrollo) y agregar las otras gradualmente según la criticidad del sistema.
