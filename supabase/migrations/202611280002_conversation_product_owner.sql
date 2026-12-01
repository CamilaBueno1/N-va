alter policy "conversations_create_participant" on public.conversations
with check (
  auth.uid() = conversations.client_id
  and exists (
    select 1 from public.profiles p where p.id = conversations.client_id and p.role = 'client'
  )
  and exists (
    select 1 from public.profiles p where p.id = conversations.seller_id and p.role = 'seller'
  )
  and exists (
    select 1 from public.products p
    where p.id = conversations.product_id and p.seller_id = conversations.seller_id
  )
);
