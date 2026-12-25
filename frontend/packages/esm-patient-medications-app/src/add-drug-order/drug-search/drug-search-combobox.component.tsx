import { ComboBox } from '@carbon/react';
import { useConfig, useDebounce, type Visit } from '@openmrs/esm-framework';
import { type DrugOrderBasketItem } from '@openmrs/esm-patient-common-lib';
import React, { useMemo, useState } from 'react';
import { getTemplateOrderBasketItem, useDrugSearch, useDrugTemplates } from './drug-search.resource';
import { type ConfigObject } from '../../config-schema';
import { useTranslation } from 'react-i18next';

interface DrugSearchComboBoxProps {
  initialOrderBasketItem: DrugOrderBasketItem;
  setSelectedDrugItem(drug: DrugOrderBasketItem): void;
  visit: Visit;
}

/**
 * ComboBox for selecting a drug, including any matching order template variants.
 */
const DrugSearchComboBox: React.FC<DrugSearchComboBoxProps> = ({
  initialOrderBasketItem,
  setSelectedDrugItem,
  visit,
}) => {
  const { daysDurationUnit } = useConfig<ConfigObject>();
  const { t } = useTranslation();
  const [drugSearchTerm, setDrugSearchTerm] = useState('');
  const debouncedDrugSearchTerm = useDebounce(drugSearchTerm);
  const { drugs } = useDrugSearch(debouncedDrugSearchTerm);
  const { templateByDrugUuid } = useDrugTemplates(drugs);
  // Expand template-backed drugs into one selectable basket item per template.
  const drugItemTemplateOptions: Array<DrugOrderBasketItem> = useMemo(() => {
    return drugs?.flatMap((drug) => {
      const templates = templateByDrugUuid.get(drug.uuid);
      if (templates?.length > 0) {
        return templates.map((template) => getTemplateOrderBasketItem(drug, visit, daysDurationUnit, template));
      } else {
        return [getTemplateOrderBasketItem(drug, visit, daysDurationUnit)];
      }
    });
  }, [drugs, templateByDrugUuid, daysDurationUnit, visit]);

  return (
    <ComboBox
      id="drug-search-combobox"
      items={drugItemTemplateOptions ?? []}
      onChange={({ selectedItem }) => {
        setSelectedDrugItem(selectedItem);
      }}
      initialSelectedItem={initialOrderBasketItem}
      onInputChange={(inputText) => {
        setDrugSearchTerm(inputText);
      }}
      itemToString={(item: DrugOrderBasketItem) =>
        item.display +
        ' — ' +
        item.drug?.strength?.toLowerCase() +
        ' — ' +
        item.drug?.dosageForm?.display?.toLowerCase()
      }
      placeholder={t('searchFieldPlaceholder', 'Search for a drug or orderset (e.g. "Aspirin")')}
      titleText={t('drugName', 'Drug name')}
    />
  );
};

export default DrugSearchComboBox;
