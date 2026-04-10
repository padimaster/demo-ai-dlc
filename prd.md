# PRD — Plataforma de Crowdfunding

---

## 1. Resumen ejecutivo

Una plataforma donde cualquier persona crea campañas de recaudación con una meta en dólares y una fecha límite, y otros usuarios contribuyen dinero simulado. El sistema muestra el progreso en tiempo real y gestiona automáticamente el ciclo de vida: si la campaña alcanza el 100% se marca como financiada; si vence sin lograrlo, los aportes se revierten. Resuelve la necesidad de conectar creadores de proyectos con personas dispuestas a financiarlos, con transparencia total sobre el estado de cada campaña.

---

## 2. Usuarios y roles

### Creador

| Puede | No puede |
|-------|----------|
| Crear campañas con título, descripción, imagen (URL), meta y fecha límite | Aportar a sus propias campañas |
| Definir recompensas por nivel (Bronce, Plata, Oro) para cada campaña | Publicar campañas sin aprobación del Admin |
| Ver estadísticas de sus campañas (monto recaudado, número de contribuyentes) | Cancelar campañas con 50% o más recaudado |
| Cancelar campañas propias que tengan menos del 50% recaudado | Editar campañas una vez activas |

### Contribuyente

| Puede | No puede |
|-------|----------|
| Navegar campañas activas y filtrarlas | Aportar a campañas que no estén en estado "activa" |
| Aportar entre $1 y $10,000 a campañas activas de otros usuarios | Aportar a campañas propias |
| Seleccionar un nivel de recompensa al aportar (si hay stock) | Exceder el stock disponible de una recompensa |
| Ver su historial de aportes con montos, fechas y estado | Cancelar campañas de otros |

### Admin

| Puede | No puede |
|-------|----------|
| Ver todas las campañas pendientes de aprobación | Crear campañas ni aportar |
| Aprobar campañas (pasan a estado "activa") | Modificar el contenido de una campaña |
| Rechazar campañas (permanecen no visibles al público) | Cancelar campañas directamente |

---

## 3. Funcionalidades detalladas

### 3.1 Campañas

**Descripción:** Un creador registra una campaña con título, descripción, URL de imagen, meta de recaudación en dólares y fecha límite. La campaña inicia en estado borrador y requiere aprobación del Admin para ser visible.

**Reglas de negocio:**

- El título es obligatorio (1–100 caracteres).
- La descripción es obligatoria (1–2,000 caracteres).
- La meta debe ser un valor positivo mayor a $0.
- La fecha límite debe ser futura al momento de creación.
- La imagen es una URL; si no se proporciona, el sistema muestra un placeholder.
- La barra de progreso refleja el porcentaje recaudado vs. meta.
- La cuenta regresiva se actualiza en tiempo real y muestra días, horas, minutos y segundos restantes.

**Criterios de aceptación:**

| # | Criterio |
|---|----------|
| 1 | **Given** un creador autenticado, **When** completa todos los campos obligatorios y envía el formulario, **Then** el sistema crea la campaña en estado "borrador" y muestra confirmación. |
| 2 | **Given** una campaña en borrador, **When** un Admin la aprueba, **Then** la campaña pasa a estado "activa" y aparece en el dashboard público. |
| 3 | **Given** una campaña en borrador, **When** un Admin la rechaza, **Then** la campaña no es visible al público y el creador ve el estado "rechazada". |
| 4 | **Given** una campaña activa con 30% recaudado, **When** el creador solicita cancelarla, **Then** el sistema la marca como "cancelada" y todos los aportes pasan a estado "reembolsado". |
| 5 | **Given** una campaña activa con 60% recaudado, **When** el creador intenta cancelarla, **Then** el sistema rechaza la acción e informa que no se puede cancelar con 50% o más recaudado. |
| 6 | **Given** una campaña activa cuya fecha límite acaba de vencer, **When** el sistema evalúa su estado, **Then** si no alcanzó el 100%, la marca como "vencida" y todos los aportes pasan a "reembolsado". |
| 7 | **Given** una campaña activa, **When** los aportes acumulados alcanzan o superan la meta, **Then** el sistema la marca como "financiada" y muestra animación de celebración. |

**Edge cases:**

- Si un aporte hace que el total exceda la meta, la campaña se marca como financiada igualmente (se permite superar la meta).
- Si la fecha límite vence en el mismo instante que llega un aporte al 100%, prevalece el estado "financiada".
- Una campaña rechazada por el Admin no puede reactivarse; el creador debe crear una nueva.

---

### 3.2 Aportes

**Descripción:** Un contribuyente selecciona una campaña activa y realiza un aporte simulado con un monto en dólares.

**Reglas de negocio:**

- Monto mínimo: $1. Monto máximo: $10,000.
- El contribuyente no puede aportar a una campaña de la cual es creador.
- Solo se puede aportar a campañas en estado "activa".
- Cada aporte queda registrado con nombre del contribuyente, monto y fecha/hora.
- Un mismo contribuyente puede aportar múltiples veces a la misma campaña.

**Criterios de aceptación:**

| # | Criterio |
|---|----------|
| 1 | **Given** un contribuyente en una campaña activa de otro usuario, **When** ingresa $50 y confirma, **Then** el sistema registra el aporte, actualiza la barra de progreso y el contador de contribuyentes. |
| 2 | **Given** un contribuyente en su propia campaña, **When** intenta aportar, **Then** el sistema rechaza la acción con mensaje "No puedes aportar a tu propia campaña". |
| 3 | **Given** un contribuyente que ingresa $0.50, **When** intenta confirmar, **Then** el sistema rechaza con mensaje "El monto mínimo es $1". |
| 4 | **Given** un contribuyente que ingresa $15,000, **When** intenta confirmar, **Then** el sistema rechaza con mensaje "El monto máximo es $10,000". |
| 5 | **Given** una campaña cancelada o vencida, **When** un contribuyente intenta aportar, **Then** el sistema rechaza la acción. |
| 6 | **Given** una campaña que se cancela, **When** el sistema procesa la cancelación, **Then** todos los aportes asociados cambian su estado a "reembolsado". |

**Edge cases:**

- Si dos contribuyentes aportan simultáneamente y ambos aportes llevarían la campaña al 100%, ambos se registran y la campaña se marca como financiada (puede superar la meta).

---

### 3.3 Recompensas por nivel

**Descripción:** El creador define hasta tres niveles de recompensa por campaña: Bronce, Plata y Oro. Cada nivel tiene descripción, precio mínimo de aporte y stock limitado.

**Reglas de negocio:**

- Los tres niveles son opcionales, pero si se definen, deben cumplir: precio Bronce < precio Plata < precio Oro.
- Cada nivel tiene un stock inicial ≥ 1.
- Al aportar seleccionando un nivel, el monto debe ser ≥ al precio mínimo de ese nivel.
- El stock se descuenta en 1 al confirmarse el aporte.
- Si el aporte se reembolsa (por cancelación o vencimiento), el stock se restaura en 1.
- Un contribuyente puede aportar sin seleccionar nivel de recompensa.

**Criterios de aceptación:**

| # | Criterio |
|---|----------|
| 1 | **Given** un creador definiendo recompensas con Bronce=$10, Plata=$5, Oro=$50, **When** guarda, **Then** el sistema rechaza porque Bronce no es menor que Plata. |
| 2 | **Given** un nivel Plata con stock=1 y 0 reclamados, **When** un contribuyente aporta seleccionando Plata con monto ≥ precio mínimo, **Then** el stock de Plata pasa a 0 y la recompensa se marca como agotada en la interfaz. |
| 3 | **Given** un nivel Oro con stock=0, **When** un contribuyente intenta aportar seleccionando Oro, **Then** el sistema rechaza con mensaje "Recompensa agotada". |
| 4 | **Given** un aporte con recompensa Plata en una campaña que se cancela, **When** el sistema procesa los reembolsos, **Then** el stock de Plata se restaura en 1. |
| 5 | **Given** un contribuyente seleccionando Bronce (mínimo $10) con un aporte de $5, **When** confirma, **Then** el sistema rechaza porque el monto no alcanza el mínimo del nivel. |

**Edge cases:**

- Si el creador define solo uno o dos niveles (no los tres), el sistema lo permite siempre que los definidos mantengan el orden de precios.
- El stock restaurado por reembolso puede exceder el stock original si hubo múltiples reembolsos concurrentes; el sistema debe restaurar exactamente la cantidad reembolsada.

---

### 3.4 Dashboard público

**Descripción:** Pantalla principal que muestra todas las campañas activas con su progreso, permite filtrar y se actualiza en tiempo real.

**Reglas de negocio:**

- Solo se muestran campañas en estado "activa" y "financiada".
- Cada tarjeta muestra: título, imagen, barra de progreso (%), monto recaudado, meta, número de contribuyentes y tiempo restante.
- Cuando un usuario aporta desde cualquier sesión, todas las sesiones abiertas del dashboard reflejan el cambio sin recargar la página.
- Al alcanzar el 100%, se dispara una animación de celebración visible para todos los usuarios que estén viendo esa campaña.

**Filtros disponibles:**

- **Todas:** orden cronológico (más recientes primero).
- **Más cercanas a la meta:** ordenadas por mayor porcentaje recaudado.
- **Por vencer pronto:** ordenadas por menor tiempo restante.

**Criterios de aceptación:**

| # | Criterio |
|---|----------|
| 1 | **Given** un usuario en el dashboard, **When** otro usuario aporta a una campaña visible, **Then** la barra de progreso y el contador se actualizan sin recargar la página. |
| 2 | **Given** una campaña que alcanza el 100%, **When** el dashboard se actualiza, **Then** se muestra una animación de celebración en la tarjeta de esa campaña. |
| 3 | **Given** el filtro "por vencer pronto" seleccionado, **When** el usuario lo activa, **Then** las campañas se reordenan mostrando primero la que tiene menos tiempo restante. |
| 4 | **Given** una campaña en estado "borrador" o "rechazada", **When** un usuario visita el dashboard, **Then** esa campaña no aparece en la lista. |

---

## 4. Máquina de estados de la campaña

```
                    ┌──────────┐
                    │ BORRADOR │
                    └────┬─────┘
                         │
              ┌──────────┴──────────┐
              ▼                     ▼
        ┌──────────┐         ┌───────────┐
        │ ACTIVA   │         │ RECHAZADA │
        └──┬───┬───┘         └───────────┘
           │   │        (estado terminal)
     ┌─────┘   └──────┐
     ▼                 ▼
┌────────────┐  ┌───────────┐
│ FINANCIADA │  │ CANCELADA │
└────────────┘  └───────────┘
(estado terminal) (estado terminal)
     ▲
     │ (o si vence sin alcanzar meta)
     │
┌────────────┐
│  VENCIDA   │
└────────────┘
(estado terminal)
```

| Transición | Desde | Hacia | Quién la dispara | Condición |
|-----------|-------|-------|------------------|-----------|
| Aprobar | Borrador | Activa | Admin | Decisión del Admin |
| Rechazar | Borrador | Rechazada | Admin | Decisión del Admin |
| Financiar | Activa | Financiada | Sistema | Monto recaudado ≥ meta |
| Vencer | Activa | Vencida | Sistema | Fecha límite alcanzada sin llegar a la meta |
| Cancelar | Activa | Cancelada | Creador | Monto recaudado < 50% de la meta |

**Nota:** Todos los estados terminales (Financiada, Vencida, Cancelada, Rechazada) son irreversibles. Al transicionar a Vencida o Cancelada, el sistema marca automáticamente todos los aportes como reembolsados y restaura el stock de recompensas.

---

## 5. Reglas de negocio críticas

| Regla | Riesgo si no se implementa | Criterio de validación |
|-------|---------------------------|----------------------|
| Montos siempre en centavos (enteros), nunca decimales | Errores de redondeo: $19.99 + $0.01 ≠ $20.00 | Verificar que la interfaz muestra $20.00 tras aportes de $19.99 y $0.01 |
| No se puede aportar a campaña propia | Creadores inflan artificialmente su recaudación | Intentar aportar a campaña propia → el sistema lo impide |
| Stock de recompensas se descuenta atómicamente | Se entregan más recompensas de las disponibles | Con stock=1, dos aportes simultáneos → solo uno se acepta |
| Precio Bronce < Plata < Oro | Niveles incoherentes confunden a contribuyentes | Crear recompensas con precios desordenados → el sistema rechaza |
| Cancelación solo bajo 50% | Creador cancela campaña casi financiada, perjudicando contribuyentes | Intentar cancelar con 60% recaudado → el sistema lo impide |
| Aprobación obligatoria antes de publicar | Campañas fraudulentas o spam visibles al público | Campaña recién creada no aparece en el dashboard público |
| Reembolso automático al cancelar o vencer | Los aportes de contribuyentes desaparecen sin devolución | Tras cancelar, todos los aportes muestran estado "reembolsado" |
| Monto mínimo $1, máximo $10,000 | Aportes de $0 o montos absurdos que distorsionan la plataforma | Intentar aportar $0.50 o $15,000 → el sistema rechaza |

---

## 6. Alcance y exclusiones

### Incluido

- Creación y gestión de campañas con ciclo de vida completo.
- Aportes simulados con validaciones de monto y restricciones de auto-aporte.
- Recompensas por nivel con stock gestionado.
- Tres roles diferenciados (Creador, Contribuyente, Admin).
- Dashboard público con actualización en tiempo real, filtros y animación de celebración.
- Flujo de moderación (aprobación/rechazo por Admin).

### Excluido

| Exclusión | Razón |
|-----------|-------|
| Pagos reales | Fuera del alcance; todo es simulado |
| Upload de imágenes | Complejidad innecesaria; se usa URL directa |
| Notificaciones por email | No aporta al flujo core del producto |
| Comentarios en campañas | Feature secundaria, no prioritaria |
| Favoritos o seguidores | Feature social no esencial para el MVP |
| Historial de edición | Las campañas no se editan una vez creadas |
| Internacionalización / multi-moneda | Toda la plataforma opera en dólares (USD) |

---

## 7. Métricas de éxito

| Métrica | Cómo se observa | Umbral esperado |
|---------|-----------------|-----------------|
| Campañas se crean y pasan por aprobación correctamente | Una campaña creada aparece en el dashboard solo después de aprobación | 100% de las campañas visibles están aprobadas |
| Aportes se reflejan en tiempo real | Al aportar desde una sesión, la barra de progreso se mueve en todas las sesiones abiertas sin recargar | Latencia < 2 segundos |
| Reembolsos se procesan automáticamente | Al cancelar o vencer una campaña, todos los aportes muestran "reembolsado" y el stock se restaura | 100% de aportes reembolsados, 100% del stock restaurado |
| Validaciones impiden acciones inválidas | Intentar aportar a campaña propia, exceder montos, comprar recompensa agotada → todos rechazados con mensaje claro | 0 operaciones inválidas aceptadas |
| Animación de celebración se dispara al 100% | Al alcanzar la meta, todos los usuarios viendo la campaña ven la animación | Se dispara en el 100% de los casos |
| Filtros del dashboard ordenan correctamente | "Más cercanas a la meta" muestra primero la de mayor %; "Por vencer pronto" muestra primero la de menor tiempo | Orden correcto verificable visualmente |