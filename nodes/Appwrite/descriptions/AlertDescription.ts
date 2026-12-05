import type { INodeProperties } from 'n8n-workflow';

import { alertLocator } from './locators';
import { queriesProperties, returnAllAndLimitProperties, simplifyProperty } from './shared';

export const alertOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['alert'],
			},
		},
		options: [
			{
				name: 'Get',
				value: 'get',
				description: 'Retrieve a firing or resolved alert by its ID',
				action: 'Get alert',
			},
			{
				name: 'Get Many',
				value: 'getMany',
				description: 'List alerts, with optional filters',
				action: 'Get many alerts',
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Acknowledge a firing alert, or undo that acknowledgement',
				action: 'Update alert',
			},
		],
		default: 'get',
	},
];

export const alertFields: INodeProperties[] = [
	alertLocator({
		resource: ['alert'],
		operation: ['get', 'update'],
	}),
	{
		displayName: 'Acknowledged',
		name: 'acknowledged',
		type: 'boolean',
		default: true,
		description:
			'Whether the alert is acknowledged. Turn off to undo an acknowledgement. A resolved alert keeps its acknowledgement and cannot be changed.',
		displayOptions: {
			show: {
				resource: ['alert'],
				operation: ['update'],
			},
		},
	},
	...returnAllAndLimitProperties('alert', ['getMany']),
	...queriesProperties('alert', ['getMany'], {
		hint: 'Filterable columns: monitorId, name, status, resolvedAt, acknowledgedAt, acknowledgedBy',
	}),
	simplifyProperty('alert', ['get', 'getMany']),
];
