/**
 * FAQ Section block registration.
 *
 * @package FAQ_Gutenberg_Block
 */

import { registerBlockType } from '@wordpress/blocks';
import metadata from '../block.json';
import Edit from './edit';
import './style.scss';
import './editor.scss';

registerBlockType( metadata.name, {
	edit: Edit,

	// Dynamic block — PHP handles rendering; save returns null.
	save: () => null,
} );
