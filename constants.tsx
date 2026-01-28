
import React from 'react';
import { CategoryId } from './types';

export const CATEGORIES: { id: CategoryId; name: string; icon: React.ReactNode }[] = [
  { 
    id: 'cutting', 
    name: 'কাটিং মাস্টার', 
    icon: <span className="text-2xl">✂️</span> 
  },
  { 
    id: 'karigor', 
    name: 'কারিগর হিসাব', 
    icon: <span className="text-2xl">🧵</span> 
  },
  { 
    id: 'helping', 
    name: 'হেল্পিং স্টাফ', 
    icon: <span className="text-2xl">📦</span> 
  },
];

export const INITIAL_PRODUCTS = [
  { id: '1', name: 'জ্যাকেট' },
  { id: '2', name: 'প্যান্ট' },
  { id: '3', name: 'টি-শার্ট' },
];

export const STORAGE_KEY = 'garments_factory_v3_data';
