-- Apply together with the upgraded review client. Existing reviews are preserved.
begin;
create table if not exists public.review_helpful_votes (
  review_id uuid not null references public.reviews(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (review_id,user_id)
);
alter table public.review_helpful_votes enable row level security;
revoke all on public.review_helpful_votes from public, anon, authenticated;

create or replace function public.vote_review_helpful(p_review_id uuid)
returns integer language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_count integer;
begin
  if v_uid is null then raise exception 'Sign in to vote' using errcode='42501'; end if;
  select coalesce(helpful,0) into v_count from public.reviews where id=p_review_id and hidden=false for update;
  if not found then raise exception 'Review not found'; end if;
  insert into public.review_helpful_votes(review_id,user_id) values(p_review_id,v_uid) on conflict do nothing;
  if found then
    update public.reviews set helpful=coalesce(helpful,0)+1 where id=p_review_id returning helpful into v_count;
  end if;
  return v_count;
end; $$;
revoke all on function public.vote_review_helpful(uuid) from public, anon;
grant execute on function public.vote_review_helpful(uuid) to authenticated;

drop policy if exists "Admin can update any review" on public.reviews;
drop policy if exists "Admin can delete any review" on public.reviews;
drop policy if exists "Anyone can submit review" on public.reviews;
drop policy if exists "Review owner edit" on public.reviews;
drop policy if exists "Review admin delete" on public.reviews;
drop policy if exists "Review safe submit" on public.reviews;
create policy "Review owner edit" on public.reviews for update to authenticated
using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy "Review admin delete" on public.reviews for delete to authenticated
using ((select auth.jwt()->>'email')='nikkipandey392@gmail.com');
create policy "Review safe submit" on public.reviews for insert to anon, authenticated
with check (user_id is not distinct from (select auth.uid()) and coalesce(helpful,0)=0
and hidden=false and admin_reply is null and admin_replied_at is null and stars between 1 and 5
and char_length(trim(message)) between 10 and 5000);
revoke update on public.reviews from public, anon, authenticated;
grant update(stars,message,category,updated_at) on public.reviews to authenticated;
commit;
