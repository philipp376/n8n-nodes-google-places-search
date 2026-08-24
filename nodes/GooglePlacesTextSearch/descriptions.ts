import type {
	IDataObject,
	IExecuteSingleFunctions,
	IN8nHttpFullResponse,
	INodeExecutionData,
	INodeProperties,
} from 'n8n-workflow';

// Google returns `{ "places": [...] }`, or `{}` with no `places` key at all
// when there are zero results. Each place becomes its own output item, with
// the fields users reach for most promoted to the top level and the full
// object kept under `raw` so nothing requested via the Field Mask is lost.
async function postReceivePlaces(
	this: IExecuteSingleFunctions,
	_items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	const body = response.body as IDataObject;
	const places = (body?.places as IDataObject[] | undefined) ?? [];

	return places.map((place) => {
		const displayName = place.displayName as IDataObject | undefined;
		const location = place.location as IDataObject | undefined;

		return {
			json: {
				placeId: place.id,
				name: displayName?.text,
				formattedAddress: place.formattedAddress,
				rating: place.rating,
				userRatingCount: place.userRatingCount,
				latitude: location?.latitude,
				longitude: location?.longitude,
				raw: place,
			},
		};
	});
}

// Combines the curated Field Mask checklist with the free-text "Additional
// Field Mask Paths" field into a single comma-joined X-Goog-FieldMask header
// value. Declarative `send` routing only supports body/query targets in this
// n8n-workflow version, so this is set directly on the node's
// requestDefaults.headers instead, where arbitrary $parameter expressions
// are the normal way to build a header from more than one field.
export const fieldMaskHeaderExpression =
	'={{ $parameter["fieldMask"].concat($parameter["additionalFieldMask"] ? $parameter["additionalFieldMask"].split(",").map((s) => s.trim()).filter((s) => s.length > 0) : []).join(",") }}';

export const placesTextSearchDescription: INodeProperties[] = [
	{
		// Hidden single-value "operation" — carries the request method/URL and
		// the response postReceive transform. There's only one action this node
		// performs, but declarative routing (request + output) is attached to a
		// properties-array entry rather than to the node description itself, so
		// this hidden property is where that lives.
		displayName: 'Operation',
		name: 'operation',
		type: 'hidden',
		noDataExpression: true,
		default: 'searchText',
		routing: {
			request: {
				method: 'POST',
				url: '/v1/places:searchText',
			},
			output: {
				postReceive: [postReceivePlaces],
			},
		},
	},
	{
		displayName: 'Text Query',
		name: 'textQuery',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'e.g. vegetarian restaurants in Berlin',
		description: 'The search string, e.g. "restaurant" or "123 Main Street"',
		routing: {
			send: {
				type: 'body',
				property: 'textQuery',
			},
		},
	},
	{
		displayName: 'Field Mask',
		name: 'fieldMask',
		type: 'multiOptions',
		default: [
			'places.id',
			'places.displayName',
			'places.formattedAddress',
			'places.rating',
			'places.userRatingCount',
			'places.location',
		],
		description:
			'Which fields to return for each place. Google requires an explicit field mask on every request. Use "Additional Field Mask Paths" below for any field not listed here.',
		options: [
			{ name: 'Business Status', value: 'places.businessStatus' },
			{ name: 'Current Opening Hours', value: 'places.currentOpeningHours' },
			{ name: 'Display Name', value: 'places.displayName' },
			{ name: 'Formatted Address', value: 'places.formattedAddress' },
			{ name: 'ID', value: 'places.id' },
			{ name: 'International Phone Number', value: 'places.internationalPhoneNumber' },
			{ name: 'Location (Lat/Lng)', value: 'places.location' },
			{ name: 'Photos', value: 'places.photos' },
			{ name: 'Price Level', value: 'places.priceLevel' },
			{ name: 'Primary Type', value: 'places.primaryType' },
			{ name: 'Rating', value: 'places.rating' },
			{ name: 'Types', value: 'places.types' },
			{ name: 'User Rating Count', value: 'places.userRatingCount' },
			{ name: 'Website URI', value: 'places.websiteUri' },
		],
	},
	{
		displayName: 'Additional Field Mask Paths',
		name: 'additionalFieldMask',
		type: 'string',
		default: '',
		placeholder: 'places.reviews,places.editorialSummary',
		description:
			'Comma-separated list of any other field paths from Google\'s Place Data Fields reference not covered above. Merged into the same field mask.',
	},
	{
		displayName: 'Max Result Count',
		name: 'maxResultCount',
		type: 'number',
		default: 20,
		typeOptions: {
			minValue: 1,
			maxValue: 20,
		},
		description: 'Maximum number of places to return (Google caps this at 20)',
		routing: {
			send: {
				type: 'body',
				property: 'maxResultCount',
			},
		},
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		options: [
			{
				displayName: 'Included Type',
				name: 'includedType',
				type: 'string',
				default: '',
				placeholder: 'restaurant',
				description: 'Restrict results to a single place type from Google\'s place type tables',
				routing: {
					send: {
						type: 'body',
						property: 'includedType',
					},
				},
			},
			{
				displayName: 'Language Code',
				name: 'languageCode',
				type: 'string',
				default: '',
				placeholder: 'en',
				description: 'The language results should be returned in, e.g. "en" or "de"',
				routing: {
					send: {
						type: 'body',
						property: 'languageCode',
					},
				},
			},
			{
				displayName: 'Location Bias',
				name: 'locationBias',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				description:
					'Bias results toward a circular area. Provide all three fields together.',
				options: [
					{
						displayName: 'Latitude',
						name: 'latitude',
						type: 'number',
						default: 0,
						typeOptions: { numberPrecision: 6 },
						routing: {
							send: {
								type: 'body',
								property: 'locationBias.circle.center.latitude',
							},
						},
					},
					{
						displayName: 'Longitude',
						name: 'longitude',
						type: 'number',
						default: 0,
						typeOptions: { numberPrecision: 6 },
						routing: {
							send: {
								type: 'body',
								property: 'locationBias.circle.center.longitude',
							},
						},
					},
					{
						displayName: 'Radius (Meters)',
						name: 'radius',
						type: 'number',
						default: 5000,
						typeOptions: { minValue: 1, maxValue: 50000 },
						description: 'Up to 50000 meters',
						routing: {
							send: {
								type: 'body',
								property: 'locationBias.circle.radius',
							},
						},
					},
				],
			},
			{
				displayName: 'Minimum Rating',
				name: 'minRating',
				type: 'number',
				default: 0,
				typeOptions: {
					minValue: 0,
					maxValue: 5,
					numberPrecision: 1,
				},
				description: 'Only return places with at least this average user rating',
				routing: {
					send: {
						type: 'body',
						property: 'minRating',
					},
				},
			},
			{
				displayName: 'Open Now',
				name: 'openNow',
				type: 'boolean',
				default: true,
				description:
					'Whether to only return places that are open at the time the search is run',
				routing: {
					send: {
						type: 'body',
						property: 'openNow',
					},
				},
			},
			{
				displayName: 'Price Levels',
				name: 'priceLevels',
				type: 'multiOptions',
				default: [],
				description: 'Restrict results to these price levels',
				options: [
					{ name: 'Expensive', value: 'PRICE_LEVEL_EXPENSIVE' },
					{ name: 'Free', value: 'PRICE_LEVEL_FREE' },
					{ name: 'Inexpensive', value: 'PRICE_LEVEL_INEXPENSIVE' },
					{ name: 'Moderate', value: 'PRICE_LEVEL_MODERATE' },
					{ name: 'Very Expensive', value: 'PRICE_LEVEL_VERY_EXPENSIVE' },
				],
				routing: {
					send: {
						type: 'body',
						property: 'priceLevels',
					},
				},
			},
			{
				displayName: 'Rank Preference',
				name: 'rankPreference',
				type: 'options',
				default: 'RELEVANCE',
				description: 'How results should be ranked',
				options: [
					{ name: 'Relevance', value: 'RELEVANCE' },
					{ name: 'Distance', value: 'DISTANCE' },
				],
				routing: {
					send: {
						type: 'body',
						property: 'rankPreference',
					},
				},
			},
			{
				displayName: 'Region Code',
				name: 'regionCode',
				type: 'string',
				default: '',
				placeholder: 'us',
				description: 'Two-letter region code used to bias formatting/results, e.g. "us" or "de"',
				routing: {
					send: {
						type: 'body',
						property: 'regionCode',
					},
				},
			},
		],
	},
];
