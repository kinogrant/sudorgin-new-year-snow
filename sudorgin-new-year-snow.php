<?php
/**
 * Plugin Name:       Sudorgin New Year Snow
 * Description:       Falling snow, a garland under the header, snow on top of blocks and optional swinging baubles. Turns itself off after the date you set.
 * Version:           1.0.0
 * Requires at least: 6.5
 * Requires PHP:      7.4
 * Author:            Valerii Sudorgin
 * Author URI:        https://sudorgin.net/
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       sudorgin-new-year-snow
 */

defined( 'ABSPATH' ) || exit;

// Characters that never belong in a CSS selector and could break out of a tag or a style rule.
const SNYS_SELECTOR_STRIP = '/[<{}\x00-\x1F\x7F]/';
const SNYS_DATE_FORMAT    = '/^(\d{4})-(\d{2})-(\d{2})$/';

/** Next 15 January, today included. */
function snys_default_until() {
	$year = (int) wp_date( 'Y' );
	return ( wp_date( 'm-d' ) > '01-15' ? $year + 1 : $year ) . '-01-15';
}

function snys_defaults() {
	return array(
		'snow'    => 1,
		'garland' => 'header.wp-block-template-part, #masthead, .site-header, body > header',
		'caps'    => '.wp-block-cover, .wp-block-media-text, .widget, ul.products li.product',
		'baubles' => 0,
		'balls'   => '',
		'until'   => snys_default_until(),
	);
}

/** Stored once, so the default last day does not move to the next year by itself. */
function snys_options() {
	$stored = get_option( 'snys_options' );
	if ( ! is_array( $stored ) ) {
		$stored = snys_defaults();
		add_option( 'snys_options', $stored );
	}
	return array_merge( snys_defaults(), $stored );
}
register_activation_hook( __FILE__, 'snys_options' );

function snys_sanitize_selector( $value ) {
	return is_string( $value ) ? trim( substr( preg_replace( SNYS_SELECTOR_STRIP, '', $value ), 0, 500 ) ) : '';
}

function snys_sanitize_date( $value, $fallback ) {
	if ( is_string( $value ) && preg_match( SNYS_DATE_FORMAT, trim( $value ), $m ) && checkdate( (int) $m[2], (int) $m[3], (int) $m[1] ) ) {
		return trim( $value );
	}
	return $fallback;
}

function snys_sanitize( $input ) {
	$input = is_array( $input ) ? $input : array();
	// Not snys_options(): its add_option() runs this very callback and would recurse.
	$old   = get_option( 'snys_options' );
	$until = is_array( $old ) && isset( $old['until'] ) ? $old['until'] : snys_default_until();
	return array(
		'snow'    => empty( $input['snow'] ) ? 0 : 1,
		'garland' => snys_sanitize_selector( $input['garland'] ?? '' ),
		'caps'    => snys_sanitize_selector( $input['caps'] ?? '' ),
		'baubles' => empty( $input['baubles'] ) ? 0 : 1,
		'balls'   => snys_sanitize_selector( $input['balls'] ?? '' ),
		'until'   => snys_sanitize_date( $input['until'] ?? '', $until ),
	);
}

add_action(
	'wp_enqueue_scripts',
	static function () {
		// No decor near payment and account forms.
		if ( function_exists( 'is_checkout' ) && ( is_checkout() || is_account_page() ) ) {
			return;
		}
		$o = snys_options();
		if ( wp_date( 'Y-m-d' ) > $o['until'] ) {
			return;
		}
		$end = new DateTime( $o['until'] . ' 23:59:59', wp_timezone() );
		$cfg = array(
			'end'     => $end->getTimestamp() * 1000, // Checked again in JS for pages still in the HTML cache.
			'snow'    => (bool) $o['snow'],
			'garland' => $o['garland'],
			'caps'    => $o['caps'],
			'baubles' => (bool) $o['baubles'],
			'balls'   => $o['balls'],
		);
		wp_enqueue_style( 'snys', plugins_url( 'assets/snow.css', __FILE__ ), array(), '1.0.0' );
		wp_enqueue_script( 'snys', plugins_url( 'assets/snow.js', __FILE__ ), array(), '1.0.0', true );
		wp_add_inline_script( 'snys', 'window.SNYS=' . wp_json_encode( $cfg, JSON_HEX_TAG | JSON_HEX_AMP ) . ';', 'before' );
	}
);

add_action(
	'admin_init',
	static function () {
		register_setting( 'snys', 'snys_options', array( 'sanitize_callback' => 'snys_sanitize' ) );
	}
);

add_action(
	'admin_menu',
	static function () {
		add_options_page( __( 'New Year Snow', 'sudorgin-new-year-snow' ), __( 'New Year Snow', 'sudorgin-new-year-snow' ), 'manage_options', 'snys', 'snys_settings_page' );
	}
);

add_filter(
	'plugin_action_links_' . plugin_basename( __FILE__ ),
	static function ( $links ) {
		array_unshift( $links, '<a href="' . esc_url( admin_url( 'options-general.php?page=snys' ) ) . '">' . esc_html__( 'Settings', 'sudorgin-new-year-snow' ) . '</a>' );
		return $links;
	}
);

function snys_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$o      = snys_options();
	$checks = array(
		'snow'    => __( 'Falling snow', 'sudorgin-new-year-snow' ),
		'baubles' => __( 'Swinging baubles', 'sudorgin-new-year-snow' ),
	);
	$texts  = array(
		'garland' => array( __( 'Garland under (CSS selector)', 'sudorgin-new-year-snow' ), __( 'The first matching element gets the garland. Empty: no garland.', 'sudorgin-new-year-snow' ) ),
		'caps'    => array( __( 'Snow on top of (CSS selectors)', 'sudorgin-new-year-snow' ), __( 'Comma separated, up to 12 blocks on a page. Empty: none.', 'sudorgin-new-year-snow' ) ),
		'balls'   => array( __( 'Baubles on (CSS selectors)', 'sudorgin-new-year-snow' ), __( 'Empty: the same blocks as for snow on top.', 'sudorgin-new-year-snow' ) ),
	);
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'New Year Snow', 'sudorgin-new-year-snow' ); ?></h1>
		<form method="post" action="options.php">
			<?php settings_fields( 'snys' ); ?>
			<table class="form-table" role="presentation">
				<?php foreach ( $checks as $key => $label ) : ?>
					<tr>
						<th scope="row"><?php echo esc_html( $label ); ?></th>
						<td><label><input type="checkbox" name="snys_options[<?php echo esc_attr( $key ); ?>]" value="1" <?php checked( $o[ $key ] ); ?>> <?php esc_html_e( 'On', 'sudorgin-new-year-snow' ); ?></label></td>
					</tr>
				<?php endforeach; ?>
				<?php foreach ( $texts as $key => $field ) : ?>
					<tr>
						<th scope="row"><label for="snys-<?php echo esc_attr( $key ); ?>"><?php echo esc_html( $field[0] ); ?></label></th>
						<td>
							<input type="text" class="large-text code" maxlength="500" id="snys-<?php echo esc_attr( $key ); ?>" name="snys_options[<?php echo esc_attr( $key ); ?>]" value="<?php echo esc_attr( $o[ $key ] ); ?>">
							<p class="description"><?php echo esc_html( $field[1] ); ?></p>
						</td>
					</tr>
				<?php endforeach; ?>
				<tr>
					<th scope="row"><label for="snys-until"><?php esc_html_e( 'Last day of decor', 'sudorgin-new-year-snow' ); ?></label></th>
					<td><input type="date" id="snys-until" name="snys_options[until]" value="<?php echo esc_attr( $o['until'] ); ?>"></td>
				</tr>
			</table>
			<?php submit_button(); ?>
		</form>
	</div>
	<?php
}
