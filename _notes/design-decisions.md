# Decisiones de diseño — jira-license-recovery

Registro de decisiones técnicas relevantes. Cada entrada incluye el contexto y la alternativa descartada.

---

## DD-01: accessType=user en lugar de licensed

**Decisión:** usar `accessType=user` en `GET /rest/api/3/group/bulk`.

**Contexto:** el parámetro `licensed` es rechazado en tenants con plan Free (validado en `pabrokers.atlassian.net` durante el spike). En tenants de pago puede funcionar, pero para garantizar compatibilidad universal se usa `user` como valor base.

**Alternativa descartada:** `accessType=licensed`. Más preciso semánticamente pero no portable.

**Impacto:** la lista de grupos devuelta puede incluir grupos no vinculados a licencias de pago. El admin debe seleccionar explícitamente qué grupos quedan bajo gestión de la app en la configuración inicial.

---

## DD-02: @forge/kvs en lugar de @forge/api storage

**Decisión:** usar `@forge/kvs` para todo el almacenamiento.

**Contexto:** el módulo `storage` de `@forge/api` está deprecado. El spike usó `@forge/api` por simplicidad, pero la app definitiva debe partir de la API recomendada.

**Alternativa descartada:** `@forge/api storage`. Deprecado, no debe usarse en apps nuevas.

**Impacto:** no hay diferencia estructural en el modelo de datos, solo en la importación y sintaxis de llamada.

---

## DD-03: read:avatar:jira es scope requerido

**Decisión:** incluir `read:avatar:jira` desde el primer deploy.

**Contexto:** el endpoint `GET /rest/api/3/group/member` requiere este scope además de `read:group:jira`. No está documentado de forma obvia. Omitirlo causa que los miembros no carguen tras el consentimiento de instalación. Validado durante el spike (incidencia resuelta en Fase 3).

**Impacto:** añade un scope que puede generar preguntas en la revisión de Marketplace. Está justificado por un comportamiento real de la API.

---

## DD-04: ledger prospectivo como base de detección (Modelo B)

**Decisión:** construir la señal de actividad desde el momento de instalación mediante eventos nativos de Jira, sin depender de la Organizations REST API.

**Contexto:** la Organizations REST API expone `last active dates` por producto pero requiere autenticación con API key de organización y permisos de org admin. Eso introduce fricción de onboarding y riesgo en la revisión de seguridad de Marketplace. El ledger prospectivo fue validado en el spike (H4).

**Alternativa descartada:** Organizations REST API. Más rica en datos históricos pero inviable dentro del perímetro de Forge sin egress ni gestión de secretos.

**Impacto:** la app no puede mostrar actividad previa a la instalación. Se asume que la señal mejora con el tiempo de uso. Debe comunicarse al admin en el onboarding.

---

## DD-05: UI Kit 2 en lugar de Custom UI

**Decisión:** usar UI Kit 2 para toda la interfaz de administración.

**Contexto:** el perfil del builder es funcional con nivel frontend bajo. UI Kit reduce complejidad de implementación y es suficiente para una interfaz de administración estructurada. El spike usó UI Kit y validó que cubre los casos de uso del MVP.

**Alternativa descartada:** Custom UI (React). Se considerará solo si aparecen necesidades de UX que UI Kit no pueda cubrir en versiones posteriores.

---

## DD-06: baja por producto, no baja de cuenta

**Decisión:** la app retira membresía de grupos de producto Jira sin desactivar la cuenta Atlassian del usuario.

**Contexto:** desactivar cuentas requeriría la Admin API a nivel de organización, añade riesgo operativo y amplía el scope del producto más allá del caso de uso validado.

**Impacto:** usuarios sin licencias de pago activas quedan fuera del scope. El producto actúa solo sobre el acceso licenciado a Jira.

---

## DD-07: revisión humana obligatoria, sin baja automática

**Decisión:** ninguna operación de baja se ejecuta sin confirmación explícita del admin.

**Contexto:** la calidad de la señal de actividad en los primeros meses es limitada. La confirmación humana compensa esa limitación y reduce el riesgo operativo de falsos positivos.

**Impacto:** el flujo siempre pasa por la cola de revisión antes de ejecutar. No existe modo de baja automática en v1.
