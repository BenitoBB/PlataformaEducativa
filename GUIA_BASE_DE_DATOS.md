# Base de datos de la plataforma

## Elección

Supabase reúne PostgreSQL, cuentas mediante Supabase Auth y almacenamiento de archivos mediante Storage. Es una buena opción para este proyecto Next.js. Los archivos de video se guardan en Storage y sus datos y ruta en PostgreSQL. Las contraseñas se gestionan con Auth, fuera de la tabla de perfiles.

## Crear el proyecto

1. Crea un proyecto en [Supabase](https://supabase.com/dashboard) y elige una región cercana a tus usuarios.
2. Abre SQL Editor, crea una consulta y ejecuta `supabase/schema.sql` en el proyecto nuevo.
3. En Table Editor encontrarás las tablas dentro del esquema `educacion`. El archivo crea escuelas, perfiles, videos, likes, visualizaciones y revisiones. La vista `metricas_video` calcula los contadores a partir de los registros.
4. Define un espacio de almacenamiento para los archivos de video. La ruta se registra en `videos.archivo_path`. El flujo de publicación debe conservar los videos pendientes de revisión hasta que se aprueben.
5. Consulta las guías oficiales de [Next.js y Auth](https://supabase.com/docs/guides/auth/quickstarts/nextjs) y [Storage](https://supabase.com/docs/guides/storage/quickstart) para completar la conexión y configuración del proyecto.

El esquema es una base inicial. Todavía no conecta la interfaz existente con Supabase. Para una publicación real faltan integrar la sesión, los permisos de acceso, el almacenamiento y las operaciones desde Next.js. El esquema `educacion` tampoco se expone automáticamente mediante la API de datos. Revisa esos aspectos antes de habilitar cuentas reales, especialmente si participan menores.

## Si no aparecen las tablas

El SQL crea las tablas en `educacion`. En Table Editor cambia el selector de esquema de `public` a `educacion` y actualiza la vista. En SQL Editor ejecuta `supabase/diagnostico.sql` como consulta independiente en el mismo proyecto. Si no aparecen tablas, vuelve a ejecutar el contenido completo de `schema.sql` y revisa el primer error que muestre SQL Editor. Un resultado vacío en una consulta DDL puede ser normal. Confirma que pulsaste Run y que estás en el proyecto correcto.

## Autocompletar por CCT

La Clave de Centro de Trabajo identifica un centro en el catálogo de la SEP. Para obtener nombre, municipio, estado y sostenimiento hay que consultar el catálogo correspondiente. La clave por sí sola no proporciona todos esos datos. Encontrar una escuela tampoco acredita que una persona estudie ahí.

1. Descarga el CSV de Veracruz o el nacional del [Catálogo de Centros de Trabajo de la SEP](https://www.datos.gob.mx/dataset/catalogo_centros_trabajo_sep). Revisa su fecha de actualización.
2. Desde la raíz del proyecto ejecuta `python scripts/preparar_escuelas.py catalogo.csv escuelas.csv`, sustituyendo `catalogo.csv` por el nombre descargado.
3. El conversor conserva únicamente CCT, nombre, municipio, estado, localidad, sostenimiento y fuente. Deduce pública o privada solo cuando el sostenimiento lo indica explícitamente. Los casos restantes quedan sin clasificar. Revisa duplicados y valores vacíos antes de importar.
4. Importa `escuelas.csv` en `educacion.escuelas` desde Table Editor. Si el importador interpreta `tipo` vacío como texto, conviértelo a NULL antes de importar. Para catálogos grandes revisa los límites de importación de Supabase.
5. En el formulario de registro, al elegir «Soy estudiante», solicita la CCT. Al completar diez caracteres, consulta una coincidencia exacta en `escuelas` y muestra nombre, municipio, estado y tipo. Si no existe o falta información, ofrece revisión manual. Conserva la CCT elegida en `perfiles.escuela_cct`.

Puedes comprobar una búsqueda en SQL Editor con `select * from educacion.escuelas where cct = 'REEMPLAZAR';`, usando una CCT real. Actualiza el catálogo periódicamente y revisa cambios antes de sustituir registros utilizados por perfiles.

### Catálogo preparado en este proyecto

El archivo preparado `scripts/escuelas.csv` contiene 366,205 filas y ocupa aproximadamente 40 MB. El conversor clasificó 308,444 como públicas y 57,427 como privadas. Quedaron 334 sin tipo reconocido. Algunos valores de sostenimiento del origen parecen numéricos, por lo que requieren revisión. No se deben inferir sus tipos automáticamente. El catálogo original (`cnct2026.csv`) supera el límite de 100 MB de GitHub y no se versiona; descárgalo desde el catálogo de la SEP indicado arriba y genera de nuevo el archivo preparado con `python scripts/preparar_escuelas.py cnct2026.csv escuelas.csv`.

En Table Editor selecciona `educacion`, abre `escuelas` y elige Insert → Import Data from CSV. Selecciona **escuelas.csv**, no el catálogo original. El límite indicado en la [documentación de importación](https://supabase.com/docs/guides/database/import-data) es 100 MB para el panel. Verifica que los tipos vacíos se importen como NULL. Si ya importaste filas, revisa el resultado antes de repetir para evitar claves duplicadas.

Después de importar, ejecuta `select count(*) from educacion.escuelas;` en SQL Editor. Si se importó completo y la tabla estaba vacía, el resultado esperado es 366205. Puedes revisar pendientes con `select count(*) from educacion.escuelas where tipo is null;`.

## Integración pendiente en Next.js

### Estado de la consulta escolar

La aplicación incluye una ruta `GET /api/escuelas?cct=...` y una consulta desde Mi perfil → Datos escolares. La URL del proyecto y la clave publicable se leen de `.env.local`. Se puede usar `.env.example` como referencia al desplegar.

La consulta de comprobación al proyecto respondió `PGRST106`: el esquema `educacion` todavía no está disponible mediante la API de datos. En ese caso la ruta consulta los índices locales de `data/escuelas`, generados desde `scripts/escuelas.csv`. La interfaz indica cuándo usa ese respaldo. Para regenerarlos ejecuta `python scripts/indexar_escuelas.py`. La persona que administra Supabase debe dejar disponible el catálogo para la aplicación con el alcance de acceso apropiado para que las consultas usen la base remota. La ruta y el formulario no guardan aún perfiles ni cuentas.

- Sustituir la persistencia local de `app/video-data.ts` por operaciones de base de datos y almacenamiento.
- Conectar registro e inicio de sesión con Auth. Crear el perfil asociado al identificador de cuenta y capturar nombre, edad y pertenencia escolar.
- Incorporar la búsqueda de CCT al formulario y mostrar los datos recuperados.
- Guardar título, descripción, especie, zona, estado, duración y ruta del archivo. Registrar cada visualización y cada like asociado a una cuenta. Mostrar únicamente videos aprobados en el catálogo público.
- Conectar la página de supervisión y actualizar el estado de revisión. El video con más likes se obtiene ordenando las métricas de los videos aprobados.

Consulta también la [guía de tablas de Supabase](https://supabase.com/docs/guides/database/tables). Antes de recopilar datos de menores o imágenes, define con la institución el aviso de privacidad, consentimiento, conservación y eliminación de datos.
