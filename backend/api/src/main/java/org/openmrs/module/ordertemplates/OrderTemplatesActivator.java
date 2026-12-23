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

import org.apache.commons.logging.Log;
import org.apache.commons.logging.LogFactory;
import org.openmrs.module.BaseModuleActivator;

/**
 * Logs lifecycle events to help trace when Order Templates runs.
 */
public class OrderTemplatesActivator extends BaseModuleActivator {
	
	private Log log = LogFactory.getLog(this.getClass());
	
	/**
	 * OpenMRS calls this after the module starts. The log entry confirms startup.
	 */
	public void started() {
		log.info("Started Order Templates");
	}
	
	/**
	 * Logs a shutdown message when called directly.
	 * OpenMRS 2.7 uses {@code stopped()} for the module stop callback.
	 */
	public void shutdown() {
		log.info("Shutdown Order Templates");
	}
	
}
