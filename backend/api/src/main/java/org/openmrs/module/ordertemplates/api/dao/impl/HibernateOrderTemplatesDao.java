package org.openmrs.module.ordertemplates.api.dao.impl;

import org.hibernate.Criteria;
import org.hibernate.criterion.Restrictions;
import org.openmrs.Concept;
import org.openmrs.Drug;
import org.openmrs.api.db.hibernate.DbSessionFactory;
import org.openmrs.module.ordertemplates.api.dao.OrderTemplatesDao;
import org.openmrs.module.ordertemplates.parameter.OrderTemplateCriteria;
import org.openmrs.module.ordertemplates.model.OrderTemplate;

import java.util.List;

/**
 * Hibernate-based implementation of the OrderTemplatesDao.
 * Provides database operations for retrieving, filtering, saving,
 * and deleting order templates.
 */
public class HibernateOrderTemplatesDao implements OrderTemplatesDao {
	
	private DbSessionFactory sessionFactory;

	/**
     * Retrieves an order template using its database identifier.
     *
     * @param orderTemplateId the unique database identifier
     * @return the matching order template, or null if not found
     */
	@Override
	public OrderTemplate getOrderTemplate(Integer orderTemplateId) {
		return (OrderTemplate) sessionFactory.getCurrentSession().get(OrderTemplate.class, orderTemplateId);
	}

	/**
     * Retrieves an order template using its UUID.
     *
     * @param uuid the UUID of the order template
     * @return the matching order template, or null if not found
     */
	@Override
	public OrderTemplate getOrderTemplateByUuid(String uuid) {
		return (OrderTemplate) sessionFactory.getCurrentSession()
		        .createQuery("select ot from OrderTemplate ot where ot.uuid = :uuid").setParameter("uuid", uuid)
		        .uniqueResult();
	}

	/**
     * Retrieves all order templates associated with the specified drug.
     *
     * @param drug the drug associated with the templates
     * @return matching order templates ordered by descending order template ID
     * @throws IllegalArgumentException if the drug is null
     */
	@Override
	public List<OrderTemplate> getOrderTemplatesByDrug(Drug drug) {
		
		if (drug == null) {
			throw new IllegalArgumentException("Drug is required");
		}
		
		Criteria criteria = sessionFactory.getCurrentSession().createCriteria(OrderTemplate.class);
		if (drug.getDrugId() != null) {
			criteria.add(Restrictions.eq("drug", drug));
		}
		criteria.addOrder(org.hibernate.criterion.Order.desc("orderTemplateId"));
		return criteria.list();
	}

	/**
     * Retrieves all order templates associated with the specified concept.
     *
     * @param concept the concept associated with the templates
     * @return matching order templates ordered by descending order template ID
     * @throws IllegalArgumentException if the concept is null
     */
	@Override
	public List<OrderTemplate> getOrderTemplatesByConcept(Concept concept) {
		
		if (concept == null) {
			throw new IllegalArgumentException("Concept is required");
		}
		
		Criteria criteria = sessionFactory.getCurrentSession().createCriteria(OrderTemplate.class);
		if (concept.getConceptId() != null) {
			criteria.add(Restrictions.eq("concept", concept));
		}
		criteria.addOrder(org.hibernate.criterion.Order.desc("orderTemplateId"));
		return criteria.list();
	}

	/**
     * Retrieves order templates matching the supplied search criteria.
     * Supports filtering by drug, concept, and retirement status.
     *
     * @param searchCriteria the criteria used to filter order templates
     * @return matching order templates ordered by descending order template ID
     */
	@Override
	public List<OrderTemplate> getOrderTemplateByCriteria(OrderTemplateCriteria searchCriteria) {
		
		Criteria criteria = sessionFactory.getCurrentSession().createCriteria(OrderTemplate.class);
		Concept concept = searchCriteria.getConcept();
		Drug drug = searchCriteria.getDrug();
		
		if (drug != null && drug.getDrugId() != null) {
			criteria.add(Restrictions.eq("drug", drug));
		}
		if (concept != null && concept.getConceptId() != null) {
			criteria.add(Restrictions.eq("concept", concept));
		}
		if (!searchCriteria.isIncludeRetired()) {
			criteria.add(Restrictions.eq("retired", false));
		}
		
		criteria.addOrder(org.hibernate.criterion.Order.desc("orderTemplateId"));
		return criteria.list();
	}

	/**
     * Retrieves all order templates, optionally including retired templates.
     *
     * @param includeRetired whether retired templates should be included
     * @return the list of matching order templates
     */
	@Override
	public List<OrderTemplate> getAllOrderTemplates(boolean includeRetired) {
		Criteria criteria = sessionFactory.getCurrentSession().createCriteria(OrderTemplate.class);
		if (!includeRetired) {
			criteria.add(Restrictions.eq("retired", false));
		}
		return criteria.list();
	}

	/**
     * Saves a new order template or updates an existing one.
     *
     * @param orderTemplate the order template to save
     * @return the saved order template
     */
	@Override
	public OrderTemplate saveOrderTemplate(OrderTemplate orderTemplate) {
		sessionFactory.getCurrentSession().saveOrUpdate(orderTemplate);
		return orderTemplate;
	}

	/**
     * Deletes the specified order template from the database.
     *
     * @param orderTemplate the order template to delete
     */
	@Override
	public void deleteOrderTemplate(OrderTemplate orderTemplate) {
		sessionFactory.getCurrentSession().delete(orderTemplate);
	}

    
	public DbSessionFactory getSessionFactory() {
		return sessionFactory;
	}

	public void setSessionFactory(DbSessionFactory sessionFactory) {
		this.sessionFactory = sessionFactory;
	}
}
