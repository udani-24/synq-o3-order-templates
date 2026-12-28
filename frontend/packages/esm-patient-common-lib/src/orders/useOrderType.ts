import { type FetchResponse, openmrsFetch, restBaseUrl } from '@openmrs/esm-framework';
import { useMemo } from 'react';
import useSWRImmutable from 'swr/immutable';
import type { OrderTypeResponse } from './types';

/** Fetch one order type by UUID when the caller needs details such as concept classes. */
export function useOrderType(orderTypeUuid: string) {
  const { data, isLoading, isValidating, error } = useSWRImmutable<FetchResponse<OrderTypeResponse>>(
    `${restBaseUrl}/ordertype/${orderTypeUuid}`,
    openmrsFetch,
  );

  const results = useMemo(
    () => ({
      isLoadingOrderType: isLoading,
      orderType: data?.data,
      errorFetchingOrderType: error,
      isValidatingOrderType: isValidating,
    }),
    [data?.data, error, isLoading, isValidating],
  );

  return results;
}
