package org.openmrs.module.ordertemplates.api.dao;

import org.openmrs.Concept;
import org.openmrs.Drug;
import org.openmrs.module.ordertemplates.model.OrderTemplate;
import org.openmrs.module.ordertemplates.parameter.OrderTemplateCriteria;

import java.util.List;

/**
 * Data Access Object (DAO) interface defining persistence operations
 * for {@link OrderTemplate} entities.
 */
public interface OrderTemplatesDao {
	
	/**
	 * Retrieves an order template by its primary key ID.
	 *
	 * @param orderTemplateId the database ID of the order template
	 * @return the matching {@link OrderTemplate}, or {@code null} if not found
	 */
	OrderTemplate getOrderTemplate(Integer orderTemplateId);
	
	/**
	 * Retrieves an order template by its unique UUID.
	 *
	 * @param uuid the UUID of the order template
	 * @return the matching {@link OrderTemplate}, or {@code null} if not found
	 */
	OrderTemplate getOrderTemplateByUuid(String uuid);
	
	/**
	 * Retrieves all order templates associated with a specific drug.
	 *
	 * @param drug the drug formulation to filter by
	 * @return a list of matching {@link OrderTemplate} records
	 */
	List<OrderTemplate> getOrderTemplatesByDrug(Drug drug);
	
	/**
	 * Retrieves all order templates associated with a specific concept.
	 *
	 * @param concept the OpenMRS concept to filter by
	 * @return a list of matching {@link OrderTemplate} records
	 */
	List<OrderTemplate> getOrderTemplatesByConcept(Concept concept);
	
	/**
	 * Searches for order templates matching the provided filter criteria.
	 *
	 * @param criteria the search criteria containing optional filters
	 * @return a list of matching {@link OrderTemplate} records
	 */
	List<OrderTemplate> getOrderTemplateByCriteria(OrderTemplateCriteria criteria);
	
	/**
	 * Retrieves all order templates from the database.
	 *
	 * @param includeRetired if {@code false}, excludes retired templates from the results
	 * @return a list of {@link OrderTemplate} records
	 */
	List<OrderTemplate> getAllOrderTemplates(boolean includeRetired);
	
	/**
	 * Persists a new order template or updates an existing one.
	 *
	 * @param orderTemplate the {@link OrderTemplate} to save
	 * @return the saved {@link OrderTemplate}
	 */
	OrderTemplate saveOrderTemplate(OrderTemplate orderTemplate);
	
	/**
	 * Permanently removes an order template from the database.
	 *
	 * @param orderTemplate the {@link OrderTemplate} to delete
	 */
	void deleteOrderTemplate(OrderTemplate orderTemplate);
}