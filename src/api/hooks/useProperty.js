import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import propertyService from '../services/property';

export const PROPERTY_QUERY_KEYS = {
  PROPERTIES: 'properties',
  PROPERTY: 'property',
  PROPERTY_SEEKING: 'property-seeking',
  PROPERTY_SEEKINGS: 'property-seekings',
  DEFAULT_PROPERTIES: 'default-properties',
  POPULAR_CITIES: 'popular-cities',
};

export const useProperties = (filters = {}, options = {}) => {
  return useQuery({
    queryKey: [PROPERTY_QUERY_KEYS.PROPERTIES, filters],
    queryFn: () => propertyService.getProperties(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
    ...options,
  });
};

export const useProperty = (propertyId, options = {}) => {
  return useQuery({
    queryKey: [PROPERTY_QUERY_KEYS.PROPERTY, propertyId],
    queryFn: () => propertyService.getPropertyById(propertyId),
    enabled: !!propertyId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    ...options,
  });
};

export const usePropertySeekings = (filters = {}, options = {}) => {
  return useQuery({
    queryKey: [PROPERTY_QUERY_KEYS.PROPERTY_SEEKINGS, filters],
    queryFn: () => propertyService.getPropertySeekings(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
    ...options,
  });
};

export const usePropertySeeking = (propertySeekingId, options = {}) => {
  return useQuery({
    queryKey: [PROPERTY_QUERY_KEYS.PROPERTY_SEEKING, propertySeekingId],
    queryFn: () => propertyService.getPropertySeekingById(propertySeekingId),
    enabled: !!propertySeekingId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
    ...options,
  });
};

export const useDefaultProperties = (options = {}) => {
  return useQuery({
    queryKey: [PROPERTY_QUERY_KEYS.DEFAULT_PROPERTIES],
    queryFn: () => propertyService.getDefaultProperties(),
    staleTime: 2 * 60 * 1000, // 2 minutes
    cacheTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    ...options,
  });
};

export const usePopularCities = (options = {}) => {
  return useQuery({
    queryKey: [PROPERTY_QUERY_KEYS.POPULAR_CITIES],
    queryFn: () => propertyService.getPopularCities(),
    staleTime: 10 * 60 * 1000, // 10 minutes
    cacheTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    ...options,
  });
};

export const useCreateProperty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (propertyData) => propertyService.createProperty(propertyData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PROPERTY_QUERY_KEYS.PROPERTIES] });
      queryClient.invalidateQueries({ queryKey: [PROPERTY_QUERY_KEYS.DEFAULT_PROPERTIES] });
    },
  });
};

export const useUpdateProperty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ propertyId, propertyData }) => 
      propertyService.updateProperty(propertyId, propertyData),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: [PROPERTY_QUERY_KEYS.PROPERTIES] });
      queryClient.invalidateQueries({ queryKey: [PROPERTY_QUERY_KEYS.PROPERTY, variables.propertyId] });
      queryClient.invalidateQueries({ queryKey: [PROPERTY_QUERY_KEYS.DEFAULT_PROPERTIES] });
    },
  });
};

export const useDeleteProperty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (propertyId) => propertyService.deleteProperty(propertyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PROPERTY_QUERY_KEYS.PROPERTIES] });
      queryClient.invalidateQueries({ queryKey: [PROPERTY_QUERY_KEYS.DEFAULT_PROPERTIES] });
    },
  });
};