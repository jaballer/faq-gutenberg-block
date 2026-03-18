/**
 * FAQ Section block — editor component.
 *
 * @package FAQ_Gutenberg_Block
 */

import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	TextareaControl,
	SelectControl,
	ToggleControl,
	RangeControl,
	CheckboxControl,
	ComboboxControl,
	Button,
	Spinner,
	Notice,
} from '@wordpress/components';
import { chevronUp, chevronDown, close } from '@wordpress/icons';
import { useSelect } from '@wordpress/data';
import ServerSideRender from '@wordpress/server-side-render';

/**
 * Editor component.
 *
 * @param {Object} props           Block props.
 * @param {Object} props.attributes
 * @param {Function} props.setAttributes
 */
export default function Edit( { attributes, setAttributes } ) {
	const blockProps = useBlockProps( { className: 'faq-block-editor-wrapper' } );

	const {
		sectionHeading,
		headingTag,
		introText,
		filterMode,
		selectedFaqIds,
		taxonomyTermIds,
		postsPerPage,
		orderby,
		order,
		contentSource,
		initiallyOpen,
		allowMultiple,
		schemaType,
		hideIfEmpty,
		anchorId,

	} = attributes;

	// ── Data fetching ──────────────────────────────────────────────────────

	const allFaqs = useSelect( ( select ) => {
		return select( 'core' ).getEntityRecords( 'postType', 'faq', {
			per_page: 100,
			orderby: 'title',
			order: 'asc',
			status: 'publish',
			_fields: 'id,title',
		} );
	}, [] );

	const faqCategories = useSelect( ( select ) => {
		return select( 'core' ).getEntityRecords( 'taxonomy', 'faq_category', {
			per_page: 100,
			_fields: 'id,name,slug',
		} );
	}, [] );

	// ── Manual selection helpers ───────────────────────────────────────────

	// ComboboxControl options: only FAQs not yet selected.
	const unselectedFaqOptions = allFaqs
		? allFaqs
			.filter( ( faq ) => ! selectedFaqIds.includes( faq.id ) )
			.map( ( faq ) => ( { label: faq.title.rendered, value: String( faq.id ) } ) )
		: [];

	function onAddFaq( value ) {
		if ( ! value ) return;
		const id = parseInt( value, 10 );
		if ( id && ! selectedFaqIds.includes( id ) ) {
			setAttributes( { selectedFaqIds: [ ...selectedFaqIds, id ] } );
		}
	}

	function onRemoveFaq( id ) {
		setAttributes( { selectedFaqIds: selectedFaqIds.filter( ( i ) => i !== id ) } );
	}

	function onMoveFaq( index, direction ) {
		const newIds = [ ...selectedFaqIds ];
		const target = index + direction;
		if ( target < 0 || target >= newIds.length ) return;
		[ newIds[ index ], newIds[ target ] ] = [ newIds[ target ], newIds[ index ] ];
		setAttributes( { selectedFaqIds: newIds } );
	}

	// ── Category checkbox helper ───────────────────────────────────────────

	function onCategoryChange( catId, checked ) {
		const newIds = checked
			? [ ...taxonomyTermIds, catId ]
			: taxonomyTermIds.filter( ( id ) => id !== catId );
		setAttributes( { taxonomyTermIds: newIds } );
	}

	// ── Render ─────────────────────────────────────────────────────────────

	return (
		<div { ...blockProps }>
			<InspectorControls>

				{/* ── Content ─────────────────────────────────────────── */}
				<PanelBody
					title={ __( 'Content', 'faq-gutenberg-block' ) }
					initialOpen={ true }
				>
					<TextControl
						label={ __( 'Section Heading', 'faq-gutenberg-block' ) }
						value={ sectionHeading }
						onChange={ ( v ) => setAttributes( { sectionHeading: v } ) }
					/>
					<SelectControl
						label={ __( 'Heading Tag', 'faq-gutenberg-block' ) }
						value={ headingTag }
						options={ [
							{ label: 'H2', value: 'h2' },
							{ label: 'H3', value: 'h3' },
							{ label: 'H4', value: 'h4' },
						] }
						onChange={ ( v ) => setAttributes( { headingTag: v } ) }
					/>
					<TextareaControl
						label={ __( 'Intro Text', 'faq-gutenberg-block' ) }
						value={ introText }
						onChange={ ( v ) => setAttributes( { introText: v } ) }
						help={ __(
							'Optional text displayed below the heading.',
							'faq-gutenberg-block'
						) }
					/>
				</PanelBody>

				{/* ── FAQ Query ────────────────────────────────────────── */}
				<PanelBody
					title={ __( 'FAQ Query', 'faq-gutenberg-block' ) }
					initialOpen={ true }
				>
					<SelectControl
						label={ __( 'Filter Mode', 'faq-gutenberg-block' ) }
						value={ filterMode }
						options={ [
							{
								label: __( 'Latest FAQs', 'faq-gutenberg-block' ),
								value: 'latest',
							},
							{
								label: __( 'By Category', 'faq-gutenberg-block' ),
								value: 'taxonomy',
							},
							{
								label: __( 'Manual Selection', 'faq-gutenberg-block' ),
								value: 'manual',
							},
						] }
						onChange={ ( v ) => setAttributes( { filterMode: v } ) }
					/>

					{ /* ── Latest mode controls ── */ }
					{ 'latest' === filterMode && (
						<>
							<RangeControl
								label={ __( 'Number of FAQs', 'faq-gutenberg-block' ) }
								value={ postsPerPage }
								min={ 1 }
								max={ 100 }
								onChange={ ( v ) => setAttributes( { postsPerPage: v } ) }
							/>
							<SelectControl
								label={ __( 'Order By', 'faq-gutenberg-block' ) }
								value={ orderby }
								options={ [
									{
										label: __( 'Date', 'faq-gutenberg-block' ),
										value: 'date',
									},
									{
										label: __( 'Title', 'faq-gutenberg-block' ),
										value: 'title',
									},
									{
										label: __( 'Menu Order', 'faq-gutenberg-block' ),
										value: 'menu_order',
									},
									{
										label: __( 'Random', 'faq-gutenberg-block' ),
										value: 'rand',
									},
								] }
								onChange={ ( v ) => setAttributes( { orderby: v } ) }
							/>
							<SelectControl
								label={ __( 'Order', 'faq-gutenberg-block' ) }
								value={ order }
								options={ [
									{
										label: __( 'Descending (newest first)', 'faq-gutenberg-block' ),
										value: 'DESC',
									},
									{
										label: __( 'Ascending (oldest first)', 'faq-gutenberg-block' ),
										value: 'ASC',
									},
								] }
								onChange={ ( v ) => setAttributes( { order: v } ) }
							/>
						</>
					) }

					{ /* ── Taxonomy mode controls ── */ }
					{ 'taxonomy' === filterMode && (
						<>
							{ null === faqCategories && <Spinner /> }
							{ faqCategories && 0 === faqCategories.length && (
								<Notice status="warning" isDismissible={ false }>
									{ __(
										'No FAQ categories found. Create some at FAQs → FAQ Categories.',
										'faq-gutenberg-block'
									) }
								</Notice>
							) }
							{ faqCategories &&
								faqCategories.map( ( cat ) => (
									<CheckboxControl
										key={ cat.id }
										label={ cat.name }
										checked={ taxonomyTermIds.includes( cat.id ) }
										onChange={ ( checked ) =>
											onCategoryChange( cat.id, checked )
										}
									/>
								) ) }
						</>
					) }

					{ /* ── Manual mode controls ── */ }
					{ 'manual' === filterMode && (
						<>
							{ null === allFaqs && <Spinner /> }
							{ allFaqs && 0 === allFaqs.length && (
								<Notice status="warning" isDismissible={ false }>
									{ __(
										'No published FAQs found.',
										'faq-gutenberg-block'
									) }
								</Notice>
							) }
							{ allFaqs && allFaqs.length > 0 && (
								<>
									<ComboboxControl
										label={ __( 'Add a FAQ', 'faq-gutenberg-block' ) }
										options={ unselectedFaqOptions }
										value={ null }
										onChange={ onAddFaq }
										help={ __(
											'Search and select FAQs to add them to the list below.',
											'faq-gutenberg-block'
										) }
									/>
									{ selectedFaqIds.length > 0 && (
										<div className="faq-manual-list">
											<p className="faq-manual-list__label">
												{ __( 'Display order', 'faq-gutenberg-block' ) }
											</p>
											{ selectedFaqIds.map( ( id, index ) => {
												const faq = allFaqs.find( ( f ) => f.id === id );
												const title = faq
													? faq.title.rendered
													: `FAQ #${ id }`;
												return (
													<div key={ id } className="faq-manual-item">
														<span className="faq-manual-item__title">
															{ title }
														</span>
														<div className="faq-manual-item__controls">
															<Button
																icon={ chevronUp }
																label={ __( 'Move up', 'faq-gutenberg-block' ) }
																onClick={ () => onMoveFaq( index, -1 ) }
																disabled={ index === 0 }
																size="small"
															/>
															<Button
																icon={ chevronDown }
																label={ __( 'Move down', 'faq-gutenberg-block' ) }
																onClick={ () => onMoveFaq( index, 1 ) }
																disabled={ index === selectedFaqIds.length - 1 }
																size="small"
															/>
															<Button
																icon={ close }
																label={ __( 'Remove', 'faq-gutenberg-block' ) }
																onClick={ () => onRemoveFaq( id ) }
																size="small"
																isDestructive
															/>
														</div>
													</div>
												);
											} ) }
										</div>
									) }
								</>
							) }
						</>
					) }

					<SelectControl
						label={ __( 'Content Source', 'faq-gutenberg-block' ) }
						value={ contentSource }
						options={ [
							{
								label: __( 'Post Content', 'faq-gutenberg-block' ),
								value: 'content',
							},
							{
								label: __( 'Excerpt', 'faq-gutenberg-block' ),
								value: 'excerpt',
							},
						] }
						onChange={ ( v ) => setAttributes( { contentSource: v } ) }
						help={ __(
							'Use "Excerpt" for a short summary, "Post Content" for the full answer.',
							'faq-gutenberg-block'
						) }
					/>
				</PanelBody>

				{/* ── Display ──────────────────────────────────────────── */}
				<PanelBody
					title={ __( 'Display', 'faq-gutenberg-block' ) }
					initialOpen={ false }
				>
					<SelectControl
						label={ __( 'Initially Open', 'faq-gutenberg-block' ) }
						value={ initiallyOpen }
						options={ [
							{
								label: __( 'None (all closed)', 'faq-gutenberg-block' ),
								value: 'none',
							},
							{
								label: __( 'First Item', 'faq-gutenberg-block' ),
								value: 'first',
							},
						] }
						onChange={ ( v ) => setAttributes( { initiallyOpen: v } ) }
					/>
					<ToggleControl
						label={ __( 'Allow Multiple Open', 'faq-gutenberg-block' ) }
						checked={ allowMultiple }
						onChange={ ( v ) => setAttributes( { allowMultiple: v } ) }
						help={ __(
							'When off, opening one FAQ closes all others.',
							'faq-gutenberg-block'
						) }
					/>
					<SelectControl
						label={ __( 'Schema Type', 'faq-gutenberg-block' ) }
						value={ schemaType }
						options={ [
							{
								label: __(
									'FAQPage (recommended for FAQ pages)',
									'faq-gutenberg-block'
								),
								value: 'faqpage',
							},
							{
								label: __(
									'Individual Questions (for FAQ sections within pages)',
									'faq-gutenberg-block'
								),
								value: 'question',
							},
							{
								label: __( 'None', 'faq-gutenberg-block' ),
								value: 'none',
							},
						] }
						onChange={ ( v ) => setAttributes( { schemaType: v } ) }
					/>
					<ToggleControl
						label={ __(
							'Hide Block if No FAQs Found',
							'faq-gutenberg-block'
						) }
						checked={ hideIfEmpty }
						onChange={ ( v ) => setAttributes( { hideIfEmpty: v } ) }
					/>
				</PanelBody>

				{/* ── Advanced ─────────────────────────────────────────── */}
				<PanelBody
					title={ __( 'Advanced - FAQs', 'faq-gutenberg-block' ) }
					initialOpen={ false }
				>
					<TextControl
						label={ __( 'Anchor ID', 'faq-gutenberg-block' ) }
						value={ anchorId }
						onChange={ ( v ) => setAttributes( { anchorId: v } ) }
						help={ __(
							'HTML id for deep-linking to this section (e.g. /page#faqs).',
							'faq-gutenberg-block'
						) }
					/>
					</PanelBody>

			</InspectorControls>

			{/* ── Live server-side preview ─────────────────────────────── */}
			<ServerSideRender
				block="blackthorn/faq-section"
				attributes={ attributes }
				LoadingResponsePlaceholder={ () => (
					<div className="faq-block-editor-loading">
						<Spinner />
						<p>{ __( 'Loading FAQ preview…', 'faq-gutenberg-block' ) }</p>
					</div>
				) }
				ErrorResponsePlaceholder={ () => (
					<div className="faq-block-editor-error">
						<p>
							{ __(
								'Could not load FAQ preview. Check that at least one FAQ is published.',
								'faq-gutenberg-block'
							) }
						</p>
					</div>
				) }
			/>
		</div>
	);
}
