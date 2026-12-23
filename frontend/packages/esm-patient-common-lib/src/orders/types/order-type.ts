/** Lists the OpenMRS Java classes that the frontend recognises for orders. */
export type OrderTypeJavaClassName = 'org.openmrs.Order' | 'org.openmrs.TestOrder' | 'org.openmrs.DrugOrder';

/** Describes an order type returned by OpenMRS and the Java class that represents it. */
export interface OrderTypeResponse {
  uuid: string;
  display: string;
  name: string;
  javaClassName: OrderTypeJavaClassName;
  retired: false;
  description: string;
  /** Identifies the categories of concepts associated with this order type. */
  conceptClasses: Array<{
    uuid: string;
    display: string;
  }>;
}
