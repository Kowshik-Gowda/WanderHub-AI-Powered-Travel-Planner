import React from 'react';
// import api from '../utils/api';
import ChatBot from 'react-simple-chatbot';

const steps = [
  {
    id: '1',
    message: 'Hi! I can help plan trips, find hotels, and generate itineraries. Where would you like to go?',
    trigger: 'destination',
  },
  {
    id: 'destination',
    user: true,
    trigger: '3',
  },
  {
    id: '3',
    message: 'Great — I can generate an itinerary or suggest hotels. Type "itinerary" or "hotels".',
    trigger: 'choice',
  },
  {
    id: 'choice',
    user: true,
    trigger: 'end'
  },
  {
    id: 'end',
    message: 'Thanks — this is a demo bot. The full bot should be integrated with Dialogflow/OpenAI and backend APIs.',
    end: true,
  }
];

export default function Chatbot() {
  return (
    <div>
      <h2>AI Chatbot (Demo)</h2>
      <ChatBot steps={steps} />
    </div>
  );
}
