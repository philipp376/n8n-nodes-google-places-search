import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class GooglePlacesApi implements ICredentialType {
	name = 'googlePlacesApi';

	displayName = 'Google Places API';

	documentationUrl = 'https://developers.google.com/maps/documentation/places/web-service/get-api-key';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description:
				'API key from Google Cloud Console with the "Places API (New)" enabled for the project',
		},
	];

	// Places API (New) authenticates via the X-Goog-Api-Key header, not a query
	// param or Bearer token like the legacy Places API.
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'X-Goog-Api-Key': '={{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://places.googleapis.com',
			url: '/v1/places:searchText',
			method: 'POST',
			headers: {
				'X-Goog-FieldMask': 'places.id',
			},
			body: {
				textQuery: 'restaurant',
			},
		},
	};
}
