import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import travelCompanionService from '../services/travelCompanion';

export const TRAVEL_COMPANION_QUERY_KEYS = {
  TRAVEL_COMPANIONS: 'travel-companions',
  TRAVEL_COMPANION: 'travel-companion',
  DEFAULT_TRAVEL_COMPANIONS: 'default-travel-companions',
};

export const useTravelCompanions = (filters = {}, options = {}) => {
  return useQuery({
    queryKey: [TRAVEL_COMPANION_QUERY_KEYS.TRAVEL_COMPANIONS, filters],
    queryFn: () => travelCompanionService.getTravelCompanions(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
    ...options,
  });
};

export const useTravelCompanion = (companionId, options = {}) => {
  return useQuery({
    queryKey: [TRAVEL_COMPANION_QUERY_KEYS.TRAVEL_COMPANION, companionId],
    queryFn: () => travelCompanionService.getTravelCompanionById(companionId),
    enabled: !!companionId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    ...options,
  });
};

export const useDefaultTravelCompanions = (options = {}) => {
  return useQuery({
    queryKey: [TRAVEL_COMPANION_QUERY_KEYS.DEFAULT_TRAVEL_COMPANIONS],
    queryFn: () => travelCompanionService.getDefaultTravelCompanions(),
    staleTime: 2 * 60 * 1000, // 2 minutes
    cacheTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    ...options,
  });
};

export const useCreateTravelCompanion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (companionData) => travelCompanionService.createTravelCompanion(companionData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TRAVEL_COMPANION_QUERY_KEYS.TRAVEL_COMPANIONS] });
      queryClient.invalidateQueries({ queryKey: [TRAVEL_COMPANION_QUERY_KEYS.DEFAULT_TRAVEL_COMPANIONS] });
    },
  });
};

export const useUpdateTravelCompanion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ companionId, companionData }) => 
      travelCompanionService.updateTravelCompanion(companionId, companionData),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: [TRAVEL_COMPANION_QUERY_KEYS.TRAVEL_COMPANIONS] });
      queryClient.invalidateQueries({ queryKey: [TRAVEL_COMPANION_QUERY_KEYS.TRAVEL_COMPANION, variables.companionId] });
      queryClient.invalidateQueries({ queryKey: [TRAVEL_COMPANION_QUERY_KEYS.DEFAULT_TRAVEL_COMPANIONS] });
    },
  });
};

export const useDeleteTravelCompanion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (companionId) => travelCompanionService.deleteTravelCompanion(companionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TRAVEL_COMPANION_QUERY_KEYS.TRAVEL_COMPANIONS] });
      queryClient.invalidateQueries({ queryKey: [TRAVEL_COMPANION_QUERY_KEYS.DEFAULT_TRAVEL_COMPANIONS] });
    },
  });
};