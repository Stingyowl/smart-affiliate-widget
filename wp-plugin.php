<?php
/**
 * Plugin Name: Smart Affiliate Widget Loader
 * Description: Injects the Smart Affiliate Widget JS on every page
 * Version: 1.0.0
 */

if (!defined('ABSPATH')) exit;

// ============ CONFIGURATION ============
// Change this to your Node.js app URL once deployed
define('SMART_WIDGET_API_URL', 'http://localhost:3000');

// ============ DETERMINE SITE ============
function sw_get_site_key() {
    $domain = $_SERVER['HTTP_HOST'] ?? '';
    $domain = str_replace('www.', '', $domain);
    
    // Map domains to site keys
    $map = [
        'pflanzengecko.de' => 'pflanzengecko.de',
        'plantgecko.com'   => 'plantgecko.com',
        'bladeowl.com'     => 'bladeowl.com',
        'geizkauz.de'      => 'geizkauz.de',
        'stingyowl.com'    => 'stingyowl.com',
    ];
    
    return $map[$domain] ?? '';
}

// ============ INJECT WIDGET SCRIPT ============
add_action('wp_footer', function () {
    $site = sw_get_site_key();
    if (!$site) return;
    
    $api_url = rtrim(SMART_WIDGET_API_URL, '/');
    ?>
    <script 
        src="<?php echo esc_url($api_url); ?>/widget.js" 
        data-sw-site="<?php echo esc_attr($site); ?>"
        async
    ></script>
    <?php
}, 99);

// ============ SHORTCODE: [smart_widget category="giessen" title="💧 Bewässerung"] ============
add_shortcode('smart_widget', function ($atts) {
    $atts = shortcode_atts([
        'category' => '',
        'title'    => '🛒 Empfehlungen',
        'site'     => '',
    ], $atts);
    
    $site = $atts['site'] ?: sw_get_site_key();
    $cat  = esc_attr($atts['category']);
    $title = esc_attr($atts['title']);
    
    $attrs = 'class="smart-widget"';
    if ($cat) $attrs .= ' data-sw-category="' . $cat . '"';
    if ($title) $attrs .= ' data-sw-title="' . $title . '"';
    if ($site) $attrs .= ' data-sw-site="' . $site . '"';
    
    return '<div ' . $attrs . '></div>';
});

// ============ ADMIN NOTICE (if API URL not configured) ============
add_action('admin_notices', function () {
    if (SMART_WIDGET_API_URL === 'http://localhost:3000') {
        echo '<div class="notice notice-warning"><p><strong>Smart Widget:</strong> API URL noch auf localhost. Bitte in <code>wp-content/mu-plugins/smart-widget-loader.php</code> anpassen.</p></div>';
    }
});
