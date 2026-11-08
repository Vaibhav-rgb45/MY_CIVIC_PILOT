-- Add UPDATE policy for saved_schemes (defense-in-depth: grant includes UPDATE but no policy existed)
CREATE POLICY "update_own_saved_schemes" ON saved_schemes
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
