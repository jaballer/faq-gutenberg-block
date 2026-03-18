<?php
/**
 * Server-side render for the FAQ Section Gutenberg block.
 *
 * @package FAQ_Gutenberg_Block
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Renders the FAQ block output.
 *
 * @param array $attributes Block attributes.
 * @return string Rendered HTML string.
 */
function faq_gutenberg_block_render_output( $attributes ) {
	// ── Attribute extraction & sanitization ──────────────────────────────────

	$heading        = sanitize_text_field( $attributes['sectionHeading'] ?? 'Frequently Asked Questions' );
	$heading_tag    = in_array( $attributes['headingTag'] ?? 'h2', array( 'h2', 'h3', 'h4' ), true )
		? $attributes['headingTag']
		: 'h2';
	$intro_text     = wp_kses_post( $attributes['introText'] ?? '' );
	$filter_mode    = sanitize_text_field( $attributes['filterMode'] ?? 'latest' );
	$selected_ids   = array_map( 'absint', (array) ( $attributes['selectedFaqIds'] ?? array() ) );
	$term_ids       = array_map( 'absint', (array) ( $attributes['taxonomyTermIds'] ?? array() ) );
	$posts_per_page = absint( $attributes['postsPerPage'] ?? 10 );
	$orderby        = sanitize_text_field( $attributes['orderby'] ?? 'date' );
	$order          = in_array( strtoupper( $attributes['order'] ?? 'DESC' ), array( 'ASC', 'DESC' ), true )
		? strtoupper( $attributes['order'] )
		: 'DESC';
	$content_source = sanitize_text_field( $attributes['contentSource'] ?? 'content' );
	$initially_open = sanitize_text_field( $attributes['initiallyOpen'] ?? 'none' );
	$allow_multiple = (bool) ( $attributes['allowMultiple'] ?? false );
	$schema_type    = sanitize_text_field( $attributes['schemaType'] ?? 'faqpage' );
	$hide_if_empty  = (bool) ( $attributes['hideIfEmpty'] ?? false );
	$anchor_id      = sanitize_html_class( $attributes['anchorId'] ?? 'faqs' );
	$extra_classes  = implode( ' ', array_map( 'sanitize_html_class', preg_split( '/\s+/', trim( $attributes['className'] ?? '' ), -1, PREG_SPLIT_NO_EMPTY ) ) );

	// Unique instance prefix so multiple blocks on the same page don't collide.
	static $instance_count = 0;
	$instance_count++;
	$instance_id = 'faq-block-' . $instance_count;

	// ── Build WP_Query args ──────────────────────────────────────────────────

	$query_args = array(
		'post_type'              => 'faq',
		'post_status'            => 'publish',
		'no_found_rows'          => true,
		'update_post_term_cache' => false,
	);

	switch ( $filter_mode ) {
		case 'manual':
			if ( ! empty( $selected_ids ) ) {
				$query_args['post__in']      = $selected_ids;
				$query_args['orderby']       = 'post__in'; // Preserve editor order.
				$query_args['posts_per_page'] = count( $selected_ids );
			} else {
				$query_args['post__in']      = array( 0 ); // Return empty set.
				$query_args['posts_per_page'] = 1;
			}
			break;

		case 'taxonomy':
			if ( ! empty( $term_ids ) ) {
				$query_args['posts_per_page'] = -1;
				$query_args['tax_query']      = array(
					array(
						'taxonomy' => 'faq_category',
						'field'    => 'term_id',
						'terms'    => $term_ids,
					),
				);
			} else {
				$query_args['post__in']      = array( 0 );
				$query_args['posts_per_page'] = 1;
			}
			break;

		case 'latest':
		default:
			$valid_orderby = array( 'date', 'title', 'menu_order', 'rand' );
			$query_args['posts_per_page'] = $posts_per_page;
			$query_args['orderby']        = in_array( $orderby, $valid_orderby, true ) ? $orderby : 'date';
			$query_args['order']          = $order;
			break;
	}

	$query = new WP_Query( $query_args );

	// ── Empty state ──────────────────────────────────────────────────────────

	if ( ! $query->have_posts() ) {
		if ( $hide_if_empty ) {
			return '';
		}
		return '<div class="faq-block-wrapper faq-block-empty"><p class="faq-block-empty-message">'
			. esc_html__( 'No FAQs found.', 'faq-gutenberg-block' )
			. '</p></div>';
	}

	// ── Enqueue frontend assets ───────────────────────────────────────────────

	wp_enqueue_script( 'faq-gutenberg-block-accordion' );
	wp_enqueue_style( 'faq-gutenberg-block-custom' );

	// ── Build HTML ───────────────────────────────────────────────────────────

	$faq_items = array();
	$index     = 0;

	$classes = 'faq-block-wrapper';
	if ( $extra_classes ) {
		$classes .= ' ' . esc_attr( $extra_classes );
	}

	ob_start();
	?>
	<section
		class="<?php echo esc_attr( $classes ); ?>"
		id="<?php echo esc_attr( $anchor_id ); ?>"
		data-allow-multiple="<?php echo $allow_multiple ? 'true' : 'false'; ?>"
	>

		<?php if ( $heading ) : ?>
			<<?php echo esc_html( $heading_tag ); ?> class="faq-section-heading">
				<?php echo esc_html( $heading ); ?>
			</<?php echo esc_html( $heading_tag ); ?>>
		<?php endif; ?>

		<?php if ( $intro_text ) : ?>
			<div class="faq-section-intro"><?php echo wp_kses_post( $intro_text ); ?></div>
		<?php endif; ?>

		<div class="faq-accordion" id="<?php echo esc_attr( $instance_id ); ?>" role="list">
			<?php
			while ( $query->have_posts() ) :
				$query->the_post();

				$item_id   = $instance_id . '-' . $index;
				$button_id = 'faq-btn-' . $item_id;
				$panel_id  = 'faq-panel-' . $item_id;

				$should_be_open = ( 'first' === $initially_open && 0 === $index );

				// Get answer content.
				if ( 'excerpt' === $content_source && has_excerpt() ) {
					$answer = wpautop( get_the_excerpt() );
					$answer = wp_kses_post( $answer );
				} else {
					$answer = get_the_content();
					$answer = apply_filters( 'the_content', $answer );
					$answer = wp_kses_post( $answer );
				}

				// Collect for schema output.
				if ( 'none' !== $schema_type ) {
					$faq_items[] = array(
						'question' => get_the_title(),
						'answer'   => $answer,
					);
				}
				?>
				<div class="faq-accordion-item<?php echo $should_be_open ? ' is-open' : ''; ?>" role="listitem">
					<h3 class="faq-accordion-header" id="<?php echo esc_attr( $button_id ); ?>">
						<button
							type="button"
							class="faq-accordion-button<?php echo $should_be_open ? '' : ' collapsed'; ?>"
							aria-expanded="<?php echo $should_be_open ? 'true' : 'false'; ?>"
							aria-controls="<?php echo esc_attr( $panel_id ); ?>"
						>
							<?php the_title(); ?>
						</button>
					</h3>
					<div
						id="<?php echo esc_attr( $panel_id ); ?>"
						class="faq-accordion-panel"
						role="region"
						aria-labelledby="<?php echo esc_attr( $button_id ); ?>"
						<?php echo $should_be_open ? '' : 'hidden'; ?>
					>
						<?php echo $answer; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- already wp_kses_post'd above. ?>
					</div>
				</div>
				<?php
				$index++;
			endwhile;
			wp_reset_postdata();
			?>
		</div>

	</section>
	<?php

	// ── Schema JSON-LD ───────────────────────────────────────────────────────

	if ( ! empty( $faq_items ) && 'none' !== $schema_type ) {
		echo faq_gutenberg_block_schema( $faq_items, $schema_type ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	}

	return ob_get_clean();
}

/**
 * Build and return schema.org JSON-LD markup.
 *
 * @param array  $faq_items  Array of ['question' => string, 'answer' => string].
 * @param string $schema_type 'faqpage' or 'question'.
 * @return string <script> tag(s) with JSON-LD.
 */
function faq_gutenberg_block_schema( $faq_items, $schema_type ) {
	$output = '';

	// Strip HTML, normalize whitespace, truncate to 5 000 chars.
	$clean = function ( $text ) {
		$text = wp_strip_all_tags( $text );
		$text = preg_replace( '/\s+/', ' ', $text );
		$text = trim( $text );
		if ( strlen( $text ) > 5000 ) {
			$text = substr( $text, 0, 5000 ) . '...';
		}
		return $text;
	};

	if ( 'faqpage' === $schema_type ) {
		$schema = array(
			'@context'   => 'https://schema.org',
			'@type'      => 'FAQPage',
			'mainEntity' => array(),
		);

		foreach ( $faq_items as $item ) {
			$schema['mainEntity'][] = array(
				'@type' => 'Question',
				'name'  => wp_strip_all_tags( $item['question'] ),
				'acceptedAnswer' => array(
					'@type' => 'Answer',
					'text'  => $clean( $item['answer'] ),
				),
			);
		}

		$output = '<script type="application/ld+json">'
			. wp_json_encode( $schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE )
			. '</script>';

	} else {
		// Individual Question schemas.
		foreach ( $faq_items as $item ) {
			$schema = array(
				'@context' => 'https://schema.org',
				'@type'    => 'Question',
				'name'     => wp_strip_all_tags( $item['question'] ),
				'acceptedAnswer' => array(
					'@type' => 'Answer',
					'text'  => $clean( $item['answer'] ),
				),
			);

			$output .= '<script type="application/ld+json">'
				. wp_json_encode( $schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE )
				. "</script>\n";
		}
	}

	return $output;
}
