ALTER TABLE public.referral_rewards ADD COLUMN reversed_at timestamptz, ADD COLUMN reversal_note text;
CREATE POLICY "admin read referrals" ON public.referrals FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin read referral rewards" ON public.referral_rewards FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE FUNCTION public.admin_set_referral_reward(_topup_id uuid, _reverse boolean, _note text DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r record;
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
 SELECT * INTO r FROM public.referral_rewards WHERE topup_id=_topup_id FOR UPDATE;
 IF r IS NULL THEN RAISE EXCEPTION 'Bonus not found'; END IF;
 IF _reverse AND r.reversed_at IS NULL THEN
  UPDATE public.referral_rewards SET reversed_at=now(), reversal_note=left(coalesce(_note,''),300) WHERE topup_id=_topup_id;
  INSERT INTO public.notifications(user_id,title,body,link) VALUES(r.inviter_id,'Referral bonus reversed',r.amount || ' coins were removed. ' || coalesce(nullif(_note,''),'Contact support for details.'),'/dashboard/referrals');
 ELSIF NOT _reverse AND r.reversed_at IS NOT NULL THEN
  UPDATE public.referral_rewards SET reversed_at=NULL, reversal_note=NULL WHERE topup_id=_topup_id;
  INSERT INTO public.notifications(user_id,title,body,link) VALUES(r.inviter_id,'Referral bonus restored',r.amount || ' coins were added back to your wallet.','/dashboard/referrals');
 END IF;
END; $$;
REVOKE ALL ON FUNCTION public.admin_set_referral_reward(uuid,boolean,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_referral_reward(uuid,boolean,text) TO authenticated;
CREATE OR REPLACE FUNCTION public.wallet_balance(_user_id uuid) RETURNS numeric LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT coalesce((SELECT sum(CASE WHEN kind='topup' AND status='approved' THEN amount WHEN kind='purchase' AND status IN ('approved','pending') THEN -amount ELSE 0 END) FROM public.wallet_transactions WHERE user_id=_user_id),0) + coalesce((SELECT sum(amount) FROM public.referral_rewards WHERE inviter_id=_user_id AND reversed_at IS NULL),0)
$$;
REVOKE ALL ON FUNCTION public.wallet_balance(uuid) FROM PUBLIC, anon, authenticated;