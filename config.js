// api/config.js
const { createClient } = require('@supabase/supabase-js');

// Supabase connection details
const supabaseUrl = 'https://pzhckdwvgnvfjfprkeys.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB6aGNrZHd2Z252ZmpmcHJrZXlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDYzODA3NTMsImV4cCI6MjA2MTk1Njc1M30.yNBMGMxJIAylmDQFd7ks9EhSUErOSugdOMbTrs3ge-I';

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseKey);

// Test connection
async function testConnection() {
  try {
    const { data, error } = await supabase.from('users').select('count');
    if (error) {
      console.error('Supabase connection error:', error);
      return false;
    }
    console.log('Supabase connection successful');
    return true;
  } catch (err) {
    console.error('Failed to connect to Supabase:', err);
    return false;
  }
}

// Run test on startup
testConnection();

// Export Supabase client
module.exports = { supabase };