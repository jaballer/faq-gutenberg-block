/**
 * FAQ Block - Accordion
 *
 * Self-contained vanilla JS accordion. No Bootstrap dependency.
 *
 * @package FAQ_Gutenberg_Block
 */

( function () {
	'use strict';

	/**
	 * Initialise all FAQ block accordions on the page.
	 */
	function initFaqAccordions() {
		const sections = document.querySelectorAll( '.faq-block-wrapper' );

		sections.forEach( function ( section ) {
			if ( section.dataset.faqInitialized ) {
				return;
			}
			section.dataset.faqInitialized = 'true';

			const allowMultiple = section.dataset.allowMultiple === 'true';
			const buttons = section.querySelectorAll( '.faq-accordion-button' );

			buttons.forEach( function ( button ) {
				button.addEventListener( 'click', function () {
					const isExpanded = button.getAttribute( 'aria-expanded' ) === 'true';
					const panelId    = button.getAttribute( 'aria-controls' );
					const panel      = document.getElementById( panelId );

					if ( ! allowMultiple ) {
						// Collapse every other item in this section.
						buttons.forEach( function ( other ) {
							if ( other === button ) {
								return;
							}
							const otherId    = other.getAttribute( 'aria-controls' );
							const otherPanel = document.getElementById( otherId );
							other.setAttribute( 'aria-expanded', 'false' );
							other.classList.add( 'collapsed' );
							other.closest( '.faq-accordion-item' ).classList.remove( 'is-open' );
							if ( otherPanel ) {
								otherPanel.hidden = true;
							}
						} );
					}

					// Toggle the clicked item.
					const willExpand = ! isExpanded;
					button.setAttribute( 'aria-expanded', String( willExpand ) );
					button.classList.toggle( 'collapsed', ! willExpand );
					button.closest( '.faq-accordion-item' ).classList.toggle( 'is-open', willExpand );
					if ( panel ) {
						panel.hidden = ! willExpand;
					}
				} );
			} );
		} );
	}

	// Run on DOM ready (handles both cases: script deferred or head-loaded).
	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', initFaqAccordions );
	} else {
		initFaqAccordions();
	}

	// Expose for dynamic content (e.g. AJAX-loaded blocks).
	window.initFaqBlockAccordions = initFaqAccordions;
} )();
