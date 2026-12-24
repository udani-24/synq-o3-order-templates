/**
 * This Source Code Form is subject to the terms of the Mozilla Public License,
 * v. 2.0. If a copy of the MPL was not distributed with this file, You can
 * obtain one at http://mozilla.org/MPL/2.0/. OpenMRS is also distributed under
 * the terms of the Healthcare Disclaimer located at http://openmrs.org/license.
 *
 * Copyright (C) OpenMRS Inc. OpenMRS is a registered trademark and the OpenMRS
 * graphic logo is a trademark of OpenMRS Inc.
 */
package org.openmrs.module.ordertemplates.api.impl;

import org.openmrs.Concept;
import org.openmrs.Drug;
import org.openmrs.api.impl.BaseOpenmrsService;
import org.openmrs.module.ordertemplates.api.OrderTemplatesService;
import org.openmrs.module.ordertemplates.api.dao.OrderTemplatesDao;
import org.openmrs.module.ordertemplates.parameter.OrderTemplateCriteria;
import org.springframework.transaction.annotation.Transactional;

import org.openmrs.module.ordertemplates.model.OrderTemplate;

import java.util.List;

/**
 * Implements the order-template service operations by delegating persistence work to the DAO.
 */
@Transactional
public class OrderTemplatesServiceImpl extends BaseOpenmrsService implements OrderTemplatesService {
	
	private OrderTemplatesDao dao;
	
	/**
	 * Supplies the DAO used for order-template persistence operations.
	 *
	 * @param dao the order-template DAO
	 */
	public void setDao(OrderTemplatesDao dao) {
		this.dao = dao;
	}
	
	/**
	 * Retrieves an order template by its database identifier.
	 */
	@Override
	@Transactional(readOnly = true)
	public OrderTemplate getOrderTemplate(Integer orderTemplateId) {
		return dao.getOrderTemplate(orderTemplateId);
	}
	
	/**
	 * Retrieves an order template by UUID.
	 */
	@Override
	@Transactional(readOnly = true)
	public OrderTemplate getOrderTemplateByUuid(String uuid) {
		return dao.getOrderTemplateByUuid(uuid);
	}
	
	/**
	 * Retrieves order templates associated with the specified concept.
	 */
	@Override
	@Transactional(readOnly = true)
	public List<OrderTemplate> getOrderTemplatesByConcept(Concept concept) {
		return dao.getOrderTemplatesByConcept(concept);
	}
	
	/**
	 * Retrieves order templates associated with the specified drug.
	 */
	@Override
	@Transactional(readOnly = true)
	public List<OrderTemplate> getOrderTemplatesByDrug(Drug drug) {
		return dao.getOrderTemplatesByDrug(drug);
	}
	
	/**
	 * Retrieves order templates that match the supplied search criteria.
	 */
	@Override
	@Transactional(readOnly = true)
	public List<OrderTemplate> getOrderTemplateByCriteria(OrderTemplateCriteria criteria) {
		return dao.getOrderTemplateByCriteria(criteria);
	}
	
	/**
	 * Retrieves all order templates, optionally including retired templates.
	 */
	@Override
	public List<OrderTemplate> getAllOrderTemplates(boolean includeRetired) {
		return dao.getAllOrderTemplates(includeRetired);
	}
	
	/**
	 * Creates or updates an order template through the persistence layer.
	 */
	@Override
	public OrderTemplate saveOrderTemplate(OrderTemplate orderTemplate) {
		return dao.saveOrderTemplate(orderTemplate);
	}
	
	/**
	 * Marks an order template as retired and saves the retirement reason.
	 */
	@Override
	public OrderTemplate retireOrderTemplate(OrderTemplate orderTemplate, String reason) {
		orderTemplate.setRetired(true);
		orderTemplate.setRetireReason(reason);
		return dao.saveOrderTemplate(orderTemplate);
	}
	
	/**
	 * Restores an order template and clears its retirement reason.
	 */
	@Override
	public OrderTemplate unRetireOrderTemplate(OrderTemplate orderTemplate) {
		orderTemplate.setRetired(false);
		orderTemplate.setRetireReason(null);
		return dao.saveOrderTemplate(orderTemplate);
	}
	
	/**
	 * Permanently deletes an order template through the persistence layer.
	 */
	@Override
	public void purgeOrderTemplate(OrderTemplate orderTemplate) {
		dao.deleteOrderTemplate(orderTemplate);
	}
}
