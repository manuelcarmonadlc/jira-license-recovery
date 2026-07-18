# Codex Cloud y entorno reproducible

## Estado observado del repositorio

La rama activa observada es `main` y existe un remoto `origin` configurado sin credenciales embebidas. La instalación de dependencias se gestiona con npm y el repositorio incluye `package-lock.json` de formato 2.

El runtime de Forge declarado en `manifest.yml` es `nodejs24.x`. `package.json` no declara una versión local de Node mediante `engines`; no supongas una distinta ni la fijes sin una decisión explícita.

## Comandos locales reales

Desde la raíz del repositorio, la instalación reproducible indicada por el lockfile es:

```text
npm ci
```

El único script de validación definido actualmente es:

```text
npm run lint
```

No hay scripts `test` ni `build`. No los sustituyas por comandos inventados ni los declares como realizados. Este documento no autoriza instalar dependencias ni ejecutar el CLI de Forge.

## Configuración recomendada para Cloud

Usa un entorno limpio que ejecute desde la raíz del checkout, con npm y el lockfile versionado. Mantén rutas relativas en comandos, scripts y documentación para que funcionen tanto en Windows como en Linux. No presupongas herramientas, agentes personalizados, configuración de editor ni archivos de entorno locales.

No incluyas secretos, tokens, claves, credenciales ni datos personales en el repositorio, variables versionadas, documentación o logs. Los agentes personalizados bajo `.codex/agents/` son una ayuda para clientes locales; no son un requisito para que el flujo de trabajo funcione en Codex Cloud.

## Manifiesto y límites de Forge

El manifiesto actual declara una página de administración de Jira, un trigger de actividad y un trigger programado semanal. También declara scopes de Jira, Confluence y Storage, y una configuración de egress de backend hacia subdominios de Atlassian. Cualquier cambio en estas áreas requiere una revisión específica de seguridad y Marketplace; este documento no autoriza ampliarlos.

El CLI de Forge no sustituye las comprobaciones de Cloud ni la validación contra el producto. La documentación inicial del proyecto menciona `forge deploy`, `forge install` y `forge tunnel`, pero no son scripts de npm ni validaciones reproducibles sin acceso a Atlassian. No declares un despliegue o instalación como correctos sin haberlos ejecutado contra la aplicación y el sitio autorizados.

## Verificaciones posibles sin credenciales

Sin credenciales se puede revisar el estado Git, el diff, las rutas documentadas, los scripts reales, el lockfile y el contenido estático de `manifest.yml`. También se puede ejecutar `npm run lint` cuando las dependencias ya estén presentes o se hayan instalado de manera autorizada.

## Verificaciones que requieren Atlassian

Requieren cuenta, aplicación, permisos y sitio Atlassian autorizados: despliegue, instalación, tunnel, consentimiento de scopes, ejecución de triggers, acceso real a las APIs de Jira o Confluence, egress de backend y las operaciones de retirada y restauración de grupos. Distingue siempre estas comprobaciones de las locales y registra lo que queda pendiente.
