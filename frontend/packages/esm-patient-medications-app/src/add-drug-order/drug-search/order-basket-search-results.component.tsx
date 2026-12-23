import React, { type ComponentProps, useCallback, useMemo } from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';
import { Button, ButtonSkeleton, SkeletonText, Tile, Tag } from '@carbon/react';
import { ShoppingCartArrowUp } from '@carbon/react/icons';
import { type DrugOrderBasketItem, useOrderBasket } from '@openmrs/esm-patient-common-lib';
import {
  ArrowRightIcon,
  ExtensionSlot,
  ShoppingCartArrowDownIcon,
  useConfig,
  useLayoutType,
  type Visit,
  type Workspace2DefinitionProps,
} from '@openmrs/esm-framework';
import { type ConfigObject } from '../../config-schema';
import { prepMedicationOrderPostData, useMedicationOrders } from '../../api';
import { ordersEqual } from './helpers';
import {
  type DrugSearchResult,
  getTemplateOrderBasketItem,
  useDrugSearch,
  useDrugTemplate,
} from './drug-search.resource';
import styles from './order-basket-search-results.scss';

/**
 * Defines the properties required to display drug search results,
 * including patient details, visit information, and order form actions.
 */
export interface OrderBasketSearchResultsProps {
  patient: fhir.Patient;
  searchTerm: string;
  closeWorkspace: Workspace2DefinitionProps['closeWorkspace'];
  openOrderForm: (searchResult: DrugOrderBasketItem) => void;
  focusAndClearSearchInput: () => void;
  visit: Visit;
}

/**
 * Defines the properties required for an individual drug search result,
 * including drug details and basket management actions.
 */
interface DrugSearchResultItemProps {
  patient: fhir.Patient;
  drug: DrugSearchResult;
  openOrderForm: (searchResult: DrugOrderBasketItem) => void;
  visit: Visit;
  closeWorkspace: Workspace2DefinitionProps['closeWorkspace'];
}

/**
 * Displays drug search results and handles different search states,
 * including empty searches, loading, errors, and successful results.
 */
export default function OrderBasketSearchResults({
  searchTerm,
  openOrderForm,
  focusAndClearSearchInput,
  patient,
  visit,
  closeWorkspace,
}: OrderBasketSearchResultsProps) {
  const { t } = useTranslation();
  const isTablet = useLayoutType() === 'tablet';
  const { drugs, isLoading, error } = useDrugSearch(searchTerm);
  
  // Avoid displaying search results when no search term has been entered
  if (!searchTerm) {
    return <div className={styles.container}></div>;
  }
  
  // Display skeleton placeholders while drug search results are loading
  if (isLoading) {
    return <DrugSearchSkeleton />;
  }
  
  // Display an error message if the drug search request fails
  if (error) {
    return (
      <Tile className={styles.emptyState}>
        <div>
          <h4 className={styles.productiveHeading01}>
            {t('errorFetchingDrugResults', 'Error fetching results for "{{searchTerm}}"', {
              searchTerm,
            })}
          </h4>
          <p className={styles.bodyShort01}>
            <span>{t('trySearchingAgain', 'Please try searching again')}</span>
          </p>
        </div>
      </Tile>
    );
  }
  
  // Inform the user when the search returns no matching drugs
  if (drugs?.length === 0) {
    return (
      <Tile className={styles.emptyState}>
        <div>
          <h4 className={styles.productiveHeading01}>
            {t('noResultsForDrugSearch', 'No results to display for "{{searchTerm}}"', {
              searchTerm,
            })}
          </h4>
          <p className={styles.bodyShort01}>
            <span>{t('tryTo', 'Try to')}</span>{' '}
            <span className={styles.link} role="link" tabIndex={0} onClick={focusAndClearSearchInput}>
              {t('searchAgain', 'search again')}
            </span>{' '}
            <span>{t('usingADifferentTerm', 'using a different term')}</span>
          </p>
        </div>
      </Tile>
    );
  }

  return (
    <div className={styles.container}>
      {/* Display the number of matching results and provide an option to clear the search */}
      <div className={styles.orderBasketSearchResultsHeader}>
        <span className={styles.searchResultsCount}>
          {t('searchResultsMatchesForTerm', '{{count}} results for "{{searchTerm}}"', {
            count: drugs?.length,
            searchTerm,
          })}
        </span>
        <Button kind="ghost" onClick={focusAndClearSearchInput} size={isTablet ? 'md' : 'sm'}>
          {t('clearSearchResults', 'Clear Results')}
        </Button>
      </div>
      <div className={styles.resultsContainer}>
         {/* Render an individual search result for each matching drug. */}
        {drugs?.map((drug) => (
          <DrugSearchResultItem
            key={drug.uuid}
            patient={patient}
            drug={drug}
            openOrderForm={openOrderForm}
            visit={visit}
            closeWorkspace={closeWorkspace}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Displays an individual drug search result with its available order templates.
 * Allows users to add or remove orders from the basket or open the order form.
 */
export const DrugSearchResultItem: React.FC<DrugSearchResultItemProps> = ({
  patient,
  drug,
  openOrderForm,
  visit,
  closeWorkspace,
}) => {
  const isTablet = useLayoutType() === 'tablet';
  const { orders, setOrders } = useOrderBasket<DrugOrderBasketItem>(
    patient,
    'medications',
    prepMedicationOrderPostData,
  );

  // Check whether an equivalent drug order already exists in the order basket
  const drugAlreadyInBasket = useMemo(
    () => orders?.some((order) => ordersEqual(order, getTemplateOrderBasketItem(drug, visit))),
    [orders, drug, visit],
  );

  // TODO: use the backend to determine whether the drug formulation can be ordered
  // See: https://openmrs.atlassian.net/browse/RESTWS-1003
  const { activeOrders, futureOrders, isLoading: isLoadingOrders } = useMedicationOrders(patient.id);

  // Check whether the drug is already included in the patient's active or future medication orders
  const drugAlreadyPrescribed = useMemo(
    () => activeOrders.concat(futureOrders).some((order) => order?.drug?.uuid === drug?.uuid),
    [activeOrders, futureOrders, drug?.uuid],
  );

  const { templates, error: fetchingDrugOrderTemplatesError } = useDrugTemplate(drug?.uuid);
  const { t } = useTranslation();
  const config = useConfig<ConfigObject>();

  // Convert available order templates into basket items.
  // Use a default order item when no templates are available.
  const drugItemTemplateOptions: Array<DrugOrderBasketItem> = useMemo(
    () =>
      templates?.length
        ? templates.map((template) =>
            getTemplateOrderBasketItem(drug, visit, config?.daysDurationUnit, template, config?.durationUnitsDaysMap),
          )
        : [getTemplateOrderBasketItem(drug, visit, config?.daysDurationUnit)],
    [templates, drug, config?.daysDurationUnit, config?.durationUnitsDaysMap, visit],
  );
  
  // Add the selected drug order to the basket and close the search workspace
  // Mark the order as incomplete so the user can review it before submission
  const addToBasket = useCallback(
    (searchResult: DrugOrderBasketItem) => {
      // Directly adding the order to basket should be marked as incomplete
      searchResult.isOrderIncomplete = true;
      setOrders([...orders, searchResult]);
      closeWorkspace();
    },
    [orders, setOrders, closeWorkspace],
  );
  
  // Remove the selected drug order from the basket using order equality comparison
  const removeFromBasket = useCallback(
    (searchResult: DrugOrderBasketItem) => {
      setOrders(orders.filter((order) => !ordersEqual(order, searchResult)));
    },
    [orders, setOrders],
  );

  return (
    <>
     {/* Display each available order template as a separate drug order option */}
      {drugItemTemplateOptions.map((orderItem, indx) => (
        <Tile
          key={templates?.length ? templates[indx]?.uuid : drug?.uuid}
          role="listitem"
          className={classNames(styles.searchResultTile, {
            [styles.tabletSearchResultTile]: isTablet,
          })}
        >
          <div className={classNames(styles.searchResultTileContent, styles.text02)}>
            <div className={styles.drugNameRow}>
              {/* Display drug information and indicate whether it has already been prescribed. */}
              <p className={styles.drugNameText}>
                <span className={styles.productiveHeading01}>{drug?.display}</span>{' '}
                {drug?.strength && <>&mdash; {drug?.strength.toLowerCase()}</>}{' '}
                {drug?.dosageForm?.display && <>&mdash; {drug?.dosageForm?.display.toLowerCase()}</>}
              </p>
              {drugAlreadyPrescribed && (
                <Tag type="green" size="sm">
                  {t('drugAlreadyPrescribed', 'Already prescribed')}
                </Tag>
              )}

              {/* Allow registered extensions to provide additional actions for each drug result. */}
              <ExtensionSlot name="drug-search-result-actions-slot" state={{ drug, orderItem }} />
            </div>

            {/* Display an error if the drug order templates cannot be retrieved */}
            {fetchingDrugOrderTemplatesError ? (
              <p>
                <span className={styles.errorLabel}>
                  {t('errorFetchingDrugOrderTemplates', 'Error fetching drug order templates')}
                </span>
              </p>
            ) : (

              // Display the medication instructions and dosage details from the selected template
              orderItem.template && (
                <dl className={styles.templateDetails}>
                  {[
                    [t('dose', 'Dose'), orderItem.dosage],
                    [t('doseUnit', 'Dose unit'), orderItem.unit?.value],
                    [t('frequency', 'Frequency'), orderItem.frequency?.value],
                    [t('route', 'Route'), orderItem.route?.value],
                    [t('asNeeded', 'PRN'), orderItem.asNeeded ? t('yes', 'Yes') : t('no', 'No')],
                    [t('asNeededCondition', 'PRN indication'), orderItem.asNeededCondition],
                    [t('duration', 'Duration'), orderItem.duration],
                    [t('durationUnit', 'Duration unit'), orderItem.durationUnit?.value],
                    [t('quantityToDispense', 'Quantity to dispense'), orderItem.pillsDispensed],
                    [t('quantityUnit', 'Quantity unit'), orderItem.quantityUnits?.value],
                    [t('numRefills', 'Refills'), orderItem.numRefills],
                    [t('patientInstructions', 'Patient instructions'), orderItem.patientInstructions],
                    [t('indication', 'Clinical indication'), orderItem.indication],
                  ].map(([label, value]) => (
                    <div className={styles.templateDetail} key={label}>
                      <dt>{label}</dt>
                      <dd>{value ?? t('notSpecified', 'Not specified')}</dd>
                    </div>
                  ))}
                </dl>
              )
            )}
          </div>

           {/* Provide actions to manage the basket or open the drug order form. */}
          <div className={styles.searchResultActions}>
            {drugAlreadyInBasket ? (
              <Button
                kind="danger--ghost"
                renderIcon={(props: ComponentProps<typeof ShoppingCartArrowUp>) => (
                  <ShoppingCartArrowUp size={16} {...props} />
                )}
                onClick={() => removeFromBasket(orderItem)}
              >
                {t('removeFromBasket', 'Remove from basket')}
              </Button>
            ) : (
              <Button
                kind="ghost"
                renderIcon={(props: ComponentProps<typeof ShoppingCartArrowDownIcon>) => (
                  <ShoppingCartArrowDownIcon size={16} {...props} />
                )}
                onClick={() => addToBasket(orderItem)}
                disabled={isLoadingOrders || drugAlreadyPrescribed}
              >
                {t('directlyAddToBasket', 'Add to basket')}
              </Button>
            )}

            {/* Open the order form to review or customize the selected drug order. */}
            <Button
              kind="ghost"
              renderIcon={(props: ComponentProps<typeof ArrowRightIcon>) => <ArrowRightIcon size={16} {...props} />}
              onClick={() => openOrderForm(orderItem)}
              disabled={isLoadingOrders || drugAlreadyPrescribed}
            >
              {orderItem.template ? t('editDrugOrder', 'Edit order form') : t('goToDrugOrderForm', 'Order form')}
            </Button>
          </div>
        </Tile>
      ))}
    </>
  );
};

/**
 * Displays placeholder content while drug search results are being loaded.
 * Adjusts the layout and button size according to the current screen type.
 */
const DrugSearchSkeleton = () => {
  const isTablet = useLayoutType() === 'tablet';

  // Apply layout-specific styles to the skeleton placeholders
  const tileClassName = classNames({
    [styles.tabletSearchResultTile]: isTablet,
    [styles.desktopSearchResultTile]: !isTablet,
    [styles.skeletonTile]: true,
  });
  const buttonSize = isTablet ? 'md' : 'sm';

  return (
    <div className={styles.searchResultSkeletonWrapper}>
      <div className={styles.orderBasketSearchResultsHeader}>
        <SkeletonText className={styles.searchResultCntSkeleton} />
        <ButtonSkeleton size={buttonSize} />
      </div>

      {/* Render placeholder tiles to represent search results during loading. */}
      {[...Array(4)].map((_, index) => (
        <Tile key={index} className={tileClassName}>
          <SkeletonText />
        </Tile>
      ))}
    </div>
  );
};
