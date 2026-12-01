import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class SocifyApi implements ICredentialType {
	name = 'socifyApi';

	displayName = 'Socify API';

	icon: Icon = { light: 'file:../icons/socify.svg', dark: 'file:../icons/socify.dark.svg' };

	documentationUrl = 'https://trysocify.com/docs/quickstart';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			placeholder: 'sk_live_…',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://api.trysocify.com',
			description: 'Socify API host (no trailing slash)',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}',
			url: '/data/v1?object=tiktok_profiles',
			method: 'POST',
			body: {
				input: [{ username: 'mrbeast' }],
			},
		},
	};
}
