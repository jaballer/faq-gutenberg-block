<?php
/**
 * Plugin Name: FAQ Section - Gutenberg Block
 * Plugin URI:  https://jabaltorres.com/faq-gutenberg-block
 * Description: A Gutenberg block that displays FAQs from the FAQ CPT with accordion layout and FAQPage structured data schema.
 * Version:     1.0.0
 * Author:      Jabal Torres
 * Author URI:  https://jabaltorres.com
 * License:     GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: faq-gutenberg-block
 * Requires at least: 6.3
 * Requires PHP:      7.4
 * Tested up to:      6.7
 *
 * @package FAQ_Gutenberg_Block
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'FAQ_GUTENBERG_BLOCK_VERSION', '1.0.0' );
define( 'FAQ_GUTENBERG_BLOCK_FILE', __FILE__ );
define( 'FAQ_GUTENBERG_BLOCK_PATH', plugin_dir_path( __FILE__ ) );
define( 'FAQ_GUTENBERG_BLOCK_URL', plugin_dir_url( __FILE__ ) );

/**
 * Register the block and its assets.
 */
function faq_gutenberg_block_register() {
	// Verify the FAQ CPT exists before registering the block.
	if ( ! post_type_exists( 'faq' ) ) {
		return;
	}

	$asset_file = FAQ_GUTENBERG_BLOCK_PATH . 'build/index.asset.php';
	if ( ! file_exists( $asset_file ) ) {
		// Build has not been run yet — bail gracefully.
		add_action( 'admin_notices', 'faq_gutenberg_block_build_notice' );
		return;
	}

	$asset = require $asset_file;

	// Editor script.
	wp_register_script(
		'faq-gutenberg-block-editor',
		FAQ_GUTENBERG_BLOCK_URL . 'build/index.js',
		$asset['dependencies'],
		$asset['version']
	);

	// Editor styles (block.json editorStyle).
	wp_register_style(
		'faq-gutenberg-block-editor',
		FAQ_GUTENBERG_BLOCK_URL . 'build/index.css',
		array(),
		$asset['version']
	);

	// Frontend + editor shared styles (block.json style).
	wp_register_style(
		'faq-gutenberg-block',
		FAQ_GUTENBERG_BLOCK_URL . 'build/style-index.css',
		array(),
		$asset['version']
	);

	// Additional styles (assets/css/style.css) — loaded after compiled styles so they can override.
	wp_register_style(
		'faq-gutenberg-block-custom',
		FAQ_GUTENBERG_BLOCK_URL . 'assets/css/style.css',
		array(),
		FAQ_GUTENBERG_BLOCK_VERSION
	);

	// Frontend accordion script (enqueued only when block renders on front end).
	wp_register_script(
		'faq-gutenberg-block-accordion',
		FAQ_GUTENBERG_BLOCK_URL . 'assets/js/accordion.js',
		array(),
		FAQ_GUTENBERG_BLOCK_VERSION,
		true
	);

	register_block_type(
		FAQ_GUTENBERG_BLOCK_PATH . 'block.json',
		array(
			'render_callback' => 'faq_gutenberg_block_render',
			'supports'        => array(
				'html'  => false,
				'align' => array( 'wide', 'full' ),
				'spacing' => array(
					'margin'  => true,
					'padding' => true,
				),
			),
		)
	);
}
add_action( 'init', 'faq_gutenberg_block_register', 20 );

/**
 * Admin notice when the build hasn't been run.
 */
function faq_gutenberg_block_build_notice() {
	echo '<div class="notice notice-error"><p>';
	echo esc_html__( 'FAQ Section (Gutenberg Block): Build assets are missing. Please run `npm install && npm run build` inside the plugin directory.', 'faq-gutenberg-block' );
	echo '</p></div>';
}

/**
 * Server-side render callback for the FAQ block.
 *
 * @param array    $attributes Block attributes.
 * @param string   $content    Inner block content (unused — dynamic block).
 * @param WP_Block $block      Block instance.
 * @return string  Rendered HTML.
 */
function faq_gutenberg_block_render( $attributes, $content, $block ) {
	require_once FAQ_GUTENBERG_BLOCK_PATH . 'includes/render.php';
	return faq_gutenberg_block_render_output( $attributes );
}
