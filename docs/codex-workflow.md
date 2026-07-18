# Flujo de trabajo con Codex

Inicia cada sesión desde la raíz de este repositorio. Confirma el directorio con `git rev-parse --show-toplevel` y revisa antes el estado, rama, remoto e historial disponible. Si Git informa de un error de propiedad o `safe.directory`, detén el trabajo: no modifiques la configuración global de Git ni uses `safe.directory=*`.

Abre la sesión con esta plantilla:

```text
Objetivo: [...]
Contexto específico: [...]
Terminado cuando: [...]
Estado Git final: [...]
```

## Exploración y planificación

Antes de editar, identifica el flujo afectado y sigue el orden de fuentes de verdad de `AGENTS.md`. Revisa `manifest.yml`, los puntos de entrada y solo las notas relacionadas. A continuación, presenta un plan breve que delimite archivos, riesgos y validaciones.

Usa `repo_explorer` cuando el flujo atraviese varias capas, el alcance sea incierto, haya cambios de permisos o sea necesario separar producción de spikes. El agente debe devolver evidencias y límites, no implementar cambios.

Usa `change_reviewer` una vez preparado el diff, especialmente si afecta retiradas o restauraciones de acceso, candidatos, campañas, Storage, llamadas de Jira, secretos, permisos, egress, UI Kit o Marketplace. El agente debe revisar y clasificar hallazgos, no aplicar correcciones.

Si los agentes locales no están disponibles, el agente principal o subagentes genéricos hacen la misma exploración y revisión. El flujo no depende de ellos y sigue siendo válido en Codex Cloud.

## Ciclo de cambio

1. Inspección: confirma raíz Git, estado, manifiesto, código real y documentación pertinente.
2. Plan: explica el alcance, los archivos que tocarás y los que se preservarán.
3. Implementación: aplica el cambio mínimo y conserva reversibilidad, autorización y patrones existentes.
4. Pruebas: ejecuta únicamente las validaciones locales que existan en `package.json`.
5. Revisión: compara el diff con el objetivo y, cuando corresponda, solicita la revisión de `change_reviewer`.
6. Cierre: reporta archivos cambiados, comandos ejecutados, comprobaciones pendientes y estado Git final. No prepares, confirmes ni publiques sin petición expresa.

## Tipos de validación

Las validaciones locales no acreditan el comportamiento en un sitio Atlassian. En este repositorio, `npm ci` instala de manera reproducible según el lockfile y `npm run lint` ejecuta el único script definido actualmente. No hay scripts `test` ni `build`.

Las validaciones Cloud comprueban que la configuración del repositorio sea portable y que no dependa de rutas absolutas, credenciales locales o agentes personalizados. No sustituyen una prueba de producto.

Las validaciones de Atlassian requieren la cuenta, aplicación, permisos y sitio adecuados. Incluyen despliegue, instalación, tunnel, ejecución de triggers, acceso a grupos, operaciones de retirada/restauración y comprobación del consentimiento de scopes. Indica siempre si están pendientes; no afirmes que se han realizado sin evidencia.

## Revisión Git antes de preparar cambios

Antes de cualquier preparación explícitamente solicitada, inspecciona:

```text
git status --short
git diff --check
git diff --stat
git diff -- <archivos-tocados>
```

Confirma que el diff contiene solo el objetivo, que los cambios preexistentes se mantienen y que no se han alterado manifiesto, dependencias, lockfiles o código funcional fuera del alcance. No uses preparaciones masivas como `git add .` o `git add -A`.
