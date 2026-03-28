# jira-license-recovery

App Forge para Jira Cloud que recupera licencias pagadas sin uso detectando usuarios inactivos, presentando candidatos a revisión manual y ejecutando la retirada y restauración coordinada de acceso al producto.

## Módulos Forge

| Módulo | Clave | Propósito |
|--------|-------|-----------|
| `jira:adminPage` | `license-recovery-admin-page` | Interfaz de administración: configuración, revisión de candidatos, ejecución y restauración |
| `trigger` | `activity-event-trigger` | Captura eventos de Jira y actualiza el ledger de actividad por usuario |
| `scheduledTrigger` | `campaign-scheduled-trigger` | Genera campañas de revisión semanalmente |

## Scopes

| Scope | Motivo |
|-------|--------|
| `read:group:jira` | Listar grupos y consultar membresía |
| `write:group:jira` | Añadir y quitar usuarios de grupos |
| `read:user:jira` | Presentar candidatos con nombre e info básica |
| `read:avatar:jira` | Requerido por `GET /rest/api/3/group/member` (no obvio en docs) |
| `read:jira-work` | Requerido para que los triggers de eventos funcionen |
| `storage:app` | Ledger de actividad, configuración, campañas y operaciones |

Sin egress. Candidata a certificación "Runs on Atlassian".

## Estructura de src/

```
src/
├── index.js                      ← exporta handler, activityHandler, campaignScheduler
├── resolvers/
│   ├── index.js                  ← dispatcher de resolvers (Forge Resolver)
│   ├── config.js                 ← leer y guardar configuración
│   ├── groups.js                 ← descubrir grupos y miembros
│   ├── candidates.js             ← detección de candidatos inactivos
│   └── operations.js             ← ejecutar baja y restauración
├── handlers/
│   ├── activityHandler.js        ← event trigger → actualiza ledger
│   └── campaignScheduler.js      ← scheduled trigger → genera campañas
├── utils/
│   ├── jiraApi.js                ← wrappers de requestJira
│   ├── storage.js                ← wrappers de @forge/kvs
│   └── logger.js                 ← logging estructurado (JSON lines)
└── frontend/
    └── index.jsx                 ← UI Kit admin page
```

## Modelo de datos (Forge KVS)

| Clave | Contenido |
|-------|-----------|
| `config` | Configuración de la app (grupos gestionados, exclusiones, umbral) |
| `activity:{accountId}` | Última actividad conocida del usuario |
| `campaign:{campaignId}` | Campaña generada (candidatos, estado, criterio) |
| `operation:{operationId}` | Registro de baja o restauración |

## Decisiones de diseño

Ver `_notes/design-decisions.md`.

## Entornos

Ver `environments.md`.
