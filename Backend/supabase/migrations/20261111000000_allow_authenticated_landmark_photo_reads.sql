create policy "Authenticated users can read landmark photos"
on storage.objects
for select
to authenticated
using (bucket_id = 'landmark-photos');
