package org.openmrs.module.ordertemplates.model;

import org.hibernate.annotations.Type;
import org.openmrs.BaseOpenmrsMetadata;
import org.openmrs.Concept;
import org.openmrs.Drug;

import javax.persistence.*;

/**
 * JPA entity representing a reusable order template stored in the {@code order_template} table.
 * Extends {@link BaseOpenmrsMetadata} to inherit standard OpenMRS metadata fields such as
 * {@code name}, {@code description}, {@code uuid}, {@code creator}, {@code dateCreated}, and {@code retired}.
 */
@Entity
@Table(name = "order_template")
public class OrderTemplate extends BaseOpenmrsMetadata {
	
	private static final long serialVersionUID = 1L;
	
	/**
	 * Default no-arg constructor required by Hibernate/JPA.
	 */
	public OrderTemplate() {
	}
	
	/**
	 * Creates a new order template linked to a concept and an optional drug.
	 *
	 * @param concept the required concept this template applies to
	 * @param drug    the optional specific drug formulation (may be {@code null})
	 */
	public OrderTemplate(Concept concept, Drug drug) {
		this.concept = concept;
		this.drug = drug;
	}
	
	/** Primary key, auto-incremented by the database. */
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "order_template_id")
	private Integer orderTemplateId;
	
	/** Required reference to the associated OpenMRS concept (FK: {@code concept}). */
	@ManyToOne(optional = false)
	@JoinColumn(name = "concept")
	private Concept concept;
	
	/** Optional reference to a specific OpenMRS drug (FK: {@code drug}). */
	@ManyToOne(optional = true)
	@JoinColumn(name = "drug")
	private Drug drug;
	
	/** Serialized template payload (e.g., JSON dosing configuration), stored as a TEXT column. */
	@Column(name = "template", length = 10000)
	@Type(type = "text")
	private String template;
	
	/**
	 * Maps OpenMRS's generic metadata ID accessor to {@code orderTemplateId}.
	 */
	@Override
	public Integer getId() {
		return orderTemplateId;
	}
	
	@Override
	public void setId(Integer id) {
		this.orderTemplateId = id;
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
	
	public String getTemplate() {
		return template;
	}
	
	public void setTemplate(String template) {
		this.template = template;
	}
	
	public Integer getOrderTemplateId() {
		return orderTemplateId;
	}
	
	public void setOrderTemplateId(Integer orderTemplateId) {
		this.orderTemplateId = orderTemplateId;
	}
}