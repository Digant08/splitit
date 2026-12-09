-- Phase 7: Covering B-tree indexes for all Phase 6 foreign key columns
-- Resolves Supabase database linter 0001_unindexed_foreign_keys cleanly.

CREATE INDEX IF NOT EXISTS idx_mess_attendance_user_id
    ON public.mess_attendance (user_id);

CREATE INDEX IF NOT EXISTS idx_mess_attendance_updated_by
    ON public.mess_attendance (updated_by);

CREATE INDEX IF NOT EXISTS idx_mess_cycles_paid_by_user_id
    ON public.mess_cycles (paid_by_user_id);

CREATE INDEX IF NOT EXISTS idx_mess_cycles_expense_id
    ON public.mess_cycles (expense_id);

CREATE INDEX IF NOT EXISTS idx_mess_cycles_created_by
    ON public.mess_cycles (created_by);

CREATE INDEX IF NOT EXISTS idx_payment_reminders_group_id
    ON public.payment_reminders (group_id);

CREATE INDEX IF NOT EXISTS idx_payment_reminders_recipient_id
    ON public.payment_reminders (recipient_id);

CREATE INDEX IF NOT EXISTS idx_recurring_rules_friend_id
    ON public.recurring_rules (friend_id);

CREATE INDEX IF NOT EXISTS idx_recurring_rules_created_by
    ON public.recurring_rules (created_by);
