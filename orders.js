// api/orders.js
const express = require('express');
const router = express.Router();
const supabase = require('./config');

// Get all orders for a buyer
router.get('/buyer/:buyerId', async (req, res) => {
  try {
    const { buyerId } = req.params;
    const { data, error } = await supabase
      .from('Orders')
      .select(`
        *,
        OrderItems (
          order_item_id,
          quantity,
          unit_price,
          subtotal,
          status,
          Inventory (
            inventory_id,
            Products (
              product_name,
              measurement_unit
            ),
            FarmerProfiles (
              farm_name
            )
          )
        )
      `)
      .eq('buyer_id', buyerId)
      .order('order_date', { ascending: false });
    
    if (error) throw error;
    
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get orders for a farmer
router.get('/farmer/:farmerId', async (req, res) => {
  try {
    const { farmerId } = req.params;
    
    const { data, error } = await supabase
      .from('OrderItems')
      .select(`
        order_item_id,
        quantity,
        unit_price,
        subtotal,
        status,
        Inventory (
          inventory_id,
          Products (
            product_name,
            measurement_unit
          )
        ),
        Orders (
          order_id,
          order_date,
          delivery_date,
          status,
          BuyerProfiles (
            company_name
          )
        )
      `)
      .eq('Inventory.farmer_id', farmerId);
    
    if (error) throw error;
    
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get order by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('Orders')
      .select(`
        *,
        BuyerProfiles (
          company_name,
          address,
          city,
          state,
          pincode,
          primary_contact_name,
          primary_contact_phone
        ),
        OrderItems (
          order_item_id,
          quantity,
          unit_price,
          subtotal,
          status,
          Inventory (
            inventory_id,
            Products (
              product_name,
              measurement_unit
            ),
            FarmerProfiles (
              farm_name,
              farmer_id
            )
          )
        ),
        Payments (
          payment_id,
          amount,
          payment_date,
          payment_method,
          transaction_id,
          status
        )
      `)
      .eq('order_id', id)
      .single();
    
    if (error) throw error;
    
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new order
router.post('/', async (req, res) => {
  try {
    // Start a Supabase transaction
    const { 
      buyer_id, 
      delivery_address, 
      delivery_date, 
      delivery_slot, 
      special_instructions, 
      payment_method,
      items 
    } = req.body;
    
    // Calculate total amount from items
    let total_amount = 0;
    for (const item of items) {
      // Get inventory item to verify price and availability
      const { data: inventoryItem, error: inventoryError } = await supabase
        .from('Inventory')
        .select('quantity, price_per_unit')
        .eq('inventory_id', item.inventory_id)
        .single();
      
      if (inventoryError || !inventoryItem) {
        return res.status(400).json({ message: `Invalid inventory item: ${item.inventory_id}` });
      }
      
      // Check if enough quantity is available
      if (inventoryItem.quantity < item.quantity) {
        return res.status(400).json({ 
          message: `Not enough quantity available for item ${item.inventory_id}. Available: ${inventoryItem.quantity}, Requested: ${item.quantity}` 
        });
      }
      
      // Add to total
      total_amount += inventoryItem.price_per_unit * item.quantity;
    }
    
    // Create order
    const { data: orderData, error: orderError } = await supabase
      .from('Orders')
      .insert([
        {
          buyer_id,
          delivery_address,
          delivery_date,
          delivery_slot,
          total_amount,
          status: 'pending',
          payment_status: 'pending',
          payment_method,
          special_instructions
        }
      ])
      .select();
    
    if (orderError || !orderData || orderData.length === 0) {
      throw new Error(orderError?.message || 'Failed to create order');
    }
    
    const order_id = orderData[0].order_id;
    
    // Create order items
    for (const item of items) {
      // Get the current price from inventory
      const { data: inventoryItem } = await supabase
        .from('Inventory')
        .select('price_per_unit')
        .eq('inventory_id', item.inventory_id)
        .single();
      
      const unit_price = inventoryItem.price_per_unit;
      const subtotal = unit_price * item.quantity;
      
      // Insert order item
      const { error: itemError } = await supabase
        .from('OrderItems')
        .insert([
          {
            order_id,
            inventory_id: item.inventory_id,
            quantity: item.quantity,
            unit_price,
            subtotal,
            status: 'confirmed'
          }
        ]);
      
      if (itemError) throw new Error(itemError.message);
      
      // Update inventory quantity
      const { error: updateError } = await supabase
        .from('Inventory')
        .update({
          quantity: supabase.raw(`quantity - ${item.quantity}`),
          updated_at: new Date()
        })
        .eq('inventory_id', item.inventory_id);
      
      if (updateError) throw new Error(updateError.message);
    }
    
    // Create payment record
    const { error: paymentError } = await supabase
      .from('Payments')
      .insert([
        {
          order_id,
          amount: total_amount,
          payment_method,
          status: 'pending'
        }
      ]);
    
    if (paymentError) throw new Error(paymentError.message);
    
    // Create notification for buyer
    await supabase
      .from('Notifications')
      .insert([
        {
          user_id: req.body.user_id, // Assuming user_id is sent in request
          message: `Your order #${order_id} has been placed successfully.`,
          type: 'order_placed',
          related_id: order_id
        }
      ]);
    
    res.status(201).json({ 
      message: 'Order created successfully', 
      order_id 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update order status
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const { error } = await supabase
      .from('Orders')
      .update({ status })
      .eq('order_id', id);
    
    if (error) throw error;
    
    // Get user_id for notification
    const { data: orderData } = await supabase
      .from('Orders')
      .select(`
        buyer_id,
        BuyerProfiles (
          user_id
        )
      `)
      .eq('order_id', id)
      .single();
    
    if (orderData && orderData.BuyerProfiles) {
      // Create notification
      await supabase
        .from('Notifications')
        .insert([
          {
            user_id: orderData.BuyerProfiles.user_id,
            message: `Your order #${id} status has been updated to ${status}.`,
            type: 'order_status_updated',
            related_id: id
          }
        ]);
    }
    
    res.status(200).json({ message: 'Order status updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update payment status
router.patch('/:id/payment', async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_status, transaction_id } = req.body;
    
    // Update order payment status
    const { error: orderError } = await supabase
      .from('Orders')
      .update({ payment_status })
      .eq('order_id', id);
    
    if (orderError) throw orderError;
    
    // Update payment record
    const { error: paymentError } = await supabase
      .from('Payments')
      .update({ 
        status: payment_status,
        transaction_id: transaction_id || null,
        payment_date: payment_status === 'completed' ? new Date() : null
      })
      .eq('order_id', id);
    
    if (paymentError) throw paymentError;
    
    // If payment completed, update order status to confirmed
    if (payment_status === 'completed') {
      await supabase
        .from('Orders')
        .update({ status: 'confirmed' })
        .eq('order_id', id);
    }
    
    res.status(200).json({ message: 'Payment status updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cancel order
router.post('/:id/cancel', async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    // Get order items to restore inventory
    const { data: orderItems } = await supabase
      .from('OrderItems')
      .select('inventory_id, quantity')
      .eq('order_id', id);
    
    // Update order status
    const { error: orderError } = await supabase
      .from('Orders')
      .update({ 
        status: 'cancelled',
        special_instructions: supabase.raw(`special_instructions || ' | Cancellation reason: ${reason}'`)
      })
      .eq('order_id', id);
    
    if (orderError) throw orderError;
    
    // Update all order items status
    const { error: itemsError } = await supabase
      .from('OrderItems')
      .update({ status: 'cancelled' })
      .eq('order_id', id);
    
    if (itemsError) throw itemsError;
    
    // Restore inventory quantities
    for (const item of orderItems) {
      await supabase
        .from('Inventory')
        .update({
          quantity: supabase.raw(`quantity + ${item.quantity}`),
          updated_at: new Date()
        })
        .eq('inventory_id', item.inventory_id);
    }
    
    // If payment was completed, mark as refunded
    const { error: paymentError } = await supabase
      .from('Payments')
      .update({ status: 'refunded' })
      .eq('order_id', id)
      .eq('status', 'completed');
    
    if (paymentError) throw paymentError;
    
    res.status(200).json({ message: 'Order cancelled successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add review for an order
router.post('/:id/review', async (req, res) => {
  try {
    const { id } = req.params;
    const { reviewer_id, farmer_id, rating, comment } = req.body;
    
    // Check if order exists and is delivered
    const { data: orderData, error: orderError } = await supabase
      .from('Orders')
      .select('status')
      .eq('order_id', id)
      .single();
    
    if (orderError || !orderData) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }
    
    if (orderData.status !== 'delivered') {
      return res.status(400).json({ message: 'Cannot review order until it is delivered' });
    }
    
    // Create review
    const { error: reviewError } = await supabase
      .from('Reviews')
      .insert([
        {
          order_id: id,
          reviewer_id,
          farmer_id,
          rating,
          comment
        }
      ]);
    
    if (reviewError) throw reviewError;
    
    // Update farmer rating
    const { data: reviews, error: ratingsError } = await supabase
      .from('Reviews')
      .select('rating')
      .eq('farmer_id', farmer_id);
    
    if (ratingsError) throw ratingsError;
    
    // Calculate average rating
    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const avgRating = totalRating / reviews.length;
    
    // Update farmer profile with new rating
    await supabase
      .from('FarmerProfiles')
      .update({ rating: avgRating })
      .eq('farmer_id', farmer_id);
    
    res.status(201).json({ message: 'Review added successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;