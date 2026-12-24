-- Complemento do alinhamento: o app insere tasks.tag_ids (uuid[]) em addTask
-- e o fetchTasks mapeia d.tag_ids. A migração principal só criou tag_id.
alter table public.tasks add column if not exists tag_ids uuid[];

-- Backfill: reflete o tag_id já resolvido (nenhum dado apagado; tags[] legada intocada)
update public.tasks
set tag_ids = array[tag_id]
where tag_id is not null and (tag_ids is null or tag_ids = '{}'::uuid[]);
