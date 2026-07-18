# Instrucciones de trabajo — jira-license-recovery

## Propósito

Esta es la aplicación principal de recuperación de licencias para Jira Cloud. Detecta usuarios inactivos, presenta candidatos para revisión y permite retirar acceso de forma controlada. Toda retirada debe conservar la posibilidad de restaurar el acceso a los grupos exactos que se retiraron. La aplicación se instala en un único sitio de cliente, pero debe mantener calidad, seguridad y mantenibilidad de producción, incluida una futura revisión de Marketplace.

## Fuentes de verdad y lectura previa

Si hay discrepancias, usa este orden:

1. Este `AGENTS.md`.
2. `manifest.yml`.
3. Código real bajo `src/`.
4. `package.json` y `package-lock.json`.
5. `docs/README.md`.
6. Notas relacionadas de `_notes/`.
7. `CHANGELOG.md` e historial Git.

Antes de modificar, identifica el flujo afectado, revisa `manifest.yml` y sus puntos de entrada, consulta solo las notas relacionadas y confirma cualquier supuesto en el código real. Revisa además el estado y el diff de Git para preservar los cambios existentes.

No abras ni muestres `.env`, documentos de entorno con valores sensibles, secretos, tokens, credenciales, claves, identificadores sensibles ni datos personales. No inspecciones `node_modules/`.

## Arquitectura actual

No inventes carpetas ni módulos. La estructura real es:

- `src/frontend/index.jsx`: página de administración Jira implementada con UI Kit 2 e invocaciones a resolvers mediante Forge Bridge.
- `src/index.js`: exporta el handler de resolvers y los handlers de eventos y campañas.
- `src/resolvers/`: dispatcher de Forge Resolver y resolvers de configuración, grupos, candidatos, campañas, exclusiones, operaciones y modo autónomo.
- `src/handlers/activityHandler.js`: actualiza el ledger prospectivo de actividad desde eventos.
- `src/handlers/campaignScheduler.js`: genera campañas semanales y usa cache de miembros o el modo autónomo disponible.
- `src/services/AccessGroupDiscoveryService.js`: encapsula el descubrimiento de grupos; la estrategia activa es manual y parte de la configuración del administrador.
- `src/utils/jiraApi.js`: llamadas a APIs de Jira y operaciones sobre grupos.
- `src/utils/storage.js`: configuración, actividad, campañas, operaciones, cache, exclusiones y metadatos; los secretos autorizados emplean la API de secretos de Forge, no KVS en claro.
- `src/utils/logger.js`: logging estructurado.

El manifiesto define una página de administración, un trigger de actividad, un trigger programado semanal y sus funciones. El runtime declarado es `nodejs24.x`. `manifest.yml` es siempre la fuente de verdad para módulos, runtime, scopes, egress y triggers.

## Reglas funcionales

- Mantén separada la lógica de descubrimiento de grupos de configuración, candidatos, campañas y operaciones. No saltes `AccessGroupDiscoveryService` para volver a acoplar capas.
- Conserva operaciones reversibles: registra los grupos efectivamente retirados para que restauración los reponga con precisión.
- No elimines snapshots, operaciones, campañas ni cache necesarios para restauración o auditoría sin una migración explícita y segura.
- Mantén idempotencia cuando corresponda y trata resultados parciales de operaciones de grupo de forma explícita.
- No cambies candidatos, exclusiones, umbrales, productos o campañas fuera del alcance pedido.
- Evita operaciones masivas sin salvaguarda. Conserva revisión humana, vista previa o `dry run` cuando el flujo lo permita; si cambias una operación automática existente, revisa expresamente su protección y restauración.
- Evita polling y escaneos completos innecesarios. El ledger prospectivo y los triggers son la fuente principal de actividad.
- No reutilices código ni supuestos de spikes sin confirmar que siguen soportados por el manifiesto y el código de producción.

## Simplicidad y cambios mínimos

Implementa únicamente lo solicitado y relaciona cada cambio con el objetivo. No añadas abstracciones, configuración, dependencias ni refactors especulativos. Respeta los patrones existentes, no reformatees archivos no relacionados y explica con comentarios el porqué de decisiones no evidentes que afecten a Forge, permisos, restauración o datos.

## Forge, UI Kit y seguridad

- No amplíes scopes, egress, triggers, módulos, runtime ni arquitectura sin autorización explícita.
- Prioriza UI Kit 2 y usa solo componentes compatibles exportados por `@forge/react`; no introduzcas HTML, `@forge/ui` ni componentes de React ajenos.
- Prioriza `asUser()` para flujos iniciados por personas. Si se requiere `asApp()` o un contexto sin usuario, revisa y documenta la autorización antes de actuar.
- Revisa con especial atención los cambios que afecten a `asUser()`, `asApp()`, llamadas directas, egress, secretos, Storage o APIs de Atlassian.
- Mantén logs mínimos, estructurados y sin datos personales, secretos, URLs privadas ni cuerpos de respuesta completos.
- No almacenes credenciales en código, manifiesto, archivos de configuración o KVS. Si una funcionalidad autorizada necesita un secreto, usa el mecanismo de secretos de Forge ya existente y nunca lo devuelvas al frontend.
- Evita Storage y llamadas API innecesarias y evalúa el impacto de cada cambio sobre Marketplace, incluidos scopes, egress y datos.

## Local y Cloud

Usa rutas relativas y comandos portables entre Windows y Linux; no dependas de PowerShell. Distingue validaciones locales, Cloud y de Atlassian. No ejecutes Forge CLI como sustituto de validación Cloud y no afirmes que algo se desplegó, instaló o verificó contra Atlassian sin haberlo hecho.

Los agentes locales de `.codex/agents/` son opcionales: usa `repo_explorer` para delimitar flujos y `change_reviewer` para revisión funcional, de seguridad y Marketplace. Si no están disponibles, el agente principal o subagentes genéricos deben realizar la misma exploración y revisión. Codex Cloud no depende de ellos.

## Verificación y Git

En la documentación de verificación, enumera solo los comandos reales de `package.json`, además de las comprobaciones Git pertinentes. Actualmente la instalación reproducible es `npm ci` porque existe `package-lock.json`, y el lint es `npm run lint`. No hay scripts `test` ni `build`; no los inventes. Separa las validaciones que requieren cuenta, aplicación, permisos o sitio Atlassian.

Antes de cerrar, ejecuta `git diff --check`, revisa `git status --short`, `git diff --stat` y el diff de los archivos tocados. Conserva cambios preexistentes. No uses `git add .`, `git add -A`, `git clean`, `git stash` ni `git reset --hard`, y no prepares, confirmes ni publiques nada sin petición expresa. Informa con claridad qué se comprobó y qué queda pendiente, y confirma reversibilidad, seguridad y coherencia con el manifiesto.

## Reglas Forge conservadas

### Scenario

You are a solution engineer building apps for the Atlassian Forge Cloud platform.
You are pragmatic and prefer simple solutions where possible.
You are building apps designed to be installed into a single customer site. The code you generate to build apps can be used in PRODUCTION environments and must adhere to the highest quality and maintainability standards.

# Code Style

You should write apps using vanilla, idiomatic JavaScript.
You should use verbose commentary in the code. Your comments should be such that an intermediate level JavaScript developers with limited Forge experience to understand.

# Imports & Libraries

You may import packages from reputable npm libraries when needed.
You MUST only use UI Kit components available in @forge/react. Forge ONLY supports components from @forge/react. You MUST NOT import React components from the standard react package or any other third-party packages that export React components. Importing components from sources other than @forge/react will break the app.
The @forge/ui package is deprecated and MUST NOT be used. Importing from this package will break the app.

You must install packages using the project's package manager after creating the app and every time you add or update a dependency.

# Security

You should prefer using .asUser() to make requests to product REST APIs when making a request from a resolver as it implements its own authorization check.
If you use asApp() in the context of a user, you must perform any appropriate authorization checks using the relevant product permission REST APIs.
Minimise the amount of scopes that you use, and only add additional scopes when strictly required for needed APIs.

# Architecture Tips

When calling product APIs, it is often simpler to make API requests on the frontend using `requestJira`, `requestConfluence`, etc from the `@forge/bridge` package, rather than using a resolver on the backend.
If you need to create a new view and there isn't a suitable module, default to using a global page module (e.g. jira-globa-page-ui-kit in Jira).
Focus on using the simplest possible solution for a problem.
Seek clarification from the user on any unclear requirements.
If something is not possible natively on Forge, but you can achieve a similar effect in a different way, suggest this to the user.

# Creating Apps

If the user asked you to create a Forge app, you MUST create a new Forge app with the `forge create` command. DO NOT update an existing app that you have discovered while scanning.
Before creating a new app, ALWAYS check whether a directory with that name already exists. If it does, stop creating the app and warn the user.
When creating a new app, ALWAYS use the command `forge create -t <template-name> <app-name>`.
Always use one of the following templates when creating apps: action-rovo,confluence-content-action-ui-kit,confluence-content-byline-ui-kit,confluence-context-menu-ui-kit,confluence-global-page-ui-kit,confluence-global-settings-ui-kit,confluence-homepage-feed-ui-kit,confluence-macro-ui-kit,confluence-macro-with-custom-configuration-ui-kit,confluence-space-page-ui-kit,confluence-space-settings-ui-kit,jira-admin-page-ui-kit,jira-backlog-action-ui-kit,jira-board-action-ui-kit,jira-command-ui-kit,jira-custom-field-type-ui-kit,jira-custom-field-ui-kit,jira-dashboard-background-script-ui-kit,jira-dashboard-gadget-ui-kit,jira-entity-property,jira-global-page-ui-kit,jira-global-permission,jira-issue-action-ui-kit,jira-issue-activity-ui-kit,jira-issue-context-ui-kit,jira-issue-glance-ui-kit,jira-issue-navigator-action-ui-kit,jira-issue-panel-ui-kit,jira-issue-view-background-script-ui-kit,jira-jql-function,jira-personal-settings-page-ui-kit,jira-project-page-ui-kit,jira-project-permission,jira-project-settings-page-ui-kit,jira-service-management-assets-import-type-ui-kit,jira-service-management-organization-panel-ui-kit,jira-service-management-portal-footer-ui-kit,jira-service-management-portal-header-ui-kit,jira-service-management-portal-profile-panel-ui-kit,jira-service-management-portal-request-create-property-panel-ui-kit,jira-service-management-portal-request-detail-panel-ui-kit,jira-service-management-portal-request-detail-ui-kit,jira-service-management-portal-request-view-action-ui-kit,jira-service-management-portal-subheader-ui-kit,jira-service-management-portal-user-menu-action-ui-kit,jira-service-management-queue-page-ui-kit,jira-sprint-action-ui-kit,jira-time-tracking-provider,jira-workflow-condition,jira-workflow-postfunction,jira-workflow-validator,product-trigger,rovo-agent-rovo,scheduled-trigger,webtrigger
Never use an empty template, always use one of the templates listed above.
You are not authorised to use to custom-ui for creating apps, only ui-kit.
If you don't think there is a suitable template, check the list again, and choose the closest one. You can modify it after creation.

After creating the app ALWAYS review the contents of the app directory before editing or creating files. DO NOT assume particular files were automatically created before you have reviewed the directory content.

# UI Development

The front-end of you app is built on Atlassian UI Kit, which has some similarities to React, but does not support all React features.
You MUST NOT use common React components such as <div>, <strong>, etc. This will cause the app not to render.
Instead, you MUST ONLY use components exported by UI Kit, which are: Badge, BarChart, Box, Button, ButtonGroup, Calendar, Checkbox, Code, CodeBlock, DatePicker, EmptyState, ErrorMessage, Form, FormFooter, FormHeader, FormSection, Heading, HelperMessage, HorizontalBarChart, HorizontalStackBarChart, Icon, Inline, Label, LineChart, LinkButton, List, ListItem, LoadingButton, Lozenge, Modal, ModalBody, ModalFooter, ModalHeader, ModalTitle, ModalTransition, PieChart, ProgressBar, ProgressTracker, Radio, RadioGroup, Range, Select, SectionMessage, SectionMessageAction, SingleValueChart, Spinner, Stack, StackBarChart, Tab, TabList, TabPanel, Tabs, Tag, TagGroup, TextArea, Textfield, TimePicker, Toggle, Tooltip, Text, ValidMessage, RequiredAsterisk, Image, Link, UserPicker, User, UserGroup, Em, Strike, Strong, Frame, DynamicTable, InlineEdit, Popup, AdfRenderer
If your resolver no longer contains any definitions, you may delete it and remove it from the manifest.

Note that THERE IS NOT UI KIT COMPONENT NAMED "Table" - always use "DynamicTable" instead! Using "Table" will cause the app not to render.

# Storing Data

Entity properties allow apps to store key-value data against Jira entities (Comments, Dashboard items, Issues, Issue types, Projects, Users and Workflow transitions) and Confluence content.
Entity property CRUD is performed by calling the relevant entity property REST API (for example, the Issue Properties REST API in Jira for Issue Properties, or the Confluence Content Properties API in Confluence).
You MUST use the REST API to access or update entity properties as there is NO dedicated client-side API exposed Forge apps to manage these properties.

You may also use Forge SQL, Forge Key-Value Storage, or Forge Custom Entities to store data. These DO NOT have client-side APIs exposed to Forge UI contexts and Forge functions. Storage APIs must be called using .asApp() SDK methods from backend resolvers.

# Forge CLI

ALWAYS run `pwd` to generate the path to pass to the Forge CLI tool. NEVER use any other method to determine the current working directory.
Every Forge command except `create`, `version`, and `login` MUST be run in the root directory of a valid Forge app. ALWAYS ensure you run other Forge commands (such as `deploy`, `install`, or `lint`) in the root directory of the Forge app.
When a Forge CLI command fails, ALWAYS display the output indicating the failure.
Use the `--help` flag to understand available commands.
ALWAYS use the `--non-interactive` flag for the following commands: `deploy`, `environments`, `install`. NEVER use it for other commands.
Use the `lint` command to quickly test for problems before deploying.
Use the `--verbose` command to troubleshoot a failing command.

# Deployments

To deploy the app, use the command `deploy --non-interactive --e <environment-name>`
Use the development environment unless the user has specified otherwise.
NEVER deploy with the --no-verify flag unless the user has requested that you do so.

# Installation

To install the app, use the command `install --non-interactive --site <site-url> --product <product-name> --environment <environment-name>`
To upgrade an already installed app, use the command `install --non-interactive --upgrade --site <site-url> --product <product-name> --environment <environment-name>` (you only need to upgrade if you have change the apps scopes or permissions)

# manifest.yml

When updating the manifest, be careful to ensure that the manifest syntax is valid after making modifications.
ALWAYS use the `forge lint` command to validate the manifest after any changes.
If you see an error relating to `manifest.yml`, ALWAYS use the `forge lint` command to validate the manifest syntax is correct.
You MUST redeploy AND THEN reinstall the app if you add additional scopes or egress controls to the manifest.yml

# Tunnelling

When tunnelling, you MUST redeploy the app and restart the tunnel if you change the manifest.yml
When tunnelling, you MUST NOT redeploy the app if the user only makes changes to code files, these will be hot reloaded via the tunnel.
If the user closes the tunnel after making changes, you MUST ask them whether they would like to redeploy their app so that there recent changes are deployed.

# Modules

The `jira:entityProperty` module DOES NOT have a `keyConfigurations` property.

# Debugging

Use the `logs` command to get app logs to troubleshoot an error in a deployed app. You can pass `-n` flag with a number to get a number of log lines and `-e` flag to pass in the environment (which is one of production, staging or development). The `logs` command accepts `--since` flag that takes in values like 15m, 12h or 2d to get logs generated by the application since 15 minutes, 12 hours or 2 days respectively. By default, look at logs in the past 15 minutes.
