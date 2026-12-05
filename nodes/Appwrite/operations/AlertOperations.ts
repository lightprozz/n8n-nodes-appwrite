import type { IDataObject, IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

import {
	buildQueries,
	fetchAllPages,
	getResourceId,
	simplifyItems,
	toItems,
	withLimit,
} from '../GenericFunctions';
import { appwriteApiRequest } from '../transport';

/** The alert fields most workflows read, for the Simplify toggle. */
const SIMPLIFY_FIELDS = [
	'$id',
	'monitorId',
	'name',
	'status',
	'resolvedAt',
	'acknowledgedAt',
	'acknowledgedByName',
];

export async function executeAlertOperation(
	this: IExecuteFunctions,
	operation: string,
	i: number,
): Promise<INodeExecutionData[]> {
	const alertId = (): string => getResourceId.call(this, 'alertId', i, 'alert', 'Alert');
	const alertPath = (): string => `/alerts/${encodeURIComponent(alertId())}`;
	const simplified = (data: IDataObject | IDataObject[]) =>
		(this.getNodeParameter('simplify', i, false) as boolean)
			? simplifyItems(data, SIMPLIFY_FIELDS)
			: data;

	if (operation === 'get') {
		const response = await appwriteApiRequest.call(this, 'GET', alertPath(), {}, i);
		return toItems(simplified(response), i);
	}

	if (operation === 'getMany') {
		const queries = buildQueries.call(this, i);
		if (this.getNodeParameter('returnAll', i, false) as boolean) {
			const alerts = await fetchAllPages.call(
				this,
				queries,
				async (pageQueries) =>
					await appwriteApiRequest.call(
						this,
						'GET',
						'/alerts',
						{ qs: { queries: pageQueries } },
						i,
					),
				'alerts',
				i,
			);
			return toItems(simplified(alerts as IDataObject[]), i);
		}

		const limit = this.getNodeParameter('limit', i, 50) as number;
		const response = await appwriteApiRequest.call(
			this,
			'GET',
			'/alerts',
			{ qs: { queries: withLimit(queries, limit) } },
			i,
		);
		return toItems(simplified((response.alerts as IDataObject[] | undefined) ?? []), i);
	}

	if (operation === 'update') {
		const acknowledged = this.getNodeParameter('acknowledged', i, true) as boolean;
		const response = await appwriteApiRequest.call(
			this,
			'PATCH',
			alertPath(),
			{ body: { acknowledged } },
			i,
		);
		return toItems(response, i);
	}

	throw new NodeOperationError(this.getNode(), `Unknown alert operation "${operation}"`, {
		itemIndex: i,
	});
}
