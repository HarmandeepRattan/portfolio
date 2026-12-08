import { ContactMessage } from '../models/ContactMessage.js';
import { createCrudController, asyncHandler } from './crudFactory.js';

const contactCrud = createCrudController(ContactMessage, {
  label: 'Contact message',
  allowedFields: ['status'],
  defaultSort: { createdAt: -1 }
});

export const createContactMessage = asyncHandler(async (req, res) => {
  const { name, email, serviceInterest, message } = req.body;
  const created = await ContactMessage.create({
    name,
    email,
    serviceInterest,
    message
  });

  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out! Your message has been received.',
    data: created
  });
});

export const getContactMessages = contactCrud.getAll;
export const updateContactStatus = contactCrud.updateOne;
export const deleteContactMessage = contactCrud.deleteOne;
