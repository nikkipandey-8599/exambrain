alter table public.sessions add column if not exists local_id text, add column if not exists exam_content jsonb, add column if not exists notes text;
update public.sessions set local_id=id::text where local_id is null;
update public.sessions set exam_content=jsonb_build_object('topic',topic,'summary',summary,'quiz',quiz_data,'flashcards',flashcards_data,'shortAnswer',coalesce(short_answer_data,'[]'::jsonb)) where exam_content is null;
create unique index if not exists sessions_user_id_local_id_key on public.sessions(user_id,local_id);
create or replace function public.normalize_exambrain_session() returns trigger language plpgsql security invoker set search_path='' as $$
begin
  if new.local_id is null then new.local_id := new.id::text; end if;
  if new.exam_content is not null then
    new.quiz_data := coalesce(new.exam_content->'quiz',new.quiz_data,'[]'::jsonb);
    new.flashcards_data := coalesce(new.exam_content->'flashcards',new.flashcards_data,'[]'::jsonb);
    new.short_answer_data := coalesce(new.exam_content->'shortAnswer',new.short_answer_data,'[]'::jsonb);
  else
    new.exam_content := jsonb_build_object('topic',new.topic,'summary',new.summary,'quiz',new.quiz_data,'flashcards',new.flashcards_data,'shortAnswer',coalesce(new.short_answer_data,'[]'::jsonb));
  end if;
  return new;
end; $$;
drop trigger if exists normalize_exambrain_session on public.sessions;
create trigger normalize_exambrain_session before insert or update on public.sessions for each row execute function public.normalize_exambrain_session();
notify pgrst, 'reload schema';
