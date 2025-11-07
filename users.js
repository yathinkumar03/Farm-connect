// api/users.js
const express = require('express');
const router = express.Router();
const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');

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

// Register user
router.post('/register', async (req, res) => {
  try {
    console.log('Registration request received:', req.body);
    
    const { username, password, email, phone, user_type } = req.body;

    // Validate required fields
    if (!username || !password || !email || !user_type) {
      console.log('Missing required fields');
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    console.log('Password hashed, creating user...');

    // Create user - let Supabase generate the UUID
    const { data, error } = await supabase
      .from('users')
      .insert([
        {
          username,
          password: hashedPassword,
          email,
          phone,
          user_type,
          created_at: new Date()
          // No need to specify user_id, it will be auto-generated
        }
      ])
      .select();

    if (error) {
      console.error('Error creating user:', error);
      throw error;
    }

    console.log('User created successfully, full response:', JSON.stringify(data, null, 2));
    
    // Get the newly created user's ID
    const userId = data && data[0] ? data[0].user_id : null;
    
    if (!userId) {
      throw new Error('Failed to get user_id from created user');
    }
    
    console.log('New user created with ID:', userId);

    // If user is a farmer, create farmer profile
    if (user_type === 'farmer') {
      console.log('Creating farmer profile for user:', userId);
      
      const { error: farmerError } = await supabase
        .from('FarmerProfiles')
        .insert([
          {
            user_id: userId,
            location: req.body.location || '',
            farm_name: req.body.farm_name || '',
            address: req.body.farmAddress || '',
            district: req.body.district || '',
            state: req.body.farmerState || '',
            pincode: req.body.farmerPincode || ''
          }
        ]);

      if (farmerError) {
        console.error('Error creating farmer profile:', farmerError);
        throw farmerError;
      }
      
      console.log('Farmer profile created successfully');
    }

    // If user is a buyer, create buyer profile
    if (user_type === 'buyer') {
      console.log('Creating buyer profile for user:', userId);
      
      const { error: buyerError } = await supabase
        .from('BuyerProfiles')
        .insert([
          {
            user_id: userId,
            company_name: req.body.company_name || 'Individual Buyer',
            business_type: req.body.business_type || 'individual',
            gst_number: req.body.gst_number || '',
            address: req.body.businessAddress || '',
            city: req.body.city || '',
            state: req.body.buyerState || '',
            pincode: req.body.buyerPincode || '',
            primary_contact_name: req.body.contactName || '',
            primary_contact_phone: phone || ''
          }
        ]);

      if (buyerError) {
        console.error('Error creating buyer profile:', buyerError);
        throw buyerError;
      }
      
      console.log('Buyer profile created successfully');
    }

    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error('Registration failed with error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    console.log('Login request received:', { email: req.body.email });
    
    const { email, password } = req.body;

    // Find user by email
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !data) {
      console.log('Invalid credentials - user not found');
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, data.password);

    if (!isMatch) {
      console.log('Invalid credentials - password mismatch');
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    console.log('User authenticated successfully');

    // Update last login
    await supabase
      .from('users')
      .update({ last_login: new Date() })
      .eq('user_id', data.user_id);

    // Return user data (excluding password)
    const { password: _, ...userWithoutPassword } = data;
    res.status(200).json(userWithoutPassword);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all users
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*');

    if (error) throw error;

    // Remove passwords before sending
    const usersWithoutPasswords = data.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });

    res.status(200).json(usersWithoutPasswords);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('user_id', id)
      .single();

    if (error) throw error;

    // Remove password before sending
    const { password, ...userWithoutPassword } = data;
    res.status(200).json(userWithoutPassword);
  } catch (error) {
    console.error('Error fetching user by ID:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update user
router.put('/:id', async (req, res) => {
  try {
    console.log('Update user request received for ID:', req.params.id);
    
    const { id } = req.params;
    const updates = req.body;

    // Don't allow changing username or email to existing values
    if (updates.username || updates.email) {
      const { data: existingUsers } = await supabase
        .from('users')
        .select('username, email, user_id')
        .or(`username.eq.${updates.username},email.eq.${updates.email}`)
        .neq('user_id', id);

      if (existingUsers && existingUsers.length > 0) {
        console.log('Username or email already in use');
        return res.status(400).json({ message: 'Username or email already in use' });
      }
    }

    // Hash password if provided
    if (updates.password) {
      const salt = await bcrypt.genSalt(10);
      updates.password = await bcrypt.hash(updates.password, salt);
    }

    // Add updated_at timestamp
    updates.updated_at = new Date();

    const { error } = await supabase
      .from('users')
      .update(updates)
      .eq('user_id', id);

    if (error) {
      console.error('Error updating user:', error);
      throw error;
    }

    console.log('User updated successfully');
    res.status(200).json({ message: 'User updated successfully' });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete user
router.delete('/:id', async (req, res) => {
  try {
    console.log('Delete user request received for ID:', req.params.id);
    
    const { id } = req.params;

    const { error } = await supabase
      .from('users')
      .delete()
      .eq('user_id', id);

    if (error) {
      console.error('Error deleting user:', error);
      throw error;
    }

    console.log('User deleted successfully');
    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;