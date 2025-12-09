import { createClient } from '@supabase/supabase-js'

// I extracted your Project URL from your key automatically:
const supabaseUrl = 'https://bywjjnsnrjcrinkvebdd.supabase.co'

// Your API Key:
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ5d2pqbnNucmpjcmlua3ZlYmRkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUyNjQ1NDYsImV4cCI6MjA4MDg0MDU0Nn0.AHWjeG_8tK_7Qqusaq1OqxVJkHncByy3Y7TWOGYYRnc'

export const supabase = createClient(supabaseUrl, supabaseKey)
