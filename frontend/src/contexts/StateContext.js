import React, { createContext, useContext, useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';

const StateContext = createContext();

export const useStateContext = () => {
  const context = useContext(StateContext);
  if (!context) {
    throw new Error('useStateContext must be used within a StateProvider');
  }
  return context;
};

export const StateProvider = ({ children }) => {
  const [selectedState, setSelectedState] = useState(null);
  const [states, setStates] = useState([]);

  // Fetch available states
  const { data: statesData, isLoading: statesLoading } = useQuery(
    'states',
    () => axios.get('/api/states/list').then(res => res.data),
    { 
      onSuccess: (data) => {
        setStates(data.states || []);
        // Auto-select Uttarakhand as default if available
        const uttarakhand = data.states?.find(state => state.code === 'uttarakhand');
        if (uttarakhand && !selectedState) {
          setSelectedState(uttarakhand);
        }
      }
    }
  );

  // Fetch selected state data
  const { data: stateData, isLoading: stateDataLoading } = useQuery(
    ['stateData', selectedState?.code],
    () => axios.get(`/api/states/${selectedState.code}`).then(res => res.data),
    { enabled: !!selectedState?.code }
  );

  // Fetch selected state analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery(
    ['analytics', selectedState?.code],
    () => axios.get(`/api/states/${selectedState.code}/analytics`).then(res => res.data),
    { enabled: !!selectedState?.code }
  );

  // Fetch selected state disasters
  const { data: disasters, isLoading: disastersLoading } = useQuery(
    ['disasters', selectedState?.code],
    () => axios.get(`/api/states/${selectedState.code}/disasters?limit=100`).then(res => res.data),
    { enabled: !!selectedState?.code }
  );

  // Fetch selected state predictions
  const { data: predictions, isLoading: predictionsLoading } = useQuery(
    ['predictions', selectedState?.code],
    () => axios.get(`/api/states/${selectedState.code}/predictions`).then(res => res.data),
    { enabled: !!selectedState?.code }
  );

  const handleStateChange = (stateCode) => {
    const state = states.find(s => s.code === stateCode);
    setSelectedState(state);
  };

  const value = {
    // State management
    selectedState,
    setSelectedState,
    states,
    handleStateChange,
    
    // Data
    stateData,
    analytics,
    disasters,
    predictions,
    
    // Loading states
    statesLoading,
    stateDataLoading,
    analyticsLoading,
    disastersLoading,
    predictionsLoading,
    
    // Helper functions
    isLoading: statesLoading || stateDataLoading || analyticsLoading || disastersLoading || predictionsLoading
  };

  return (
    <StateContext.Provider value={value}>
      {children}
    </StateContext.Provider>
  );
};
