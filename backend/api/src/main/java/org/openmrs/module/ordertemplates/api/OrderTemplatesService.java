/**
 * This Source Code Form is subject to the terms of the Mozilla Public License,
 * v. 2.0. If a copy of the MPL was not distributed with this file, You can
 * obtain one at http://mozilla.org/MPL/2.0/. OpenMRS is also distributed under
 * the terms of the Healthcare Disclaimer located at http://openmrs.org/license.
 *
 * Copyright (C) OpenMRS Inc. OpenMRS is a registered trademark and the OpenMRS
 * graphic logo is a trademark of OpenMRS Inc.
 */
package org.openmrs.module.ordertemplates.api;

import org.openmrs.Concept;
import org.openmrs.Drug;
import org.openmrs.annotation.Authorized;
import org.openmrs.api.OpenmrsService;
import org.openmrs.module.ordertemplates.parameter.OrderTemplateCriteria;
import org.openmrs.module.ordertemplates.OrderTemplatesConstants;
import org.openmrs.module.ordertemplates.model.OrderTemplate;

import java.util.List;

/**
 * Defines the service API for managing {@link OrderTemplate} records.
 */
public interface OrderTemplatesService extends OpenmrsService {
	
	/**
	 * Retrieves an order template by its database identifier.
	 * 
	 * @param orderTemplateId the order template identifier
	 * @return the matching order template, or {@code null} if none exists
	 */
	@Authorized({ OrderTemplatesConstants.VIEW_ORDER_TEMPLATES })
	OrderTemplate getOrderTemplate(Integer orderTemplateId);
	
	/**
	 * Retrieves an order template by its UUID.
	 * 
	 * @param uuid the UUID of the order template to retrieve
	 * @return the matching order template, or {@code null} if none exists
	 */
	@Authorized({ OrderTemplatesConstants.VIEW_ORDER_TEMPLATES })
	OrderTemplate getOrderTemplateByUuid(String uuid);
	
	/**
	 * Retrieves order templates associated with a concept.
	 * 
	 * @param concept the concept used to filter order templates
	 * @return the matching order templates
	 */
	@Authorized({ OrderTemplatesConstants.VIEW_ORDER_TEMPLATES })
	List<OrderTemplate> getOrderTemplatesByConcept(Concept concept);
	
	/**
	 * Retrieves order templates associated with a drug.
	 * 
	 * @param drug the drug used to filter order templates
	 * @return the matching order templates
	 */
	@Authorized({ OrderTemplatesConstants.VIEW_ORDER_TEMPLATES })
	List<OrderTemplate> getOrderTemplatesByDrug(Drug drug);
	
	/**
	 * Retrieves order templates that match the supplied search criteria.
	 * 
	 * @param criteria the criteria used to filter order templates
	 * @return the matching order templates
	 */
	@Authorized({ OrderTemplatesConstants.VIEW_ORDER_TEMPLATES })
	List<OrderTemplate> getOrderTemplateByCriteria(OrderTemplateCriteria criteria);
	
	/**
	 * Retrieves all order templates in the system.
	 * 
	 * @param includeRetired if false, will limit the results to non-retired templates
	 * @return the matching order templates
	 */
	@Authorized({ OrderTemplatesConstants.VIEW_ORDER_TEMPLATES })
	List<OrderTemplate> getAllOrderTemplates(boolean includeRetired);
	
	/**
	 * Creates or updates an order template.
	 * 
	 * @param orderTemplate the order template to save
	 * @return the saved order template
	 */
	@Authorized({ OrderTemplatesConstants.MANAGE_ORDER_TEMPLATES })
	OrderTemplate saveOrderTemplate(OrderTemplate orderTemplate);
	
	/**
	 * Retires an order template and records the retirement reason.
	 * 
	 * @param orderTemplate the order template to retire
	 * @param reason the reason for retiring the order template
	 * @return the retired order template
	 */
	@Authorized({ OrderTemplatesConstants.MANAGE_ORDER_TEMPLATES })
	OrderTemplate retireOrderTemplate(OrderTemplate orderTemplate, String reason);
	
	/**
	 * Restores a previously retired order template.
	 * 
	 * @param orderTemplate the order template to restore
	 * @return the restored order template
	 */
	@Authorized({ OrderTemplatesConstants.MANAGE_ORDER_TEMPLATES })
	OrderTemplate unRetireOrderTemplate(OrderTemplate orderTemplate);
	
	/**
	 * Permanently removes an order template from persistent storage.
	 * This operation should be used with caution because it cannot be undone.
	 * Prefer {@link #retireOrderTemplate(OrderTemplate, String)} for most use cases.
	 * 
	 * @param orderTemplate the order template to purge
	 */
	@Authorized({ OrderTemplatesConstants.MANAGE_ORDER_TEMPLATES })
	void purgeOrderTemplate(OrderTemplate orderTemplate);
}
