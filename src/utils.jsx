// src/utils.jsx
import React from 'react';
import { FIRST_NAMES, LAST_NAMES, COHESIVE_THEMES, BASIC_ITEMS } from './data';

export const randArr = (arr) => arr[Math.floor(Math.random() * arr.length)];

export const generateRandomChar = (id) => {
  const fName = randArr(FIRST_NAMES);
  const lName = randArr(LAST_NAMES);
  const charId = id || (Date.now() + Math.random());
  
  const theme = randArr(COHESIVE_THEMES);
  const personality = randArr(theme.personalities);
  const backstory = randArr(theme.backstories);
  const flavourItem = randArr(theme.items);

  // QuestEngine Simple Stats - Updated
  const stats = { 
    "Strength": Math.floor(Math.random() * 3) + 1, 
    "Skill": Math.floor(Math.random() * 3) + 1, 
    "Brains": Math.floor(Math.random() * 3) + 1 
  };
  
  // HP now based on Strength
  const hp = 10 + (stats.Strength * 2);
  
  // Random inventory generation
  const numItems = Math.floor(Math.random() * 4) + 2;
  const inventory = [];
  for(let i=0; i < numItems; i++) {
      inventory.push(randArr(BASIC_ITEMS));
  }
  inventory.push(flavourItem);

  return {
    id: charId, 
    system: 'simple', 
    playerName: "Player", 
    firstName: fName,
    lastName: lName,
    name: `${fName} ${lName}`, // Keep full name for compatibility
    concept: theme.label,
    stats: stats,
    hp: hp, 
    maxHp: hp,
    inventory: inventory,
    notes: `Personality: ${personality}\nBackstory: ${backstory}`
  };
};

export const formatMarkdown = (text) => {
  if (!text) return "";
  // Split by bold (**text**)
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index} className="text-white font-bold text-shadow-sm">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={index} className="text-[#a7f3d0] italic">{part.slice(1, -1)}</em>;
    }
    return part;
  });
};

export const createNewSession = (name) => ({ id: crypto.randomUUID(), name: name || "Session 1", date: Date.now(), logs: [{ type: 'system', text: 'Session started.', id: Date.now() }] });
export const createNewCampaign = (name) => ({ id: crypto.randomUUID(), name: name || "New Campaign", sessions: [], params: { genre: "High Fantasy", tone: "Heroic", theme: "Ancient Evil", setting: "Enchanted Forest", experience: "Beginner" } });
// Removed "system" param, defaults to simple
export const createNewWorld = (name) => ({ id: crypto.randomUUID(), name: name || "New World", system: 'simple', characters: [], campaigns: [], lastPlayed: Date.now() });
