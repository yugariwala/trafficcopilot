'use client';

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Incident, ChatMessage, incidents as initialIncidents, initialChatMessages, aiResponses } from '@/data/mockData';

interface AppState {
  isAnalyzing: boolean;
  analysisProgress: number;
  incidents: Incident[];
  selectedIncident: Incident | null;
  activeTab: string;
  chatMessages: ChatMessage[];
  activatedRoutes: string[];
  publishStatus: 'idle' | 'publishing' | 'published';
}

type AppAction =
  | { type: 'START_ANALYSIS' }
  | { type: 'UPDATE_PROGRESS'; payload: number }
  | { type: 'COMPLETE_ANALYSIS' }
  | { type: 'SELECT_INCIDENT'; payload: Incident | null }
  | { type: 'SET_TAB'; payload: string }
  | { type: 'ADD_MESSAGE'; payload: ChatMessage }
  | { type: 'TOGGLE_ROUTE'; payload: string }
  | { type: 'SET_PUBLISH_STATUS'; payload: 'idle' | 'publishing' | 'published' };

const initialState: AppState = {
  isAnalyzing: false,
  analysisProgress: 0,
  incidents: initialIncidents,
  selectedIncident: null,
  activeTab: 'all',
  chatMessages: initialChatMessages,
  activatedRoutes: [],
  publishStatus: 'idle',
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'START_ANALYSIS':
      return { ...state, isAnalyzing: true, analysisProgress: 0 };
    case 'UPDATE_PROGRESS':
      return { ...state, analysisProgress: action.payload };
    case 'COMPLETE_ANALYSIS':
      return { ...state, isAnalyzing: false, analysisProgress: 100 };
    case 'SELECT_INCIDENT':
      return { ...state, selectedIncident: action.payload };
    case 'SET_TAB':
      return { ...state, activeTab: action.payload };
    case 'ADD_MESSAGE':
      return { ...state, chatMessages: [...state.chatMessages, action.payload] };
    case 'TOGGLE_ROUTE':
      return {
        ...state,
        activatedRoutes: state.activatedRoutes.includes(action.payload)
          ? state.activatedRoutes.filter(id => id !== action.payload)
          : [...state.activatedRoutes, action.payload],
      };
    case 'SET_PUBLISH_STATUS':
      return { ...state, publishStatus: action.payload };
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  sendChatMessage: (content: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

let aiResponseIndex = 0;

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const sendChatMessage = (content: string) => {
    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false }),
    };
    dispatch({ type: 'ADD_MESSAGE', payload: userMsg });

    setTimeout(() => {
      const aiMsg: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        role: 'ai',
        content: aiResponses[aiResponseIndex % aiResponses.length],
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false }),
      };
      aiResponseIndex++;
      dispatch({ type: 'ADD_MESSAGE', payload: aiMsg });
    }, 1500);
  };

  return (
    <AppContext.Provider value={{ state, dispatch, sendChatMessage }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
