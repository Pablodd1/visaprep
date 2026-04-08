import express from 'express';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Mock database - in production, use Supabase/PostgreSQL
let clients: any[] = [
  {
    id: '550e8400-e29b-41d4-a716-446655440000',
    firstName: 'Maria',
    lastName: 'Garcia',
    email: 'maria.garcia@email.com',
    phone: '+1-305-555-0100',
    caseType: 'family',
    caseStatus: 'pending',
    notes: 'Married to US citizen, filing I-130 and I-485',
    createdAt: new Date().toISOString()
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440001',
    firstName: 'Ahmed',
    lastName: 'Hassan',
    email: 'ahmed.hassan@email.com',
    phone: '+1-305-555-0101',
    caseType: 'asylum',
    caseStatus: 'active',
    notes: 'Political asylum from persecution',
    createdAt: new Date().toISOString()
  }
];

const ClientSchema = z.object({
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  phone: z.string(),
  caseType: z.enum(['family', 'employment', 'asylum', 'naturalization', 'deportation', 'other']),
  notes: z.string().optional()
});

// GET /api/clients - List all clients
router.get('/', (req, res) => {
  res.json({
    success: true,
    count: clients.length,
    clients
  });
});

// GET /api/clients/:id - Get client by ID
router.get('/:id', (req, res) => {
  const client = clients.find(c => c.id === req.params.id);
  
  if (!client) {
    return res.status(404).json({
      success: false,
      error: 'Client not found'
    });
  }
  
  res.json({
    success: true,
    client
  });
});

// POST /api/clients - Create new client
router.post('/', (req, res) => {
  try {
    const data = ClientSchema.parse(req.body);
    
    const newClient = {
      id: uuidv4(),
      ...data,
      caseStatus: 'pending',
      createdAt: new Date().toISOString()
    };
    
    clients.push(newClient);
    
    res.status(201).json({
      success: true,
      client: newClient
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Invalid client data'
    });
  }
});

// PATCH /api/clients/:id - Update client
router.patch('/:id', (req, res) => {
  const index = clients.findIndex(c => c.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({
      success: false,
      error: 'Client not found'
    });
  }
  
  clients[index] = {
    ...clients[index],
    ...req.body,
    updatedAt: new Date().toISOString()
  };
  
  res.json({
    success: true,
    client: clients[index]
  });
});

// DELETE /api/clients/:id - Delete client
router.delete('/:id', (req, res) => {
  const index = clients.findIndex(c => c.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({
      success: false,
      error: 'Client not found'
    });
  }
  
  clients.splice(index, 1);
  
  res.json({
    success: true,
    message: 'Client deleted'
  });
});

export default router;
