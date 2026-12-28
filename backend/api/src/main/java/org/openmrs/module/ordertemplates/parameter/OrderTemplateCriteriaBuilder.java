package org.openmrs.module.ordertemplates.parameter;

import org.openmrs.Concept;
import org.openmrs.Drug;

/**
 * Builder for constructing {@link OrderTemplateCriteria} instances using a fluent API.
 */
public class OrderTemplateCriteriaBuilder {
	
	/** The criteria instance being configured. */
	private final OrderTemplateCriteria criteria;
	
	/** Initializes a new builder with a default {@link OrderTemplateCriteria}. */
	public OrderTemplateCriteriaBuilder() {
		criteria = new OrderTemplateCriteria();
	}
	
	/** Sets the concept filter on the criteria. */
	public OrderTemplateCriteriaBuilder setConcept(Concept concept) {
		criteria.setConcept(concept);
		return this;
	}
	
	/** Sets the drug formulation filter on the criteria. */
	public OrderTemplateCriteriaBuilder setDrug(Drug drug) {
		criteria.setDrug(drug);
		return this;
	}
	
	/** Sets the template name filter on the criteria. */
	public OrderTemplateCriteriaBuilder setName(String name) {
		criteria.setName(name);
		return this;
	}
	
	/** Controls whether retired templates are included in the search results. */
	public OrderTemplateCriteriaBuilder setIncludeRetired(boolean includeRetired) {
		criteria.setIncludeRetired(includeRetired);
		return this;
	}
	
	/** Returns the configured {@link OrderTemplateCriteria} instance. */
	public OrderTemplateCriteria build() {
		return criteria;
	}
}