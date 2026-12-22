CREATE OR REPLACE FUNCTION public.admin_review_wallet_tx(_id uuid, _approve boolean, _note text DEFAULT NULL::text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
declare t record; pl public.plans%ROWTYPE;
begin
  if not public.has_role(auth.uid(),'admin') then raise exception 'Forbidden'; end if;
  select * into t from public.wallet_transactions where id = _id for update;
  if t is null then raise exception 'Transaction not found'; end if;
  if t.status <> 'pending' then raise exception 'Already reviewed'; end if;
  update public.wallet_transactions
    set status = case when _approve then 'approved'::pay_status else 'rejected'::pay_status end,
        admin_note = _note, reviewed_at = now()
    where id = _id;
  if _approve and t.kind = 'purchase' then
    select * into pl from public.plans where id = t.plan_id;
    update public.profiles set plan_id = t.plan_id, subscription_status = 'ACTIVE',
      codes_total = codes_total + coalesce(pl.code_limit,0) where id = t.user_id;
  end if;
  insert into public.notifications (user_id, title, body) values (t.user_id,
    case when t.kind='topup' then 'Wallet top-up ' else 'Wallet purchase ' end || case when _approve then 'approved' else 'rejected' end,
    case when t.kind='topup' and _approve then t.amount || ' USDT added to your wallet.'
         when t.kind='purchase' and _approve then 'Your ' || coalesce(pl.name,'plan') || ' plan is active with ' || coalesce(pl.code_limit,0) || ' tracking codes.'
         else coalesce(nullif(_note,''),'Please contact support.') end);
end; $function$;