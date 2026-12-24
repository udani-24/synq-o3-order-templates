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
import org.openmrs.module.ordertemplates.OrderTemplatesConstants;
import org.openmrs.module.ordertemplates.model.OrderTemplate;
import org.openmrs.module.ordertemplates.parameter.OrderTemplateCriteria;

import java.util.List;

/**
 * Service API for managing and querying {@link OrderTemplate} objects.
 */
public interface OrderTemplatesService extends OpenmrsService {
	
	/**
	 * Retrieves an order template by its database ID.
	 *
	 * @param orderTemplateId the database ID of the order template
	 * @return the matching {@link OrderTemplate}, or {@code null} if not found
	 */
	@Authorized({ OrderTemplatesConstants.VIEW_ORDER_TEMPLATES })
	OrderTemplate getOrderTemplate(Integer orderTemplateId);
	
	/**
	 * Retrieves an order template by its unique UUID.
	 *
	 * @param uuid the UUID of the order template
	 * @return the matching {@link OrderTemplate}, or {@code null} if not found
	 */
	@Authorized({ OrderTemplatesConstants.VIEW_ORDER_TEMPLATES })
	OrderTemplate getOrderTemplateByUuid(String uuid);
	
	/**
	 * Retrieves all order templates linked to the given concept.
	 *
	 * @param concept the OpenMRS concept to filter by
	 * @return a list of matching {@link OrderTemplate} records
	 */
	@Authorized({ OrderTemplatesConstants.VIEW_ORDER_TEMPLATES })
	List<OrderTemplate> getOrderTemplatesByConcept(Concept concept);
	
	/**
	 * Retrieves all order templates linked to the given drug.
	 *
	 * @param drug the drug formulation to filter by
	 * @return a list of matching {@link OrderTemplate} records
	 */
	@Authorized({ OrderTemplatesConstants.VIEW_ORDER_TEMPLATES })
	List<OrderTemplate> getOrderTemplatesByDrug(Drug drug);
	
	/**
	 * Searches for order templates matching the provided filter criteria.
	 *
	 * @param criteria the search criteria containing optional filters
	 * @return a list of matching {@link OrderTemplate} records
	 */
	@Authorized({ OrderTemplatesConstants.VIEW_ORDER_TEMPLATES })
	List<OrderTemplate> getOrderTemplateByCriteria(OrderTemplateCriteria criteria);
	
	/**
	 * Retrieves all order templates in the system.
	 *
	 * @param includeRetired if {@code false}, excludes retired templates
	 * @return a list of {@link OrderTemplate} records
	 */
	@Authorized({ OrderTemplatesConstants.VIEW_ORDER_TEMPLATES })
	List<OrderTemplate> getAllOrderTemplates(boolean includeRetired);
	
	/**
	 * Saves a new order template or updates an existing one.
	 *
	 * @param orderTemplate the {@link OrderTemplate} to save
	 * @return the saved {@link OrderTemplate}
	 */
	@Authorized({ OrderTemplatesConstants.MANAGE_ORDER_TEMPLATES })
	OrderTemplate saveOrderTemplate(OrderTemplate orderTemplate);
	
	/**
	 * Retires an order template so it is no longer active.
	 *
	 * @param orderTemplate the {@link OrderTemplate} to retire
	 * @param reason the reason for retiring the template
	 * @return the retired {@link OrderTemplate}
	 */
	@Authorized({ OrderTemplatesConstants.MANAGE_ORDER_TEMPLATES })
	OrderTemplate retireOrderTemplate(OrderTemplate orderTemplate, String reason);
	
	/**
	 * Restores a previously retired order template to active status.
	 *
	 * @param orderTemplate the {@link OrderTemplate} to un-retire
	 * @return the restored {@link OrderTemplate}
	 */
	@Authorized({ OrderTemplatesConstants.MANAGE_ORDER_TEMPLATES })
	OrderTemplate unRetireOrderTemplate(OrderTemplate orderTemplate);
	
	/**
	 * Permanently removes an order template from persistent storage.
	 * This operation should be used with caution because it cannot be undone.
	 * Prefer {@link #retireOrderTemplate(OrderTemplate, String)} to preserve historical data.
	 *
	 * @param orderTemplate the {@link OrderTemplate} to purge
	 */
	@Authorized({ OrderTemplatesConstants.MANAGE_ORDER_TEMPLATES })
	void purgeOrderTemplate(OrderTemplate orderTemplate);
}
