import type { INodeType, INodeTypeDescription } from 'n8n-workflow';
import { fieldMaskHeaderExpression, placesTextSearchDescription } from './descriptions';

export class GooglePlacesTextSearch implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Google Places Text Search',
		name: 'googlePlacesTextSearch',
		icon: { light: 'file:googlePlacesTextSearch.svg', dark: 'file:googlePlacesTextSearch.dark.svg' },
		group: ['transform'],
		version: 1,
		description: 'Search for places using the Google Places API (New) Text Search endpoint',
		defaults: {
			name: 'Google Places Text Search',
		},
		usableAsTool: true,
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'googlePlacesApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: 'https://places.googleapis.com',
			headers: {
				'Content-Type': 'application/json',
				'X-Goog-FieldMask': fieldMaskHeaderExpression,
			},
		},
		properties: placesTextSearchDescription,
	};
}
