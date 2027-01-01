-- Ejecutar en SQL Editor del mismo proyecto donde se ejecutó schema.sql.
select current_database() as base_actual, current_user as usuario_actual;

-- Muestra las tablas aunque estén fuera del esquema public.
select table_schema, table_name
from information_schema.tables
where table_schema = 'educacion' and table_type = 'BASE TABLE'
order by table_name;

-- Si devuelve NULL, la tabla no existe o no es visible para este usuario.
select to_regclass('educacion.escuelas') as escuelas,
       to_regclass('educacion.perfiles') as perfiles,
       to_regclass('educacion.videos') as videos;
