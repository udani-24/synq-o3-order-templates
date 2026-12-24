/**
 * This Source Code Form is subject to the terms of the Mozilla Public License,
 * v. 2.0. If a copy of the MPL was not distributed with this file, You can
 * obtain one at http://mozilla.org/MPL/2.0/. OpenMRS is also distributed under
 * the terms of the Healthcare Disclaimer located at http://openmrs.org/license.
 *
 * Copyright (C) OpenMRS Inc. OpenMRS is a registered trademark and the OpenMRS
 * graphic logo is a trademark of OpenMRS Inc.
 */
package org.openmrs.module.ordertemplates;

/** Keep privilege names in one place so permission checks use the same spelling. */
public class OrderTemplatesConstants {
	
	/** Privilege used to check whether a user can manage order templates. */
	public final static String MANAGE_ORDER_TEMPLATES = "Manage OrderTemplates";
	
	/** Privilege used to check whether a user can view order templates. */
	public final static String VIEW_ORDER_TEMPLATES = "View OrderTemplates";
	
}
