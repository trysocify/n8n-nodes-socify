import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeProperties,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

type ActionConfig = {
	object: string;
	/** Default query opts when Additional Fields omit them. */
	defaultQs?: IDataObject;
};

/** Platform → operation → /data/v1 object. */
const ACTIONS: Record<string, Record<string, ActionConfig>> = {
	tiktok: {
		profilesInfo: { object: 'tiktok_profiles' },
		videosByProfile: { object: 'tiktok_videos', defaultQs: { amount: 6, tab: 'latest' } },
		videosByHashtag: { object: 'tiktok_videos', defaultQs: { amount: 6 } },
		videosByKeyword: { object: 'tiktok_videos', defaultQs: { amount: 6 } },
		videosInfo: { object: 'tiktok_videos' },
		productsByKeyword: { object: 'tiktok_products', defaultQs: { amount: 6 } },
		productsByShop: { object: 'tiktok_products' },
		productsInfo: { object: 'tiktok_products' },
	},
	instagram: {
		profilesInfo: { object: 'instagram_profiles' },
		postsByProfile: { object: 'instagram_posts', defaultQs: { amount: 6 } },
		postsInfo: { object: 'instagram_posts' },
		reelsByProfile: { object: 'instagram_reels', defaultQs: { amount: 6 } },
		reelsInfo: { object: 'instagram_reels' },
	},
};

const showFor = (resource: string, operations: string[]) => ({
	show: {
		resource: [resource],
		operation: operations,
	},
});

function inputJsonField(
	resource: string,
	operations: string[],
	description: string,
	defaultValue: IDataObject[],
): INodeProperties {
	return {
		displayName: 'Input',
		name: 'input',
		type: 'json',
		required: true,
		default: JSON.stringify(defaultValue, null, 2),
		description,
		displayOptions: showFor(resource, operations),
	};
}

function additionalAmount(
	resource: string,
	operations: string[],
	description: string,
	extraOptions: INodeProperties[] = [],
): INodeProperties {
	return {
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: showFor(resource, operations),
		options: [
			{
				displayName: 'Amount',
				name: 'amount',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 6,
				description,
			},
			...extraOptions,
		],
	};
}

const tiktokProperties: INodeProperties[] = [
	inputJsonField(
		'tiktok',
		['profilesInfo'],
		'JSON array with usernames (with or without @) or profile URLs.',
		[
			{ username: 'mrbeast' },
			{ username: '@ibaillanos' },
			{ profile_url: 'https://www.tiktok.com/@lego' },
		],
	),
	inputJsonField(
		'tiktok',
		['videosByProfile'],
		'JSON array with usernames (with or without @) or profile URLs.',
		[
			{ username: 'mrbeast' },
			{ username: '@ibaillanos' },
			{ profile_url: 'https://www.tiktok.com/@lego' },
		],
	),
	additionalAmount('tiktok', ['videosByProfile'], 'Videos to discover per profile. Default 6.', [
		{
			displayName: 'Tab',
			name: 'tab',
			type: 'options',
			options: [
				{ name: 'Latest', value: 'latest' },
				{ name: 'Popular', value: 'popular' },
				{ name: 'Oldest', value: 'oldest' },
			],
			default: 'latest',
			description: 'Profile video sort order. Default latest.',
		},
	]),
	inputJsonField(
		'tiktok',
		['videosByHashtag'],
		'JSON array with hashtags (without #) or hashtag URLs.',
		[
			{ hashtag: 'dog' },
			{ hashtag_url: 'https://www.tiktok.com/tag/christmas' },
		],
	),
	additionalAmount('tiktok', ['videosByHashtag'], 'Videos to discover per hashtag. Default 6.'),
	inputJsonField(
		'tiktok',
		['videosByKeyword'],
		'JSON array with keywords or keyword URLs.',
		[
			{ keyword: 'dog' },
			{ keyword_url: 'https://www.tiktok.com/discover/christmas' },
		],
	),
	additionalAmount('tiktok', ['videosByKeyword'], 'Videos to discover per keyword. Default 6.'),
	inputJsonField('tiktok', ['videosInfo'], 'JSON array with video URLs.', [
		{
			video_url: 'https://www.tiktok.com/@mrbeast/video/7707741942771191054',
		},
	]),
	inputJsonField(
		'tiktok',
		['productsByKeyword'],
		'JSON array with keywords or keyword URLs.',
		[
			{ keyword: 'christmas' },
			{ keyword_url: 'https://shop.tiktok.com/us/s?q=DOG' },
		],
	),
	additionalAmount(
		'tiktok',
		['productsByKeyword'],
		'Products to discover per keyword. Default 6.',
	),
	inputJsonField('tiktok', ['productsByShop'], 'JSON array with shop URLs.', [
		{
			shop_url:
				'https://shop.tiktok.com/us/store/evellyhootd-us/7495152371049859623',
		},
	]),
	inputJsonField('tiktok', ['productsInfo'], 'JSON array with product URLs.', [
		{
			product_url:
				'https://shop.tiktok.com/us/pdp/retro-square-fashion-glasses-anti-glare-lightweight/1731622878790455305',
		},
	]),
];

const instagramProperties: INodeProperties[] = [
	inputJsonField(
		'instagram',
		['profilesInfo'],
		'JSON array with usernames (with or without @) or profile URLs.',
		[
			{ username: 'mrbeast' },
			{ username: '@sander_jennings' },
			{ profile_url: 'https://www.instagram.com/euler' },
		],
	),
	inputJsonField(
		'instagram',
		['postsByProfile'],
		'JSON array with usernames (with or without @) or profile URLs.',
		[
			{ profile_url: 'https://www.instagram.com/instagram' },
			{ username: '@cristiano' },
		],
	),
	additionalAmount(
		'instagram',
		['postsByProfile'],
		'Posts to discover per profile. Default 6.',
	),
	inputJsonField('instagram', ['postsInfo'], 'JSON array with post URLs.', [
		{ post_url: 'https://www.instagram.com/p/DgIxT9JG6no' },
	]),
	inputJsonField(
		'instagram',
		['reelsByProfile'],
		'JSON array with usernames (with or without @) or profile URLs.',
		[
			{ profile_url: 'https://www.instagram.com/instagram' },
			{ username: '@natgeo' },
		],
	),
	additionalAmount(
		'instagram',
		['reelsByProfile'],
		'Reels to discover per profile. Default 6.',
	),
	inputJsonField('instagram', ['reelsInfo'], 'JSON array with reel URLs.', [
		{ reel_url: 'https://www.instagram.com/reel/DgLBIFYxY4O' },
	]),
];

function parseInputArray(this: IExecuteFunctions, itemIndex: number): IDataObject[] {
	const raw = this.getNodeParameter('input', itemIndex);
	let parsed: unknown = raw;
	if (typeof raw === 'string') {
		try {
			parsed = JSON.parse(raw);
		} catch {
			throw new NodeOperationError(this.getNode(), 'Input must be a valid JSON array', {
				itemIndex,
			});
		}
	}
	if (!Array.isArray(parsed) || parsed.length === 0) {
		throw new NodeOperationError(this.getNode(), 'Input must be a non-empty JSON array', {
			itemIndex,
		});
	}
	for (let i = 0; i < parsed.length; i++) {
		const row = parsed[i];
		if (row === null || typeof row !== 'object' || Array.isArray(row)) {
			throw new NodeOperationError(this.getNode(), `Input[${i}] must be an object`, {
				itemIndex,
			});
		}
	}
	return parsed as IDataObject[];
}

function buildQuery(
	this: IExecuteFunctions,
	itemIndex: number,
	defaults?: IDataObject,
): IDataObject {
	const additional = this.getNodeParameter('additionalFields', itemIndex, {}) as IDataObject;
	const qs: IDataObject = { ...(defaults || {}) };

	const amount = additional.amount;
	if (typeof amount === 'number' && amount > 0) {
		qs.amount = amount;
	}
	const tab = typeof additional.tab === 'string' ? additional.tab.trim() : '';
	if (tab) {
		qs.tab = tab;
	}

	return qs;
}

export class Socify implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Socify',
		name: 'socify',
		icon: { light: 'file:socify.svg', dark: 'file:socify.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
		description:
			'Extract real-time TikTok and Instagram data: profiles, posts, hashtags, products, videos, keywords and more.',
		defaults: {
			name: 'Socify',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'socifyApi',
				required: true,
			},
		],
		usableAsTool: true,
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'TikTok', value: 'tiktok' },
					{ name: 'Instagram', value: 'instagram' },
				],
				default: 'tiktok',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: { resource: ['tiktok'] },
				},
				options: [
					{
						name: 'Products by Keyword',
						value: 'productsByKeyword',
						action: 'Get tik tok products by keyword',
						description: 'Get TikTok Shop products by keyword',
					},
					{
						name: 'Products by Shop',
						value: 'productsByShop',
						action: 'Get tik tok products by shop',
						description: 'Get TikTok Shop products by shop URL',
					},
					{
						name: 'Products Info',
						value: 'productsInfo',
						action: 'Get tik tok products info',
						description: 'Get details about a TikTok Shop product',
					},
					{
						name: 'Profiles Info',
						value: 'profilesInfo',
						action: 'Get tik tok profiles info',
						description: 'Get details about a TikTok profile',
					},
					{
						name: 'Videos by Hashtag',
						value: 'videosByHashtag',
						action: 'Get tik tok videos by hashtag',
						description: 'Get TikTok videos by hashtag',
					},
					{
						name: 'Videos by Keyword',
						value: 'videosByKeyword',
						action: 'Get tik tok videos by keyword',
						description: 'Get TikTok videos by keyword',
					},
					{
						name: 'Videos by Profile',
						value: 'videosByProfile',
						action: 'Get tik tok videos by profile',
						description: 'Get videos from a TikTok profile',
					},
					{
						name: 'Videos Info',
						value: 'videosInfo',
						action: 'Get tik tok videos info',
						description: 'Get details about a TikTok video',
					},
				],
				default: 'profilesInfo',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: { resource: ['instagram'] },
				},
				options: [
					{
						name: 'Posts by Profile',
						value: 'postsByProfile',
						action: 'Get instagram posts by profile',
						description: 'Get Instagram posts from a profile',
					},
					{
						name: 'Posts Info',
						value: 'postsInfo',
						action: 'Get instagram posts info',
						description: 'Get details about an Instagram post',
					},
					{
						name: 'Profiles Info',
						value: 'profilesInfo',
						action: 'Get instagram profiles info',
						description: 'Get details about an Instagram profile',
					},
					{
						name: 'Reels by Profile',
						value: 'reelsByProfile',
						action: 'Get instagram reels by profile',
						description: 'Get Instagram reels from a profile',
					},
					{
						name: 'Reels Info',
						value: 'reelsInfo',
						action: 'Get instagram reels info',
						description: 'Get details about an Instagram Reel',
					},
				],
				default: 'profilesInfo',
			},
			...tiktokProperties,
			...instagramProperties,
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;
		const config = ACTIONS[resource]?.[operation];
		if (!config) {
			throw new NodeOperationError(
				this.getNode(),
				`Unknown action: ${resource}/${operation}`,
			);
		}

		const credentials = await this.getCredentials('socifyApi');
		const baseUrl = String(credentials.baseUrl || 'https://api.trysocify.com').replace(
			/\/$/,
			'',
		);

		const length = items.length > 0 ? items.length : 1;

		for (let i = 0; i < length; i++) {
			const input = parseInputArray.call(this, i);
			const extraQs = buildQuery.call(this, i, config.defaultQs);
			const qs: IDataObject = { object: config.object, ...extraQs };

			const options: IHttpRequestOptions = {
				method: 'POST',
				url: `${baseUrl}/data/v1`,
				qs,
				body: { input },
				json: true,
			};

			const response = await this.helpers.httpRequestWithAuthentication.call(
				this,
				'socifyApi',
				options,
			);

			const data =
				typeof response === 'string'
					? ({ raw: response } as IDataObject)
					: (response as IDataObject);

			returnData.push({
				json: {
					resource,
					operation,
					object: config.object,
					...data,
				},
				pairedItem: { item: i },
			});
		}

		return [returnData];
	}
}
