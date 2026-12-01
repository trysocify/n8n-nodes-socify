import { config } from '@n8n/node-cli/eslint';

export default [
	...config,
	{
		rules: {
			// Keep API order in the actions panel (Profiles → Videos → Shop).
			'n8n-nodes-base/node-param-options-type-unsorted-items': 'off',
			// Keep TikTok / Instagram branding in action labels.
			'n8n-nodes-base/node-param-operation-option-action-miscased': 'off',
		},
	},
];
