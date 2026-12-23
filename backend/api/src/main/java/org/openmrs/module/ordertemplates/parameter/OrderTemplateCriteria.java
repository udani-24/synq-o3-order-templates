
package org.openmrs.module.ordertemplates.parameter;

import org.openmrs.Concept;
import org.openmrs.Drug;

/**
 * Search criteria object used to filter order templates when querying the
 * service or DAO layer.
 */
public class OrderTemplateCriteria {
	
	/** Filter templates linked to a specific OpenMRS concept. */
	private Concept concept;
	
	/** Filter templates linked to a specific drug formulation. */
	private Drug drug;
	
	/** Filter templates matching a template name. */
	private String name;
	
	/** Whether retired templates should be included in search results. Defaults to {@code false}. */
	private boolean includeRetired = false;
	
	public OrderTemplateCriteria() {
	}
	
	public Concept getConcept() {
		return concept;
	}
	
	public void setConcept(Concept concept) {
		this.concept = concept;
	}
	
	public Drug getDrug() {
		return drug;
	}
	
	public void setDrug(Drug drug) {
		this.drug = drug;
	}
	
	public String getName() {
		return name;
	}
	
	public void setName(String name) {
		this.name = name;
	}
	
	public boolean isIncludeRetired() {
		return includeRetired;
	}
	
	public void setIncludeRetired(boolean includeRetired) {
		this.includeRetired = includeRetired;
	}
}